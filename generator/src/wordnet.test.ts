import { describe, expect, it } from 'vitest'
import { extractWords } from './wordnet.ts'

const entries = {
  hat: { n: { sense: [{ synset: 's1' }, { synset: 's2' }] } },
  lid: { n: { sense: [{ synset: 's1' }, { synset: 's3' }] } },
  rare: { a: { sense: [{ synset: 's4' }] } },
  Paris: { n: { sense: [{ synset: 's5' }, { synset: 's6' }] } },
  'top hat': { n: { sense: [{ synset: 's7' }, { synset: 's8' }] } },
}
const synsets = {
  s1: { definition: ['headdress that protects the head'], members: ['hat', 'chapeau', 'lid'] },
  s2: { definition: ['an informal term for a person’s role'] },
  s3: { definition: ['a movable cover for a container'] },
  s4: { definition: ['not often found'] },
}

describe('extractWords', () => {
  const words = extractWords(entries, synsets)

  it('keeps plain words with 2+ meanings, in capitals', () => {
    expect(words.map((w) => w.word)).toEqual(['HAT', 'LID'])
  })

  it('collects definitions and synonyms', () => {
    expect(words[0]).toEqual({
      word: 'HAT',
      senses: 2,
      definitions: ['headdress that protects the head', 'an informal term for a person’s role'],
      synonyms: ['CHAPEAU', 'LID'],
    })
  })
})
