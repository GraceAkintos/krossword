// Reusable low-poly scenery pieces (original artwork). Each piece is drawn at (x, y) = its base,
// scaled by s. Moving parts use the CSS classes in scene.css, which reduced-motion turns off.
import type { CSSProperties } from 'react'

const SHADE = 'rgb(0 0 0 / 13%)'

function mulberry32(seed: number): () => number {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function at(x: number, y: number, s = 1) {
  return `translate(${x} ${y}) scale(${s})`
}

export function Cloud({ x, y, s = 1, duration = 70, color = '#ffffff' }: { x: number; y: number; s?: number; duration?: number; color?: string }) {
  return (
    <g transform={at(x, y, s)}>
      <g className="scene-drift" style={{ animationDuration: `${duration}s` } as CSSProperties} fill={color} opacity="0.92">
        <ellipse cx="0" cy="0" rx="46" ry="16" />
        <ellipse cx="-18" cy="-10" rx="22" ry="16" />
        <ellipse cx="14" cy="-14" rx="26" ry="20" />
      </g>
    </g>
  )
}

export function Mountains({ points, base, light, dark }: { points: [number, number][]; base: number; light: string; dark: string }) {
  const outline = [[points[0][0], base], ...points, [points[points.length - 1][0], base]]
  const facets = points.flatMap((p, i) => {
    const next = points[i + 1]
    const prev = points[i - 1]
    // A peak is higher than both neighbours: shade its right-hand face
    if (!next || !prev || p[1] > prev[1] || p[1] > next[1]) return []
    return [`${p[0]},${p[1]} ${next[0]},${next[1]} ${next[0]},${base} ${p[0]},${base}`]
  })
  return (
    <g>
      <polygon points={outline.map((p) => p.join(',')).join(' ')} fill={light} />
      {facets.map((f) => (
        <polygon key={f} points={f} fill={dark} />
      ))}
    </g>
  )
}

export function RoundTree({ x, y, s = 1, leaf = '#5e9a5e', leafDark = '#4a824c', trunk = '#8a5a3a', sway = true }: { x: number; y: number; s?: number; leaf?: string; leafDark?: string; trunk?: string; sway?: boolean }) {
  return (
    <g transform={at(x, y, s)}>
      <rect x="-5" y="-38" width="10" height="38" fill={trunk} />
      <g className={sway ? 'scene-sway' : undefined}>
        <polygon points="0,-104 34,-82 40,-46 0,-30 -40,-46 -34,-82" fill={leaf} />
        <polygon points="0,-104 34,-82 40,-46 0,-30" fill={leafDark} />
        <polygon points="-20,-86 -6,-96 -12,-70" fill="rgb(255 255 255 / 15%)" />
      </g>
    </g>
  )
}

export function Pine({ x, y, s = 1, leaf = '#3f7a5a', leafDark = '#2f6249', snow = false }: { x: number; y: number; s?: number; leaf?: string; leafDark?: string; snow?: boolean }) {
  return (
    <g transform={at(x, y, s)}>
      <rect x="-4" y="-20" width="8" height="20" fill="#6b4a30" />
      <g className="scene-sway">
        <polygon points="0,-112 26,-62 -26,-62" fill={leaf} />
        <polygon points="0,-112 26,-62 0,-62" fill={leafDark} />
        <polygon points="0,-80 34,-18 -34,-18" fill={leaf} />
        <polygon points="0,-80 34,-18 0,-18" fill={leafDark} />
        {snow && (
          <g fill="#f4f7ff">
            <polygon points="0,-112 11,-90 -11,-90" />
            <polygon points="-26,-62 -14,-68 -4,-62" />
            <polygon points="0,-80 14,-54 -14,-54" />
            <polygon points="-34,-18 -18,-24 -6,-18" />
          </g>
        )}
      </g>
    </g>
  )
}

export function Palm({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`${at(x, y, s)} ${flip ? 'scale(-1 1)' : ''}`}>
      <path d="M-4 0 Q-2 -60 14 -110 L22 -108 Q6 -60 6 0 Z" fill="#9a6a3e" />
      <g className="scene-sway" transform="translate(18 -110)">
        <path d="M0 0 Q-40 -20 -70 6 Q-36 -6 0 6 Z" fill="#3f8a4f" />
        <path d="M0 0 Q40 -24 72 2 Q38 -4 0 6 Z" fill="#4f9a5a" />
        <path d="M0 0 Q-20 -40 -46 -44 Q-14 -24 2 4 Z" fill="#4f9a5a" />
        <path d="M0 0 Q24 -42 52 -40 Q20 -22 -2 4 Z" fill="#3f8a4f" />
        <circle cx="-4" cy="6" r="5" fill="#7a5230" />
        <circle cx="6" cy="8" r="5" fill="#7a5230" />
      </g>
    </g>
  )
}

