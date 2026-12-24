import { describe, expect, it } from 'vitest'
import {
  createGame,
  hasPendingTiles,
  isFinished,
  passTurn,
  placeTile,
  returnTile,
  submitTurn,
  type GameState,
} from './engine'
import { samplePuzzle } from './samplePuzzle'

// Sample puzzle letters:   row 1: H A T   row 2: O R E   row 3: T E N
// plus decoys S and L = 11 tiles in the bag.

function newGame(): GameState {
  return createGame(samplePuzzle, ['you', 'opponent'], 42)
}

// Replace the current player's rack with known letters, so tests don't depend on the shuffle.
function withRack(state: GameState, letters: string): GameState {
  const next = structuredClone(state)
  next.players[next.current].rack = [...letters].map((letter, i) => ({ id: 100 + i, letter }))
  return next
}

function tileId(state: GameState, letter: string): number {
  const tile = state.players[state.current].rack.find((t) => t.letter === letter)
  if (!tile) throw new Error(`No ${letter} in rack`)
  return tile.id
}

describe('createGame', () => {
  it('deals 5 tiles to each player and keeps the rest in the bag', () => {
    const game = newGame()

    expect(game.players[0].rack).toHaveLength(5)
    expect(game.players[1].rack).toHaveLength(5)
    expect(game.bag).toHaveLength(1)
  })

  it('puts every needed letter plus the decoys into play', () => {
    const game = newGame()
    const letters = [...game.bag, ...game.players.flatMap((p) => p.rack)]
      .map((tile) => tile.letter)
      .sort()

    expect(letters).toEqual([...'HATORETENSL'].sort())
  })

  it('deals the same tiles for the same seed', () => {
    expect(createGame(samplePuzzle, ['a', 'b'], 7)).toEqual(createGame(samplePuzzle, ['a', 'b'], 7))
  })
})

describe('placing and returning tiles', () => {
  it('moves a tile from the rack onto the board and back', () => {
    let game = withRack(newGame(), 'HXYZW')

    game = placeTile(game, 1, 1, tileId(game, 'H'))
    expect(game.board[1][1]?.pending?.letter).toBe('H')
    expect(game.players[0].rack).toHaveLength(4)

    game = returnTile(game, 1, 1)
    expect(game.board[1][1]?.pending).toBeNull()
    expect(game.players[0].rack).toHaveLength(5)
  })

  it('does not change the original state', () => {
    const game = withRack(newGame(), 'HXYZW')
    placeTile(game, 1, 1, tileId(game, 'H'))

    expect(game.board[1][1]?.pending).toBeNull()
  })

  it('rejects clue cells, taken cells and tiles not in the rack', () => {
    const game = withRack(newGame(), 'HAXYZ')
    const placed = placeTile(game, 1, 1, tileId(game, 'H'))

    expect(() => placeTile(game, 0, 1, tileId(game, 'A'))).toThrow(/not a letter cell/)
    expect(() => placeTile(placed, 1, 1, tileId(game, 'A'))).toThrow(/already taken/)
    expect(() => placeTile(game, 1, 2, 999)).toThrow(/not in the current player's rack/)
  })
})

describe('submitTurn', () => {
  it('scores correct tiles, returns wrong ones and passes the turn', () => {
    let game = withRack(newGame(), 'HSXYZ')
    game = placeTile(game, 1, 1, tileId(game, 'H'))
    game = placeTile(game, 1, 2, tileId(game, 'S'))

    const { state, result } = submitTurn(game)

    expect(result).toEqual({ correct: 1, wrong: 1, completedWords: [], points: 1 })
    expect(state.board[1][1]?.filledBy).toBe('you')
    expect(state.board[1][2]?.filledBy).toBeNull()
    expect(state.players[0].rack.map((t) => t.letter)).toContain('S')
    expect(state.players[0].score).toBe(1)
    expect(state.current).toBe(1)
  })

  it('adds a bonus equal to the word length when a word is completed', () => {
    let game = withRack(newGame(), 'HATXY')
    game = placeTile(game, 1, 1, tileId(game, 'H'))
    game = placeTile(game, 1, 2, tileId(game, 'A'))
    game = placeTile(game, 1, 3, tileId(game, 'T'))

    const { result } = submitTurn(game)

    expect(result.completedWords).toEqual(['HAT'])
    expect(result.points).toBe(3 + 3)
  })

  it('refills the rack from the bag', () => {
    let game = withRack(newGame(), 'HXYZW')
    game = placeTile(game, 1, 1, tileId(game, 'H'))

    const { state } = submitTurn(game)

    expect(state.players[0].rack).toHaveLength(5)
    expect(state.bag).toHaveLength(0)
  })

  it('rejects submitting with no tiles placed', () => {
    const game = newGame()

    expect(hasPendingTiles(game)).toBe(false)
    expect(() => submitTurn(game)).toThrow(/at least one tile/)
  })
})

describe('passTurn', () => {
  it('returns pending tiles and passes the turn', () => {
    let game = withRack(newGame(), 'HXYZW')
    game = placeTile(game, 1, 1, tileId(game, 'H'))

    const passed = passTurn(game)

    expect(passed.board[1][1]?.pending).toBeNull()
    expect(passed.players[0].rack).toHaveLength(5)
    expect(passed.current).toBe(1)
  })
})

describe('isFinished', () => {
  it('is true only when every letter cell is filled', () => {
    const game = newGame()
    expect(isFinished(game)).toBe(false)

    const full = structuredClone(game)
    for (const cell of full.board.flat()) {
      if (cell) cell.filledBy = 'you'
    }
    expect(isFinished(full)).toBe(true)
  })
})
