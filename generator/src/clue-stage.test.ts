// Tests for the Claude clue stage. None of these call the API.
import { readFileSync } from 'node:fs'
import type Anthropic from '@anthropic-ai/sdk'
import { describe, expect, it } from 'vitest'
import type { ClueBank } from './clue-bank.ts'
import {
  CLUE_MODEL,
  failedChecks,
  isApproved,
  judgeRequest,
  parseReply,
  repairRequest,
  Verdict,
  WrittenClue,
  writerRequest,
} from './clue-prompts.ts'
import { checkClue, cleanText, looksLikeAbbreviation } from './clues.ts'
import { generatePuzzle } from './generate.ts'
import type { WordEntry } from './wordnet.ts'
import { levelAnswers, pickWords } from './write-clues.ts'

const entries: WordEntry[] = JSON.parse(readFileSync(new URL('../data/words.json', import.meta.url), 'utf8'))

const hat: WordEntry = {
  word: 'HAT',
  senses: 4,
  definitions: ['headdress that protects the head from bad weather', 'an informal term for a person\'s role'],
  synonyms: ['CHAPEAU', 'LID'],
}

function message(text: string, stop_reason: Anthropic.Messages.StopReason = 'end_turn') {
  return { stop_reason, content: [{ type: 'text', text }] } as unknown as Anthropic.Messages.Message
}

describe('checkClue', () => {
  it('passes a clue and hint that fit and keep the answer hidden', () => {
    expect(checkClue('HAT', 'Top it off', 'A bowler is one of these, named after its maker.')).toEqual([])
  })

  it('reports long clues, short hints and giveaways', () => {
    expect(checkClue('HAT', 'A very long clue that will not fit', 'A hatter makes these things.')).toEqual([
      'clue is over 18 characters',
      'hint gives the answer away',
    ])
    expect(checkClue('HAT', 'Lid', 'Short')).toEqual(['hint is too short'])
    expect(checkClue('HAT', 'Lid', 'You wear it on your head.</br>')).toEqual(['contains markup'])
  })
})

describe('cleanText', () => {
  it('strips junk tacked onto the end of a reply', () => {
    expect(cleanText('You turn a key in it.}')).toBe('You turn a key in it.')
    expect(cleanText('Hosts send these to guests.](...)')).toBe('Hosts send these to guests.')
    expect(cleanText('Gardeners plant bulbs.</br>')).toBe('Gardeners plant bulbs.')
    expect(cleanText('Sheep\'s coat')).toBe('Sheep\'s coat')
  })

  it('drops a closing quote or bracket with nothing to match it', () => {
    expect(cleanText('It could be called this.”')).toBe('It could be called this.')
    expect(cleanText('Described as this.)')).toBe('Described as this.')
    expect(cleanText('Say "cheese" for photos')).toBe('Say "cheese" for photos')
    expect(cleanText('Sold in tins (or jars)')).toBe('Sold in tins (or jars)')
    expect(cleanText('The players\' favourite')).toBe('The players\' favourite')
  })
})

describe('looksLikeAbbreviation', () => {
  it('spots words WordNet only knows as abbreviations', () => {
    expect(looksLikeAbbreviation({ ...hat, definitions: ['abbreviation for amplitude modulation'] })).toBe(true)
    expect(looksLikeAbbreviation(hat)).toBe(false)
  })
})

describe('requests', () => {
  it('asks Haiku for structured output, with the WordNet definitions in the prompt', () => {
    const request = writerRequest(hat)
    expect(request.model).toBe(CLUE_MODEL)
    expect(request.output_config?.format?.type).toBe('json_schema')
    expect(JSON.stringify(request.messages)).toContain('headdress that protects the head')
    // The SDK's parse() helper must not end up in the request body
    expect(JSON.stringify(request.output_config)).not.toContain('parse')
  })

  it('gives the judge the clue and hint to check', () => {
    const written = { familiar: true, definition: 1, clue: 'Top it off', hint: 'Bowlers are one kind.' }
    expect(JSON.stringify(judgeRequest(hat, written).messages)).toContain('Clue: Top it off')
  })
})

