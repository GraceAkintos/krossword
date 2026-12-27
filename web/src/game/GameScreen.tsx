// The crossword match: scoreboard, board, clue panel, rack and turn controls. Game rules live in
// engine.ts; this screen only presents them, animates the results and saves progress.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Avatar } from '../avatar/Avatar'
import { hasPicture } from '../art/pictureArt'
import { Picture } from '../art/pictures'
import { Scene } from '../art/Scene'
import { navigate } from '../app/router'
import type { WorldDef, WorldId } from '../data/worlds'
import { useStore } from '../state/persist'
import { profileStore, type PlayerLook } from '../state/profile'
import { settingsStore } from '../state/settings'
import { Icon } from '../ui/icons'
import { Sheet } from '../ui/Sheet'
import {
  createGame,
  forfeit,
  getResult,
  hasPendingTiles,
  isHintRevealed,
  JOKER,
  passTurn,
  placeTile,
  returnTile,
  revealHint,
  submitTurn,
  swapRack,
  type GameResult,
  type GameState,
  type TurnResult,
} from './engine'
import { GridView } from './GridView'
import { Rack } from './Rack'
import { clearLevelGame, newGameKey, saveLevelGame, type SavedGame } from './storage'
import type { Clue, LevelPuzzle } from './types'
import { walletStore } from './wallet'
import './game.css'

const PLAYER_IDS = ['you', 'opponent'] as const

export interface CompletionReport {
  hintEarned: boolean
  firstClear: boolean
  newKey: WorldId | null
}

interface GameScreenProps {
  levelId: string
  world: WorldDef
  levelIndex: number
  puzzle: LevelPuzzle
  saved: SavedGame | null
  // Called once when the game ends; records progress and pays rewards (safe to repeat)
  onReport: (gameKey: string, completed: boolean) => CompletionReport
  onRestart: () => void
}

// Short-lived visual effects after a submit
interface Effects {
  placed: Set<string>
  wrong: Set<string>
  completed: Set<string>
  score: { player: number; points: number; id: number } | null
}

const NO_EFFECTS: Effects = { placed: new Set(), wrong: new Set(), completed: new Set(), score: null }

function describeTurn(name: string, result: TurnResult): string {
  const parts = [`${name} scored ${result.points}`]
  if (result.completedWords.length > 0) parts.push(`finished ${result.completedWords.join(', ')}`)
  if (result.wrong > 0) parts.push(`${result.wrong} ${result.wrong === 1 ? 'tile' : 'tiles'} back to the rack`)
  return parts.join(' · ')
}