export function House({ x, y, w = 80, h = 70, wall = '#f4ead2', roof = '#5e9a5e', solar = false, glow = false, garden = false, door = '#b55a30' }: { x: number; y: number; w?: number; h?: number; wall?: string; roof?: string; solar?: boolean; glow?: boolean; garden?: boolean; door?: string }) {
  const window = glow ? '#f8d27a' : '#cfe6ee'
  const roofH = w * 0.45
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} fill={wall} />
      <rect x={0} y={-h} width={w / 2} height={h} fill={SHADE} />
      <polygon points={`${-w / 2 - 8},${-h} 0,${-h - roofH} ${w / 2 + 8},${-h}`} fill={roof} />
      <polygon points={`0,${-h - roofH} ${w / 2 + 8},${-h} 0,${-h}`} fill={SHADE} />
      {solar && (
        <polygon
          points={`${-w / 2 + 2},${-h - 4} ${-6},${-h - roofH + 8} ${-2},${-h - roofH + 12} ${-w / 2 + 10},${-h - 2}`}
          fill="#2f4f7a"
          stroke="#cfe6ee"
          strokeWidth="1"
        />
      )}
      {garden && (
        <g>
          <ellipse cx={w / 4} cy={-h - roofH * 0.35} rx="9" ry="6" fill="#5e9a5e" />
          <ellipse cx={w / 4 + 10} cy={-h - roofH * 0.25} rx="7" ry="5" fill="#7db47a" />
        </g>
      )}
      <rect x={-w / 2 + 10} y={-h + 14} width={w * 0.22} height={h * 0.26} rx="2" fill={window} />
      <rect x={w / 2 - 10 - w * 0.22} y={-h + 14} width={w * 0.22} height={h * 0.26} rx="2" fill={window} />
      <rect x={-w * 0.11} y={-h * 0.42} width={w * 0.22} height={h * 0.42} rx="3" fill={door} />
    </g>
  )
}

export function Turbine({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={at(x, y, s)}>
      <polygon points="-4,0 4,0 2,-150 -2,-150" fill="#f4f7f4" />
      <polygon points="0,0 4,0 2,-150 0,-150" fill={SHADE} />
      <g transform="translate(0 -150)">
        <g className="scene-spin">
          {[0, 120, 240].map((angle) => (
            <path key={angle} d="M-3 0 Q-6 -36 0 -70 Q6 -36 3 0 Z" fill="#ffffff" transform={`rotate(${angle})`} />
          ))}
        </g>
        <circle r="6" fill="#dfe8e4" />
      </g>
    </g>
  )
}

export function Windmill({ x, y, s = 1, body = '#f4ead2', roof = '#b55a30' }: { x: number; y: number; s?: number; body?: string; roof?: string }) {
  return (
    <g transform={at(x, y, s)}>
      <polygon points="-26,0 26,0 18,-110 -18,-110" fill={body} />
      <polygon points="0,0 26,0 18,-110 0,-110" fill={SHADE} />
      <polygon points="-24,-108 0,-140 24,-108" fill={roof} />
      <rect x="-8" y="-30" width="16" height="30" rx="7" fill="#6b4a30" />
      <rect x="-6" y="-80" width="12" height="14" rx="2" fill="#cfe6ee" />
      <g transform="translate(0 -112)">
        <g className="scene-spin scene-spin-slow">
          {[0, 90, 180, 270].map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <rect x="-2" y="-78" width="4" height="78" fill="#8a5a3a" />
              <rect x="2" y="-74" width="18" height="56" fill="#fbf5e6" stroke="#8a5a3a" strokeWidth="2" />
            </g>
          ))}
        </g>
        <circle r="6" fill="#6b4a30" />
      </g>
    </g>
  )
}

export function Greenhouse({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={at(x, y, s)}>
      <path d="M-60 0 L-60 -40 Q0 -96 60 -40 L60 0 Z" fill="#cfe6ee" opacity="0.9" />
      <path d="M0 -68 Q36 -64 60 -40 L60 0 L0 0 Z" fill={SHADE} />
      <g stroke="#f4f7f4" strokeWidth="3" fill="none">
        <path d="M-60 -40 Q0 -96 60 -40" />
        <line x1="-30" y1="0" x2="-30" y2="-62" />
        <line x1="0" y1="0" x2="0" y2="-68" />
        <line x1="30" y1="0" x2="30" y2="-62" />
        <line x1="-60" y1="-20" x2="60" y2="-20" />
      </g>
      <ellipse cx="-30" cy="-6" rx="16" ry="8" fill="#5e9a5e" />
      <ellipse cx="18" cy="-8" rx="20" ry="10" fill="#7db47a" />
      <circle cx="22" cy="-14" r="4" fill="#f2c66b" />
    </g>
  )
}

