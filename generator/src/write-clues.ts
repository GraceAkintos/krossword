// Asks Claude Haiku to write a clue and trivia hint for each word, then has a second Haiku request
// judge each one for made-up facts and giveaways. Both stages use the Message Batches API (half price).
// Results go into data/clue-bank.json, so each word is clued once.
//
// Usage:
//   npm run clues -- --words 50 --dry-run   show what would be sent and a cost estimate; no API call
//   npm run clues -- --words 50             run it (needs `ant auth login` or ANTHROPIC_API_KEY)
//   npm run clues -- --from-levels --words 800 --dry-run
//                                           clue the answers used in the shipped levels, earliest levels first
// If the run is stopped while waiting, run the same command again: it picks up the saved batch.
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import Anthropic from '@anthropic-ai/sdk'
import type * as z from 'zod/v4'
import { loadClueBank, saveClueBank, type ClueBank } from './clue-bank.ts'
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
import { isAllowedWord } from './filters.ts'
import { preferenceOrder } from './generate.ts'
import { createRandom } from './random.ts'
import type { WordEntry } from './wordnet.ts'

// Batch prices for claude-haiku-5-5: half of $0.10 / $0.50 per million tokens
const INPUT_DOLLARS_PER_TOKEN = 0.05 / 1_000_000
const OUTPUT_DOLLARS_PER_TOKEN = 0.25 / 1_000_000
const POLL_SECONDS = 30
// The first try plus up to two repair tries for clues that fail the code checks
const MAX_WRITE_ROUNDS = 3

// Remembers the batch in progress, so a stopped run can pick up where it left off
const STATE_URL = new URL('../out/clue-run.json', import.meta.url)

type RunState =
  // written holds clues that already passed the code checks in earlier rounds
  | { stage: 'write'; round: number; batchId: string; written: Record<string, WrittenClue> }
  | { stage: 'judge'; batchId: string; written: Record<string, WrittenClue> }

interface Usage {
  input: number
  output: number
}

const LEVEL_FILES = ['canopy', 'coast', 'frost', 'bloom', 'ember'].map(
  (world) => new URL(`../../web/src/game/puzzles/${world}.json`, import.meta.url),
)

// Every answer in the shipped level files, in the order players meet them
export function levelAnswers(files: readonly URL[] = LEVEL_FILES): string[] {
  const answers = new Set<string>()
  for (const file of files) {
    const { levels } = JSON.parse(readFileSync(file, 'utf8')) as {
      levels: { clueCells: { clues: { answer: string }[] }[] }[]
    }
    for (const level of levels) {
      for (const cell of level.clueCells) for (const clue of cell.clues) answers.add(clue.answer)
    }
  }
  return [...answers]
}

// Picks the next words to clue: allowed, not in the bank yet, better-known words first, or, when
// `only` is given, those words in that order. Abbreviations are set aside here without an API call.
export function pickWords(
  entries: readonly WordEntry[],
  bank: ClueBank,
  count: number,
  seed: number,
  only?: readonly string[],
): { words: string[]; abbreviations: string[] } {
  const byWord = new Map(entries.map((entry) => [entry.word, entry]))
  const words: string[] = []
  const abbreviations: string[] = []
  const candidates = only
    ? only.filter((word) => byWord.has(word) && isAllowedWord(byWord.get(word)!))
    : preferenceOrder(entries.filter(isAllowedWord), createRandom(seed))
  for (const word of candidates) {
    if (words.length >= count) break
    if (bank[word]) continue
    if (looksLikeAbbreviation(byWord.get(word)!)) abbreviations.push(word)
    else words.push(word)
  }
  return { words, abbreviations }
}

function saveState(state: RunState): void {
  mkdirSync(new URL('.', STATE_URL), { recursive: true })
  writeFileSync(STATE_URL, `${JSON.stringify(state, null, 2)}\n`)
}

function clearState(): void {
  unlinkSync(STATE_URL)
}

async function waitForBatch(client: Anthropic, batchId: string): Promise<void> {
  for (;;) {
    const batch = await client.messages.batches.retrieve(batchId)
    const c = batch.request_counts
    console.log(
      `  ${batch.processing_status}: ${c.succeeded} done, ${c.processing} waiting, ${c.errored + c.expired + c.canceled} failed`,
    )
    if (batch.processing_status === 'ended') return
    await new Promise((resolve) => setTimeout(resolve, POLL_SECONDS * 1000))
  }
}

// Collects each word's parsed reply. Words whose request failed are left out, so the next run retries them.
async function collect<T>(
  client: Anthropic,
  batchId: string,
  schema: z.ZodType<T>,
  usage: Usage,
): Promise<Map<string, T>> {
  const replies = new Map<string, T>()
  for await (const item of await client.messages.batches.results(batchId)) {
    if (item.result.type !== 'succeeded') {
      console.log(`  ${item.custom_id}: request ${item.result.type}, will retry next run`)
      continue
    }
    const message = item.result.message
    usage.input += message.usage.input_tokens
    usage.output += message.usage.output_tokens
    try {
      replies.set(item.custom_id, parseReply(message, schema))
    } catch (error) {
      console.log(`  ${item.custom_id}: unusable reply (${(error as Error).message}), will retry next run`)
    }
  }
  return replies
}

