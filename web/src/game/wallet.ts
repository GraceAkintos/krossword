// The hint wallet: how many trivia hints this player has. It carries over between games.
// For now it lives on this device; it moves to the server once players have accounts.

const WALLET_KEY = 'krossworld:hints'
export const STARTING_HINTS = 3
// Hints earned for finishing a game with the grid complete
export const HINTS_PER_WIN = 1

export function loadHints(storage: Storage = localStorage): number {
  try {
    const raw = storage.getItem(WALLET_KEY)
    if (raw === null) return STARTING_HINTS
    const hints = Number(raw)
    return Number.isInteger(hints) && hints >= 0 ? hints : STARTING_HINTS
  } catch {
    // Storage blocked (some private browsing modes): use the starting amount for this visit
    return STARTING_HINTS
  }
}

export function saveHints(hints: number, storage: Storage = localStorage): void {
  try {
    storage.setItem(WALLET_KEY, String(hints))
  } catch {
    // Storage full or blocked: the count just won't survive a reload
  }
}
