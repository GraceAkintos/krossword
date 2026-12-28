import { describe, expect, it } from 'vitest'
import { createWalletStore, parseHints, STARTING_HINTS } from './wallet'
import { memoryStorage } from '../test/memoryStorage'

describe('hint wallet', () => {
  it('starts with the starting hints', () => {
    expect(createWalletStore(() => memoryStorage()).get()).toBe(STARTING_HINTS)
  })

  it('keeps a balance saved by the previous version', () => {
    expect(createWalletStore(() => memoryStorage({ 'krossworld:hints': '7' })).get()).toBe(7)
  })

  it('persists changes', () => {
    const storage = memoryStorage()
    createWalletStore(() => storage).update((n) => n - 1)
    expect(createWalletStore(() => storage).get()).toBe(STARTING_HINTS - 1)
  })

  it('rejects invalid balances', () => {
    expect(parseHints(-1)).toBeNull()
    expect(parseHints(2.5)).toBeNull()
    expect(parseHints('5')).toBeNull()
    expect(parseHints(1000)).toBeNull()
    expect(parseHints(0)).toBe(0)
    expect(createWalletStore(() => memoryStorage({ 'krossworld:hints': 'garbage' })).get()).toBe(STARTING_HINTS)
  })
})