export function GameScreen({ levelId, world, levelIndex, puzzle, saved, onReport, onRestart }: GameScreenProps) {
  const profile = useStore(profileStore)
  const settings = useStore(settingsStore)
  const hints = useStore(walletStore)
  const [gameKey] = useState(() => saved?.gameKey ?? newGameKey())
  const [game, setGame] = useState<GameState>(
    () => saved?.state ?? createGame(puzzle, [...PLAYER_IDS], Math.floor(Math.random() * 2 ** 31)),
  )
  const [selectedTileId, setSelectedTileId] = useState<number | null>(null)
  const [dropTarget, setDropTarget] = useState<[number, number] | null>(null)
  const [selectedClue, setSelectedClue] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [effects, setEffects] = useState<Effects>(NO_EFFECTS)
  const [handoff, setHandoff] = useState(false)
  const [menu, setMenu] = useState<'pause' | 'restart' | 'forfeit' | null>(null)
  const [report, setReport] = useState<CompletionReport | null>(null)
  const [showKey, setShowKey] = useState(false)
  const reported = useRef(false)
  const effectTimer = useRef<number | undefined>(undefined)

  const looks: Record<string, PlayerLook> = { you: profile.player, opponent: profile.rival }
  const player = game.players[game.current]
  const result = getResult(game)
  const finished = result !== null
  const tilesPlaced = hasPendingTiles(game)

  const cluesByKey = useMemo(
    () =>
      new Map<string, Clue>(
        puzzle.clueCells.flatMap((cell) =>
          cell.clues.map((clue): [string, Clue] => [`${cell.row},${cell.col},${clue.direction}`, clue]),
        ),
      ),
    [puzzle],
  )

  // Save after every change; a finished game is removed so the level can be replayed fresh
  useEffect(() => {
    if (finished) clearLevelGame(levelId)
    else saveLevelGame({ levelId, puzzleId: puzzle.id, gameKey, state: game })
  }, [finished, game, gameKey, levelId, puzzle.id])

  // Record the outcome exactly once per game (rewards are also guarded by the game key)
  useEffect(() => {
    if (!result || reported.current) return
    reported.current = true
    setReport(onReport(gameKey, result.reason === 'complete'))
  }, [result, onReport, gameKey])

  useEffect(() => () => window.clearTimeout(effectTimer.current), [])

  const selectedWord = game.words.find((word) => word.key === selectedClue)
  const highlighted = new Set(
    dropTarget ? [dropTarget.join(',')] : (selectedWord?.cells.map((cell) => cell.join(',')) ?? []),
  )

  function clearSelection() {
    setSelectedTileId(null)
    setSelectedClue(null)
  }

  function flash(next: Effects) {
    window.clearTimeout(effectTimer.current)
    setEffects(next)
    effectTimer.current = window.setTimeout(() => setEffects(NO_EFFECTS), 1100)
  }

  function placeOnCell(tileId: number, row: number, col: number) {
    const cell = game.board[row][col]
    if (!cell || cell.filledBy !== null) return
    const cleared = cell.pending ? returnTile(game, row, col) : game
    setGame(placeTile(cleared, row, col, tileId))
    setSelectedTileId(null)
    setMessage(null)
  }

  function handleTileTap(tileId: number) {
    setSelectedTileId(selectedTileId === tileId ? null : tileId)
    setMessage(null)
  }

  function handleCellTap(row: number, col: number) {
    const cell = game.board[row][col]
    if (!cell || cell.filledBy !== null) return
    if (selectedTileId !== null) placeOnCell(selectedTileId, row, col)
    else if (cell.pending) setGame(returnTile(game, row, col))
    else setMessage('Pick a tile from your rack first')
  }

  function handleClueTap(key: string) {
    setSelectedClue(selectedClue === key ? null : key)
    setMessage(null)
  }

  function handleUseHint() {
    if (!selectedClue || hints <= 0 || isHintRevealed(game, selectedClue)) return
    setGame(revealHint(game, selectedClue))
    walletStore.set(hints - 1)
  }

  function nextTurn(state: GameState) {
    setGame(state)
    clearSelection()
    if (settings.turnScreen && !getResult(state)) setHandoff(true)
  }

  function handleSubmit() {
    // Note which pending tiles are wrong before the engine sends them back
    const wrong = new Set<string>()
    const pending = new Set<string>()
    game.board.forEach((cells, row) =>
      cells.forEach((cell, col) => {
        if (!cell?.pending) return
        pending.add(`${row},${col}`)
        if (cell.pending.letter !== cell.solution && cell.pending.letter !== JOKER) wrong.add(`${row},${col}`)
      }),
    )
    const scorer = game.current
    const { state, result: turn } = submitTurn(game)
    const placed = new Set([...pending].filter((key) => !wrong.has(key)))
    const completed = new Set(
      state.words
        .filter((word) => turn.completedWords.includes(word.answer) && word.cells.some(([r, c]) => placed.has(`${r},${c}`)))
        .flatMap((word) => word.cells.map(([r, c]) => `${r},${c}`)),
    )
    flash({ placed, wrong, completed, score: { player: scorer, points: turn.points, id: Date.now() } })
    setMessage(describeTurn(looks[player.id].name, turn))
    nextTurn(state)
  }

  function handleSwap() {
    clearSelection()
    setGame(swapRack(game))
    setMessage('Fresh tiles from the bag')
  }

  function handlePass() {
    setMessage(`${looks[player.id].name} passed`)
    nextTurn(passTurn(game))
  }

  function handleForfeit() {
    setMenu(null)
    clearSelection()
    setGame(forfeit(game, player.id))
  }

  function handleRestart() {
    setMenu(null)
    clearLevelGame(levelId)
    onRestart()
  }

  const selected = selectedClue ? cluesByKey.get(selectedClue) : undefined
  const turnLabel = `${looks[player.id].name}'s turn`

  return (
    <main className="game-screen" data-world={world.id}>
      <div className="game-backdrop" aria-hidden="true">
        <Scene scene={world.id} simple />
      </div>

      <header className="game-top">
        <button type="button" className="icon-btn" onClick={() => setMenu('pause')} aria-label="Pause menu">
          <Icon name="pause" />
        </button>
        <p className="game-level">
          <span>{world.name}</span>
          <b>Level {levelIndex + 1}</b>
        </p>
        <span className="chip" aria-label={`${hints} hints`}>
          <Icon name="hint" />
          <span aria-hidden="true">{hints}</span>
        </span>
      </header>

      <section className="scoreboard" aria-label="Scores">
        {game.players.map((p, i) => (
          <div
            key={p.id}
            className={`score-card score-${p.id} ${i === game.current && !finished ? 'is-turn' : ''}`}
            aria-current={i === game.current && !finished ? 'true' : undefined}
          >
            <Avatar avatar={looks[p.id].avatar} framing="bust" className="score-avatar" />
            <span className="score-name">{looks[p.id].name}</span>
            <span className="score-points" aria-label={`${p.score} points`}>
              {p.score}
            </span>
            {effects.score?.player === i && effects.score.points > 0 && (
              <span key={effects.score.id} className="score-pop" aria-hidden="true">
                +{effects.score.points}
              </span>
            )}
          </div>
        ))}
      </section>

      <div className="board-wrap">
        <GridView
          puzzle={puzzle}
          board={game.board}
          highlighted={highlighted}
          selectedClue={finished ? null : selectedClue}
          onCellTap={handleCellTap}
          onClueTap={handleClueTap}
          effects={effects}
          largeClues={settings.largeClues}
        />
      </div>

      <p className="game-message" role="status" key={message ?? turnLabel}>
        {message ?? (finished ? '' : `${turnLabel} · tap a clue to enlarge it`)}
      </p>

      {selected && selectedWord && !finished && (
        <CluePanel
          clue={selected}
          revealed={isHintRevealed(game, selectedClue!)}
          complete={selectedWord.cells.every(([r, c]) => game.board[r][c]?.filledBy != null)}
          hints={hints}
          onUseHint={handleUseHint}
          onClose={() => setSelectedClue(null)}
        />
      )}

      {!finished && (
        <section className="game-controls">
          <div className="rack-area">
            <Rack
              tiles={player.rack}
              selectedTileId={selectedTileId}
              onTileTap={handleTileTap}
              onTileDrop={placeOnCell}
              onDragOverCell={setDropTarget}
            />
            {handoff && (
              <div className="handoff">
                <Avatar avatar={looks[player.id].avatar} framing="bust" className="handoff-avatar" />
                <button type="button" className="btn btn-sun" onClick={() => setHandoff(false)}>
                  I'm {looks[player.id].name}: show my tiles
                </button>
              </div>
            )}
          </div>
          <div className="game-actions">
            <button
              type="button"
              className="btn game-action"
              disabled={handoff || player.swapsLeft === 0 || game.bag.length === 0 || player.rack.length === 0}
              onClick={handleSwap}
            >
              <Icon name="swap" />
              <span>New tiles</span>
              <span className="game-action-count" aria-label={`${player.swapsLeft} left`}>
                {player.swapsLeft}
              </span>
            </button>
            <button type="button" className="btn game-action" disabled={handoff} onClick={handlePass}>
              <Icon name="pass" />
              <span>Pass</span>
            </button>
            <button type="button" className="btn btn-primary game-submit" disabled={handoff || !tilesPlaced} onClick={handleSubmit}>
              <Icon name="check" />
              Submit
            </button>
          </div>
        </section>
      )}

      {menu === 'pause' && (
        <Sheet title="Paused" onClose={() => setMenu(null)}>
          <div className="sheet-actions">
            <button type="button" className="btn btn-primary" onClick={() => setMenu(null)}>
              <Icon name="play" /> Resume
            </button>
            <button type="button" className="btn" onClick={() => navigate({ name: 'how-to-play' })}>
              <Icon name="help" /> How to play
            </button>
            <button type="button" className="btn" onClick={() => setMenu('restart')}>
              <Icon name="restart" /> Restart level
            </button>
            <button type="button" className="btn" onClick={() => navigate({ name: 'world', worldId: world.id })}>
              <Icon name="map" /> Save and leave
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setMenu('forfeit')}>
              <Icon name="flag" /> Give up this game
            </button>
          </div>
        </Sheet>
      )}
      {menu === 'restart' && (
        <Sheet title="Restart this level?" onClose={() => setMenu('pause')}>
          <p className="sheet-text">The current game and its scores will be lost.</p>
          <div className="sheet-actions">
            <button type="button" className="btn btn-danger" onClick={handleRestart}>
              Restart
            </button>
            <button type="button" className="btn" onClick={() => setMenu('pause')}>
              Cancel
            </button>
          </div>
        </Sheet>
      )}
      {menu === 'forfeit' && (
        <Sheet title={`Give up as ${looks[player.id].name}?`} onClose={() => setMenu('pause')}>
          <p className="sheet-text">
            {looks[game.players[(game.current + 1) % 2].id].name} wins. Giving up doesn't complete the level.
          </p>
          <div className="sheet-actions">
            <button type="button" className="btn btn-danger" onClick={handleForfeit}>
              Give up
            </button>
            <button type="button" className="btn" onClick={() => setMenu('pause')}>
              Keep playing
            </button>
          </div>
        </Sheet>
      )}

      {finished && report && !showKey && (
        <Results
          game={game}
          result={result}
          looks={looks}
          report={report}
          world={world}
          levelIndex={levelIndex}
          onContinue={() => (report.newKey ? setShowKey(true) : null)}
          onReplay={handleRestart}
        />
      )}
      {showKey && report?.newKey && <KeyCelebration world={world} />}
    </main>
  )
}

