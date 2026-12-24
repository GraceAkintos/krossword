import { useEffect, useState } from 'react'
import {
  createGame,
  forfeit,
  getResult,
  hasPendingTiles,
  passTurn,
  placeTile,
  recallTiles,
  returnTile,
  submitTurn,
  swapRack,
  takeHint,
  type GameResult,
  type GameState,
  type TurnResult,
} from './engine'
import { GridView } from './GridView'
import { Rack } from './Rack'
import { samplePuzzle } from './samplePuzzle'
import { loadGame, saveGame } from './storage'
import './GameScreen.css'

// Until duels exist, both players share this device ("pass and play").
const PLAYER_IDS = ['you', 'opponent']
const NAMES: Record<string, string> = { you: 'You', opponent: 'Opponent' }

function newGame(): GameState {
  return createGame(samplePuzzle, PLAYER_IDS, Math.floor(Math.random() * 2 ** 31))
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
  const [game, setGame] = useState(() => loadGame(samplePuzzle.id) ?? newGame())
  const [selectedTileId, setSelectedTileId] = useState<number | null>(null)
  const [dropTarget, setDropTarget] = useState<[number, number] | null>(null)
  const [hintCell, setHintCell] = useState<[number, number] | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  // Save after every change, so a reload never loses progress.
  useEffect(() => {
    saveGame(samplePuzzle.id, game)
  }, [game])

  const player = game.players[game.current]
  const result = getResult(game)
  const finished = result !== null
  const tilesPlaced = hasPendingTiles(game)

  function clearSelection() {
    setSelectedTileId(null)
    setHintCell(null)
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

  function handleSubmit() {
    const { state, result } = submitTurn(game)
    setGame(state)
    clearSelection()
    setMessage(describeTurn(NAMES[player.id], result))
  }

  // One button: recalls placed tiles if there are any, otherwise swaps the rack for new tiles.
  function handleRecallOrSwap() {
    clearSelection()
    if (tilesPlaced) {
      setGame(recallTiles(game))
      setMessage(null)
    } else {
      setGame(swapRack(game))
      setMessage('New tiles!')
    }
  }

  function handleHint() {
    const { state, hint } = takeHint(game)
    if (!hint) {
      setMessage('None of your tiles fit right now. Try New tiles.')
      return
    }
    setGame(state)
    setSelectedTileId(hint.tileId)
    setHintCell([hint.row, hint.col])
    setMessage('Hint: your selected tile goes in the highlighted square')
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

      <GridView
        puzzle={samplePuzzle}
        board={game.board}
        highlighted={dropTarget ?? hintCell}
        onCellTap={handleCellTap}
      />

      <p className="message" role="status">
        {message ?? (finished ? '' : player.id === 'you' ? 'Your turn' : "Opponent's turn")}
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
              disabled={!tilesPlaced && (player.swapsLeft === 0 || game.bag.length === 0)}
              onClick={handleRecallOrSwap}
            >
              {tilesPlaced ? 'Recall' : `New tiles (${player.swapsLeft})`}
            </button>
            <button
              type="button"
              className="button"
              disabled={player.hintsLeft === 0}
              onClick={handleHint}
            >
              Hint ({player.hintsLeft})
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
