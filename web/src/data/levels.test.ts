// Checks every shipped level: it must build, be solvable from its tiles, and match its world.
import { describe, expect, it } from 'vitest'
import { createGame, JOKER } from '../game/engine'
import { buildGrid } from '../game/grid'
import { hasPicture } from '../art/pictureArt'
import legacyPuzzle from '../game/puzzles/krossworld-2.json'
import { levelIds, loadWorldPuzzles, parseLevelId, WORLDS } from './worlds'

describe('level content', async () => {
  const all = await Promise.all(WORLDS.map(async (world) => ({ world, levels: await loadWorldPuzzles(world.id) })))

  it('has 100 levels, 20 per world, with unique ids', () => {
    const ids = all.flatMap(({ levels }) => levels.map((level) => level.id))
    expect(ids).toHaveLength(100)
    expect(new Set(ids).size).toBe(100)
    for (const { world, levels } of all) expect(levels).toHaveLength(world.levelCount)
  })

  it('keeps the original puzzle as the first level so old saves carry over', () => {
    expect(all[0].levels[0].id).toBe(legacyPuzzle.id)
  })

  it('every level builds and every answer fits its clue', () => {
    for (const { levels } of all) {
      for (const level of levels) {
        const grid = buildGrid(level)
        expect(grid).toHaveLength(level.height)
        expect(grid.every((row) => row.length === level.width)).toBe(true)
        for (const cell of level.clueCells) {
          for (const clue of cell.clues) {
            expect(clue.text.trim().length).toBeGreaterThan(0)
            expect(clue.answer).toMatch(/^[A-Z]+$/)
            if (clue.picture !== undefined) expect(hasPicture(clue.picture)).toBe(true)
          }
        }
        expect(level.difficulty).toBeGreaterThanOrEqual(1)
        expect(level.difficulty).toBeLessThanOrEqual(5)
      }
    }
  })

  it('every level deals a full bag with every needed letter', () => {
    for (const { levels } of all) {
      for (const level of levels) {
        const game = createGame(level, ['you', 'opponent'], 7)
        const needed = game.board.flat().flatMap((cell) => (cell ? [cell.solution] : []))
        const tiles = [...game.bag, ...game.players.flatMap((p) => p.rack)]
        const counts = new Map<string, number>()
        for (const tile of tiles) counts.set(tile.letter, (counts.get(tile.letter) ?? 0) + 1)
        const jokers = counts.get(JOKER) ?? 0
        let missing = 0
        for (const letter of needed) {
          const left = counts.get(letter) ?? 0
          if (left > 0) counts.set(letter, left - 1)
          else missing++
        }
        expect(missing).toBeLessThanOrEqual(jokers)
      }
    }
  })

  it('level ids parse back to their world', () => {
    for (const world of WORLDS) {
      for (const [index, id] of levelIds(world).entries()) expect(parseLevelId(id)).toEqual({ world, index })
    }
    expect(parseLevelId('canopy-0')).toBeNull()
    expect(parseLevelId('canopy-21')).toBeNull()
    expect(parseLevelId('moon-1')).toBeNull()
  })
})
