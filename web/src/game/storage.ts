// Saved games: one in-progress game per level, so leaving a level never loses it.
// Saves from before the adventure (one game under 'krossworld:game') are moved over automatically.
import type { GameState } from './engine'
import { browserStorage, isRecord, type StorageLike } from '../state/persist'

const LEGACY_KEY = 'krossworld:game'
const LEGACY_VERSION = 3
const SAVE_VERSION = 4

export interface SavedGame {
  version: number
  levelId: string
  puzzleId: string
  // Identifies this particular game, so its rewards are only paid once
  gameKey: string
  state: GameState
}

function saveKey(levelId: string) {
  return `krossworld:save:${levelId}`
}

// Structural check, so a corrupt or hand-edited save can't crash the game
export function isGameState(value: unknown): value is GameState {
  if (!isRecord(value)) return false
  const { board, words, bag, players, current, rackSize, seed } = value
  return (
    Array.isArray(board) &&
    board.every((row) => Array.isArray(row)) &&
    Array.isArray(words) &&
    Array.isArray(bag) &&
    Array.isArray(players) &&
    players.length === 2 &&
    players.every(
      (p) => isRecord(p) && typeof p.id === 'string' && typeof p.score === 'number' && Array.isArray(p.rack),
    ) &&
    typeof current === 'number' &&
    current >= 0 &&
    current < players.length &&
    typeof rackSize === 'number' &&
    typeof seed === 'number'
  )
}

// Older saves lack fields added later; fill them in instead of discarding the game
function upgradeState(state: GameState): GameState {
  return {
    ...state,
    players: state.players.map((p) => ({ ...p, revealedHints: Array.isArray(p.revealedHints) ? p.revealedHints : [] })),
  }
}

export function newGameKey(): string {
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`
}

export function loadLevelGame(
  levelId: string,
  puzzleId: string,
  storage: StorageLike | null = browserStorage(),
): SavedGame | null {
  if (!storage) return null
  try {
    const raw = storage.getItem(saveKey(levelId))
    if (raw) {
      const saved = JSON.parse(raw) as SavedGame
      if (saved.version === SAVE_VERSION && saved.puzzleId === puzzleId && isGameState(saved.state)) {
        return { ...saved, state: upgradeState(saved.state) }
      }
      return null
    }
    // Move a pre-adventure save over if it belongs to this level's puzzle
    const legacyRaw = storage.getItem(LEGACY_KEY)
    if (!legacyRaw) return null
    const legacy = JSON.parse(legacyRaw) as { version: number; puzzleId: string; state: unknown }
    if (legacy.version !== LEGACY_VERSION || legacy.puzzleId !== puzzleId || !isGameState(legacy.state)) {
      return null
    }
    const migrated: SavedGame = {
      version: SAVE_VERSION,
      levelId,
      puzzleId,
      gameKey: `legacy-${puzzleId}`,
      state: upgradeState(legacy.state),
    }
    storage.setItem(saveKey(levelId), JSON.stringify(migrated))
    storage.removeItem(LEGACY_KEY)
    return migrated
  } catch {
    return null
  }
}

export function saveLevelGame(saved: Omit<SavedGame, 'version'>, storage: StorageLike | null = browserStorage()) {
  try {
    storage?.setItem(saveKey(saved.levelId), JSON.stringify({ ...saved, version: SAVE_VERSION }))
  } catch {
    // Storage full or blocked: the game still works, it just won't survive a reload
  }
}

export function clearLevelGame(levelId: string, storage: StorageLike | null = browserStorage()) {
  try {
    storage?.removeItem(saveKey(levelId))
  } catch {
    // ignore
  }
}

export function hasLevelGame(levelId: string, storage: StorageLike | null = browserStorage()): boolean {
  try {
    return storage?.getItem(saveKey(levelId)) != null
  } catch {
    return false
  }
}
