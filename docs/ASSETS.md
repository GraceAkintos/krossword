# Asset manifest

Everything shipped in the app, where it came from and under what terms. No reference images or videos
supplied during design were copied, traced or committed.

| Asset | Location | Origin | Licence / terms |
| --- | --- | --- | --- |
| Krossworld! logo (title, horizontal, symbol) | `web/src/assets/brand/`, `brand/` | Generated and supplied by the project owner | Owner's. Trademark clearance pending (see compliance matrix row 17). |
| App icons and favicons | `web/public/*.png`, `favicon.*` | Derived from the owner's logo | Owner's |
| World scenery (5 worlds + hub) | `web/src/art/parts.tsx`, `Scene.tsx` | Original SVG code written for this project | Project's own |
| Picture-clue illustrations (20) | `web/src/art/pictureArt.tsx` | Original SVG code written for this project | Project's own |
| Avatar parts | `web/src/avatar/Avatar.tsx` | Original SVG code written for this project | Project's own |
| UI icons (~30) | `web/src/ui/icons.tsx` | Original SVG paths written for this project | Project's own |
| Rubik font (variable, Latin + Latin Extended) | `web/src/assets/fonts/` | Rubik Project Authors, via `@fontsource-variable/rubik` 6.0.0 | SIL OFL 1.1 (`OFL.txt`) |
| Word list and dictionary clues | `generator/data/words.json`, level files | Open English WordNet 2026, derived from Princeton WordNet | CC BY 4.0 + WordNet licence; attribution on the Credits screen and in `/THIRD-PARTY-NOTICES.txt` |
| AI-drafted clues and hints (586 approved; 1,483 clue uses in levels) | `generator/data/clue-bank.json` | Claude Haiku 5.5 via the Anthropic API, checked by code and an AI judge | Owned by the customer under Anthropic's Commercial Terms; disclosed in the Terms |
| Runtime libraries | bundled JS | React, React DOM, scheduler (MIT); Workbox (MIT) | Full texts in `web/public/THIRD-PARTY-NOTICES.txt` |

Audio: none yet.
