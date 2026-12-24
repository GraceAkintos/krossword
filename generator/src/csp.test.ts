import { describe, expect, it } from 'vitest'
import { buildIndex, fillSlots } from './csp.ts'
import { findSlots, type Pattern } from './pattern.ts'

const parse = (rows: string[]): Pattern => rows.map((row) => [...row].map((ch) => ch === '.'))

describe('fillSlots', () => {
  // 3x3 block: rows BAT / ORE / WED cross columns BOW / ARE / TED
  const square = findSlots(parse(['####', '#...', '#...', '#...']))

  it('fills crossing slots so shared squares match', () => {
    const answers = fillSlots(square, buildIndex(['BAT', 'ORE', 'WED', 'BOW', 'ARE', 'TED', 'CAT']))
    expect(answers).not.toBeNull()

    const letters = new Map<string, string>()
    square.forEach((slot, i) =>
      slot.cells.forEach(([r, c], p) => {
        const key = `${r},${c}`
        if (letters.has(key)) expect(letters.get(key)).toBe(answers![i][p])
        letters.set(key, answers![i][p])
      }),
    )
  })

  it('never uses the same word twice', () => {
    // The only fill would need TEN twice
    expect(fillSlots(square, buildIndex(['HAT', 'ORE', 'TEN', 'HOT', 'ARE']))).toBeNull()
  })

  it('returns null when no words fit', () => {
    expect(fillSlots(square, buildIndex(['CAT', 'DOG']))).toBeNull()
  })

  it('tries words in the order given', () => {
    const slots = findSlots(parse(['####', '#...']))
    expect(fillSlots(slots, buildIndex(['CAT', 'DOG']))).toEqual(['CAT'])
    expect(fillSlots(slots, buildIndex(['DOG', 'CAT']))).toEqual(['DOG'])
  })
})
