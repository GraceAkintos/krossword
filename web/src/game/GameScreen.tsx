import { useEffect, useState } from 'react'
import {
  createGame,
  forfeit,
  getResult,
  hasPendingTiles,
  isHintRevealed,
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
import { levels } from './puzzles'
import { loadGame, saveGame } from './storage'
import type { Clue } from './types'
import { HINTS_PER_WIN, loadHints, saveHints } from './wallet'
import './GameScreen.css'

const puzzle = levels[0]

// Every clue in the puzzle by its key, e.g. "0,2,down"
const cluesByKey = new Map<string, Clue>(
  puzzle.clueCells.flatMap((cell) =>
    cell.clues.map((clue): [string, Clue] => [`${cell.row},${cell.col},${clue.direction}`, clue]),
  ),
)

// Until duels exist, both players share this device ("pass and play").
const PLAYER_IDS = ['you', 'opponent']
const NAMES: Record<string, string> = { you: 'You', opponent: 'Opponent' }

function newGame(): GameState {
  return createGame(puzzle, PLAYER_IDS, Math.floor(Math.random() * 2 ** 31))
}

function describeTurn(name: string, result: TurnResult): string {
  const parts = [`${name}: +${result.points}`]
  if (result.completedWords.length > 0) {
    parts.push(`completed ${result.completedWords.join(', ')}`)
  }
  if (result.wrong > 0) {
    parts.push(`${result.wrong} wrong ${result.wrong === 1 ? 'tile' : 'tiles'} returned`)
  }
  return parts.join(' · ')
}

export function GameScreen() {
  // Resume a saved game after a reload; otherwise start a new one.
  const [game, setGame] = useState(() => loadGame(puzzle.id) ?? newGame())
  const [selectedTileId, setSelectedTileId] = useState<number | null>(null)
  const [dropTarget, setDropTarget] = useState<[number, number] | null>(null)
  const [selectedClue, setSelectedClue] = useState<string | null>(null)
  const [hints, setHints] = useState(() => loadHints())
  const [message, setMessage] = useState<string | null>(null)

  // Save after every change, so a reload never loses progress.
  useEffect(() => {
    saveGame(puzzle.id, game)
  }, [game])

  useEffect(() => {
    saveHints(hints)
  }, [hints])

  const player = game.players[game.current]
  const result = getResult(game)
  const finished = result !== null
  const tilesPlaced = hasPendingTiles(game)

  const selectedWord = game.words.find((word) => word.key === selectedClue)
  const highlighted = new Set(
    dropTarget ? [dropTarget.join(',')] : (selectedWord?.cells.map((cell) => cell.join(',')) ?? []),
  )

  function clearSelection() {
    setSelectedTileId(null)
    setSelectedClue(null)
  }

  // Puts a rack tile on a cell. If the cell already holds a pending tile, that one goes back to the rack.
  function placeOnCell(tileId: number, row: number, col: number) {
    const cell = game.board[row][col]
    if (!cell || cell.filledBy !== null) return

    const cleared = cell.pending ? returnTile(game, row, col) : game
    setGame(placeTile(cleared, row, col, tileId))
    clearSelection()
    setMessage(null)
  }

  function handleTileTap(tileId: number) {
    setSelectedTileId(selectedTileId === tileId ? null : tileId)
    setMessage(null)
  }

  function handleCellTap(row: number, col: number) {
    const cell = game.board[row][col]
    if (!cell || cell.filledBy !== null) return

    if (selectedTileId !== null) {
      placeOnCell(selectedTileId, row, col)
    } else if (cell.pending) {
      setGame(returnTile(game, row, col))
    } else {
      setMessage('Pick a tile first')
    }
  }

  function handleClueTap(key: string) {
    setSelectedClue(selectedClue === key ? null : key)
    setMessage(null)
  }

  // Spends a hint from the wallet to show the selected clue's trivia sentence
  function handleUseHint() {
    if (!selectedClue || hints <= 0) return
    setGame(revealHint(game, selectedClue))
    setHints(hints - 1)
  }

  function handleSubmit() {
    const { state, result } = submitTurn(game)
    setGame(state)
    clearSelection()
    let text = describeTurn(NAMES[player.id], result)
    // Finishing a game with the grid complete earns a hint
    if (getResult(state)?.reason === 'complete') {
      setHints(hints + HINTS_PER_WIN)
      text += ` · +${HINTS_PER_WIN} hint earned`
    }
    setMessage(text)
  }

  // Swaps the tiles still in the rack; tiles already on the board stay where they are.
  function handleSwap() {
    clearSelection()
    setGame(swapRack(game))
    setMessage('New tiles!')
  }

  function handleForfeit() {
    if (window.confirm(`Give up this game? ${NAMES[player.id]} will lose.`)) {
      setGame(forfeit(game, player.id))
      clearSelection()
      setMessage(null)
    }
  }

  function handlePass() {
    setGame(passTurn(game))
    clearSelection()
    setMessage(`${NAMES[player.id]} passed`)
  }

  function handleNewGame() {
    setGame(newGame())
    clearSelection()
    setMessage(null)
  }

  return (
    <section className="game">
      <div className="scores">
        {game.players.map((p, i) => (
          <div key={p.id} className={i === game.current && !finished ? 'score is-turn' : 'score'}>
            <span className="score-points">{p.score}</span>
            <span className="score-name">{NAMES[p.id]}</span>
          </div>
        ))}
      </div>
      <p className="wallet">Hints: {hints}</p>

      <GridView
        puzzle={puzzle}
        board={game.board}
        highlighted={highlighted}
        selectedClue={finished ? null : selectedClue}
        onCellTap={handleCellTap}
        onClueTap={handleClueTap}
      />

      {selectedClue && selectedWord && !finished && (
        <CluePanel
          clue={cluesByKey.get(selectedClue)!}
          revealed={isHintRevealed(game, selectedClue)}
          complete={selectedWord.cells.every(([row, col]) => game.board[row][col]?.filledBy != null)}
          hints={hints}
          onUseHint={handleUseHint}
          onClose={() => setSelectedClue(null)}
        />
      )}

      <p className="message" role="status">
        {message ??
          (finished ? '' : `${player.id === 'you' ? 'Your turn' : "Opponent's turn"} · tap a clue for a hint`)}
      </p>

      {finished ? (
        <div className="game-over">
          <p className="game-over-title">{resultText(game, result)}</p>
          <button type="button" className="button button-primary" onClick={handleNewGame}>
            New game
          </button>
        </div>
      ) : (
        <>
          <Rack
            tiles={player.rack}
            selectedTileId={selectedTileId}
            onTileTap={handleTileTap}
            onTileDrop={placeOnCell}
            onDragOverCell={setDropTarget}
          />
          <div className="actions">
            <button
              type="button"
              className="button"
              disabled={player.swapsLeft === 0 || game.bag.length === 0 || player.rack.length === 0}
              onClick={handleSwap}
            >
              New tiles ({player.swapsLeft})
            </button>
            <button type="button" className="button" onClick={handlePass}>
              Pass
            </button>
            <button
              type="button"
              className="button button-primary"
              disabled={!tilesPlaced}
              onClick={handleSubmit}
            >
              Submit
            </button>
          </div>
          <button type="button" className="link-button" onClick={handleForfeit}>
            Give up
          </button>
        </>
      )}
    </section>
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
      <button type="button" className="button" onClick={onUseHint}>
        Use a hint ({hints} left)
      </button>
    )
  } else {
    // Placeholder until rewarded ads exist
    body = (
      <button type="button" className="button" disabled>
        Watch an ad for a hint (coming soon)
      </button>
    )
  }

  return (
    <div className="clue-panel">
      <p className="clue-panel-text">
        {clue.direction === 'across' ? '▸' : '▾'} {clue.text}{' '}
        <span className="clue-panel-length">({clue.answer.length} letters)</span>
      </p>
      {body}
      <button type="button" className="clue-panel-close" aria-label="Close clue" onClick={onClose}>
        ×
      </button>
    </div>
  )
}

function resultText(game: GameState, result: GameResult): string {
  const [a, b] = game.players
  if (result.winner === null) {
    return `It's a draw, ${a.score}–${b.score}!`
  }

  const winner = a.id === result.winner ? a : b
  const loser = winner === a ? b : a
  if (result.reason === 'forfeit') {
    return `${NAMES[loser.id]} gave up. ${NAMES[winner.id]} won!`
  }
  return `${NAMES[winner.id]} won ${winner.score}–${loser.score}!`
}
