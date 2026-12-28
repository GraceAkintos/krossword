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

// The hint appears in a pop-up when the player taps a clue, so it can be a sentence
export const MAX_HINT_LENGTH = 120

// Haiku sometimes tacks junk onto the end of a good reply, like "}", "</br>" or "](no)". Strip it.
export function cleanText(text: string): string {
  let result = text.trim()
  for (;;) {
    let next = result.replace(/(<\/?br\s*\/?>|\]\([^)]*\)|[\]{}>]+)\s*$/i, '').trim()
    next = stripUnmatchedClose(next)
    if (next === result) return result
    result = next
  }
}

// A closing quote or bracket at the end with nothing to match it, e.g. 'called this.”'
function stripUnmatchedClose(text: string): string {
  const count = (char: string) => text.split(char).length - 1
  const last = text.at(-1)
  const unmatched =
    (last === '”' && count('“') < count('”')) ||
    (last === ')' && count('(') < count(')')) ||
    (last === '"' && count('"') % 2 === 1) ||
    (last === "'" && /[.!?]'$/.test(text) && count("'") % 2 === 1)
  return unmatched ? text.slice(0, -1).trim() : text
}

// Code checks every AI-written clue must pass before it reaches the judge. Returns the problems found.
export function checkClue(answer: string, clue: string, hint: string): string[] {
  const problems: string[] = []
  if (clue.trim().length < 2) problems.push('clue is empty')
  if (clue.length > MAX_CLUE_LENGTH) problems.push(`clue is over ${MAX_CLUE_LENGTH} characters`)
  if (hint.trim().length < 10) problems.push('hint is too short')
  if (hint.length > MAX_HINT_LENGTH) problems.push(`hint is over ${MAX_HINT_LENGTH} characters`)
  if (/[<>[\]{}#*_`|\\]/.test(clue + hint)) problems.push('contains markup')
  if (isGiveaway(clue, answer)) problems.push('clue gives the answer away')
  if (isGiveaway(hint, answer)) problems.push('hint gives the answer away')
  return problems
}

// Words WordNet only knows as abbreviations or symbols (like "AM" for amplitude modulation) are
// skipped before any API call
export function looksLikeAbbreviation(entry: WordEntry): boolean {
  return entry.definitions.every((d) => /abbreviation|acronym|symbol for|chemical element/i.test(d))
}
