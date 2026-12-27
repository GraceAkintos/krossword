import { buildGrid } from './grid'
import type { Direction, Puzzle } from './types'

export interface Tile {
  id: number
  // A capital letter A-Z, or JOKER
  letter: string
}

// The joker (wildcard) tile always counts as the correct letter.
export const JOKER = '*'
export const JOKERS_PER_GAME = 1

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
  swapsLeft: number
  // Clue keys (see clueKey) whose trivia hint this player has revealed. Hints are paid for from the
  // player's own wallet, so each player only sees their own.
  revealedHints: string[]
}

export interface Word {
  // Identifies the word's clue, e.g. "0,2,down"
  key: string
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
  seed: number
  forfeitedBy: string | null
}

export interface GameResult {
  reason: 'complete' | 'forfeit'
  // null = a draw
  winner: string | null
}

export const SWAPS_PER_GAME = 3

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
    ...Array.from({ length: JOKERS_PER_GAME }, () => JOKER),
  ]
  const state: GameState = {
    board,
    words: findWords(puzzle),
    bag: letters.map((letter, id) => ({ id, letter })),
    players: [],
    current: 0,
    rackSize,
    seed,
    forfeitedBy: null,
  }
  shuffleBag(state)
  state.players = playerIds.map((id) => ({
    id,
    score: 0,
    rack: state.bag.splice(0, rackSize),
    swapsLeft: SWAPS_PER_GAME,
    revealedHints: [],
  }))

  return state
}

export function placeTile(state: GameState, row: number, col: number, tileId: number): GameState {
  assertPlaying(state)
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
  assertPlaying(state)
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
  assertPlaying(state)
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

      if (cell.pending.letter === cell.solution || cell.pending.letter === JOKER) {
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

// Brings every pending tile back to the current player's rack. The turn continues.
export function recallTiles(state: GameState): GameState {
  assertPlaying(state)
  const next = structuredClone(state)
  const rack = next.players[next.current].rack

  for (const cell of next.board.flat()) {
    if (cell?.pending) {
      rack.push(cell.pending)
      cell.pending = null
    }
  }
  return next
}

// Swaps the tiles still in the rack for new ones from the bag: they go back in the bag, it's
// shuffled, and the same number are drawn. Tiles already placed on the board stay there.
// The turn continues.
export function swapRack(state: GameState): GameState {
  assertPlaying(state)
  const player = state.players[state.current]
  if (player.rack.length === 0) {
    throw new Error('No tiles in the rack to swap')
  }
  if (player.swapsLeft <= 0) {
    throw new Error('No swaps left')
  }
  if (state.bag.length === 0) {
    throw new Error('The bag is empty')
  }

  const next = structuredClone(state)
  const nextPlayer = next.players[next.current]
  const count = nextPlayer.rack.length
  next.bag.push(...nextPlayer.rack.splice(0))
  shuffleBag(next)
  nextPlayer.rack = next.bag.splice(0, count)
  nextPlayer.swapsLeft--
  return next
}

// Reveals the trivia hint for a clue to the current player. Spending a hint from the wallet is the
// caller's job, so the engine stays free of storage. The turn continues.
export function revealHint(state: GameState, key: string): GameState {
  assertPlaying(state)
  const word = state.words.find((w) => w.key === key)
  if (!word) {
    throw new Error(`No clue ${key}`)
  }
  if (word.cells.every(([row, col]) => isFilled(state.board[row][col]))) {
    throw new Error('That word is already complete')
  }
  if (isHintRevealed(state, key)) {
    throw new Error('That hint is already revealed')
  }

  const next = structuredClone(state)
  next.players[next.current].revealedHints.push(key)
  return next
}

export function isHintRevealed(state: GameState, key: string): boolean {
  return state.players[state.current].revealedHints.includes(key)
}

export function clueKey(row: number, col: number, direction: Direction): string {
  return `${row},${col},${direction}`
}

export function passTurn(state: GameState): GameState {
  const next = recallTiles(state)
  next.current = (next.current + 1) % next.players.length
  return next
}

// A player can give up at any time, even on the other player's turn.
export function forfeit(state: GameState, playerId: string): GameState {
  assertPlaying(state)
  if (!state.players.some((p) => p.id === playerId)) {
    throw new Error(`Unknown player ${playerId}`)
  }
  const next = recallTiles(state)
  next.forfeitedBy = playerId
  return next
}

export function isGridFull(state: GameState): boolean {
  return state.board.every((cells) => cells.every((cell) => cell === null || isFilled(cell)))
}

export function isFinished(state: GameState): boolean {
  return state.forfeitedBy !== null || isGridFull(state)
}

// Who won and why, or null while the game is still going.
export function getResult(state: GameState): GameResult | null {
  if (state.forfeitedBy !== null) {
    const winner = state.players.find((p) => p.id !== state.forfeitedBy)
    return { reason: 'forfeit', winner: winner?.id ?? null }
  }
  if (!isGridFull(state)) {
    return null
  }

  const best = Math.max(...state.players.map((p) => p.score))
  const leaders = state.players.filter((p) => p.score === best)
  return { reason: 'complete', winner: leaders.length === 1 ? leaders[0].id : null }
}

function assertPlaying(state: GameState): void {
  if (isFinished(state)) {
    throw new Error('The game is over')
  }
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
      return { key: clueKey(clueCell.row, clueCell.col, clue.direction), answer: clue.answer, cells }
    }),
  )
}

// Fisher–Yates shuffle of the bag with a seeded random number generator (mulberry32),
// so the same seed always gives the same order. The seed then moves on, so the next
// shuffle (after a swap) is different but still repeatable.
function shuffleBag(state: GameState): void {
  const random = mulberry32(state.seed)
  const bag = state.bag
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[bag[i], bag[j]] = [bag[j], bag[i]]
  }
  state.seed = Math.floor(random() * 2 ** 32)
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
