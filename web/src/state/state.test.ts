import { describe, expect, it } from 'vitest'
import { DEFAULT_AVATAR, DEFAULT_RIVAL_AVATAR, NAME_MAX_LENGTH, cleanName, parseAvatar, randomAvatar } from '../avatar/avatarOptions'
import { memoryStorage } from '../test/memoryStorage'
import { deleteAllData, krossworldKeys, resetProgress } from './dataControls'
import { DEFAULT_PLAYER_NAME, createProfileStore, defaultProfile, parseProfile } from './profile'
import { defaultSettings, parseSettings, prefersReducedMotion } from './settings'

describe('profile', () => {
  it('fills in missing or invalid parts with defaults', () => {
    const parsed = parseProfile({ version: 1, player: { name: '  Ada  ', avatar: { hat: 'beanie', skin: 'purple' } }, onboarded: true })
    expect(parsed?.player.name).toBe('Ada')
    expect(parsed?.player.avatar.hat).toBe('beanie')
    expect(parsed?.player.avatar.skin).toBe(DEFAULT_AVATAR.skin)
    expect(parsed?.rival.avatar).toEqual(DEFAULT_RIVAL_AVATAR)
    expect(parsed?.onboarded).toBe(true)
    expect(parseProfile({ version: 9 })).toBeNull()
  })

  it('persists the explorer', () => {
    const storage = memoryStorage()
    const profile = defaultProfile()
    createProfileStore(() => storage).set({ ...profile, player: { ...profile.player, name: 'Robin' }, onboarded: true })
    const reloaded = createProfileStore(() => storage).get()
    expect(reloaded.player.name).toBe('Robin')
    expect(reloaded.onboarded).toBe(true)
  })
})

describe('display names', () => {
  it('trims, collapses spaces, strips control characters and limits length', () => {
    expect(cleanName('  Sky\u0000 \n  Walker\u200b ', 'x')).toBe('Sky Walker')
    expect(cleanName('a'.repeat(40), 'x')).toHaveLength(NAME_MAX_LENGTH)
    expect(cleanName('   ', DEFAULT_PLAYER_NAME)).toBe(DEFAULT_PLAYER_NAME)
    expect(cleanName(42, DEFAULT_PLAYER_NAME)).toBe(DEFAULT_PLAYER_NAME)
  })

  it('keeps emoji and accented letters whole', () => {
    expect(cleanName('Zoë 🌿', 'x')).toBe('Zoë 🌿')
  })
})

describe('avatars', () => {
  it('only keeps known options', () => {
    expect(parseAvatar({ ...DEFAULT_AVATAR, hat: '<script>' })).toEqual(DEFAULT_AVATAR)
    expect(parseAvatar(null)).toEqual(DEFAULT_AVATAR)
  })

  it('random avatars are always valid', () => {
    let seed = 1
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
    for (let i = 0; i < 50; i++) {
      const avatar = randomAvatar(random)
      expect(parseAvatar(avatar)).toEqual(avatar)
    }
  })
})

describe('settings', () => {
  it('parses and defaults', () => {
    expect(parseSettings({ version: 1, motion: 'reduced', largeClues: true })).toEqual({
      version: 1,
      motion: 'reduced',
      largeClues: true,
      turnScreen: true,
    })
    expect(parseSettings({ version: 1, motion: 'fast' })).toEqual(defaultSettings())
  })

  it('combines the motion setting with the system preference', () => {
    expect(prefersReducedMotion('system', true)).toBe(true)
    expect(prefersReducedMotion('system', false)).toBe(false)
    expect(prefersReducedMotion('full', true)).toBe(false)
    expect(prefersReducedMotion('reduced', false)).toBe(true)
  })
})

describe('data controls', () => {
  const everything = {
    'krossworld:progress': '{}',
    'krossworld:save:canopy-1': '{}',
    'krossworld:game': '{}',
    'krossworld:profile': '{}',
    'krossworld:settings': '{}',
    'krossworld:hints': '3',
    'another-app': 'keep me',
  }

  it('reset forgets progress and games but keeps the explorer, settings and hints', () => {
    const storage = memoryStorage(everything)
    resetProgress(storage)
    expect(krossworldKeys(storage).sort()).toEqual(['krossworld:hints', 'krossworld:profile', 'krossworld:settings'])
    expect(storage.getItem('another-app')).toBe('keep me')
  })

  it('delete removes every Krossworld! key and nothing else', () => {
    const storage = memoryStorage(everything)
    deleteAllData(storage)
    expect(krossworldKeys(storage)).toEqual([])
    expect(storage.getItem('another-app')).toBe('keep me')
  })
})
