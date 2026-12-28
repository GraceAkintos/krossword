// Picture-clue artwork: original flat illustrations for common, easy-to-recognise words.
// The generator (generator/src/pictures.ts) only marks answers that appear in this list.
import type { ReactNode } from 'react'

const PINE = '#24413b'

export const PICTURES: Record<string, ReactNode> = {
  sun: (
    <g>
      <g stroke="#e0a63a" strokeWidth="5" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1="50" y1="12" x2="50" y2="22" transform={`rotate(${a} 50 50)`} />
        ))}
      </g>
      <circle cx="50" cy="50" r="22" fill="#f2c66b" />
    </g>
  ),
  moon: <path d="M62 16a34 34 0 1 0 22 50A28 28 0 0 1 62 16z" fill="#f2c66b" />,
  star: <path d="M50 12l11 23 25 4-18 17 4 25-22-12-22 12 4-25-18-17 25-4z" fill="#f2c66b" />,
  tree: (
    <g>
      <rect x="44" y="60" width="12" height="28" fill="#8a5a3a" />
      <polygon points="50,10 82,40 74,68 26,68 18,40" fill="#5e9a5e" />
      <polygon points="50,10 82,40 74,68 50,68" fill="#4a824c" />
    </g>
  ),
  leaf: (
    <g>
      <path d="M20 80C20 40 50 18 84 16c0 38-24 64-64 64z" fill="#7db47a" />
      <path d="M22 78L70 30" stroke="#4a824c" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  fish: (
    <g>
      <path d="M14 50c14-22 44-26 62 0-18 26-48 22-62 0z" fill="#3f6fa0" />
      <path d="M74 50l16-14v28z" fill="#3f6fa0" />
      <circle cx="30" cy="46" r="4" fill="#fff" />
    </g>
  ),
  bird: (
    <g>
      <ellipse cx="46" cy="56" rx="26" ry="20" fill="#d9644f" />
      <circle cx="68" cy="38" r="14" fill="#d9644f" />
      <polygon points="80,36 94,40 80,44" fill="#f2c66b" />
      <circle cx="70" cy="35" r="3" fill={PINE} />
      <path d="M30 52c8 10 20 10 26 0" stroke="#a9442f" strokeWidth="4" fill="none" />
    </g>
  ),
  cat: (
    <g>
      <polygon points="22,30 30,8 42,26" fill="#c9692f" />
      <polygon points="78,30 70,8 58,26" fill="#c9692f" />
      <ellipse cx="50" cy="52" rx="32" ry="28" fill="#c9692f" />
      <circle cx="38" cy="48" r="4" fill={PINE} />
      <circle cx="62" cy="48" r="4" fill={PINE} />
      <path d="M46 60l4 4 4-4" stroke={PINE} strokeWidth="3" fill="none" />
    </g>
  ),
  key: (
    <g fill="#f2c66b">
      <circle cx="30" cy="50" r="18" />
      <circle cx="30" cy="50" r="8" fill="#fbf5e6" />
      <rect x="44" y="45" width="44" height="10" rx="3" />
      <rect x="74" y="55" width="8" height="12" />
      <rect x="62" y="55" width="8" height="8" />
    </g>
  ),
  hat: (
    <g>
      <ellipse cx="50" cy="70" rx="40" ry="10" fill="#24413b" />
      <rect x="28" y="24" width="44" height="46" rx="6" fill="#24413b" />
      <rect x="28" y="54" width="44" height="8" fill="#d9644f" />
    </g>
  ),
  boat: (
    <g>
      <path d="M12 64h76l-12 18H24z" fill="#b55a30" />
      <rect x="48" y="14" width="4" height="50" fill="#6b4a30" />
      <polygon points="52,16 52,58 82,58" fill="#fbf5e6" stroke="#e2d3b6" strokeWidth="2" />
    </g>
  ),
  egg: <ellipse cx="50" cy="54" rx="26" ry="34" fill="#f4ead2" stroke="#e2d3b6" strokeWidth="3" />,
  bee: (
    <g>
      <ellipse cx="40" cy="30" rx="14" ry="10" fill="#cfe6ee" />
      <ellipse cx="60" cy="30" rx="14" ry="10" fill="#cfe6ee" />
      <ellipse cx="50" cy="58" rx="30" ry="22" fill="#f2c66b" />
      <rect x="38" y="38" width="8" height="40" fill={PINE} />
      <rect x="54" y="38" width="8" height="40" fill={PINE} />
      <circle cx="78" cy="56" r="3" fill={PINE} />
    </g>
  ),
  bell: (
    <g>
      <path d="M24 70c4-6 6-16 6-30a20 20 0 0 1 40 0c0 14 2 24 6 30z" fill="#f2c66b" />
      <circle cx="50" cy="78" r="8" fill="#d9a441" />
      <rect x="46" y="12" width="8" height="10" rx="3" fill="#d9a441" />
    </g>
  ),
  book: (
    <g>
      <path d="M12 24c14-6 26-4 38 4v54c-12-8-24-10-38-4z" fill="#3f6fa0" />
      <path d="M88 24c-14-6-26-4-38 4v54c12-8 24-10 38-4z" fill="#5e86b5" />
    </g>
  ),
  cup: (
    <g>
      <path d="M22 34h48l-6 46H28z" fill="#d9644f" />
      <path d="M70 42h8a10 10 0 0 1 0 20h-10" stroke="#d9644f" strokeWidth="6" fill="none" />
      <path d="M36 14c-4 6 4 8 0 14M50 12c-4 6 4 8 0 14" stroke="#a9a9a6" strokeWidth="3" fill="none" />
    </g>
  ),
  apple: (
    <g>
      <path d="M50 30c-20-10-38 4-34 26 4 22 18 34 34 28 16 6 30-6 34-28 4-22-14-36-34-26z" fill="#d9644f" />
      <path d="M50 30c0-8 2-14 8-18" stroke="#6b4a30" strokeWidth="4" fill="none" />
      <path d="M54 22c8-8 18-6 20-4-6 8-14 8-20 4z" fill="#5e9a5e" />
    </g>
  ),
  kite: (
    <g>
      <polygon points="50,8 78,40 50,74 22,40" fill="#f2c66b" />
      <polygon points="50,8 78,40 50,40" fill="#d9644f" />
      <polygon points="22,40 50,74 50,40" fill="#d9644f" />
      <path d="M50 74q8 8 0 14t0 10" stroke={PINE} strokeWidth="2.5" fill="none" />
    </g>
  ),
  cake: (
    <g>
      <rect x="18" y="46" width="64" height="36" rx="6" fill="#f2a6c0" />
      <path d="M18 54c8 6 12 0 16 4s8 6 16 0 12 0 16 4 8 0 16-6V46H18z" fill="#fbf5e6" />
      <rect x="47" y="28" width="6" height="18" fill="#3f6fa0" />
      <path d="M50 16c-5 6 5 8 0 12" fill="#f2c66b" stroke="#f2c66b" strokeWidth="3" />
    </g>
  ),
  house: (
    <g>
      <rect x="24" y="44" width="52" height="40" fill="#f4ead2" />
      <polygon points="16,46 50,16 84,46" fill="#d9644f" />
      <rect x="44" y="60" width="14" height="24" fill="#b55a30" />
      <rect x="30" y="52" width="10" height="10" fill="#cfe6ee" />
    </g>
  ),
}

export function hasPicture(id: string | undefined): id is string {
  return id !== undefined && id in PICTURES
}
