# Krossworld! — logo usage guide (v2: Sprouting Tiles)

## The idea
**K** and **!** sit on crossword tiles next to a black square, and a seedling grows from the empty cell: a word game that grows a world. The tiles say *crossword* at first glance, and the sprout brings in the cozy solarpunk world.

## Logo versions

| File | Use it for |
|---|---|
| `krossworld-app-icon.svg` | **App icon master**: full square, because iOS/Android round the corners themselves |
| `krossworld-app-icon-rounded.svg` / `-rounded-1024.png` | Rounded preview for decks, the website and store mock-ups |
| `krossworld-app-icon-maskable.svg` | Android adaptive icon (artwork kept inside the 80 % safe circle) |
| `krossworld-title.svg` | **Hero title** (KROSS! across, WORLD down): splash screen, store header, website hero |
| `krossworld-horizontal.svg` | Default logo for headers and nav bars |
| `krossworld-stacked.svg` | Square or tall spaces: posters, loading screen |
| `krossworld-symbol.svg` | Tile block alone, on light backgrounds |
| `krossworld-wordmark.svg` | Name only, when the symbol is already nearby |
| `krossworld-favicon-small.svg` | **Small-size cut** (K and ! tiles only): anything under 48 px |
| `*-reversed.svg` | Dark backgrounds: the black square turns sage and the text turns ivory |
| `*-mono.svg`, `one-colour/` | One colour (black, white, pine): letters and sprout are cut out of the tiles |
| `web/` | `favicon.ico`, `favicon.svg`, `favicon-16/32/48.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `maskable-512.png`, `app-store-1024.png`, `site.webmanifest`, `head-snippet.html` |

## Colour

| Name | HEX | RGB | Role |
|---|---|---|---|
| Pine | `#24413B` | 36, 65, 59 | Letters, black square, text |
| Ivory | `#FBF5E6` | 251, 245, 230 | Tile faces, light background |
| Ivory edge | `#E2D3B6` | 226, 211, 182 | Tile depth edge only |
| Sage | `#A8C8A0` | 168, 200, 160 | Icon background, brand background |
| Moss / Leaf | `#7DB47A` / `#5E9A5E` | 125,180,122 / 94,154,94 | The sprout's two faceted leaf tones |
| Sun | `#F2C66B` | 242, 198, 107 | The shared **O** in the title; UI highlights |
| Sky | `#CFE6EE` | 207, 230, 238 | Secondary background (optional) |

Contrast (WCAG): Pine on Ivory 10.2:1 (AAA) · Pine on Sage 6.0:1 (AA) · Pine on Sun 6.9:1 (AA).
Print values (CMYK/Pantone) are not defined yet. Match them from a printed proof before making merchandise.

## Clear space and minimum size
- **Clear space:** keep a margin on every side equal to half of one tile. Nothing else goes inside it.
- **Minimum sizes:** 2×2 symbol from 48 px / 12 mm · horizontal logo from 140 px / 35 mm wide · title from 200 px wide · below 48 px use the small cut.

## Backgrounds
- ✅ Sage, Ivory, white, Sky, or calm parts of the world artwork: use the colour version.
- ✅ Pine or darker: use the reversed version.
- ✅ Busy illustration: put the logo on a Sage or Ivory panel.
- ❌ Mid-greens close to the tile edge colour: use one-colour Pine or the app-icon tile instead.

## Don't
- Rearrange, add or remove tiles, or change what's in them (the black square and the sprout cell are part of the mark).
- Add gloss, gradients, strong shadows, outlines or 3D bevels. The depth stays one flat edge.
- Use colours outside the palette, or put the sprout on a different tile.
- Stretch, rotate or tilt the tile block.
- Put the full 2×2 icon in a favicon. Use the small cut.

## Typography
- Letters are **Rubik Bold**, converted to outlines. Rubik is licensed under the SIL Open Font License 1.1 (`fonts/OFL.txt`), which allows logo use.
- Suggested UI font to match: Rubik (Bold for headings and tile letters, Regular for clues). This is an option, not a decision.

## Open items
- **Trademark:** I can't check whether the name or mark is clear. Do a trademark database search and a reverse image search before launch.
- CMYK/Pantone values for print.
- Motion: tiles drop into place, then the seedling sprouts (to design with the UI system).
- The 16 px favicon is legible but soft. Hand-tune it pixel by pixel if it matters.
