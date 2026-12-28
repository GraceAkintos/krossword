// Full-bleed landscape for the hub and each world (original artwork). The SVG covers its box and
// keeps the middle of the picture in view on tall phone screens.
import { memo, useId } from 'react'
import type { WorldId } from '../data/worlds'
import {
  Arch,
  Aurora,
  Birds,
  Boat,
  Cloud,
  Column,
  Flowers,
  Greenhouse,
  House,
  Mountains,
  Palm,
  Pine,
  RoundTree,
  Snow,
  Stars,
  Turbine,
  Waves,
  Windmill,
} from './parts'
import './scene.css'

export type SceneId = 'hub' | WorldId

interface SceneProps {
  scene: SceneId
  className?: string
  // Fewer details for small backdrops (map tiles, game background)
  simple?: boolean
}

const SKIES: Record<SceneId, [string, string]> = {
  hub: ['#8fcbe3', '#f3f2dc'],
  canopy: ['#9fd3e6', '#eef6e2'],
  coast: ['#7fd0e0', '#fbeccd'],
  frost: ['#22325f', '#aebfe8'],
  bloom: ['#a9dcf2', '#fde9ef'],
  ember: ['#f0bd84', '#fbecd6'],
}

export const Scene = memo(function Scene({ scene, className, simple = false }: SceneProps) {
  const skyId = useId()
  const [top, bottom] = SKIES[scene]
  return (
    <svg
      className={`scene ${className ?? ''}`}
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill={`url(#${skyId})`} />
      {scene === 'hub' && <Hub simple={simple} />}
      {scene === 'canopy' && <Canopy simple={simple} />}
      {scene === 'coast' && <Coast simple={simple} />}
      {scene === 'frost' && <Frost simple={simple} />}
      {scene === 'bloom' && <Bloom simple={simple} />}
      {scene === 'ember' && <Ember simple={simple} />}
    </svg>
  )
})

type Detail = { simple: boolean }

function Hub({ simple }: Detail) {
  return (
    <g>
      <circle cx="640" cy="100" r="38" fill="#f8dc8a" />
      <Cloud x={150} y={90} s={1.1} duration={80} />
      <Cloud x={480} y={60} s={0.8} duration={95} />
      {!simple && <Birds x={300} y={120} />}
      <Mountains
        points={[[0, 330], [110, 230], [210, 300], [330, 200], [450, 290], [580, 215], [700, 280], [800, 240]]}
        base={420}
        light="#a4cbbd"
        dark="#8db6a8"
      />
      <path d="M0 360 Q200 300 420 350 T800 330 L800 600 L0 600 Z" fill="#8fc08a" />
      <Turbine x={120} y={380} s={1.05} />
      <Turbine x={705} y={360} s={0.85} />
      <Greenhouse x={600} y={440} s={1.1} />
      <House x={250} y={445} w={92} h={72} wall="#f4ead2" roof="#5e9a5e" solar garden />
      <House x={370} y={430} w={84} h={92} wall="#efc79a" roof="#b55a30" solar />
      <House x={478} y={452} w={72} h={60} wall="#cfe6ee" roof="#3f6fa0" garden />
      {/* Bunting strung between the houses: the village square */}
      <path d="M250 385 Q310 410 370 380" stroke="#6b4a30" strokeWidth="1.5" fill="none" />
      {[0, 1, 2, 3, 4].map((i) => (
        <polygon
          key={i}
          points={`${262 + i * 22},${392 + (i === 2 ? 8 : i % 2 ? 6 : 2)} ${274 + i * 22},${394 + (i === 2 ? 8 : 4)} ${268 + i * 22},${408 + (i === 2 ? 8 : 4)}`}
          fill={['#f2c66b', '#d9644f', '#5e9a5e', '#3f6fa0', '#f2c66b'][i]}
        />
      ))}
      <path d="M0 470 Q200 440 400 462 T800 450 L800 600 L0 600 Z" fill="#7db47a" />
      <ellipse cx="400" cy="540" rx="230" ry="44" fill="#e9dcbc" />
      <ellipse cx="400" cy="536" rx="200" ry="34" fill="#f2e9d3" />
      <RoundTree x={70} y={500} s={1.3} />
      <RoundTree x={735} y={505} s={1.2} leaf="#7db47a" leafDark="#5e9a5e" />
      {!simple && <RoundTree x={170} y={480} s={0.8} />}
      {/* Raised garden beds */}
      <g>
        <rect x="560" y="500" width="90" height="22" rx="4" fill="#8a5a3a" />
        <rect x="150" y="505" width="80" height="22" rx="4" fill="#8a5a3a" />
        <Flowers x0={565} x1={645} y0={488} y1={500} count={9} colors={['#f2c66b', '#d9644f', '#fbf5e6']} seed={4} />
        <Flowers x0={155} x1={225} y0={493} y1={505} count={8} colors={['#9b87c9', '#f2c66b']} seed={7} />
      </g>
      {!simple && <Flowers x0={0} x1={800} y0={575} y1={595} count={26} colors={['#fbf5e6', '#f2c66b', '#d9644f']} seed={11} />}
    </g>
  )
}

