import { describe, expect, it } from 'vitest'
import { buildGrid } from './grid'
import { samplePuzzle } from './samplePuzzle'
import type { Puzzle } from './types'

describe('buildGrid', () => {
  it('builds the sample puzzle', () => {
    const grid = buildGrid(samplePuzzle)

    expect(grid).toHaveLength(4)
    expect(grid[0][0].kind).toBe('clue')
    expect(grid[1][1]).toEqual({ kind: 'letter', solution: 'H' })
    expect(grid[3][3]).toEqual({ kind: 'letter', solution: 'N' })
  })

  it('rejects answers that clash', () => {
    const puzzle: Puzzle = {
      ...samplePuzzle,
      clueCells: samplePuzzle.clueCells.map((cell) =>
        cell.row === 1 && cell.col === 0
          ? { ...cell, clues: [{ text: 'Feline', answer: 'CAT', direction: 'across' }] }
          : cell,
      ),
    }

    expect(() => buildGrid(puzzle)).toThrow(/clashes/)
  })

  it('rejects answers that run off the grid', () => {
    const puzzle: Puzzle = {
      ...samplePuzzle,
      clueCells: [
        ...samplePuzzle.clueCells.filter((cell) => !(cell.row === 1 && cell.col === 0)),
        { row: 1, col: 0, clues: [{ text: 'Too long', answer: 'HATS', direction: 'across' }] },
      ],
    }

    expect(() => buildGrid(puzzle)).toThrow(/off the grid/)
  })

  it('rejects cells that are not covered', () => {
    const puzzle: Puzzle = {
      ...samplePuzzle,
      clueCells: samplePuzzle.clueCells.filter((cell) => !(cell.row === 3 && cell.col === 0)),
    }

    expect(() => buildGrid(puzzle)).toThrow(/not covered/)
  })
})