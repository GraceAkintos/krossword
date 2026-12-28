// Builds the adventure's level files: generates candidate puzzles, scores how hard each one is,
// and writes them easiest-first into one file per world (web/src/game/puzzles/<world>.json).
// Usage: npm run build-levels   (same output every time: seeds are fixed)
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import type { LevelPuzzle, Puzzle } from '../../web/src/game/types.ts'
import { approvedClue, loadClueBank, type ClueBank } from './clue-bank.ts'
import { generatePuzzle } from './generate.ts'
import { PICTURE_WORDS } from './pictures.ts'
import type { WordEntry } from './wordnet.ts'

export const WORLD_IDS = ['canopy', 'coast', 'frost', 'bloom', 'ember'] as const
export const LEVELS_PER_WORLD = 20
const FIRST_SEED = 1000
// A word may appear in this many levels before the generator stops preferring it
const MAX_REPEATS = 3
// A word of 3+ letters is left out of new grids once it's in this many (two-letter words are
// exempt: the fill needs them). If a grid can't be filled without them, they're allowed back.
const HARD_CAP = 8
const PUZZLES_DIR = new URL('../../web/src/game/puzzles/', import.meta.url)

// The puzzle already in the game since before the adventure existed. It stays as the very first
// level so players' saved games carry over.
const LEGACY_FIRST_LEVEL = 'krossworld-2.json'

function answersOf(puzzle: Puzzle): string[] {
  return puzzle.clueCells.flatMap((cell) => cell.clues.map((clue) => clue.answer))
}

// 0 (easiest) to 1 (hardest): rarer words and longer words make a puzzle harder, and clues
// that passed the reviewed AI pipeline make it easier than dictionary placeholders.
export function difficultyScore(puzzle: Puzzle, byWord: ReadonlyMap<string, WordEntry>, bank: ClueBank): number {
  const answers = answersOf(puzzle)
  const rarity = answers.reduce((sum, a) => sum + Math.min(1, 4 / (byWord.get(a)?.senses ?? 1)), 0) / answers.length
  const length = answers.reduce((sum, a) => sum + a.length, 0) / answers.length / 9
  const reviewed = answers.filter((a) => approvedClue(bank, a)).length / answers.length
  return 0.55 * rarity + 0.35 * length + 0.1 * (1 - reviewed)
}

export function capReached(word: string, uses: ReadonlyMap<string, number>): boolean {
  return word.length > 2 && (uses.get(word) ?? 0) >= HARD_CAP
}

export function toLevel(puzzle: Puzzle, rank: number, total: number, bank: ClueBank): LevelPuzzle {
  const answers = answersOf(puzzle)
  const reviewed = answers.filter((a) => approvedClue(bank, a)).length
  return {
    ...puzzle,
    difficulty: 1 + Math.min(4, Math.floor((rank / total) * 5)),
    clueSource: { reviewed, placeholder: answers.length - reviewed },
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { candidates: { type: 'string', default: '130' } } })
  const entries: WordEntry[] = JSON.parse(readFileSync(new URL('../data/words.json', import.meta.url), 'utf8'))
  const byWord = new Map(entries.map((entry) => [entry.word, entry]))
  const bank = loadClueBank()
  const needed = WORLD_IDS.length * LEVELS_PER_WORLD

  const legacy: Puzzle = JSON.parse(readFileSync(new URL(LEGACY_FIRST_LEVEL, PUZZLES_DIR), 'utf8'))
  const candidates: Puzzle[] = []
  const started = performance.now()
  const uses = new Map<string, number>()
  for (const answer of answersOf(legacy)) uses.set(answer, 1)
  for (let i = 0; i < Number(values.candidates); i++) {
    const overused = new Set([...uses].filter(([, n]) => n >= MAX_REPEATS).map(([word]) => word))
    const boost = new Set([...PICTURE_WORDS].filter((word) => !overused.has(word)))
    const capped = entries.filter((entry) => !capReached(entry.word, uses))
    const result =
      generatePuzzle(capped, FIRST_SEED + i, bank, boost, overused) ??
      generatePuzzle(entries, FIRST_SEED + i, bank, boost, overused)
    if (!result) {
      console.log(`Seed ${FIRST_SEED + i}: no puzzle`)
      continue
    }
    candidates.push(result.puzzle)
    for (const answer of answersOf(result.puzzle)) uses.set(answer, (uses.get(answer) ?? 0) + 1)
  }
  if (candidates.length < needed - 1) {
    throw new Error(`Only ${candidates.length} puzzles; need ${needed - 1}. Raise --candidates.`)
  }

  // Keep the easiest candidates, then order them easiest-first
  const scored = candidates
    .map((puzzle) => ({ puzzle, score: difficultyScore(puzzle, byWord, bank) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, needed - 1)
  const ordered = [legacy, ...scored.map((s) => s.puzzle)]
  const levels = ordered.map((puzzle, rank) => toLevel(puzzle, rank, ordered.length, bank))

  WORLD_IDS.forEach((world, w) => {
    const worldLevels = levels.slice(w * LEVELS_PER_WORLD, (w + 1) * LEVELS_PER_WORLD)
    writeFileSync(new URL(`${world}.json`, PUZZLES_DIR), `${JSON.stringify({ world, levels: worldLevels })}\n`)
  })

  const clues = levels.flatMap((l) => l.clueCells.flatMap((c) => c.clues))
  const reviewed = levels.reduce((n, l) => n + l.clueSource.reviewed, 0)
  console.log(
    `${levels.length} levels from ${candidates.length} candidates in ${((performance.now() - started) / 1000).toFixed(0)}s. ` +
      `${clues.length} clues: ${reviewed} reviewed, ${clues.length - reviewed} placeholder, ` +
      `${clues.filter((c) => c.picture).length} picture clues, ${new Set(clues.map((c) => c.answer)).size} unique answers.`,
  )
}