function Canopy({ simple }: Detail) {
  return (
    <g>
      <circle cx="160" cy="110" r="34" fill="#f8dc8a" />
      <Cloud x={520} y={90} duration={85} />
      <Cloud x={260} y={60} s={0.7} duration={110} />
      <Mountains points={[[0, 300], [140, 210], [260, 280], [380, 190], [520, 270], [660, 200], [800, 260]]} base={420} light="#9cc6ae" dark="#86b39b" />
      {/* Waterfall down the cliff */}
      <path d="M560 240 L600 240 L606 420 L554 420 Z" fill="#cfe6ee" />
      <g className="scene-waterfall" stroke="#ffffff" strokeWidth="3" strokeDasharray="10 14" opacity="0.8">
        <line x1="568" y1="240" x2="566" y2="420" />
        <line x1="582" y1="240" x2="582" y2="420" />
        <line x1="594" y1="240" x2="598" y2="420" />
      </g>
      <path d="M0 380 Q180 330 380 370 T800 350 L800 600 L0 600 Z" fill="#6fae74" />
      <RoundTree x={120} y={430} s={2} />
      <RoundTree x={330} y={420} s={1.7} leaf="#7db47a" leafDark="#5e9a5e" />
      <RoundTree x={700} y={430} s={2.1} />
      {/* Treehouse platforms joined by a rope bridge */}
      <rect x="92" y="268" width="70" height="8" fill="#8a5a3a" />
      <House x={127} y={268} w={56} h={44} wall="#f4ead2" roof="#5e9a5e" solar />
      <rect x="300" y="290" width="64" height="8" fill="#8a5a3a" />
      <House x={332} y={290} w={50} h={40} wall="#efc79a" roof="#b55a30" garden />
      <path d="M162 272 Q232 310 300 294" stroke="#6b4a30" strokeWidth="2" fill="none" />
      {!simple &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={172 + i * 21} y={280 + Math.sin((i / 5) * Math.PI) * 14} width="12" height="5" fill="#8a5a3a" />
        ))}
      <Turbine x={470} y={360} s={0.9} />
      <Greenhouse x={480} y={470} s={1.2} />
      <path d="M0 480 Q240 450 420 480 T800 470 L800 600 L0 600 Z" fill="#5e9a5e" />
      {!simple && <Flowers x0={0} x1={800} y0={520} y1={590} count={40} colors={['#f2c66b', '#fbf5e6', '#d9644f']} seed={3} />}
    </g>
  )
}

