// Generates arrow-word puzzles from data/words.json.
// Usage: npm run generate -- --count 5 --seed 1
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import type { Puzzle } from '../../web/src/game/types.ts'
import { loadClueBank, type ClueBank } from './clue-bank.ts'
import { placeholderClue } from './clues.ts'
import { isAllowedWord } from './filters.ts'
import { buildIndex, fillSlots } from './csp.ts'
import { DEFAULT_PATTERN_OPTIONS, findSlots, randomPattern } from './pattern.ts'
import { buildPuzzle } from './puzzle.ts'
import { createRandom, shuffled, type Random } from './random.ts'
import type { WordEntry } from './wordnet.ts'

const MAX_PATTERN_ATTEMPTS = 5_000

// Better-known words (more meanings) first, shuffled within each group so every seed differs
// Words in `boost` (e.g. picture-clue words) go before everything else; words in `demote`
// (e.g. ones already used in many levels) go after everything else.
export function preferenceOrder(
  entries: readonly WordEntry[],
  random: Random,
  boost: ReadonlySet<string> = new Set(),
  demote: ReadonlySet<string> = new Set(),
  // Words with a reviewed clue: tried before other words of the same familiarity
  reviewed: ReadonlySet<string> = new Set(),
): string[] {
  const familiarity = (entry: WordEntry) => (entry.senses >= 6 ? 0 : entry.senses >= 3 ? 2 : 4)
  const tier = (entry: WordEntry) =>
    demote.has(entry.word)
      ? 9
      : boost.has(entry.word)
        ? -1
        : familiarity(entry) - (reviewed.has(entry.word) ? 1 : 0)
  return shuffled(entries, random)
    .sort((a, b) => tier(a) - tier(b))
    .map((entry) => entry.word)
}

export function generatePuzzle(
  entries: readonly WordEntry[],
  seed: number,
  bank: ClueBank = {},
  boost: ReadonlySet<string> = new Set(),
  demote: ReadonlySet<string> = new Set(),
): { puzzle: Puzzle; attempts: number } | null {
  const random = createRandom(seed)
  // Only allowed words that we can clue may go in the grid, and none the clue stage rejected
  const usable = entries.filter(
    (entry) =>
      isAllowedWord(entry) &&
      bank[entry.word]?.status !== 'rejected' &&
      (bank[entry.word]?.status === 'approved' || placeholderClue(entry) !== null),
  )
  const byWord = new Map(usable.map((entry) => [entry.word, entry]))
  const reviewed = new Set(usable.filter((entry) => bank[entry.word]?.status === 'approved').map((entry) => entry.word))
  const index = buildIndex(preferenceOrder(usable, random, boost, demote, reviewed))

  for (let attempt = 1; attempt <= MAX_PATTERN_ATTEMPTS; attempt++) {
    const pattern = randomPattern(random, DEFAULT_PATTERN_OPTIONS)
    if (!pattern) continue

    const slots = findSlots(pattern)
    const answers = fillSlots(slots, index)
    if (!answers) continue

    const puzzle = buildPuzzle(`krossworld-${seed}`, pattern, slots, answers, byWord, random, bank)
    return { puzzle, attempts: attempt }
  }
  return null
}

// Only run the command-line part when this file is run directly (not when tests import it)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      count: { type: 'string', default: '1' },
      seed: { type: 'string', default: String(Date.now() % 1_000_000) },
      out: { type: 'string', default: fileURLToPath(new URL('../out/', import.meta.url)) },
    },
  })
  const entries: WordEntry[] = JSON.parse(
    readFileSync(new URL('../data/words.json', import.meta.url), 'utf8'),
  )
  const bank = loadClueBank()
  mkdirSync(values.out, { recursive: true })

  const firstSeed = Number(values.seed)
  for (let i = 0; i < Number(values.count); i++) {
    const seed = firstSeed + i
    const started = performance.now()
    const result = generatePuzzle(entries, seed, bank)
    const seconds = ((performance.now() - started) / 1000).toFixed(1)

    if (!result) {
      console.log(`Seed ${seed}: no puzzle found (${seconds}s)`)
      continue
    }
    const path = join(values.out, `${result.puzzle.id}.json`)
    writeFileSync(path, `${JSON.stringify(result.puzzle, null, 2)}\n`)
    const words = result.puzzle.clueCells.reduce((n, cell) => n + cell.clues.length, 0)
    console.log(`Seed ${seed}: ${words} words, ${result.attempts} patterns tried, ${seconds}s -> ${path}`)
  }
}
