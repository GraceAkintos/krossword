// Adventure progress: completed levels, collected keys, and which finished games already paid out
// a hint. All rules are pure functions over the world list, so they're easy to test.
import { levelIds, WORLDS, type WorldDef, type WorldId } from '../data/worlds'
import { createPersistentStore, isRecord, stringList, type StorageLike } from './persist'

export interface Progress {
  version: 1
  completedLevels: string[]
  keys: WorldId[]
  // Games (by game key) that already earned their hint, so reloads can't pay out twice
  rewardedGames: string[]
}

export function defaultProgress(): Progress {
  return { version: 1, completedLevels: [], keys: [], rewardedGames: [] }
}

const WORLD_IDS = new Set<string>(WORLDS.map((world) => world.id))

export function parseProgress(raw: unknown): Progress | null {
  if (!isRecord(raw) || raw.version !== 1) return null
  const worldIds = (value: unknown) =>
    [...new Set(stringList(value).filter((id) => WORLD_IDS.has(id)))] as WorldId[]
  return {
    version: 1,
    completedLevels: [...new Set(stringList(raw.completedLevels))],
    keys: worldIds(raw.keys),
    rewardedGames: stringList(raw.rewardedGames, 200),
  }
}

export function isWorldUnlocked(progress: Progress, worldIndex: number, worlds: WorldDef[] = WORLDS) {
  if (worldIndex === 0) return true
  const previous = worlds[worldIndex - 1]
  return previous !== undefined && progress.keys.includes(previous.id)
}

export function isLevelCompleted(progress: Progress, id: string): boolean {
  return progress.completedLevels.includes(id)
}

export function isLevelUnlocked(
  progress: Progress,
  worldIndex: number,
  levelIndex: number,
  worlds: WorldDef[] = WORLDS,
): boolean {
  const world = worlds[worldIndex]
  if (!world || levelIndex < 0 || levelIndex >= world.levelCount) return false
  if (!isWorldUnlocked(progress, worldIndex, worlds)) return false
  if (levelIndex === 0) return true
  return isLevelCompleted(progress, levelIds(world)[levelIndex - 1])
}

export function completedCount(progress: Progress, world: WorldDef): number {
  return levelIds(world).filter((id) => isLevelCompleted(progress, id)).length
}

// The level "Continue adventure" should open: the first unlocked level not yet completed,
// or the last level of the furthest world if everything is done.
export function currentLevel(progress: Progress, worlds: WorldDef[] = WORLDS): string {
  for (const [worldIndex, world] of worlds.entries()) {
    if (!isWorldUnlocked(progress, worldIndex, worlds)) break
    const next = levelIds(world).find((id) => !isLevelCompleted(progress, id))
    if (next) return next
  }
  const last = worlds[worlds.length - 1]
  return levelIds(last)[last.levelCount - 1]
}

export interface CompletionOutcome {
  progress: Progress
  firstClear: boolean
  // Set when this completion earned a world's key for the first time
  newKey: WorldId | null
}

// Records a finished level (grid complete, whoever won). Calling it again changes nothing.
export function recordLevelComplete(
  progress: Progress,
  worldIndex: number,
  levelIndex: number,
  worlds: WorldDef[] = WORLDS,
): CompletionOutcome {
  const world = worlds[worldIndex]
  const id = levelIds(world)[levelIndex]
  const firstClear = !progress.completedLevels.includes(id)
  const next: Progress = {
    ...progress,
    completedLevels: firstClear ? [...progress.completedLevels, id] : progress.completedLevels,
  }
  const isFinalLevel = levelIndex === world.levelCount - 1
  const newKey = isFinalLevel && !progress.keys.includes(world.id) ? world.id : null
  if (newKey) next.keys = [...progress.keys, newKey]
  return { progress: next, firstClear, newKey }
}

// Marks a game as rewarded. Returns null if it already was (so no second hint is paid).
export function claimGameReward(progress: Progress, gameKey: string): Progress | null {
  if (progress.rewardedGames.includes(gameKey)) return null
  return { ...progress, rewardedGames: [...progress.rewardedGames, gameKey].slice(-200) }
}

export function createProgressStore(storage?: () => StorageLike | null) {
  return createPersistentStore('krossworld:progress', defaultProgress, parseProgress, storage)
}

export const progressStore = createProgressStore()
