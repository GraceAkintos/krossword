import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Puzzle } from '../../web/src/game/types.ts'
import { capReached, difficultyScore, toLevel } from './build-levels.ts'
import type { ClueBank } from './clue-bank.ts'
import { preferenceOrder } from './generate.ts'
import { PICTURE_WORDS, pictureFor } from './pictures.ts'
import { createRandom } from './random.ts'
import type { WordEntry } from './wordnet.ts'

function entry(word: string, senses: number): WordEntry {
  return { word, senses, definitions: [`a ${word.toLowerCase()}`], synonyms: [] }
}

function puzzleWith(answers: string[]): Puzzle {
  return {
    id: 'p',
    width: 8,
    height: 10,
    decoys: [],
    clueCells: [{ row: 0, col: 0, clues: answers.map((answer) => ({ text: answer, answer, direction: 'right' })) }],
  } as unknown as Puzzle
}

const approved = (clue: string) => ({ status: 'approved' as const, clue, hint: 'h', model: 'm' })

describe('difficulty', () => {
  const byWord = new Map([entry('SUN', 12), entry('ISOLATE', 2), entry('TREE', 8)].map((e) => [e.word, e]))

  it('rates common short words easier than rare long ones', () => {
    const easy = difficultyScore(puzzleWith(['SUN', 'TREE']), byWord, {})
    const hard = difficultyScore(puzzleWith(['ISOLATE']), byWord, {})
    expect(easy).toBeLessThan(hard)
    expect(easy).toBeGreaterThanOrEqual(0)
    expect(hard).toBeLessThanOrEqual(1)
  })

  it('reviewed clues make a puzzle easier', () => {
    const bank: ClueBank = { SUN: approved('Daytime star'), TREE: approved('Oak or elm') }
    expect(difficultyScore(puzzleWith(['SUN', 'TREE']), byWord, bank)).toBeLessThan(
      difficultyScore(puzzleWith(['SUN', 'TREE']), byWord, {}),
    )
  })

  it('spreads ranks over 1 to 5 stars and counts clue sources', () => {
    const bank: ClueBank = { SUN: approved('Daytime star') }
    const stars = Array.from({ length: 20 }, (_, rank) => toLevel(puzzleWith(['SUN']), rank, 20, bank).difficulty)
    expect(stars[0]).toBe(1)
    expect(stars[19]).toBe(5)
    expect([...stars].sort((a, b) => a - b)).toEqual(stars)
    expect(toLevel(puzzleWith(['SUN', 'TREE']), 0, 20, bank).clueSource).toEqual({ reviewed: 1, placeholder: 1 })
  })
})

describe('repeat cap', () => {
  it('stops longer words after 8 levels but never two-letter words', () => {
    const uses = new Map([['EGO', 8], ['TREE', 7], ['IN', 50]])
    expect(capReached('EGO', uses)).toBe(true)
    expect(capReached('TREE', uses)).toBe(false)
    expect(capReached('IN', uses)).toBe(false)
  })
})

describe('word preference', () => {
  it('puts boosted words first and demoted words last', () => {
    const entries = [entry('AAA', 10), entry('BBB', 1), entry('CCC', 4), entry('DDD', 10)]
    const order = preferenceOrder(entries, createRandom(3), new Set(['BBB']), new Set(['DDD']))
    expect(order[0]).toBe('BBB')
    expect(order.at(-1)).toBe('DDD')
    expect(order.indexOf('AAA')).toBeLessThan(order.indexOf('CCC'))
  })

  it('tries words with reviewed clues before equally familiar ones', () => {
    const entries = [entry('AAA', 4), entry('BBB', 4), entry('CCC', 4), entry('DDD', 10)]
    for (let seed = 1; seed <= 5; seed++) {
      const order = preferenceOrder(entries, createRandom(seed), new Set(), new Set(), new Set(['CCC']))
      expect(order.slice(0, 2)).toEqual(['DDD', 'CCC'])
    }
  })
})

describe('picture clues', () => {
  it('maps picture words to illustration ids', () => {
    expect(pictureFor('SUN')).toBe('sun')
    expect(pictureFor('ISOLATE')).toBeUndefined()
  })

  it('every picture word has artwork in the game', () => {
    const art = readFileSync(new URL('../../web/src/art/pictureArt.tsx', import.meta.url), 'utf8')
    for (const word of PICTURE_WORDS) expect(art).toMatch(new RegExp(`\\n  ${word.toLowerCase()}: `))
  })
})
