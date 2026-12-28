# Krossworld! puzzle generator

An offline tool that turns an English dictionary into Krossworld! arrow-word puzzles.
It runs on a laptop (not in the game); the puzzles it writes are reviewed, then shipped as levels.

## Pipeline

1. **Words**: `npm run import-wordnet` downloads [Open English WordNet](https://en-word.net/) (2026 edition)
   and writes `data/words.json`: plain words of 2–9 letters with at least 2 meanings, plus their
   definitions and synonyms.
2. **Layout**: `src/pattern.ts` places clue squares at random, following arrow-word rules (top row and
   left column are clues; inner clue squares spaced apart; at most a few decorative blocks).
3. **Fill**: `src/csp.ts` fills the word slots as a constraint satisfaction problem: backtracking,
   choosing the slot with the fewest candidates first (MRV), and trying the words that leave crossing
   slots the most options first (least constraining value), with forward checking. Candidate sets are
   bitsets. If a layout can't be filled quickly, the generator tries a new one.
4. **Clues**: `npm run clues` (`src/write-clues.ts`) has Claude Haiku 5.5 write a short clue (18
   characters or fewer) and a trivia hint for each word, grounded in its WordNet definitions, and flag
   unfamiliar words. Code checks length and giveaways (`src/clues.ts`), then a second Haiku request
   judges each clue for made-up facts, giveaways and mismatched meanings. Both stages use the Message
   Batches API (half price) with structured outputs. Results go into `data/clue-bank.json`
   (committed), so each word is clued once; rejected words are kept out of grids. Words without an
   approved clue fall back to a WordNet placeholder.
5. **Check**: every puzzle is validated with the game's own `buildGrid` before it's written.
6. **Levels**: `npm run build-levels` (`src/build-levels.ts`) generates 130 candidate puzzles from fixed
   seeds, prefers words with picture clues (`src/pictures.ts`) and stops preferring a word once it has
   appeared in 3 levels, scores each puzzle's difficulty (rarer and longer words are harder; reviewed
   clues are easier), keeps the easiest 99 plus the original prototype puzzle as Canopy Gardens level 1,
   and writes them easiest-first into `web/src/game/puzzles/<world>.json` (20 per world, 1–5 stars).

Words with a reviewed clue are tried before other words of the same familiarity, and a word of 3+
letters is left out of new grids once it's in 8 (unless a grid can't be filled without it).

Current output (27 Dec 2026, after clueing the level answers): 100 levels, 2,702 clues for 471 different
answers, 29 picture clues; 1,483 clues (55%) come from the reviewed bank and 1,219 are WordNet
placeholders. Two-letter words repeat a lot (UP ×91, IN ×88) because the fill needs them, and a few short
words still appear in many levels (EGO in 36, PRO and TON in 26).

## Usage

Requires Node 22.18 or newer (it runs the TypeScript files directly).

```bash
npm install
npm run import-wordnet            # only needed to rebuild data/words.json
npm run clues -- --words 50 --dry-run   # preview the requests and cost; sends nothing
npm run clues -- --words 50             # needs `ant auth login` (or ANTHROPIC_API_KEY)
npm run generate -- --count 5 --seed 1
npm run clues -- --from-levels --words 800 --dry-run   # clue the answers used in the levels (~$0.12)
npm run build-levels              # rebuild the 100 level files (free, ~3 minutes)
npm test
```

Puzzles are written to `out/` (not committed). Copy the good ones into `web/src/game/puzzles/`.
The same seed always produces the same puzzle.

## Attribution

Word data: **Open English WordNet** (2026 edition), by the Global WordNet Association and contributors,
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It's based on Princeton
WordNet 3.0 (Princeton University). `data/words.json` is derived from it (filtered and reformatted).
The game must credit it too (for example, on an About screen).
