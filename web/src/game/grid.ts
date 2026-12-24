import type { Clue, Puzzle } from './types'

export type Cell =
  | { kind: 'clue'; clues: Clue[] }
  | { kind: 'letter'; solution: string }

export function buildGrid(puzzle: Puzzle): Cell[][] {
  const grid: (Cell | null)[][] = Array.from({ length: puzzle.height }, () =>
    Array.from({ length: puzzle.width }, () => null),
  )

  for (const cell of puzzle.clueCells) {
    if (!inBounds(puzzle, cell.row, cell.col)) {
      throw new Error(`Clue cell (${cell.row},${cell.col}) is outside the grid`)
    }
    grid[cell.row][cell.col] = { kind: 'clue', clues: cell.clues }
  }

  for (const cell of puzzle.clueCells) {
    for (const clue of cell.clues) {
      if (!/^[A-Z]+$/.test(clue.answer)) {
        throw new Error(`"${clue.answer}" must be capital letters A-Z only`)
      }
      const [dRow, dCol] = clue.direction === 'across' ? [0, 1] : [1, 0]

      for (let i = 0; i < clue.answer.length; i++) {
        const row = cell.row + dRow * (i + 1)
        const col = cell.col + dCol * (i + 1)
        const letter = clue.answer[i]

        if (!inBounds(puzzle, row, col)) {
          throw new Error(`"${clue.answer}" runs off the grid`)
        }
        const existing = grid[row][col]
        if (existing?.kind === 'clue') {
          throw new Error(`"${clue.answer}" runs into a clue cell at (${row},${col})`)
        }
        if (existing?.kind === 'letter' && existing.solution !== letter) {
          throw new Error(
            `"${clue.answer}" clashes at (${row},${col}): ${existing.solution} vs ${letter}`,
          )
        }
        grid[row][col] = { kind: 'letter', solution: letter }
      }

      const endRow = cell.row + dRow * (clue.answer.length + 1)
      const endCol = cell.col + dCol * (clue.answer.length + 1)
      if (inBounds(puzzle, endRow, endCol) && grid[endRow][endCol]?.kind !== 'clue') {
        throw new Error(`"${clue.answer}" must end at the edge or a clue cell`)
      }
    }
  }

  return grid.map((cells, row) =>
    cells.map((cell, col) => {
      if (cell === null) {
        throw new Error(`Cell (${row},${col}) is not covered by any answer`)
      }
      return cell
    }),
  )
}

function inBounds(puzzle: Puzzle, row: number, col: number): boolean {
  return row >= 0 && row < puzzle.height && col >= 0 && col < puzzle.width
}