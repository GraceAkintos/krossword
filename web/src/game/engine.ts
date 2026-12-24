import { buildGrid } from './grid'
import type { Puzzle } from './types'

export interface Tile {
  id: number
  letter: string
}

export interface LetterCell {
  solution: string
  filledBy: string | null
  pending: Tile | null
}

// null = a clue cell
export type BoardCell = LetterCell | null

export interface Player {
  id: string
  score: number
  rack: Tile[]
}

export interface Word {
  answer: string
  cells: [row: number, col: number][]
}

export interface GameState {
  board: BoardCell[][]
  words: Word[]
  bag: Tile[]
  players: Player[]
  current: number
  rackSize: number
}

export interface TurnResult {
  correct: number
  wrong: number
  completedWords: string[]
  points: number
}

export function createGame(
  puzzle: Puzzle,
  playerIds: string[],
  seed: number,
  rackSize = 5,
): GameState {
  const board: BoardCell[][] = buildGrid(puzzle).map((cells) =>
    cells.map((cell) =>
      cell.kind === 'letter' ? { solution: cell.solution, filledBy: null, pending: null } : null,
    ),
  )

  const letters = [
    ...board.flat().flatMap((cell) => (cell ? [cell.solution] : [])),
    ...puzzle.decoys,
  ]
  const bag = shuffle(
    letters.map((letter, id) => ({ id, letter })),
    seed,
  )
  const players = playerIds.map((id) => ({ id, score: 0, rack: bag.splice(0, rackSize) }))

  return { board, words: findWords(puzzle), bag, players, current: 0, rackSize }
}

export function placeTile(state: GameState, row: number, col: number, tileId: number): GameState {
  const next = structuredClone(state)
  const cell = next.board[row]?.[col]
  if (!cell) {
    throw new Error(`(${row},${col}) is not a letter cell`)
  }
  if (cell.filledBy !== null || cell.pending !== null) {
    throw new Error(`(${row},${col}) is already taken`)
  }

  const rack = next.players[next.current].rack
  const index = rack.findIndex((tile) => tile.id === tileId)
  if (index === -1) {
    throw new Error(`Tile ${tileId} is not in the current player's rack`)
  }

  cell.pending = rack.splice(index, 1)[0]
  return next
}

export function returnTile(state: GameState, row: number, col: number): GameState {
  const next = structuredClone(state)
  const cell = next.board[row]?.[col]
  if (!cell?.pending) {
    throw new Error(`No pending tile at (${row},${col})`)
  }

  next.players[next.current].rack.push(cell.pending)
  cell.pending = null
  return next
}

export function hasPendingTiles(state: GameState): boolean {
  return state.board.some((cells) => cells.some((cell) => cell?.pending))
}

export function submitTurn(state: GameState): { state: GameState; result: TurnResult } {
  if (!hasPendingTiles(state)) {
    throw new Error('Place at least one tile before submitting')
  }

  const next = structuredClone(state)
  const player = next.players[next.current]
  const placedNow = new Set<string>()
  let correct = 0
  let wrong = 0

  next.board.forEach((cells, row) =>
    cells.forEach((cell, col) => {
      if (!cell?.pending) return

      if (cell.pending.letter === cell.solution) {
        cell.filledBy = player.id
        placedNow.add(`${row},${col}`)
        correct++
      } else {
        player.rack.push(cell.pending)
        wrong++
      }
      cell.pending = null
    }),
  )

  const completedWords = next.words
    .filter(
      (word) =>
        word.cells.some(([row, col]) => placedNow.has(`${row},${col}`)) &&
        word.cells.every(([row, col]) => isFilled(next.board[row][col])),
    )
    .map((word) => word.answer)

  const bonus = completedWords.reduce((sum, answer) => sum + answer.length, 0)
  const points = correct + bonus
  player.score += points

  refillRack(next, player)
  next.current = (next.current + 1) % next.players.length
  return { state: next, result: { correct, wrong, completedWords, points } }
}

export function passTurn(state: GameState): GameState {
  const next = structuredClone(state)
  const rack = next.players[next.current].rack

  for (const cell of next.board.flat()) {
    if (cell?.pending) {
      rack.push(cell.pending)
      cell.pending = null
    }
  }

  next.current = (next.current + 1) % next.players.length
  return next
}

export function isFinished(state: GameState): boolean {
  return state.board.every((cells) => cells.every((cell) => cell === null || isFilled(cell)))
}

function isFilled(cell: BoardCell): boolean {
  return cell !== null && cell.filledBy !== null
}

function refillRack(state: GameState, player: Player): void {
  const missing = Math.max(0, state.rackSize - player.rack.length)
  player.rack.push(...state.bag.splice(0, missing))
}

function findWords(puzzle: Puzzle): Word[] {
  return puzzle.clueCells.flatMap((clueCell) =>
    clueCell.clues.map((clue) => {
      const [dRow, dCol] = clue.direction === 'across' ? [0, 1] : [1, 0]
      const cells = Array.from(
        clue.answer,
        (_, i): [number, number] => [clueCell.row + dRow * (i + 1), clueCell.col + dCol * (i + 1)],
      )
      return { answer: clue.answer, cells }
    }),
  )
}

// Fisher–Yates shuffle with a seeded random number generator (mulberry32),
// so the same seed always gives the same bag.
function shuffle<T>(items: T[], seed: number): T[] {
  const result = [...items]
  const random = mulberry32(seed)
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function mulberry32(seed: number): () => number {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
