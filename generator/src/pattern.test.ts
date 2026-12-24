import { describe, expect, it } from 'vitest'
import { DEFAULT_PATTERN_OPTIONS, findSlots, randomPattern, type Pattern } from './pattern.ts'
import { createRandom } from './random.ts'

const parse = (rows: string[]): Pattern => rows.map((row) => [...row].map((ch) => ch === '.'))

describe('findSlots', () => {
  it('finds every run of 2+ letters, clued from the square before it', () => {
    const slots = findSlots(parse(['####', '#..#', '#...']))

    expect(slots).toEqual([
      { direction: 'across', clueRow: 1, clueCol: 0, cells: [[1, 1], [1, 2]] },
      { direction: 'down', clueRow: 0, clueCol: 1, cells: [[1, 1], [2, 1]] },
      { direction: 'down', clueRow: 0, clueCol: 2, cells: [[1, 2], [2, 2]] },
      { direction: 'across', clueRow: 2, clueCol: 0, cells: [[2, 1], [2, 2], [2, 3]] },
    ])
  })
})

describe('randomPattern', () => {
  const random = createRandom(1)
  // Most random layouts get rejected (that's expected: the generator just tries again)
  const patterns = Array.from({ length: 1000 }, () => randomPattern(random)).filter((p) => p !== null)

  it('produces usable patterns', () => {
    expect(patterns.length).toBeGreaterThan(5)
  })

  it('keeps the top row and left column as clue squares', () => {
    for (const pattern of patterns) {
      expect(pattern[0].every((isLetter) => !isLetter)).toBe(true)
      expect(pattern.every((cells) => !cells[0])).toBe(true)
    }
  })

  it('puts every letter square in at least one word, within the limits', () => {
    for (const pattern of patterns) {
      const slots = findSlots(pattern)
      const covered = new Set(slots.flatMap((s) => s.cells.map(([r, c]) => `${r},${c}`)))
      pattern.forEach((cells, r) =>
        cells.forEach((isLetter, c) => {
          if (isLetter) expect(covered.has(`${r},${c}`)).toBe(true)
        }),
      )
      expect(slots.filter((s) => s.cells.length === 2).length).toBeLessThanOrEqual(
        DEFAULT_PATTERN_OPTIONS.maxTwoLetterSlots,
      )
    }
  })
})
