// The adventure's worlds, in order. Adding a world means adding an entry here and a puzzle file;
// the map, progression and keys all follow from this list.
import type { LevelPuzzle } from '../game/types'

export type WorldId = 'canopy' | 'coast' | 'frost' | 'bloom' | 'ember'

export interface WorldDef {
  id: WorldId
  name: string
  tagline: string
  description: string
  keyName: string
  levelCount: number
}

export const WORLDS: WorldDef[] = [
  {
    id: 'canopy',
    name: 'Canopy Gardens',
    tagline: 'Where the words first sprout',
    description: 'A treetop village of greenhouses, rope bridges and humming wind turbines.',
    keyName: 'Seedling Key',
    levelCount: 20,
  },
  {
    id: 'coast',
    name: 'Azure Coast',
    tagline: 'Salt air and sunny letters',
    description: 'Painted harbour houses, coral shallows and sailboats that run on the breeze.',
    keyName: 'Shell Key',
    levelCount: 20,
  },
  {
    id: 'frost',
    name: 'Frosthaven',
    tagline: 'Quiet words under the aurora',
    description: 'Snug cabins, frozen lakes and ice caves beneath shimmering northern lights.',
    keyName: 'Aurora Key',
    levelCount: 20,
  },
  {
    id: 'bloom',
    name: 'Bloomridge',
    tagline: 'Rolling hills of wildflowers',
    description: 'Windmills, stone paths and meadow villages in the middle of spring.',
    keyName: 'Petal Key',
    levelCount: 20,
  },
  {
    id: 'ember',
    name: 'Emberstone',
    tagline: 'Ruins with stories to tell',
    description: 'Sandstone libraries and an oasis town grown back from an ancient city.',
    keyName: 'Sunstone Key',
    levelCount: 20,
  },
]

export function getWorld(id: string): WorldDef | undefined {
  return WORLDS.find((world) => world.id === id)
}

export function levelId(worldId: WorldId, index: number): string {
  return `${worldId}-${index + 1}`
}

export function levelIds(world: WorldDef): string[] {
  return Array.from({ length: world.levelCount }, (_, i) => levelId(world.id, i))
}

// "canopy-3" -> the world and the zero-based level index
export function parseLevelId(id: string): { world: WorldDef; index: number } | null {
  const match = /^([a-z]+)-(\d{1,3})$/.exec(id)
  if (!match) return null
  const world = getWorld(match[1])
  const index = Number(match[2]) - 1
  if (!world || index < 0 || index >= world.levelCount) return null
  return { world, index }
}

// Puzzles are split into one file per world and loaded only when needed
const loaders: Record<WorldId, () => Promise<{ default: unknown }>> = {
  canopy: () => import('../game/puzzles/canopy.json'),
  coast: () => import('../game/puzzles/coast.json'),
  frost: () => import('../game/puzzles/frost.json'),
  bloom: () => import('../game/puzzles/bloom.json'),
  ember: () => import('../game/puzzles/ember.json'),
}

export async function loadWorldPuzzles(worldId: WorldId): Promise<LevelPuzzle[]> {
  const module = await loaders[worldId]()
  return (module.default as { levels: LevelPuzzle[] }).levels
}