interface CluePanelProps {
  clue: Clue
  revealed: boolean
  complete: boolean
  hints: number
  onUseHint: () => void
  onClose: () => void
}

function CluePanel({ clue, revealed, complete, hints, onUseHint, onClose }: CluePanelProps) {
  let body
  if (revealed) {
    body = <p className="clue-panel-hint">{clue.hint}</p>
  } else if (!clue.hint || complete) {
    body = null
  } else if (hints > 0) {
    body = (
      <button type="button" className="btn btn-sun" onClick={onUseHint}>
        <Icon name="hint" /> Use a hint ({hints} left)
      </button>
    )
  } else {
    body = (
      <p className="clue-panel-earn">
        No hints left. Finish a level to earn one.
      </p>
    )
  }

  return (
    <section className="clue-panel panel" aria-label="Selected clue">
      <div className="clue-panel-main">
        {hasPicture(clue.picture) && <Picture id={clue.picture} className="clue-panel-picture" label={clue.text} />}
        <p className="clue-panel-text">
          <span aria-hidden="true">{clue.direction === 'across' ? '▸ ' : '▾ '}</span>
          {clue.text}
          <span className="clue-panel-length">
            {' '}
            ({clue.answer.length} letters, {clue.direction})
          </span>
        </p>
      </div>
      {body}
      <button type="button" className="clue-panel-close" aria-label="Close clue" onClick={onClose}>
        <Icon name="close" />
      </button>
    </section>
  )
}

