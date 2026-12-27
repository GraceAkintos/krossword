import { describe, expect, it } from 'vitest'
import { loadHints, saveHints, STARTING_HINTS } from './wallet'

// A tiny in-memory stand-in for the browser's localStorage.
function fakeStorage(): Storage {
  const items = new Map<string, string>()
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  } as Storage
}

describe('hint wallet', () => {
  it('starts new players with 3 hints', () => {
    expect(loadHints(fakeStorage())).toBe(STARTING_HINTS)
    expect(STARTING_HINTS).toBe(3)
  })

  it('keeps the count between visits, including zero', () => {
    const storage = fakeStorage()
    saveHints(0, storage)
    expect(loadHints(storage)).toBe(0)
    saveHints(5, storage)
    expect(loadHints(storage)).toBe(5)
  })

  it('ignores corrupt values', () => {
    const storage = fakeStorage()
    storage.setItem('krossworld:hints', 'lots')
    expect(loadHints(storage)).toBe(STARTING_HINTS)
    storage.setItem('krossworld:hints', '-2')
    expect(loadHints(storage)).toBe(STARTING_HINTS)
  })
})
