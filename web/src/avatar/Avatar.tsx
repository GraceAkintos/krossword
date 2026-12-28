// The explorer avatar, drawn from layered SVG parts in the order they stack (back to front).
// Original artwork for Krossworld!: flat, matte shapes with one darker facet for depth.
import { memo, useId } from 'react'
import type { AvatarConfig } from './avatarOptions'

interface AvatarProps {
  avatar: AvatarConfig
  // 'bust' crops to head and shoulders (scoreboards); 'full' shows the upper body (editor, hub)
  framing?: 'bust' | 'full'
  className?: string
  title?: string
}

const PINE = '#24413b'
const SHADE = 'rgb(0 0 0 / 14%)'
const LIGHT = 'rgb(255 255 255 / 18%)'

export const Avatar = memo(function Avatar({ avatar, framing = 'full', className, title }: AvatarProps) {
  const clipId = useId()
  const viewBox = framing === 'bust' ? '30 20 140 160' : '0 0 200 260'
  return (
    <svg
      className={className}
      viewBox={viewBox}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="200" height="260" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <BackpackBack avatar={avatar} />
        <HairBack avatar={avatar} />
        <Body avatar={avatar} />
        <Head avatar={avatar} />
        <Face avatar={avatar} />
        <FacialHair avatar={avatar} />
        <HairFront avatar={avatar} />
        <Hat avatar={avatar} />
        <Accessory avatar={avatar} />
        <BackpackStraps avatar={avatar} />
      </g>
    </svg>
  )
})

type PartProps = { avatar: AvatarConfig }

function BackpackBack({ avatar }: PartProps) {
  if (avatar.backpack !== 'explorer') return null
  return (
    <g>
      <rect x="44" y="160" width="112" height="96" rx="22" fill={avatar.backpackColor} />
      <rect x="44" y="160" width="112" height="96" rx="22" fill={SHADE} />
      <rect x="62" y="150" width="76" height="24" rx="12" fill={avatar.backpackColor} />
    </g>
  )
}

function BackpackStraps({ avatar }: PartProps) {
  if (avatar.backpack === 'explorer') {
    return (
      <g fill={avatar.backpackColor}>
        <path d="M70 172 L80 172 L84 256 L72 256 Z" />
        <path d="M130 172 L120 172 L116 256 L128 256 Z" />
        <rect x="69" y="214" width="16" height="10" rx="3" fill={SHADE} />
        <rect x="115" y="214" width="16" height="10" rx="3" fill={SHADE} />
      </g>
    )
  }
  if (avatar.backpack === 'satchel') {
    return (
      <g>
        <path d="M66 172 L78 168 L140 244 L128 250 Z" fill={avatar.backpackColor} />
        <rect x="118" y="226" width="44" height="34" rx="8" fill={avatar.backpackColor} />
        <rect x="118" y="226" width="44" height="14" rx="6" fill={SHADE} />
        <circle cx="140" cy="242" r="3" fill="#f2c66b" />
      </g>
    )
  }
  return null
}

function HairBack({ avatar }: PartProps) {
  const fill = avatar.hairColor
  switch (avatar.hairStyle) {
    case 'afro':
      return <circle cx="100" cy="92" r="66" fill={fill} />
    case 'long':
      return <path d="M50 100 Q46 38 100 38 Q154 38 150 100 L158 206 Q100 222 42 206 Z" fill={fill} />
    case 'bob':
      return <path d="M50 100 Q46 40 100 40 Q154 40 150 100 L152 150 Q100 162 48 150 Z" fill={fill} />
    case 'ponytail':
      return <path d="M138 70 Q176 84 168 150 Q162 178 150 186 Q156 140 132 96 Z" fill={fill} />
    case 'braids':
      return (
        <g fill={fill}>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <ellipse cx="52" cy={124 + i * 16} rx="10" ry="9" />
              <ellipse cx="148" cy={124 + i * 16} rx="10" ry="9" />
            </g>
          ))}
          <circle cx="52" cy="206" r="5" fill="#f2c66b" />
          <circle cx="148" cy="206" r="5" fill="#f2c66b" />
        </g>
      )
    default:
      return null
  }
}

