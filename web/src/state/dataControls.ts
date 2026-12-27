// "Reset progress" and "Delete all data" from Settings. Everything Krossworld! stores lives in
// localStorage under keys starting with "krossworld:", so these are complete.
import { browserStorage } from './persist'

const PREFIX = 'krossworld:'

interface EnumerableStorage {
  length: number
  key(index: number): string | null
  removeItem(key: string): void
}

export function krossworldKeys(storage: EnumerableStorage): string[] {
  const keys: string[] = []
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)
    if (key?.startsWith(PREFIX)) keys.push(key)
  }
  return keys
}

// Forgets completed levels, keys and in-progress games. Keeps the profile, settings and hints.
export function resetProgress(storage: EnumerableStorage | null = browserStorage() as EnumerableStorage | null) {
  if (!storage) return
  for (const key of krossworldKeys(storage)) {
    if (key === 'krossworld:progress' || key.startsWith('krossworld:save:') || key === 'krossworld:game') {
      storage.removeItem(key)
    }
  }
}

// Removes every piece of Krossworld! data from this device
export function deleteAllData(storage: EnumerableStorage | null = browserStorage() as EnumerableStorage | null) {
  if (!storage) return
  for (const key of krossworldKeys(storage)) storage.removeItem(key)
}
