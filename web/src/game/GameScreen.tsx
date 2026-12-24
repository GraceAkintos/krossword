import { useState } from 'react'
import {
  createGame,
  hasPendingTiles,
  isFinished,
  passTurn,
  placeTile,
  returnTile,
  submitTurn,
  type GameState,
  type TurnResult,
} from './engine'
import { GridView } from './GridView'
import { Rack } from './Rack'
import { samplePuzzle } from './samplePuzzle'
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
  const [game, setGame] = useState(newGame)
  const [selectedTileId, setSelectedTileId] = useState<number | null>(null)
  const [dropTarget, setDropTarget] = useState<[number, number] | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const player = game.players[game.current]
  const finished = isFinished(game)

  // Puts a rack tile on a cell. If the cell already holds a pending tile, that one goes back to the rack.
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
    setSelectedTileId(null)
    setMessage(describeTurn(NAMES[player.id], result))
  }

  function handlePass() {
    setGame(passTurn(game))
    setSelectedTileId(null)
    setMessage(`${NAMES[player.id]} passed`)
  }

  function handleNewGame() {
    setGame(newGame())
    setSelectedTileId(null)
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
        highlighted={dropTarget}
        onCellTap={handleCellTap}
      />

      <p className="message" role="status">
        {message ?? (finished ? '' : player.id === 'you' ? 'Your turn' : "Opponent's turn")}
      </p>

      {finished ? (
        <div className="game-over">
          <p className="game-over-title">{winnerText(game)}</p>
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
            <button type="button" className="button" onClick={handlePass}>
              Pass
            </button>
            <button
              type="button"
              className="button button-primary"
              disabled={!hasPendingTiles(game)}
              onClick={handleSubmit}
            >
              Submit
            </button>
          </div>
        </>
      )}
    </section>
  )
}

function winnerText(game: GameState): string {
  const [a, b] = game.players
  if (a.score === b.score) return `It's a draw, ${a.score}–${b.score}!`
  const winner = a.score > b.score ? a : b
  const loser = winner === a ? b : a
  return `${NAMES[winner.id]} won ${winner.score}–${loser.score}!`
}