function Body({ avatar }: PartProps) {
  const { outfit, outfitColor, skin } = avatar
  const under = '#f4ead2'
  const torso = 'M58 262 L62 196 Q68 168 100 166 Q132 168 138 196 L142 262 Z'
  const arms = (
    <g>
      <path d="M62 190 Q48 196 46 230 L44 262 L62 262 Z" fill={skin} />
      <path d="M138 190 Q152 196 154 230 L156 262 L138 262 Z" fill={skin} />
      <path d="M138 190 Q152 196 154 230 L156 262 L146 262 Z" fill={SHADE} />
    </g>
  )
  return (
    <g>
      {arms}
      {/* Neck */}
      <rect x="88" y="140" width="24" height="34" rx="8" fill={skin} />
      <rect x="88" y="150" width="24" height="10" fill={SHADE} />
      {outfit === 'tee' && (
        <g>
          <path d={torso} fill={outfitColor} />
          <path d="M60 196 Q50 200 46 220 L62 224 Z" fill={outfitColor} />
          <path d="M140 196 Q150 200 154 220 L138 224 Z" fill={outfitColor} />
          <path d="M88 168 Q100 182 112 168" fill="none" stroke={SHADE} strokeWidth="4" />
          <path d="M100 166 Q132 168 138 196 L142 262 L100 262 Z" fill={SHADE} />
        </g>
      )}
      {outfit === 'hoodie' && (
        <g>
          <path d="M66 176 Q100 150 134 176 Q100 196 66 176 Z" fill={outfitColor} />
          <path d={torso} fill={outfitColor} />
          <path d="M60 196 Q48 202 46 236 L62 238 Z" fill={outfitColor} />
          <path d="M140 196 Q152 202 154 236 L138 238 Z" fill={outfitColor} />
          <path d="M80 174 Q100 192 120 174" fill="none" stroke={SHADE} strokeWidth="6" />
          <line x1="92" y1="184" x2="90" y2="206" stroke={LIGHT} strokeWidth="3" strokeLinecap="round" />
          <line x1="108" y1="184" x2="110" y2="206" stroke={LIGHT} strokeWidth="3" strokeLinecap="round" />
          <rect x="78" y="224" width="44" height="22" rx="8" fill={SHADE} />
          <path d="M100 166 Q132 168 138 196 L142 262 L100 262 Z" fill={SHADE} />
        </g>
      )}
      {outfit === 'overalls' && (
        <g>
          <path d={torso} fill={under} />
          <path d="M60 196 Q50 200 46 220 L62 224 Z" fill={under} />
          <path d="M140 196 Q150 200 154 220 L138 224 Z" fill={under} />
          <path d="M72 206 L128 206 L132 262 L68 262 Z" fill={outfitColor} />
          <rect x="70" y="170" width="10" height="40" rx="3" fill={outfitColor} />
          <rect x="120" y="170" width="10" height="40" rx="3" fill={outfitColor} />
          <circle cx="76" cy="206" r="4" fill="#f2c66b" />
          <circle cx="124" cy="206" r="4" fill="#f2c66b" />
          <rect x="88" y="220" width="24" height="18" rx="4" fill={SHADE} />
          <path d="M100 206 L128 206 L132 262 L100 262 Z" fill={SHADE} />
        </g>
      )}
      {outfit === 'vest' && (
        <g>
          <path d={torso} fill={under} />
          <path d="M60 196 Q50 200 46 220 L62 224 Z" fill={under} />
          <path d="M140 196 Q150 200 154 220 L138 224 Z" fill={under} />
          <path d="M62 196 Q68 170 90 168 L96 262 L58 262 Z" fill={outfitColor} />
          <path d="M138 196 Q132 170 110 168 L104 262 L142 262 Z" fill={outfitColor} />
          <rect x="68" y="212" width="20" height="16" rx="3" fill={SHADE} />
          <rect x="112" y="212" width="20" height="16" rx="3" fill={SHADE} />
          <path d="M110 168 Q132 170 138 196 L142 262 L104 262 Z" fill={SHADE} />
        </g>
      )}
    </g>
  )
}

