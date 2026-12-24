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
4. **Clues**: for now, placeholders from WordNet (a synonym, or a shortened definition), plus a longer
   hint. Every clue is checked so it never contains the answer or a form of it (`src/clues.ts`).
   Next stage: Claude Haiku 5.5 writes punchier clues and trivia hints, with a checking step.
5. **Check**: every puzzle is validated with the game's own `buildGrid` before it's written.

## Usage

Requires Node 22.18 or newer (it runs the TypeScript files directly).

```bash
npm install
npm run import-wordnet            # only needed to rebuild data/words.json
npm run generate -- --count 5 --seed 1
npm test
```

Puzzles are written to `out/` (not committed). Copy the good ones into `web/src/game/puzzles/`.
The same seed always produces the same puzzle.

## Attribution

Word data: **Open English WordNet** (2026 edition), by the Global WordNet Association and contributors,
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It's based on Princeton
WordNet 3.0 (Princeton University). `data/words.json` is derived from it (filtered and reformatted).
The game must credit it too (for example, on an About screen).
