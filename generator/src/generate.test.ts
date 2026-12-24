import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildGrid } from '../../web/src/game/grid.ts'
import { MAX_CLUE_LENGTH } from './clues.ts'
import { generatePuzzle } from './generate.ts'
import type { WordEntry } from './wordnet.ts'

const entries: WordEntry[] = JSON.parse(readFileSync(new URL('../data/words.json', import.meta.url), 'utf8'))

describe('generatePuzzle (with the real word list)', () => {
  const result = generatePuzzle(entries, 2)

  it('makes a valid 8x10 puzzle the game can load', () => {
    expect(result).not.toBeNull()
    const { puzzle } = result!
    expect([puzzle.width, puzzle.height]).toEqual([8, 10])
    expect(() => buildGrid(puzzle)).not.toThrow()
  })

  it('uses each word once, with clues that fit', () => {
    const clues = result!.puzzle.clueCells.flatMap((cell) => cell.clues)
    const answers = clues.map((clue) => clue.answer)

    expect(new Set(answers).size).toBe(answers.length)
    for (const clue of clues) expect(clue.text.length).toBeLessThanOrEqual(MAX_CLUE_LENGTH)
  })

  it('makes the same puzzle for the same seed', () => {
    expect(generatePuzzle(entries, 2)).toEqual(result)
  })
})