function Head({ avatar }: PartProps) {
  const { skin } = avatar
  return (
    <g>
      <circle cx="55" cy="110" r="10" fill={skin} />
      <circle cx="145" cy="110" r="10" fill={skin} />
      <circle cx="145" cy="110" r="10" fill={SHADE} />
      <ellipse cx="100" cy="104" rx="46" ry="50" fill={skin} />
      {/* One facet of shade on the right side of the face */}
      <path d="M118 58 Q146 72 146 104 Q146 138 116 152 Q132 118 118 58 Z" fill={SHADE} opacity="0.6" />
    </g>
  )
}

function Face({ avatar }: PartProps) {
  const { eyes, eyeColor, mouth, faceDetail, hairColor } = avatar
  const eyeAt = [82, 118]
  return (
    <g>
      {/* Brows */}
      {eyeAt.map((x) => (
        <path
          key={x}
          d={`M${x - 8} 96 Q${x} 91 ${x + 8} 96`}
          fill="none"
          stroke={hairColor}
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      {eyeAt.map((x) => (
        <Eye key={x} x={x} style={eyes} color={eyeColor} skin={avatar.skin} />
      ))}
      {/* Nose */}
      <path d="M97 120 Q100 125 103 120" fill="none" stroke={SHADE} strokeWidth="3" strokeLinecap="round" />
      {faceDetail === 'blush' && (
        <g fill="#e07a6a" opacity="0.35">
          <ellipse cx="70" cy="126" rx="8" ry="5" />
          <ellipse cx="130" cy="126" rx="8" ry="5" />
        </g>
      )}
      {faceDetail === 'freckles' && (
        <g fill="#8a5a3a" opacity="0.55">
          {[
            [66, 122],
            [72, 127],
            [62, 128],
            [128, 122],
            [134, 127],
            [138, 121],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.8" />
          ))}
        </g>
      )}
      <Mouth style={mouth} />
    </g>
  )
}

function Eye({ x, style, color, skin }: { x: number; style: string; color: string; skin: string }) {
  switch (style) {
    case 'happy':
      return (
        <path
          d={`M${x - 7} 113 Q${x} 104 ${x + 7} 113`}
          fill="none"
          stroke={PINE}
          strokeWidth="4"
          strokeLinecap="round"
        />
      )
    case 'wide':
      return (
        <g>
          <ellipse cx={x} cy="110" rx="8" ry="9" fill="#fff" />
          <circle cx={x} cy="111" r="5" fill={color} />
          <circle cx={x + 1.5} cy="109" r="1.8" fill="#fff" />
        </g>
      )
    case 'sleepy':
      return (
        <g>
          <circle cx={x} cy="111" r="5.5" fill={color} />
          <path d={`M${x - 8} 111 L${x + 8} 111 L${x + 8} 103 L${x - 8} 103 Z`} fill={skin} />
          <line x1={x - 7} y1="111" x2={x + 7} y2="111" stroke={PINE} strokeWidth="3" strokeLinecap="round" />
        </g>
      )
    default:
      return (
        <g>
          <circle cx={x} cy="110" r="6" fill={color} />
          <circle cx={x} cy="110" r="6" fill="none" stroke={PINE} strokeWidth="1.5" opacity="0.5" />
          <circle cx={x + 2} cy="108" r="2" fill="#fff" />
        </g>
      )
  }
}

function Mouth({ style }: { style: string }) {
  switch (style) {
    case 'grin':
      return (
        <g>
          <path d="M87 130 Q100 150 113 130 Z" fill="#6b2d2a" />
          <path d="M89 131 L111 131 L109 135 L91 135 Z" fill="#fff" />
        </g>
      )
    case 'open':
      return <ellipse cx="100" cy="136" rx="6" ry="7" fill="#6b2d2a" />
    case 'neutral':
      return <line x1="92" y1="135" x2="108" y2="135" stroke={PINE} strokeWidth="3.5" strokeLinecap="round" />
    default:
      return <path d="M89 132 Q100 143 111 132" fill="none" stroke={PINE} strokeWidth="3.5" strokeLinecap="round" />
  }
}

function FacialHair({ avatar }: PartProps) {
  const fill = avatar.hairColor
  switch (avatar.facialHair) {
    case 'stubble':
      return (
        <path
          d="M64 118 Q66 152 100 156 Q134 152 136 118 Q130 146 100 148 Q70 146 64 118 Z"
          fill={fill}
          opacity="0.3"
        />
      )
    case 'mustache':
      return <path d="M86 128 Q93 122 100 126 Q107 122 114 128 Q107 132 100 129 Q93 132 86 128 Z" fill={fill} />
    case 'beard':
      return (
        <g>
          <path
            d="M58 108 Q58 160 100 162 Q142 160 142 108 Q136 128 124 130 Q112 126 100 127 Q88 126 76 130 Q64 128 58 108 Z"
            fill={fill}
          />
          {/* Keep the mouth visible */}
          <ellipse cx="100" cy="135" rx="12" ry="6" fill={avatar.skin} />
          <Mouth style={avatar.mouth} />
        </g>
      )
    default:
      return null
  }
}

function HairFront({ avatar }: PartProps) {
  const fill = avatar.hairColor
  switch (avatar.hairStyle) {
    case 'buzz':
      return (
        <path d="M55 100 Q56 52 100 50 Q144 52 145 100 Q140 72 100 68 Q60 72 55 100 Z" fill={fill} opacity="0.85" />
      )
    case 'short':
      return (
        <path
          d="M52 108 Q46 48 100 44 Q154 48 148 108 Q146 84 134 76 Q118 88 96 80 Q78 90 66 80 Q56 90 52 108 Z"
          fill={fill}
        />
      )
    case 'curly':
      return (
        <g fill={fill}>
          {[
            [58, 92, 15],
            [68, 70, 17],
            [88, 56, 18],
            [112, 55, 18],
            [132, 68, 17],
            [144, 90, 15],
            [54, 110, 10],
            [146, 110, 10],
            [100, 70, 12],
          ].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      )
    case 'afro':
      return (
        <g fill={fill}>
          {[64, 82, 100, 118, 136].map((cx) => (
            <circle key={cx} cx={cx} cy={72 - (cx === 100 ? 4 : 0)} r="14" />
          ))}
        </g>
      )
    case 'bob':
      return <path d="M52 104 Q50 44 100 44 Q150 44 148 104 L144 90 Q100 86 56 90 Z" fill={fill} />
    case 'long':
      return (
        <path d="M52 112 Q48 42 100 42 Q152 42 148 112 Q142 74 112 70 Q118 84 104 90 Q92 72 60 80 Q54 96 52 112 Z" fill={fill} />
      )
    case 'bun':
      return (
        <g fill={fill}>
          <circle cx="100" cy="40" r="18" />
          <path d="M54 102 Q50 50 100 48 Q150 50 146 102 Q140 76 100 72 Q60 76 54 102 Z" />
        </g>
      )
    case 'braids':
    case 'ponytail':
      return (
        <g fill={fill}>
          <path d="M53 104 Q50 48 100 46 Q150 48 147 104 Q142 76 104 72 Q70 70 53 104 Z" />
          {avatar.hairStyle === 'ponytail' && <circle cx="140" cy="76" r="7" fill="#f2c66b" />}
        </g>
      )
    default:
      return null
  }
}

function Hat({ avatar }: PartProps) {
  const fill = avatar.hatColor
  switch (avatar.hat) {
    case 'beanie':
      return (
        <g>
          <path d="M50 90 Q50 34 100 32 Q150 34 150 90 Z" fill={fill} />
          <path d="M100 32 Q150 34 150 90 L118 90 Q122 50 100 32 Z" fill={SHADE} />
          <rect x="46" y="80" width="108" height="18" rx="9" fill={fill} />
          <rect x="46" y="80" width="108" height="18" rx="9" fill={SHADE} />
          <circle cx="100" cy="28" r="10" fill="#f4ead2" />
        </g>
      )
    case 'sunhat':
      return (
        <g>
          <ellipse cx="100" cy="78" rx="80" ry="17" fill={fill} />
          <ellipse cx="100" cy="82" rx="80" ry="13" fill={SHADE} />
          <path d="M62 78 Q64 30 100 30 Q136 30 138 78 Z" fill={fill} />
          <path d="M100 30 Q136 30 138 78 L114 78 Q118 44 100 30 Z" fill={SHADE} />
          <rect x="62" y="66" width="76" height="10" fill="#d9644f" opacity="0.85" />
          <circle cx="126" cy="70" r="6" fill="#f2c66b" />
        </g>
      )
    case 'cap':
      return (
        <g>
          <path d="M54 84 Q54 36 100 34 Q146 36 146 84 Z" fill={fill} />
          <path d="M100 34 Q146 36 146 84 L120 84 Q124 48 100 34 Z" fill={SHADE} />
          <path d="M56 80 Q100 70 150 80 Q160 92 132 94 Q100 88 60 92 Z" fill={fill} />
          <path d="M60 88 Q100 82 150 86 Q150 92 132 94 Q100 88 60 92 Z" fill={SHADE} />
          <circle cx="100" cy="36" r="5" fill={SHADE} />
        </g>
      )
    case 'bandana':
      return (
        <g>
          <path d="M52 86 Q56 60 100 58 Q144 60 148 86 Q100 74 52 86 Z" fill={fill} />
          <path d="M146 80 L166 70 L162 88 Z M146 82 L168 90 L156 100 Z" fill={fill} />
          <circle cx="80" cy="72" r="2.5" fill="#fff" opacity="0.8" />
          <circle cx="104" cy="68" r="2.5" fill="#fff" opacity="0.8" />
          <circle cx="126" cy="72" r="2.5" fill="#fff" opacity="0.8" />
        </g>
      )
    default:
      return null
  }
}

function Accessory({ avatar }: PartProps) {
  switch (avatar.accessory) {
    case 'glasses':
      return (
        <g fill="none" stroke={PINE} strokeWidth="3">
          <rect x="68" y="101" width="28" height="19" rx="6" fill="rgb(255 255 255 / 25%)" />
          <rect x="104" y="101" width="28" height="19" rx="6" fill="rgb(255 255 255 / 25%)" />
          <path d="M96 108 Q100 104 104 108" />
        </g>
      )
    case 'round-glasses':
      return (
        <g fill="rgb(255 255 255 / 25%)" stroke="#b55a30" strokeWidth="3">
          <circle cx="82" cy="110" r="12" />
          <circle cx="118" cy="110" r="12" />
          <path d="M94 108 Q100 104 106 108" fill="none" />
        </g>
      )
    case 'scarf':
      return (
        <g>
          <path d="M70 160 Q100 178 130 160 L134 174 Q100 192 66 174 Z" fill="#d9644f" />
          <path d="M112 176 L124 176 L128 214 L114 214 Z" fill="#d9644f" />
          <path d="M112 176 L124 176 L128 214 L114 214 Z" fill={SHADE} />
          <path d="M72 166 L128 166" stroke={LIGHT} strokeWidth="3" />
        </g>
      )
    case 'earrings':
      return (
        <g fill="#f2c66b">
          <circle cx="54" cy="124" r="4.5" />
          <circle cx="146" cy="124" r="4.5" />
        </g>
      )
    default:
      return null
  }
}
