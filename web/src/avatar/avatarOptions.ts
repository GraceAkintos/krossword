// Every choice in the avatar editor. Avatars are built from these layered SVG parts, so any
// combination works without a separate image for each one.

export const SKIN_TONES = [
  '#fce3d0',
  '#f6cdae',
  '#e9b48f',
  '#d59a6d',
  '#b97a4e',
  '#9a5e38',
  '#7a4527',
  '#5a3220',
] as const

export const HAIR_STYLES = [
  'none',
  'buzz',
  'short',
  'curly',
  'afro',
  'bob',
  'long',
  'bun',
  'braids',
  'ponytail',
] as const

export const HAIR_COLORS = [
  '#2b2523',
  '#4a3224',
  '#6f4a30',
  '#9b4a2c',
  '#c9692f',
  '#d9b06a',
  '#a9a9a6',
  '#3e8c86',
  '#9b87c9',
] as const

export const EYE_STYLES = ['round', 'happy', 'wide', 'sleepy'] as const
export const EYE_COLORS = ['#5a3a24', '#2e2420', '#8a6a2e', '#4e7a45', '#3f6fa0', '#6f7c80'] as const
export const MOUTHS = ['smile', 'grin', 'open', 'neutral'] as const
export const FACIAL_HAIR = ['none', 'stubble', 'mustache', 'beard'] as const
export const FACE_DETAILS = ['none', 'freckles', 'blush'] as const
export const OUTFITS = ['tee', 'hoodie', 'overalls', 'vest'] as const
export const HATS = ['none', 'beanie', 'sunhat', 'cap', 'bandana'] as const
export const BACKPACKS = ['none', 'explorer', 'satchel'] as const
export const ACCESSORIES = ['none', 'glasses', 'round-glasses', 'scarf', 'earrings'] as const

// Shared palette for clothes, hats and bags (harmonises with the brand colours)
export const GEAR_COLORS = [
  '#5e9a5e',
  '#a8c8a0',
  '#f2c66b',
  '#d9644f',
  '#3f6fa0',
  '#b55a30',
  '#9b87c9',
  '#24413b',
  '#f4ead2',
] as const

export interface AvatarConfig {
  skin: string
  hairStyle: (typeof HAIR_STYLES)[number]
  hairColor: string
  eyes: (typeof EYE_STYLES)[number]
  eyeColor: string
  mouth: (typeof MOUTHS)[number]
  facialHair: (typeof FACIAL_HAIR)[number]
  faceDetail: (typeof FACE_DETAILS)[number]
  outfit: (typeof OUTFITS)[number]
  outfitColor: string
  hat: (typeof HATS)[number]
  hatColor: string
  backpack: (typeof BACKPACKS)[number]
  backpackColor: string
  accessory: (typeof ACCESSORIES)[number]
}

// Which list each field's value must come from
const CHOICES: { [K in keyof AvatarConfig]: readonly string[] } = {
  skin: SKIN_TONES,
  hairStyle: HAIR_STYLES,
  hairColor: HAIR_COLORS,
  eyes: EYE_STYLES,
  eyeColor: EYE_COLORS,
  mouth: MOUTHS,
  facialHair: FACIAL_HAIR,
  faceDetail: FACE_DETAILS,
  outfit: OUTFITS,
  outfitColor: GEAR_COLORS,
  hat: HATS,
  hatColor: GEAR_COLORS,
  backpack: BACKPACKS,
  backpackColor: GEAR_COLORS,
  accessory: ACCESSORIES,
}

export const DEFAULT_AVATAR: AvatarConfig = {
  skin: SKIN_TONES[3],
  hairStyle: 'curly',
  hairColor: HAIR_COLORS[1],
  eyes: 'round',
  eyeColor: EYE_COLORS[0],
  mouth: 'smile',
  facialHair: 'none',
  faceDetail: 'blush',
  outfit: 'vest',
  outfitColor: GEAR_COLORS[0],
  hat: 'none',
  hatColor: GEAR_COLORS[2],
  backpack: 'explorer',
  backpackColor: GEAR_COLORS[5],
  accessory: 'none',
}

// The pass-and-play opponent's look until they customise it
export const DEFAULT_RIVAL_AVATAR: AvatarConfig = {
  ...DEFAULT_AVATAR,
  skin: SKIN_TONES[1],
  hairStyle: 'ponytail',
  hairColor: HAIR_COLORS[4],
  eyes: 'happy',
  outfit: 'hoodie',
  outfitColor: GEAR_COLORS[4],
  hat: 'cap',
  hatColor: GEAR_COLORS[2],
  backpack: 'none',
  faceDetail: 'freckles',
}

// Keeps every valid field and replaces anything unknown with the default
export function parseAvatar(raw: unknown, fallback: AvatarConfig = DEFAULT_AVATAR): AvatarConfig {
  const source = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {}
  const result = { ...fallback }
  for (const key of Object.keys(CHOICES) as (keyof AvatarConfig)[]) {
    const value = source[key]
    if (typeof value === 'string' && CHOICES[key].includes(value)) {
      ;(result as Record<string, string>)[key] = value
    }
  }
  return result
}

export function randomAvatar(random: () => number = Math.random): AvatarConfig {
  const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)]
  const avatar = {} as Record<string, string>
  for (const key of Object.keys(CHOICES) as (keyof AvatarConfig)[]) {
    avatar[key] = pick(CHOICES[key])
  }
  // Keep randomised explorers looking tidy: hats and bags only some of the time
  if (random() < 0.5) avatar.hat = 'none'
  if (random() < 0.6) avatar.facialHair = 'none'
  return avatar as unknown as AvatarConfig
}

export const NAME_MAX_LENGTH = 16

// Display names are shown as plain text (never HTML). This trims them to a safe, tidy length.
export function cleanName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback
  const cleaned = [...raw.replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/\s+/g, ' ').trim()]
    .slice(0, NAME_MAX_LENGTH)
    .join('')
    .trim()
  return cleaned || fallback
}