interface ResultsProps {
  game: GameState
  result: GameResult
  looks: Record<string, PlayerLook>
  report: CompletionReport
  world: WorldDef
  levelIndex: number
  onContinue: () => void
  onReplay: () => void
}

function Results({ game, result, looks, report, world, levelIndex, onContinue, onReplay }: ResultsProps) {
  const [a, b] = game.players
  let title: string
  if (result.reason === 'forfeit') {
    const loser = game.players.find((p) => p.id !== result.winner)!
    title = `${looks[loser.id].name} gave up`
  } else if (result.winner === null) {
    title = "It's a draw!"
  } else {
    title = `${looks[result.winner].name} wins!`
  }
  const completed = result.reason === 'complete'
  const isLast = levelIndex === world.levelCount - 1

  return (
    <div className="scrim scrim-center results-scrim">
      <div className="sheet results" role="dialog" aria-modal="true" aria-labelledby="results-title">
        {completed && <Confetti />}
        <h2 id="results-title" className="sheet-title">
          {title}
        </h2>
        <div className="results-players">
          {[a, b].map((p) => (
            <figure key={p.id} className={p.id === result.winner ? 'results-player is-winner' : 'results-player'}>
              {p.id === result.winner && <Icon name="star" className="results-crown" />}
              <Avatar avatar={looks[p.id].avatar} framing="bust" />
              <figcaption>
                <span>{looks[p.id].name}</span>
                <b>{p.score}</b>
              </figcaption>
            </figure>
          ))}
        </div>
        <ul className="results-rewards">
          {completed ? (
            <li>
              <Icon name="check" /> Level {levelIndex + 1} complete{report.firstClear ? '' : ' (again)'}
            </li>
          ) : (
            <li>
              <Icon name="flag" /> The level stays open: finish the grid to complete it
            </li>
          )}
          {report.hintEarned && (
            <li>
              <Icon name="hint" /> +1 hint for your wallet
            </li>
          )}
          {report.newKey && (
            <li className="results-key">
              <Icon name="key" /> You found the {world.keyName}!
            </li>
          )}
        </ul>
        <div className="sheet-actions">
          {report.newKey ? (
            <button type="button" className="btn btn-sun btn-large" onClick={onContinue}>
              <Icon name="key" /> Collect the key
            </button>
          ) : completed && !isLast ? (
            <button
              type="button"
              className="btn btn-sun btn-large"
              onClick={() => navigate({ name: 'play', levelId: `${world.id}-${levelIndex + 2}` })}
            >
              <Icon name="play" /> Next level
            </button>
          ) : null}
          <button type="button" className="btn" onClick={onReplay}>
            <Icon name="restart" /> Play again
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => navigate({ name: 'world', worldId: world.id })}>
            Back to {world.name}
          </button>
        </div>
      </div>
    </div>
  )
}

function KeyCelebration({ world }: { world: WorldDef }) {
  return (
    <div className="scrim scrim-center key-scrim">
      <div className="key-celebration" role="dialog" aria-modal="true" aria-labelledby="key-title">
        <div className="key-glow" aria-hidden="true">
          <Icon name="key" className="key-big" />
        </div>
        <h2 id="key-title">{world.keyName}</h2>
        <p>A new path opens on the world map.</p>
        <button type="button" className="btn btn-sun btn-large" onClick={() => navigate({ name: 'map' })}>
          <Icon name="map" /> See the world map
        </button>
      </div>
    </div>
  )
}

function Confetti() {
  const pieces = Array.from({ length: 18 }, (_, i) => i)
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((i) => (
        <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 90}ms` }} data-tone={i % 4} />
      ))}
    </div>
  )
}