export function Arch({ x, y, s = 1, stone = '#d9a774', dark = '#b98758' }: { x: number; y: number; s?: number; stone?: string; dark?: string }) {
  return (
    <g transform={at(x, y, s)}>
      <path d="M-50 0 L-50 -80 Q0 -130 50 -80 L50 0 L28 0 L28 -72 Q0 -100 -28 -72 L-28 0 Z" fill={stone} />
      <path d="M28 0 L28 -72 Q40 -70 50 -80 L50 0 Z" fill={dark} />
      <rect x="-56" y="-88" width="20" height="10" fill={dark} />
      <path d="M-14 -112 L-4 -118 L4 -112 Z" fill={dark} />
    </g>
  )
}

export function Column({ x, y, s = 1, broken = false }: { x: number; y: number; s?: number; broken?: boolean }) {
  const top = broken ? -54 : -90
  return (
    <g transform={at(x, y, s)}>
      <rect x="-12" y={top} width="24" height={-top} fill="#e0b583" />
      <rect x="0" y={top} width="12" height={-top} fill={SHADE} />
      {broken ? (
        <polygon points={`-12,${top} -4,${top - 10} 4,${top - 4} 12,${top - 12} 12,${top} -12,${top}`} fill="#e0b583" />
      ) : (
        <rect x="-16" y={top - 8} width="32" height="10" fill="#c99868" />
      )}
      <rect x="-16" y="-8" width="32" height="8" fill="#c99868" />
    </g>
  )
}

export function Flowers({ x0, x1, y0, y1, count, colors, seed }: { x0: number; x1: number; y0: number; y1: number; count: number; colors: string[]; seed: number }) {
  const random = mulberry32(seed)
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const x = x0 + random() * (x1 - x0)
        const y = y0 + random() * (y1 - y0)
        const r = 2.5 + random() * 2.5
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={x} y2={y + 8} stroke="#4a824c" strokeWidth="1.5" />
            <circle cx={x} cy={y} r={r} fill={colors[i % colors.length]} />
          </g>
        )
      })}
    </g>
  )
}

export function Birds({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={at(x, y, s)} className="scene-glide" fill="none" stroke="#24413b" strokeWidth="2.5" strokeLinecap="round" opacity="0.6">
      <path d="M0 0 Q6 -6 12 0 Q18 -6 24 0" />
      <path d="M34 -14 Q39 -19 44 -14 Q49 -19 54 -14" />
    </g>
  )
}

export function Waves({ y, width = 800, color = '#ffffff' }: { y: number; width?: number; color?: string }) {
  const path = Array.from({ length: Math.ceil(width / 40) + 2 }, () => `q10 -6 20 0 t20 0`).join(' ')
  return (
    <g className="scene-waves" stroke={color} strokeWidth="3" fill="none" opacity="0.7" strokeLinecap="round">
      <path d={`M-40 ${y} ${path}`} />
      <path d={`M-20 ${y + 24} ${path}`} opacity="0.6" />
    </g>
  )
}

export function Boat({ x, y, s = 1, sail = '#fbf5e6' }: { x: number; y: number; s?: number; sail?: string }) {
  return (
    <g transform={at(x, y, s)}>
      <g className="scene-bob">
        <path d="M-40 0 L40 0 L28 16 L-28 16 Z" fill="#b55a30" />
        <rect x="-2" y="-80" width="4" height="80" fill="#6b4a30" />
        <polygon points="2,-78 2,-6 46,-6" fill={sail} />
        <polygon points="-2,-64 -2,-6 -34,-6" fill="#d9644f" />
      </g>
    </g>
  )
}

export function Stars({ count, seed, height }: { count: number; seed: number; height: number }) {
  const random = mulberry32(seed)
  return (
    <g fill="#ffffff">
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          className={i % 3 === 0 ? 'scene-twinkle' : undefined}
          cx={random() * 800}
          cy={random() * height}
          r={0.8 + random() * 1.6}
          opacity={0.5 + random() * 0.5}
        />
      ))}
    </g>
  )
}

export function Snow({ count, seed }: { count: number; seed: number }) {
  const random = mulberry32(seed)
  return (
    <g fill="#ffffff" opacity="0.9">
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          className="scene-snow"
          cx={random() * 800}
          cy={random() * 600 - 600}
          r={1.5 + random() * 2}
          style={{ animationDuration: `${9 + random() * 8}s`, animationDelay: `${-random() * 16}s` } as CSSProperties}
        />
      ))}
    </g>
  )
}

export function Aurora() {
  return (
    <g className="scene-aurora" opacity="0.55">
      <path d="M-20 150 Q120 60 260 130 T540 110 T820 140 L820 190 Q680 160 540 170 T260 180 T-20 210 Z" fill="#7ee0b0" />
      <path d="M-20 110 Q160 40 320 100 T640 80 T820 100 L820 130 Q660 110 520 130 T200 130 T-20 150 Z" fill="#9b87c9" opacity="0.8" />
    </g>
  )
}
