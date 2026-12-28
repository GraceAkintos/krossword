// Player preferences, stored on this device.
import { createPersistentStore, isRecord, type StorageLike } from './persist'

export type MotionSetting = 'system' | 'reduced' | 'full'

export interface Settings {
  version: 1
  motion: MotionSetting
  // Bigger clue text in the grid (fewer characters per line)
  largeClues: boolean
  // Ask "pass the device" between turns so players don't see each other's tiles
  turnScreen: boolean
}

export function defaultSettings(): Settings {
  return { version: 1, motion: 'system', largeClues: false, turnScreen: true }
}

export function parseSettings(raw: unknown): Settings | null {
  if (!isRecord(raw) || raw.version !== 1) return null
  const fallback = defaultSettings()
  return {
    version: 1,
    motion: raw.motion === 'reduced' || raw.motion === 'full' ? raw.motion : fallback.motion,
    largeClues: typeof raw.largeClues === 'boolean' ? raw.largeClues : fallback.largeClues,
    turnScreen: typeof raw.turnScreen === 'boolean' ? raw.turnScreen : fallback.turnScreen,
  }
}

export function createSettingsStore(storage?: () => StorageLike | null) {
  return createPersistentStore('krossworld:settings', defaultSettings, parseSettings, storage)
}

export const settingsStore = createSettingsStore()

// True when animations should be cut back, from the setting or the system preference
export function prefersReducedMotion(setting: MotionSetting, systemReduced: boolean): boolean {
  return setting === 'reduced' || (setting === 'system' && systemReduced)
}
