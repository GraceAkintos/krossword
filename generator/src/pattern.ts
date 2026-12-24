// The grid's shape: which squares hold letters and which hold clues.
// With straight arrows only, a word's clue sits in the square just before it,
// so the top row and the left column are always clue squares.
import type { Direction } from '../../web/src/game/types.ts'
import { shuffled, type Random } from './random.ts'

// pattern[row][col] is true for a letter square, false for a clue square
export type Pattern = boolean[][]

export interface Slot {
  direction: Direction
  clueRow: number
  clueCol: number
  cells: [row: number, col: number][]
}

export interface PatternOptions {
  width: number
  height: number
  // How many clue squares to place inside the grid (besides the top row and left column)
  innerClueSquares: number
  // Clue squares with no clue at all (shown as decorative blocks)
  maxBlocks: number
  // 2-letter words are scarce, so too many 2-letter slots make a grid unfillable
  maxTwoLetterSlots: number
  // Smallest distance between two clue squares in the same row or column
  minGap: number
  // Whether two clue squares may touch corner to corner
  allowDiagonal: boolean
  // Fewest letters between the top row/left column and an inner clue square. With 1, the edge
  // square before that single letter has nothing to clue and becomes a block.
  minLettersBefore: number
}

// Tuned by measuring fill success on 8x10 grids: denser grids (fewer clue squares) almost never fill
// with a ~16,000-word list, so this accepts a few decorative blocks along the edges instead.
export const DEFAULT_PATTERN_OPTIONS: PatternOptions = {
  width: 8,
  height: 10,
  innerClueSquares: 18,
  maxBlocks: 4,
  maxTwoLetterSlots: 6,
  minGap: 3,
  allowDiagonal: true,
  minLettersBefore: 1,
}

// Every run of 2+ letter squares is a word slot, clued from the square just before it.
export function findSlots(pattern: Pattern): Slot[] {
  const height = pattern.length
  const width = pattern[0].length
  const slots: Slot[] = []

  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      if (!pattern[row][col]) continue

      if (col > 0 && !pattern[row][col - 1]) {
        const cells: [number, number][] = []
        for (let c = col; c < width && pattern[row][c]; c++) cells.push([row, c])
        if (cells.length >= 2) slots.push({ direction: 'across', clueRow: row, clueCol: col - 1, cells })
      }
      if (row > 0 && !pattern[row - 1][col]) {
        const cells: [number, number][] = []
        for (let r = row; r < height && pattern[r][col]; r++) cells.push([r, col])
        if (cells.length >= 2) slots.push({ direction: 'down', clueRow: row - 1, clueCol: col, cells })
      }
    }
  }
  return slots
}

// Where inner clue squares may go, along one direction: after at least minLettersBefore letters,
// and with 2 letters after it unless it sits in the last row/column (then it only clues the
// other direction).
function allowedPositions(size: number, minLettersBefore: number): number[] {
  const positions: number[] = []
  for (let i = minLettersBefore + 1; i <= size - 3; i++) positions.push(i)
  positions.push(size - 1)
  return positions
}

// Places clue squares at random spots that follow the layout rules, then checks the result.
// Returns null if the result breaks the options' limits (the caller just tries again).
export function randomPattern(random: Random, options: PatternOptions = DEFAULT_PATTERN_OPTIONS): Pattern | null {
  const pattern: Pattern = Array.from({ length: options.height }, (_, row) =>
    Array.from({ length: options.width }, (_, col) => row > 0 && col > 0),
  )

  const lastRow = options.height - 1
  const lastCol = options.width - 1
  const candidates = allowedPositions(options.height, options.minLettersBefore)
    .flatMap((row) =>
      allowedPositions(options.width, options.minLettersBefore).map((col): [number, number] => [row, col]),
    )
    // The bottom-right corner would have nothing to clue
    .filter(([row, col]) => !(row === lastRow && col === lastCol))
  const placed: [number, number][] = []

  for (const [row, col] of shuffled(candidates, random)) {
    if (placed.length >= options.innerClueSquares) break
    // Keep clue squares apart in the same row or column, so the words between them aren't
    // too short; and never side by side
    const tooClose = placed.some(
      ([r, c]) =>
        (r === row && Math.abs(c - col) < options.minGap) ||
        (c === col && Math.abs(r - row) < options.minGap) ||
        (!options.allowDiagonal && Math.abs(r - row) <= 1 && Math.abs(c - col) <= 1),
    )
    if (tooClose) continue
    pattern[row][col] = false
    placed.push([row, col])
  }

  return isAcceptable(pattern, options) ? pattern : null
}

export function isAcceptable(pattern: Pattern, options: PatternOptions): boolean {
  const slots = findSlots(pattern)

  // Every letter square must belong to at least one word
  const covered = new Set(slots.flatMap((slot) => slot.cells.map(([r, c]) => `${r},${c}`)))
  const allCovered = pattern.every((cells, row) =>
    cells.every((isLetter, col) => !isLetter || covered.has(`${row},${col}`)),
  )
  if (!allCovered) return false

  if (slots.filter((slot) => slot.cells.length === 2).length > options.maxTwoLetterSlots) return false

  const cluedSquares = new Set(slots.map((slot) => `${slot.clueRow},${slot.clueCol}`))
  let blocks = 0
  pattern.forEach((cells, row) =>
    cells.forEach((isLetter, col) => {
      // The top-left corner can never hold a clue, so it doesn't count
      if (!isLetter && !(row === 0 && col === 0) && !cluedSquares.has(`${row},${col}`)) blocks++
    }),
  )
  return blocks <= options.maxBlocks
}
