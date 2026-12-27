// The hint wallet: how many trivia hints this player has. It carries over between games.
// For now it lives on this device; it moves to a server only if online accounts are added.
import { createPersistentStore, type StorageLike } from '../state/persist'

export const STARTING_HINTS = 3
// Hints earned for finishing a game with the grid complete
export const HINTS_PER_WIN = 1
const MAX_HINTS = 999

export function parseHints(raw: unknown): number | null {
  return typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw <= MAX_HINTS ? raw : null
}

export function createWalletStore(storage?: () => StorageLike | null) {
  // Same key and format as before ("3"), so existing balances carry over
  return createPersistentStore('krossworld:hints', () => STARTING_HINTS, parseHints, storage)
}

export const walletStore = createWalletStore()