describe('repairRequest', () => {
  it('shows Haiku its previous reply and what was wrong with it', () => {
    const previous = { familiar: true, definition: 1, clue: 'Hatter item', hint: 'Hats keep heads warm.' }
    const request = repairRequest(hat, previous, ['hint gives the answer away'])
    expect(request.messages).toHaveLength(3)
    expect(request.messages[1]).toEqual({ role: 'assistant', content: JSON.stringify(previous) })
    expect(JSON.stringify(request.messages[2])).toContain('hint gives the answer away')
  })
})

describe('isApproved', () => {
  const good = { reason: 'ok', accurate: true, names_answer: false, common_meaning: true, consistent: true }
  it('needs every check to pass', () => {
    expect(isApproved(good)).toBe(true)
    expect(isApproved({ ...good, common_meaning: false })).toBe(false)
    expect(isApproved({ ...good, names_answer: true })).toBe(false)
  })
})

describe('parseReply', () => {
  it('reads a reply that matches the schema', () => {
    const reply = parseReply(
      message('{"familiar":true,"definition":1,"clue":"Lid","hint":"Bowlers are one kind."}'),
      WrittenClue,
    )
    expect(reply.clue).toBe('Lid')
  })

  it('throws on a reply that was cut off or has the wrong shape', () => {
    expect(() => parseReply(message('{"accurate":true}', 'max_tokens'), Verdict)).toThrow('stopped early')
    expect(() => parseReply(message('{"accurate":true}'), Verdict)).toThrow()
  })
})

describe('pickWords', () => {
  it('skips words already in the bank and sets abbreviations aside', () => {
    const first = pickWords(entries, {}, 20, 1)
    expect(first.words).toHaveLength(20)

    const bank: ClueBank = { [first.words[0]]: { status: 'rejected', reason: 'test', model: 'test' } }
    const second = pickWords(entries, bank, 20, 1)
    expect(second.words).not.toContain(first.words[0])
    for (const word of second.abbreviations) expect(second.words).not.toContain(word)
  })
})

describe('generatePuzzle with a clue bank', () => {
  const plain = generatePuzzle(entries, 2)!.puzzle
  const clues = plain.clueCells.flatMap((cell) => cell.clues)

  it('uses approved clues and hints from the bank', () => {
    const word = clues[0].answer
    const bank: ClueBank = { [word]: { status: 'approved', clue: 'Bank clue', hint: 'Bank hint.', model: 'test' } }
    const withBank = generatePuzzle(entries, 2, bank)!.puzzle
    const clue = withBank.clueCells.flatMap((cell) => cell.clues).find((c) => c.answer === word)
    expect(clue).toMatchObject({ text: 'Bank clue', hint: 'Bank hint.' })
  })

  it('keeps rejected words out of the grid', () => {
    const bank: ClueBank = Object.fromEntries(
      clues.map((c) => [c.answer, { status: 'rejected', reason: 'test', model: 'test' }]),
    )
    const answers = generatePuzzle(entries, 2, bank)!.puzzle.clueCells.flatMap((cell) => cell.clues.map((c) => c.answer))
    for (const answer of answers) expect(bank[answer]).toBeUndefined()
  })
})

describe('clueing the shipped levels', () => {
  it('lists every level answer once, earliest levels first', () => {
    const answers = levelAnswers()
    expect(new Set(answers).size).toBe(answers.length)
    expect(answers.length).toBeGreaterThan(200)
    expect(answers.every((a) => /^[A-Z]+$/.test(a))).toBe(true)
  })

  it('picks only the given words, in order, skipping clued ones', () => {
    const entries = [
      { word: 'TREE', senses: 8, definitions: ['a tall plant'], synonyms: [] },
      { word: 'SUN', senses: 12, definitions: ['the star we orbit'], synonyms: [] },
      { word: 'MOON', senses: 6, definitions: ['earth satellite'], synonyms: [] },
    ]
    const bank = { SUN: { status: 'approved' as const, clue: 'Daytime star', hint: 'h', model: 'm' } }
    expect(pickWords(entries, bank, 10, 1, ['MOON', 'SUN', 'TREE', 'NOTAWORD']).words).toEqual(['MOON', 'TREE'])
  })
})

describe('judge rejections', () => {
  it('say which checks failed', () => {
    const verdict = { reason: 'r', accurate: true, names_answer: true, common_meaning: false, consistent: true }
    expect(failedChecks(verdict)).toEqual(['names the answer', 'uncommon meaning'])
    expect(failedChecks({ ...verdict, names_answer: false, common_meaning: true })).toEqual([])
  })
})
