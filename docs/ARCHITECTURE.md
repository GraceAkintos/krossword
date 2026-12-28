# Krossworld! architecture

A mobile-first, offline-capable PWA: React 19 + Vite 8 + TypeScript, deployed as static files to
S3 + CloudFront by GitHub Actions on pushes to `main`. No backend.

## Layout of `web/src`

| Folder | What lives there |
| --- | --- |
| `app/` | Hash router (`#/map`, `#/world/canopy`, `#/play/canopy-3`, …). Hash routing works on static hosting and offline with no server rewrites. |
| `App.tsx` | Picks the screen for the route; screens are lazy-loaded (`React.lazy`) so the first load stays small. Sends first-time players to onboarding, applies the motion setting, catches crashes with an error screen. |
| `screens/` | One file per screen: Splash, Onboarding, Home (hub), WorldMap, WorldLevels, Play (loading, level intro, then the match), Profile, AvatarEditorScreen, Settings, HowToPlay, LegalPage (privacy/terms), Credits, Support, NotFound. |
| `game/` | The duel. `engine.ts` (rules: turns, shared bag, racks, joker, decoys, scoring, swaps, pass, give up, end of game) and `grid.ts` are unchanged from the prototype. `GameScreen`, `GridView` and `Rack` are the redesigned UI. `storage.ts` saves one in-progress game per level. `wallet.ts` is the hint wallet. |
| `game/puzzles/` | Five level files (`canopy.json` … `ember.json`, 20 levels each) loaded on demand per world; `krossworld-2.json` is the original prototype puzzle, kept as level 1. |
| `state/` | Small persistent stores (`persist.ts`: localStorage + `useSyncExternalStore`, validated on load) for the profile, settings and adventure progress, plus the reset/delete controls. |
| `data/worlds.ts` | The five worlds (names, descriptions, key names), level ids and the per-world puzzle loaders. |
| `avatar/` | Layered SVG avatar, its options, and the editor. |
| `art/` | Original low-poly SVG scenery (`parts.tsx`, `Scene.tsx`) with CSS animation, and picture-clue artwork. |
| `ui/` | Icons, bottom sheet (focus-trapped dialog), top bar, hint chip, hooks. |
| `legal/` | Privacy Policy and Terms text, and `owner.ts` with the owner details still to be filled in. |
| `styles/` | Design tokens (colours, type, spacing, motion, per-world palettes), base components, screen layouts. |

## Progression rules

- Finishing a level means the grid was completed, whoever won. Giving up doesn't count.
- `recordLevelComplete` is idempotent: replays don't double count, and the key for a world is
  awarded once, on its final level. Each world's key unlocks the next world.
- Each game has a `gameKey`. `claimGameReward` records paid games, so the hint reward for a game can
  only be paid once, even after reloads (the last 200 keys are kept).

## Stored data (all in `localStorage`)

| Key | Contents |
| --- | --- |
| `krossworld:profile` | Explorer and rival names and avatars, onboarding done |
| `krossworld:progress` | Completed level ids, keys, rewarded game keys |
| `krossworld:settings` | Motion, large clues, turn screen |
| `krossworld:hints` | Hint balance (same key and format as before the adventure, so balances carry over) |
| `krossworld:save:<levelId>` | The in-progress game for that level |
| `krossworld:game` (legacy) | Pre-adventure single save: moved to `krossworld:save:canopy-1` on first load, then removed |

## Accessibility

Touch targets of at least 48px; every control has a label (grid cells announce position and state);
dialogs trap focus, close on Escape and restore focus; visible focus rings; game state is shown with
text as well as colour; a large-clue setting; a reduced-motion setting that also follows the device
preference and turns off every scenery and celebration animation; `viewport-fit=cover` with safe-area
padding for notched phones.

## Offline

`vite-plugin-pwa` (Workbox `generateSW`, `autoUpdate`) precaches every build file: code, CSS, fonts,
artwork, puzzles and notices (54 entries, ~0.9 MB uncompressed). The Playwright journey checks a full
offline reload and opening a level offline.

## Tests

- `web`: `npm test` (Vitest, 72 tests): engine, grid, saves and migration, wallet, progression and
  reward idempotency, profile/settings/avatar parsing, data controls, router, and a check that all 100
  levels build, deal every needed letter and use known pictures.
- `web`: `npm run build && npm run e2e` (Playwright): the first-session journey and locked/unknown
  routes at 375×667, 430×932, 412×915, 820×1180 and 1280×800, saving screenshots to
  `web/e2e-screenshots/` (not committed).
- `generator`: `npm test` (44 tests) including difficulty scoring, word preference, picture ids and
  level-answer clueing.
