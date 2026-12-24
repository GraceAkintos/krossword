import { describe, expect, it } from 'vitest'
import { createGame } from './engine'
import { samplePuzzle } from './samplePuzzle'
import { loadGame, saveGame } from './storage'

// A tiny in-memory stand-in for the browser's localStorage.
function fakeStorage(): Storage {
  const items = new Map<string, string>()
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  } as Storage
}

const game = createGame(samplePuzzle, ['you', 'opponent'], 42)

describe('saving and loading a game', () => {
  it('loads exactly what was saved', () => {
    const storage = fakeStorage()
    saveGame(samplePuzzle.id, game, storage)

    expect(loadGame(samplePuzzle.id, storage)).toEqual(game)
  })

  it('returns null when nothing is saved', () => {
    expect(loadGame(samplePuzzle.id, fakeStorage())).toBeNull()
  })

  it('ignores a save for a different puzzle', () => {
    const storage = fakeStorage()
    saveGame('another-puzzle', game, storage)

    expect(loadGame(samplePuzzle.id, storage)).toBeNull()
  })

  it('ignores corrupt or outdated saves', () => {
    const storage = fakeStorage()

    storage.setItem('krossworld:game', '{not json')
    expect(loadGame(samplePuzzle.id, storage)).toBeNull()

    storage.setItem('krossworld:game', JSON.stringify({ version: 0, puzzleId: samplePuzzle.id, state: game }))
    expect(loadGame(samplePuzzle.id, storage)).toBeNull()
  })
})
