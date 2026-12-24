// Turns Open English WordNet's JSON files into a list of candidate puzzle words.

export interface WordEntry {
  // The answer, in capitals A-Z
  word: string
  // How many meanings WordNet lists. Common words have many, so this is a rough "how well known" score.
  senses: number
  // Up to 3 definitions, most common meaning first
  definitions: string[]
  // Other single words with the same meaning, in capitals (useful as short clues)
  synonyms: string[]
}

// The parts of WordNet's JSON format that we use
interface WordNetSense {
  synset: string
}
type WordNetEntries = Record<string, Record<string, { sense?: WordNetSense[] }>>
type WordNetSynsets = Record<string, { definition?: string[]; members?: string[] }>

export interface ExtractOptions {
  minLength: number
  maxLength: number
  minSenses: number
}

export const DEFAULT_EXTRACT_OPTIONS: ExtractOptions = { minLength: 2, maxLength: 9, minSenses: 2 }

const MAX_DEFINITIONS = 3
const MAX_SYNONYMS = 5

export function extractWords(
  entries: WordNetEntries,
  synsets: WordNetSynsets,
  options: ExtractOptions = DEFAULT_EXTRACT_OPTIONS,
): WordEntry[] {
  // Only plain lowercase words: no proper nouns, spaces, hyphens, digits or apostrophes
  const pattern = new RegExp(`^[a-z]{${options.minLength},${options.maxLength}}$`)
  const words: WordEntry[] = []

  for (const [lemma, partsOfSpeech] of Object.entries(entries)) {
    if (!pattern.test(lemma)) continue

    const senses = Object.values(partsOfSpeech).flatMap((part) => part.sense ?? [])
    if (senses.length < options.minSenses) continue

    const definitions: string[] = []
    const synonyms = new Set<string>()
    for (const sense of senses) {
      const synset = synsets[sense.synset]
      if (!synset) continue
      if (definitions.length < MAX_DEFINITIONS && synset.definition?.[0]) {
        definitions.push(synset.definition[0])
      }
      for (const member of synset.members ?? []) {
        if (member !== lemma && /^[a-z]{3,}$/.test(member)) {
          synonyms.add(member.toUpperCase())
        }
      }
    }
    if (definitions.length === 0) continue

    words.push({
      word: lemma.toUpperCase(),
      senses: senses.length,
      definitions,
      synonyms: [...synonyms].slice(0, MAX_SYNONYMS),
    })
  }

  return words.sort((a, b) => a.word.localeCompare(b.word))
}
