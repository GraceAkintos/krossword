import { describe, expect, it } from 'vitest'
import { createGame } from './engine'
import { clearLevelGame, hasLevelGame, loadLevelGame, newGameKey, saveLevelGame } from './storage'
import type { Puzzle } from './types'
import legacyPuzzle from './puzzles/krossworld-2.json'
import { memoryStorage } from '../test/memoryStorage'

const puzzle = legacyPuzzle as Puzzle
const LEVEL = 'canopy-1'

function freshGame() {
  return createGame(puzzle, ['you', 'opponent'], 42)
}

describe('per-level game saves', () => {
  it('round-trips a saved game for a level', () => {
    const storage = memoryStorage()
    const state = freshGame()
    saveLevelGame({ levelId: LEVEL, puzzleId: puzzle.id, gameKey: 'game-1', state }, storage)
    expect(hasLevelGame(LEVEL, storage)).toBe(true)
    const saved = loadLevelGame(LEVEL, puzzle.id, storage)
    expect(saved?.gameKey).toBe('game-1')
    expect(saved?.state.board).toEqual(state.board)
    expect(saved?.state.players.map((p) => p.score)).toEqual([0, 0])
  })

  it('keeps each level separate', () => {
    const storage = memoryStorage()
    saveLevelGame({ levelId: LEVEL, puzzleId: puzzle.id, gameKey: 'game-1', state: freshGame() }, storage)
    expect(loadLevelGame('canopy-2', puzzle.id, storage)).toBeNull()
  })

  it('ignores a save made for a different puzzle', () => {
    const storage = memoryStorage()
    saveLevelGame({ levelId: LEVEL, puzzleId: 'another-puzzle', gameKey: 'game-1', state: freshGame() }, storage)
    expect(loadLevelGame(LEVEL, puzzle.id, storage)).toBeNull()
  })

  it('returns null for corrupt or tampered data', () => {
    const storage = memoryStorage({ [`krossworld:save:${LEVEL}`]: '{not json' })
    expect(loadLevelGame(LEVEL, puzzle.id, storage)).toBeNull()
    storage.setItem(
      `krossworld:save:${LEVEL}`,
      JSON.stringify({ version: 4, levelId: LEVEL, puzzleId: puzzle.id, gameKey: 'x', state: { board: 'nope' } }),
    )
    expect(loadLevelGame(LEVEL, puzzle.id, storage)).toBeNull()
  })

  it('clears a finished game', () => {
    const storage = memoryStorage()
    saveLevelGame({ levelId: LEVEL, puzzleId: puzzle.id, gameKey: 'game-1', state: freshGame() }, storage)
    clearLevelGame(LEVEL, storage)
    expect(hasLevelGame(LEVEL, storage)).toBe(false)
  })

  it('moves an old single-slot save to its level and keeps playing it', () => {
    const state = freshGame()
    const storage = memoryStorage({ 'krossworld:game': JSON.stringify({ version: 3, puzzleId: puzzle.id, state }) })
    const saved = loadLevelGame(LEVEL, puzzle.id, storage)
    expect(saved?.gameKey).toBe(`legacy-${puzzle.id}`)
    expect(saved?.state.board).toEqual(state.board)
    expect(storage.getItem('krossworld:game')).toBeNull()
    expect(hasLevelGame(LEVEL, storage)).toBe(true)
  })

  it('fills in fields that old saves lack', () => {
    const state = freshGame()
    const old = {
      ...state,
      players: state.players.map((p) => {
        const copy: Record<string, unknown> = { ...p }
        delete copy.revealedHints
        return copy
      }),
    }
    const storage = memoryStorage({ 'krossworld:game': JSON.stringify({ version: 3, puzzleId: puzzle.id, state: old }) })
    expect(loadLevelGame(LEVEL, puzzle.id, storage)?.state.players.every((p) => Array.isArray(p.revealedHints))).toBe(true)
  })

  it('makes unique game keys', () => {
    expect(newGameKey()).not.toBe(newGameKey())
  })
})