function Coast({ simple }: Detail) {
  return (
    <g>
      <circle cx="620" cy="110" r="40" fill="#fbe39a" />
      <Cloud x={200} y={100} duration={75} />
      {!simple && <Birds x={420} y={140} />}
      <Mountains points={[[0, 290], [120, 230], [240, 270], [380, 210], [520, 280], [800, 250]]} base={360} light="#8fc4b8" dark="#7ab3a6" />
      <rect y="320" width="800" height="280" fill="#3eb3c0" />
      <rect y="320" width="800" height="40" fill="#68c8d2" />
      <Waves y={380} />
      <Boat x={250} y={372} s={0.9} />
      {!simple && <Boat x={120} y={345} s={0.5} sail="#f2c66b" />}
      {/* Harbour houses on the headland */}
      <path d="M440 340 Q560 250 800 260 L800 470 L420 470 Z" fill="#e8cf9a" />
      <House x={520} y={330} w={56} h={46} wall="#f6d4cb" roof="#d9644f" />
      <House x={590} y={312} w={60} h={52} wall="#fbf5e6" roof="#1f8a8a" solar />
      <House x={665} y={300} w={54} h={48} wall="#f2c66b" roof="#b55a30" />
      <House x={735} y={296} w={56} h={50} wall="#cfe6ee" roof="#3f6fa0" />
      <House x={630} y={380} w={64} h={54} wall="#fbecd6" roof="#d9644f" garden />
      <path d="M0 470 Q260 430 520 460 T800 450 L800 600 L0 600 Z" fill="#f3dca7" />
      <path d="M0 470 Q260 430 520 460 T800 450" stroke="#ffffff" strokeWidth="5" fill="none" opacity="0.7" />
      {/* Coral in the shallows */}
      <g fill="#e9806e">
        <path d="M70 440 q-6 -20 4 -30 q4 14 8 6 q4 -16 12 -6 q-2 18 -8 30 Z" />
        <path d="M330 446 q-4 -16 6 -24 q6 10 10 2 q6 12 -2 22 Z" fill="#f2a6c0" />
      </g>
      <Palm x={110} y={520} s={1.4} />
      <Palm x={720} y={540} s={1.3} flip />
      {!simple && <Palm x={460} y={500} s={0.9} />}
      {!simple && (
        <g fill="#d9644f">
          <path d="M560 560 q20 -26 40 0 Z" />
          <rect x="579" y="534" width="2" height="40" fill="#6b4a30" />
        </g>
      )}
    </g>
  )
}

function Frost({ simple }: Detail) {
  return (
    <g>
      <Stars count={simple ? 30 : 70} seed={2} height={260} />
      <Aurora />
      <circle cx="640" cy="90" r="26" fill="#f4f1e0" />
      <circle cx="652" cy="84" r="24" fill="#22325f" opacity="0.35" />
      <Mountains points={[[0, 320], [100, 210], [200, 290], [320, 170], [450, 280], [580, 190], [700, 270], [800, 220]]} base={440} light="#e9eefb" dark="#b9c4e6" />
      <path d="M0 400 Q220 350 420 390 T800 370 L800 600 L0 600 Z" fill="#dfe6f7" />
      <ellipse cx="420" cy="470" rx="230" ry="36" fill="#bcd2ee" />
      <ellipse cx="380" cy="466" rx="90" ry="8" fill="#ffffff" opacity="0.6" />
      <House x={170} y={440} w={84} h={60} wall="#a0704a" roof="#f4f7ff" glow />
      <House x={660} y={430} w={74} h={56} wall="#8a5a3a" roof="#f4f7ff" glow />
      {!simple && <House x={560} y={400} w={50} h={38} wall="#a0704a" roof="#f4f7ff" glow />}
      {/* Ice cave mouth */}
      <path d="M300 400 Q330 340 380 350 Q420 340 440 400 Z" fill="#9db2de" />
      <path d="M326 400 Q346 366 372 368 Q398 366 412 400 Z" fill="#3a4c84" />
      <Pine x={60} y={500} s={1.4} snow />
      <Pine x={760} y={500} s={1.5} snow />
      <Pine x={250} y={470} s={0.9} snow />
      {!simple && <Pine x={540} y={490} s={1} snow />}
      <path d="M0 520 Q300 490 520 520 T800 510 L800 600 L0 600 Z" fill="#f4f7ff" />
      {!simple && <Snow count={60} seed={9} />}
    </g>
  )
}

