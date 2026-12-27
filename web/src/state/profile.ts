// The local player profile: name and avatar, plus the pass-and-play opponent's. Stored on this
// device only; there are no online accounts yet.
import {
  cleanName,
  DEFAULT_AVATAR,
  DEFAULT_RIVAL_AVATAR,
  parseAvatar,
  type AvatarConfig,
} from '../avatar/avatarOptions'
import { createPersistentStore, isRecord, type StorageLike } from './persist'

export interface PlayerLook {
  name: string
  avatar: AvatarConfig
}

export interface Profile {
  version: 1
  player: PlayerLook
  rival: PlayerLook
  onboarded: boolean
}

export const DEFAULT_PLAYER_NAME = 'Explorer'
export const DEFAULT_RIVAL_NAME = 'Rival'

export function defaultProfile(): Profile {
  return {
    version: 1,
    player: { name: DEFAULT_PLAYER_NAME, avatar: DEFAULT_AVATAR },
    rival: { name: DEFAULT_RIVAL_NAME, avatar: DEFAULT_RIVAL_AVATAR },
    onboarded: false,
  }
}

function parseLook(raw: unknown, fallback: PlayerLook): PlayerLook {
  if (!isRecord(raw)) return fallback
  return { name: cleanName(raw.name, fallback.name), avatar: parseAvatar(raw.avatar, fallback.avatar) }
}

export function parseProfile(raw: unknown): Profile | null {
  if (!isRecord(raw) || raw.version !== 1) return null
  const fallback = defaultProfile()
  return {
    version: 1,
    player: parseLook(raw.player, fallback.player),
    rival: parseLook(raw.rival, fallback.rival),
    onboarded: raw.onboarded === true,
  }
}

export function createProfileStore(storage?: () => StorageLike | null) {
  return createPersistentStore('krossworld:profile', defaultProfile, parseProfile, storage)
}

export const profileStore = createProfileStore()
