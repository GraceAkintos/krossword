import type { GameState } from './engine'

const STORAGE_KEY = 'krossworld:game'

// Bump this whenever GameState changes shape, so old saves are ignored instead of crashing the game.
const SAVE_VERSION = 1

interface SavedGame {
  version: number
  puzzleId: string
  state: GameState
}

export function loadGame(puzzleId: string, storage: Storage = localStorage): GameState | null {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return null

    const saved = JSON.parse(raw) as SavedGame
    if (saved.version !== SAVE_VERSION || saved.puzzleId !== puzzleId) return null
    return saved.state
  } catch {
    // Corrupt data or storage blocked (for example, some private browsing modes): start fresh.
    return null
  }
}

export function saveGame(puzzleId: string, state: GameState, storage: Storage = localStorage): void {
  const saved: SavedGame = { version: SAVE_VERSION, puzzleId, state }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch {
    // Storage full or blocked: the game still works, it just won't survive a reload.
  }
}