function Bloom({ simple }: Detail) {
  return (
    <g>
      <circle cx="160" cy="100" r="36" fill="#fbe39a" />
      <Cloud x={480} y={80} s={1.2} duration={90} />
      <Cloud x={700} y={140} s={0.7} duration={70} />
      <Mountains points={[[0, 270], [120, 170], [230, 250], [360, 140], [500, 240], [640, 160], [800, 230]]} base={380} light="#e9eefb" dark="#c3cde8" />
      <path d="M0 330 Q200 270 420 320 T800 300 L800 600 L0 600 Z" fill="#9ccf86" />
      <path d="M0 400 Q260 350 480 400 T800 380 L800 600 L0 600 Z" fill="#86c271" />
      <Windmill x={600} y={400} s={1.2} />
      <House x={240} y={410} w={74} h={56} wall="#fbf5e6" roof="#c4577f" />
      <House x={330} y={398} w={66} h={60} wall="#f4ead2" roof="#b55a30" solar />
      {!simple && <House x={420} y={420} w={56} h={44} wall="#fde9ef" roof="#5e9a5e" />}
      <RoundTree x={110} y={420} s={1.2} leaf="#7db47a" leafDark="#5e9a5e" />
      <path d="M0 470 Q260 440 480 470 T800 460 L800 600 L0 600 Z" fill="#74b45e" />
      {/* Stone path through the meadow */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse key={i} cx={360 + i * 22} cy={480 + i * 20} rx={16 + i * 2} ry={6 + i} fill="#d8d2c4" />
      ))}
      <Flowers x0={0} x1={800} y0={480} y1={590} count={simple ? 40 : 90} colors={['#f2a6c0', '#f2c66b', '#fbf5e6', '#c4577f']} seed={5} />
    </g>
  )
}

function Ember({ simple }: Detail) {
  return (
    <g>
      <circle cx="600" cy="120" r="44" fill="#fbe2a6" />
      <Cloud x={220} y={90} s={0.9} duration={100} color="#fff5e6" />
      {/* Flat-topped sandstone mesas */}
      <polygon points="0,320 40,220 170,220 200,320" fill="#d9925c" />
      <polygon points="120,220 170,220 200,320 140,320" fill="#c07a48" />
      <polygon points="520,320 560,200 720,200 760,320" fill="#d9925c" />
      <polygon points="660,200 720,200 760,320 690,320" fill="#c07a48" />
      <polygon points="300,320 330,250 430,250 450,320" fill="#e2a671" />
      <path d="M0 330 Q220 290 420 320 T800 310 L800 600 L0 600 Z" fill="#ecc896" />
      {/* Domed library */}
      <g transform="translate(400 420)">
        <rect x="-70" y="-70" width="140" height="70" fill="#e8c08e" />
        <rect x="0" y="-70" width="70" height="70" fill="rgb(0 0 0 / 12%)" />
        <path d="M-50 -70 Q0 -140 50 -70 Z" fill="#1f8a8a" />
        <path d="M0 -105 Q36 -100 50 -70 L0 -70 Z" fill="rgb(0 0 0 / 14%)" />
        {[-48, -16, 16, 48].map((x) => (
          <rect key={x} x={x - 8} y="-56" width="16" height="40" rx="8" fill="#8a5a3a" />
        ))}
      </g>
      <Arch x={170} y={460} s={1.1} />
      <Column x={630} y={450} s={1} />
      <Column x={680} y={456} s={0.9} broken />
      {!simple && <Column x={260} y={470} s={0.8} broken />}
      {/* The oasis */}
      <ellipse cx="540" cy="500" rx="150" ry="30" fill="#2fa3a3" />
      <ellipse cx="510" cy="496" rx="60" ry="6" fill="#ffffff" opacity="0.4" />
      <Palm x={420} y={510} s={1.1} />
      <Palm x={690} y={515} s={1.2} flip />
      <path d="M0 540 Q300 510 520 540 T800 530 L800 600 L0 600 Z" fill="#e2b47c" />
      {!simple && <Flowers x0={430} x1={680} y0={520} y1={540} count={14} colors={['#5e9a5e', '#7db47a']} seed={8} />}
    </g>
  )
}
