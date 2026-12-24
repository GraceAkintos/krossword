import { describe, expect, it } from 'vitest'
import { isGiveaway, MAX_CLUE_LENGTH, placeholderClue, placeholderHint } from './clues.ts'
import type { WordEntry } from './wordnet.ts'

describe('isGiveaway', () => {
  it('catches clues that contain the answer or a form of it', () => {
    expect(isGiveaway("Singer's job", 'SING')).toBe(true)
    expect(isGiveaway('A hat rack', 'HAT')).toBe(true)
    expect(isGiveaway('Hatter', 'HAT')).toBe(true)
    expect(isGiveaway('Teacher of kids', 'TEACHING')).toBe(true)
  })

  it('allows clues that only share a few letters', () => {
    expect(isGiveaway('Chapeau', 'HAT')).toBe(false)
    expect(isGiveaway('Not off', 'ON')).toBe(false)
    expect(isGiveaway('Inside', 'ON')).toBe(false)
    expect(isGiveaway('Not that one', 'HAT')).toBe(false)
  })
})

describe('placeholder clues', () => {
  const entry = (overrides: Partial<WordEntry>): WordEntry => ({
    word: 'HAT',
    senses: 2,
    definitions: ['headdress that protects the head; has a brim'],
    synonyms: [],
    ...overrides,
  })

  it('prefers a synonym', () => {
    expect(placeholderClue(entry({ synonyms: ['HATTER', 'CHAPEAU'] }))).toBe('Chapeau')
  })

  it('falls back to a shortened definition that fits the clue square', () => {
    const clue = placeholderClue(entry({}))!
    expect(clue.length).toBeLessThanOrEqual(MAX_CLUE_LENGTH)
    expect(clue.startsWith('Headdress')).toBe(true)
  })

  it('gives up when every option gives the answer away', () => {
    expect(placeholderClue(entry({ definitions: ['a hat'], synonyms: ['HATS'] }))).toBeNull()
  })

  it('skips hints that give the answer away', () => {
    expect(placeholderHint(entry({ definitions: ['a hat', 'a brimmed headdress'] }))).toBe('A brimmed headdress.')
  })
})