async function run(): Promise<void> {
  const { values } = parseArgs({
    options: {
      words: { type: 'string', default: '50' },
      seed: { type: 'string', default: '1' },
      'dry-run': { type: 'boolean', default: false },
      'from-levels': { type: 'boolean', default: false },
    },
  })
  const entries: WordEntry[] = JSON.parse(
    readFileSync(new URL('../data/words.json', import.meta.url), 'utf8'),
  )
  const byWord = new Map(entries.map((entry) => [entry.word, entry]))
  const bank = loadClueBank()
  let state: RunState | null = existsSync(STATE_URL)
    ? JSON.parse(readFileSync(STATE_URL, 'utf8'))
    : null

  if (!state) {
    const only = values['from-levels'] ? levelAnswers() : undefined
    const { words, abbreviations } = pickWords(entries, bank, Number(values.words), Number(values.seed), only)
    console.log(`${words.length} words to clue, ${abbreviations.length} abbreviations skipped`)

    if (values['dry-run']) {
      console.log(`Words: ${words.join(', ')}`)
      console.log('First request:')
      console.log(JSON.stringify(writerRequest(byWord.get(words[0])!), null, 2))
      // Rough guess: about 450 input and 250 output tokens per request, two requests per word
      const dollars = words.length * 2 * (450 * INPUT_DOLLARS_PER_TOKEN + 250 * OUTPUT_DOLLARS_PER_TOKEN)
      console.log(`Estimated cost: about $${dollars.toFixed(3)} (dry run: nothing was sent)`)
      return
    }

    for (const word of abbreviations) bank[word] = { status: 'rejected', reason: 'abbreviation', model: 'code' }
    saveClueBank(bank)
    if (words.length === 0) return

    const client = new Anthropic()
    const batch = await client.messages.batches.create({
      requests: words.map((word) => ({ custom_id: word, params: writerRequest(byWord.get(word)!) })),
    })
    state = { stage: 'write', round: 1, batchId: batch.id, written: {} }
    saveState(state)
    console.log(`Writing clues in batch ${batch.id}`)
  } else if (values['dry-run']) {
    console.log(`A run is already in progress (${state.stage} stage, batch ${state.batchId}). Run without --dry-run to finish it.`)
    return
  }

  const client = new Anthropic()
  const usage: Usage = { input: 0, output: 0 }
  const counts = { approved: 0, rejected: 0 }
  const reject = (word: string, reason: string) => {
    bank[word] = { status: 'rejected', reason, model: CLUE_MODEL }
    counts.rejected++
    console.log(`  ✗ ${word}: ${reason}`)
  }

  while (state.stage === 'write') {
    await waitForBatch(client, state.batchId)
    const replies = await collect(client, state.batchId, WrittenClue, usage)
    const written: Record<string, WrittenClue> = state.written
    const toRepair: Record<string, { reply: WrittenClue; problems: string[] }> = {}
    for (const [word, raw] of replies) {
      const reply = { ...raw, clue: cleanText(raw.clue), hint: cleanText(raw.hint) }
      const problems = checkClue(word, reply.clue, reply.hint)
      if (!reply.familiar) reject(word, 'unfamiliar word')
      else if (problems.length === 0) written[word] = reply
      else if (state.round < MAX_WRITE_ROUNDS) toRepair[word] = { reply, problems }
      // Formatting problems aren't saved in the bank, so the word is tried again next run
      else console.log(`  ↻ ${word}: ${problems.join(', ')}, will retry next run`)
    }
    saveClueBank(bank)

    const repairWords = Object.keys(toRepair)
    if (repairWords.length > 0) {
      const batch = await client.messages.batches.create({
        requests: repairWords.map((word) => ({
          custom_id: word,
          params: repairRequest(byWord.get(word)!, toRepair[word].reply, toRepair[word].problems),
        })),
      })
      state = { stage: 'write', round: state.round + 1, batchId: batch.id, written }
      saveState(state)
      console.log(`Round ${state.round}: fixing ${repairWords.length} clues in batch ${batch.id}`)
      continue
    }

    if (Object.keys(written).length === 0) {
      clearState()
      return
    }
    const batch = await client.messages.batches.create({
      requests: Object.entries(written).map(([word, reply]) => ({
        custom_id: word,
        params: judgeRequest(byWord.get(word)!, reply),
      })),
    })
    state = { stage: 'judge', batchId: batch.id, written }
    saveState(state)
    console.log(`Judging ${Object.keys(written).length} clues in batch ${batch.id}`)
  }

  await waitForBatch(client, state.batchId)
  const verdicts = await collect(client, state.batchId, Verdict, usage)
  for (const [word, verdict] of verdicts) {
    const reply = state.written[word]
    if (isApproved(verdict)) {
      bank[word] = { status: 'approved', clue: reply.clue, hint: reply.hint, model: CLUE_MODEL }
      counts.approved++
      console.log(`  ✓ ${word}: ${reply.clue} | ${reply.hint}`)
    } else {
      reject(word, `judge (${failedChecks(verdict).join(', ')}): ${verdict.reason} (clue "${reply.clue}")`)
    }
  }
  saveClueBank(bank)
  clearState()

  const dollars = usage.input * INPUT_DOLLARS_PER_TOKEN + usage.output * OUTPUT_DOLLARS_PER_TOKEN
  console.log(
    `Done: ${counts.approved} approved, ${counts.rejected} rejected. ` +
      `${usage.input} input + ${usage.output} output tokens this session, about $${dollars.toFixed(3)}.`,
  )
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await run()
}
