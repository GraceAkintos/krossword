import { describe, expect, it } from 'vitest'
import {
  createGame,
  forfeit,
  getResult,
  hasPendingTiles,
  HINTS_PER_GAME,
  JOKER,
  isFinished,
  passTurn,
  placeTile,
  recallTiles,
  returnTile,
  submitTurn,
  swapRack,
  SWAPS_PER_GAME,
  takeHint,
  type GameState,
} from './engine'
import { samplePuzzle } from './samplePuzzle'

// Sample puzzle letters:   row 1: H A T   row 2: O R E   row 3: T E N
// plus decoys S and L and one joker (*) = 12 tiles in the bag.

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
    expect(game.bag).toHaveLength(2)
  })

  it('puts every needed letter, the decoys and a joker into play', () => {
    const game = newGame()
    const letters = [...game.bag, ...game.players.flatMap((p) => p.rack)]
      .map((tile) => tile.letter)
      .sort()

    expect(letters).toEqual([...'HATORETENSL', JOKER].sort())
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
    expect(state.bag).toHaveLength(1)
  })

  it('rejects submitting with no tiles placed', () => {
    const game = newGame()

    expect(hasPendingTiles(game)).toBe(false)
    expect(() => submitTurn(game)).toThrow(/at least one tile/)
  })
})

describe('joker', () => {
  it('always counts as the correct letter and scores like a normal tile', () => {
    let game = withRack(newGame(), `HA${JOKER}XY`)
    game = placeTile(game, 1, 1, tileId(game, 'H'))
    game = placeTile(game, 1, 2, tileId(game, 'A'))
    game = placeTile(game, 1, 3, tileId(game, JOKER))

    const { state, result } = submitTurn(game)

    expect(result).toEqual({ correct: 3, wrong: 0, completedWords: ['HAT'], points: 3 + 3 })
    expect(state.board[1][3]?.filledBy).toBe('you')
  })
})

describe('takeHint', () => {
  it('points to a square where one of your tiles fits and uses up the hint', () => {
    const game = withRack(newGame(), 'XYNZW')

    const { state, hint } = takeHint(game)

    expect(hint).toEqual({ tileId: tileId(game, 'N'), row: 3, col: 3 })
    expect(state.players[0].hintsLeft).toBe(HINTS_PER_GAME - 1)
    expect(state.current).toBe(0)
  })

  it('skips squares that are filled or have a tile on them', () => {
    let game = withRack(newGame(), 'HHXYZ')
    game = placeTile(game, 1, 1, tileId(game, 'H'))

    expect(takeHint(game).hint).toBeNull()
  })

  it('uses nothing when none of your tiles fit', () => {
    const game = withRack(newGame(), `XYZW${JOKER}`)

    const { state, hint } = takeHint(game)

    expect(hint).toBeNull()
    expect(state.players[0].hintsLeft).toBe(HINTS_PER_GAME)
  })

  it('is limited per game', () => {
    const game = structuredClone(withRack(newGame(), 'HXYZW'))
    game.players[0].hintsLeft = 0

    expect(() => takeHint(game)).toThrow(/No hints left/)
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

describe('recallTiles', () => {
  it('brings placed tiles back without ending the turn', () => {
    let game = withRack(newGame(), 'HAXYZ')
    game = placeTile(game, 1, 1, tileId(game, 'H'))
    game = placeTile(game, 1, 2, tileId(game, 'A'))

    const recalled = recallTiles(game)

    expect(hasPendingTiles(recalled)).toBe(false)
    expect(recalled.players[0].rack).toHaveLength(5)
    expect(recalled.current).toBe(0)
  })
})

describe('swapRack', () => {
  it('deals a fresh rack, uses one swap and keeps the turn', () => {
    const game = newGame()

    const swapped = swapRack(game)

    expect(swapped.players[0].rack).toHaveLength(5)
    expect(swapped.players[0].swapsLeft).toBe(SWAPS_PER_GAME - 1)
    expect(swapped.current).toBe(0)
    const allLetters = (state: GameState) =>
      [...state.bag, ...state.players.flatMap((p) => p.rack)].map((t) => t.letter).sort()
    expect(allLetters(swapped)).toEqual(allLetters(game))
  })

  it('is repeatable for the same seed', () => {
    expect(swapRack(newGame())).toEqual(swapRack(newGame()))
  })

  it('swaps only the tiles left in the rack and leaves placed tiles on the board', () => {
    let game = withRack(newGame(), 'HXYZW')
    game = placeTile(game, 1, 1, tileId(game, 'H'))

    const swapped = swapRack(game)

    expect(swapped.board[1][1]?.pending?.letter).toBe('H')
    expect(swapped.players[0].rack).toHaveLength(4)
    expect(swapped.players[0].swapsLeft).toBe(SWAPS_PER_GAME - 1)
    expect(swapped.bag.length + swapped.players[0].rack.length).toBe(game.bag.length + 4)
  })

  it('is not allowed with an empty rack', () => {
    const game = structuredClone(newGame())
    game.players[0].rack = []

    expect(() => swapRack(game)).toThrow(/No tiles in the rack/)
  })

  it('is limited per game', () => {
    let game = newGame()
    for (let i = 0; i < SWAPS_PER_GAME; i++) {
      game = swapRack(game)
    }

    expect(game.players[0].swapsLeft).toBe(0)
    expect(() => swapRack(game)).toThrow(/No swaps left/)
  })

  it('is not allowed when the bag is empty', () => {
    const game = structuredClone(newGame())
    game.bag = []

    expect(() => swapRack(game)).toThrow(/bag is empty/)
  })
})

describe('forfeit', () => {
  it('ends the game and the other player wins', () => {
    const game = forfeit(newGame(), 'opponent')

    expect(isFinished(game)).toBe(true)
    expect(getResult(game)).toEqual({ reason: 'forfeit', winner: 'you' })
  })

  it('stops any further moves', () => {
    const game = forfeit(withRack(newGame(), 'HXYZW'), 'you')

    expect(() => placeTile(game, 1, 1, 100)).toThrow(/game is over/)
    expect(() => passTurn(game)).toThrow(/game is over/)
  })
})

describe('getResult', () => {
  function fullBoard(scores: [number, number]): GameState {
    const game = structuredClone(newGame())
    for (const cell of game.board.flat()) {
      if (cell) cell.filledBy = 'you'
    }
    game.players[0].score = scores[0]
    game.players[1].score = scores[1]
    return game
  }

  it('is null while the game is going', () => {
    expect(getResult(newGame())).toBeNull()
  })

  it('names the higher score as the winner when the grid is full', () => {
    expect(getResult(fullBoard([8, 12]))).toEqual({ reason: 'complete', winner: 'opponent' })
  })

  it('is a draw when scores are equal', () => {
    expect(getResult(fullBoard([10, 10]))).toEqual({ reason: 'complete', winner: null })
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
