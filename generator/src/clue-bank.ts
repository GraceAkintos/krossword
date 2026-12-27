// The clue bank: every word Claude has clued, stored in the repo so each word is only clued once.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

export interface ApprovedClue {
  status: 'approved'
  clue: string
  hint: string
  model: string
}

export interface RejectedClue {
  status: 'rejected'
  // Why it was rejected, e.g. "unfamiliar word" or "judge: hint is inaccurate"
  reason: string
  model: string
}

export type BankEntry = ApprovedClue | RejectedClue

// Keyed by the answer in capitals
export type ClueBank = Record<string, BankEntry>

export const CLUE_BANK_URL = new URL('../data/clue-bank.json', import.meta.url)

export function loadClueBank(url: URL = CLUE_BANK_URL): ClueBank {
  return existsSync(url) ? JSON.parse(readFileSync(url, 'utf8')) : {}
}

// Sorted by word so the file's git diffs stay small and readable
export function saveClueBank(bank: ClueBank, url: URL = CLUE_BANK_URL): void {
  const sorted = Object.fromEntries(Object.entries(bank).sort(([a], [b]) => a.localeCompare(b)))
  writeFileSync(url, `${JSON.stringify(sorted, null, 2)}\n`)
}

export function approvedClue(bank: ClueBank, word: string): ApprovedClue | undefined {
  const entry = bank[word]
  return entry?.status === 'approved' ? entry : undefined
}
