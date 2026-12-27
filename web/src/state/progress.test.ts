import { describe, expect, it } from 'vitest'
import { levelIds, WORLDS } from '../data/worlds'
import { memoryStorage } from '../test/memoryStorage'
import {
  claimGameReward,
  completedCount,
  createProgressStore,
  currentLevel,
  defaultProgress,
  isLevelUnlocked,
  isWorldUnlocked,
  parseProgress,
  recordLevelComplete,
  type Progress,
} from './progress'

function finishWorld(progress: Progress, worldIndex: number): Progress {
  let next = progress
  for (let i = 0; i < WORLDS[worldIndex].levelCount; i++) next = recordLevelComplete(next, worldIndex, i).progress
  return next
}

describe('adventure progression', () => {
  it('starts at the first level of the first world', () => {
    const progress = defaultProgress()
    expect(currentLevel(progress)).toBe('canopy-1')
    expect(isWorldUnlocked(progress, 0)).toBe(true)
    expect(isWorldUnlocked(progress, 1)).toBe(false)
    expect(isLevelUnlocked(progress, 0, 0)).toBe(true)
    expect(isLevelUnlocked(progress, 0, 1)).toBe(false)
  })

  it('opens the next level when one is finished', () => {
    const { progress, firstClear, newKey } = recordLevelComplete(defaultProgress(), 0, 0)
    expect(firstClear).toBe(true)
    expect(newKey).toBeNull()
    expect(isLevelUnlocked(progress, 0, 1)).toBe(true)
    expect(currentLevel(progress)).toBe('canopy-2')
    expect(completedCount(progress, WORLDS[0])).toBe(1)
  })

  it('does not count a replay twice', () => {
    const once = recordLevelComplete(defaultProgress(), 0, 0).progress
    const twice = recordLevelComplete(once, 0, 0)
    expect(twice.firstClear).toBe(false)
    expect(twice.progress.completedLevels).toEqual(['canopy-1'])
  })

  it('awards the key on the final level, once, and the key opens the next world', () => {
    let progress = defaultProgress()
    const last = WORLDS[0].levelCount - 1
    for (let i = 0; i < last; i++) progress = recordLevelComplete(progress, 0, i).progress
    expect(isWorldUnlocked(progress, 1)).toBe(false)
    const finale = recordLevelComplete(progress, 0, last)
    expect(finale.newKey).toBe('canopy')
    expect(isWorldUnlocked(finale.progress, 1)).toBe(true)
    expect(currentLevel(finale.progress)).toBe('coast-1')
    const replay = recordLevelComplete(finale.progress, 0, last)
    expect(replay.newKey).toBeNull()
    expect(replay.progress.keys).toEqual(['canopy'])
  })

  it('points at the last level when everything is finished', () => {
    let progress = defaultProgress()
    for (let w = 0; w < WORLDS.length; w++) progress = finishWorld(progress, w)
    expect(progress.keys).toHaveLength(WORLDS.length)
    const lastWorld = WORLDS[WORLDS.length - 1]
    expect(currentLevel(progress)).toBe(levelIds(lastWorld).at(-1))
  })

  it('rejects out-of-range levels', () => {
    expect(isLevelUnlocked(defaultProgress(), 0, -1)).toBe(false)
    expect(isLevelUnlocked(defaultProgress(), 0, 99)).toBe(false)
    expect(isLevelUnlocked(defaultProgress(), 9, 0)).toBe(false)
  })
})

describe('game rewards', () => {
  it('pays each game once', () => {
    const first = claimGameReward(defaultProgress(), 'game-a')
    expect(first?.rewardedGames).toEqual(['game-a'])
    expect(claimGameReward(first!, 'game-a')).toBeNull()
    expect(claimGameReward(first!, 'game-b')?.rewardedGames).toEqual(['game-a', 'game-b'])
  })

  it('keeps the list of paid games bounded', () => {
    let progress = defaultProgress()
    for (let i = 0; i < 250; i++) progress = claimGameReward(progress, `g${i}`)!
    expect(progress.rewardedGames).toHaveLength(200)
    expect(progress.rewardedGames.at(-1)).toBe('g249')
  })
})

describe('saved progress', () => {
  it('drops unknown keys, duplicates and junk', () => {
    expect(
      parseProgress({ version: 1, completedLevels: ['canopy-1', 'canopy-1', 5], keys: ['canopy', 'moon', 'canopy'], rewardedGames: 'x' }),
    ).toEqual({ version: 1, completedLevels: ['canopy-1'], keys: ['canopy'], rewardedGames: [] })
    expect(parseProgress({ version: 2 })).toBeNull()
    expect(parseProgress('nope')).toBeNull()
  })

  it('survives a reload and falls back on corrupt storage', () => {
    const storage = memoryStorage()
    createProgressStore(() => storage).set(recordLevelComplete(defaultProgress(), 0, 0).progress)
    expect(createProgressStore(() => storage).get().completedLevels).toEqual(['canopy-1'])
    storage.setItem('krossworld:progress', '{broken')
    expect(createProgressStore(() => storage).get()).toEqual(defaultProgress())
  })
})
