// Placeholder clues made from WordNet, plus checks that every clue (placeholder or AI-written) must pass.
import type { WordEntry } from './wordnet.ts'

// Clue squares are small: about two short lines of text on an 8-column grid
export const MAX_CLUE_LENGTH = 18

// True if the clue gives the answer away, e.g. SING clued as "Singer's job"
export function isGiveaway(clue: string, answer: string): boolean {
  const target = answer.toUpperCase()
  const clueWords = clue.toUpperCase().match(/[A-Z]+/g) ?? []

  return clueWords.some((word) => {
    if (target.length <= 2) return word === target
    // Short answers hide inside unrelated words (HAT in "that"), so only count words that start
    // with the answer plus a short ending, like HATS or HATTER
    if (target.length === 3) return word.startsWith(target) && word.length <= target.length + 3
    if (word.includes(target)) return true
    if (word.length >= 4 && target.includes(word)) return true
    return commonPrefixLength(word, target) >= 5
  })
}

function commonPrefixLength(a: string, b: string): number {
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  return i
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// Shortens a definition to fit a clue square, cutting at a word boundary
function shorten(definition: string): string {
  const firstPart = definition.split(/[;(]/)[0].trim()
  if (firstPart.length <= MAX_CLUE_LENGTH) return firstPart

  let result = ''
  for (const word of firstPart.split(' ')) {
    if (`${result} ${word}`.trim().length > MAX_CLUE_LENGTH - 1) break
    result = `${result} ${word}`.trim()
  }
  return `${result}…`
}

// A short clue: a synonym if one fits (classic arrow-word style), otherwise a shortened definition.
// Returns null if every option gives the answer away.
export function placeholderClue(entry: WordEntry): string | null {
  const synonym = entry.synonyms.find(
    (s) => s.length <= MAX_CLUE_LENGTH && !isGiveaway(s, entry.word),
  )
  if (synonym) return capitalize(synonym.toLowerCase())

  for (const definition of entry.definitions) {
    const clue = shorten(definition)
    if (clue.length > 1 && !isGiveaway(clue, entry.word)) return capitalize(clue)
  }
  return null
}

// The longer hint: the first definition that doesn't give the answer away.
export function placeholderHint(entry: WordEntry): string | undefined {
  const definition = entry.definitions.find((d) => !isGiveaway(d, entry.word))
  return definition ? `${capitalize(definition)}.` : undefined
}
