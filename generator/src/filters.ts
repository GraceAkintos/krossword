// Which WordNet words may appear in a grid. The AI familiarity check (next stage) will replace most
// of this; until then, short words are where obscure entries do the most harm.
import type { WordEntry } from './wordnet.ts'

// WordNet's other 2-letter entries are abbreviations and symbols (CD, LI, CC, TI...)
export const TWO_LETTER_WORDS = new Set(['AM', 'AX', 'BE', 'BY', 'DO', 'EX', 'GO', 'IN', 'NO', 'ON', 'OX', 'PI', 'SO', 'UP'])

export function isAllowedWord(entry: WordEntry): boolean {
  if (entry.word.length === 2) return TWO_LETTER_WORDS.has(entry.word)
  return true
}
