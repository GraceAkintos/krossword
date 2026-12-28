// The requests sent to Claude: one to write each clue, one to judge it. Pure functions, so tests
// can check them without calling the API.
import type Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import * as z from 'zod/v4'
import { MAX_CLUE_LENGTH, MAX_HINT_LENGTH } from './clues.ts'
import type { WordEntry } from './wordnet.ts'

export const CLUE_MODEL = 'claude-haiku-5-5'

type RequestParams = Anthropic.Messages.MessageCreateParamsNonStreaming

export const WrittenClue = z.object({
  // False for words most adult English speakers wouldn't know, abbreviations, and offensive words
  familiar: z.boolean(),
  // Which WordNet definition the clue and hint are about (1, 2 or 3)
  definition: z.number(),
  clue: z.string(),
  hint: z.string(),
})
export type WrittenClue = z.infer<typeof WrittenClue>

// The reason comes first so the judge thinks it through before deciding
export const Verdict = z.object({
  reason: z.string(),
  // The clue and hint are true and lead to the answer
  accurate: z.boolean(),
  // The clue or hint contains the answer or a word from the same root (e.g. "calculator" for CALCULATE)
  names_answer: z.boolean(),
  // The clue uses a meaning most players know, not a rare or technical one
  common_meaning: z.boolean(),
  // The clue and hint are about the same meaning of the word
  consistent: z.boolean(),
})

export function isApproved(verdict: Verdict): boolean {
  return verdict.accurate && !verdict.names_answer && verdict.common_meaning && verdict.consistent
}
export type Verdict = z.infer<typeof Verdict>

// Which checks a verdict failed, in words, so a rejection can be reviewed later
export function failedChecks(verdict: Verdict): string[] {
  const failed: string[] = []
  if (!verdict.accurate) failed.push('not accurate')
  if (verdict.names_answer) failed.push('names the answer')
  if (!verdict.common_meaning) failed.push('uncommon meaning')
  if (!verdict.consistent) failed.push('clue and hint disagree')
  return failed
}

// The parse() helper isn't sent to the API, only the JSON schema
function outputFormat(schema: z.ZodObject) {
  const { type, schema: jsonSchema } = zodOutputFormat(schema)
  return { type, schema: jsonSchema }
}

const WRITER_SYSTEM = `You write clues for Krossworld!, a family-friendly arrow-word crossword game.
For each answer you write two things about ONE meaning of the word:
- clue: 1 to 3 words, at most ${MAX_CLUE_LENGTH} characters including spaces, shown inside a small grid square. Punchy, like a classic crossword clue: a synonym, a short phrase or a playful twist. No full stop.
- hint: ONE plain sentence of at most 16 words (under ${MAX_HINT_LENGTH} characters), shown when the player taps the clue. A fun fact or everyday example that helps the player guess.
Rules:
- The player must guess the answer, so never write the answer, a plural or other form of it, or a word containing it, in the clue or the hint. In the hint call it "it" or "this", e.g. "Bakers knead it before it goes in the oven."
- Do not give word origins or etymology.
- Base both on the WordNet definitions given. Only state facts you are certain of; a simple, true hint beats clever trivia.
- Plain text only: no markup, links, quotes around the whole text, or emoji.
- Pick the meaning most players would know.
- Set familiar to false if most adult English speakers would not know the word, or if it is an abbreviation, a proper noun, archaic, or offensive. Still fill in the other fields.`

const JUDGE_SYSTEM = `You check clues for Krossworld!, a family-friendly arrow-word crossword game, before they go into the game.
You get an answer, its WordNet definitions, a short clue and a longer trivia hint. First write a one-sentence reason, then decide:
- accurate: every fact in the clue and hint is true, and they correctly lead to the answer. Any doubtful or invented fact makes this false.
- names_answer: true only if the clue or hint contains the answer itself, a form of it, or a word from the same root (e.g. "calculator" for CALCULATE). A clear, direct clue is fine and is NOT naming the answer: "Sheep's coat" for FLEECE is a good clue.
- common_meaning: true if the clue is about a meaning most adult players would know, false for a rare, technical or slang meaning.
- consistent: true if the clue and hint are about the same meaning.`

function describeWord(entry: WordEntry): string {
  const definitions = entry.definitions.map((d, i) => `${i + 1}. ${d}`).join('\n')
  const synonyms = entry.synonyms.length ? `\nSynonyms: ${entry.synonyms.join(', ')}` : ''
  return `Answer: ${entry.word} (${entry.word.length} letters)\nWordNet definitions:\n${definitions}${synonyms}`
}

export function writerRequest(entry: WordEntry): RequestParams {
  return {
    model: CLUE_MODEL,
    max_tokens: 2000,
    system: WRITER_SYSTEM,
    output_config: { effort: 'low', format: outputFormat(WrittenClue) },
    messages: [{ role: 'user', content: describeWord(entry) }],
  }
}

export function judgeRequest(entry: WordEntry, written: WrittenClue): RequestParams {
  return {
    model: CLUE_MODEL,
    max_tokens: 2000,
    system: JUDGE_SYSTEM,
    output_config: { effort: 'low', format: outputFormat(Verdict) },
    messages: [
      {
        role: 'user',
        content: `${describeWord(entry)}\n\nClue: ${written.clue}\nHint: ${written.hint}`,
      },
    ],
  }
}

// A second try for a word whose clue failed the code checks: shows Haiku its reply and what was wrong
export function repairRequest(entry: WordEntry, previous: WrittenClue, problems: string[]): RequestParams {
  const first = writerRequest(entry)
  return {
    ...first,
    messages: [
      ...first.messages,
      { role: 'assistant', content: JSON.stringify(previous) },
      {
        role: 'user',
        content: `That reply has problems: ${problems.join('; ')}. Write a new clue and hint that fix them and follow every rule.`,
      },
    ],
  }
}

// Reads the JSON reply out of a finished message. Throws if it's missing or doesn't match the schema.
export function parseReply<T>(message: Anthropic.Messages.Message, schema: z.ZodType<T>): T {
  if (message.stop_reason !== 'end_turn') throw new Error(`stopped early: ${message.stop_reason}`)
  const text = message.content.find((block) => block.type === 'text')
  if (!text) throw new Error('no text in reply')
  return schema.parse(JSON.parse(text.text))
}
