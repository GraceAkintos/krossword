// Turns a filled pattern into the game's Puzzle format, and checks it with the game's own buildGrid.
import { buildGrid } from '../../web/src/game/grid.ts'
import type { Clue, Puzzle } from '../../web/src/game/types.ts'
import { approvedClue, type ClueBank } from './clue-bank.ts'
import { placeholderClue, placeholderHint } from './clues.ts'
import { pictureFor } from './pictures.ts'
import type { Pattern, Slot } from './pattern.ts'
import type { Random } from './random.ts'
import type { WordEntry } from './wordnet.ts'

// Decoy letters are drawn from this string, so common letters come up more often
const DECOY_LETTERS = 'EEEEAAAOOOIIINNNSSSRRRTTTLLDDHUCMPGBYFWK'
export const DECOYS_PER_PUZZLE = 3

export function buildPuzzle(
  id: string,
  pattern: Pattern,
  slots: readonly Slot[],
  answers: readonly string[],
  entries: ReadonlyMap<string, WordEntry>,
  random: Random,
  bank: ClueBank = {},
): Puzzle {
  const cluesBySquare = new Map<string, Clue[]>()
  slots.forEach((slot, i) => {
    const entry = entries.get(answers[i])
    if (!entry) throw new Error(`No WordNet entry for ${answers[i]}`)

    // Claude's clue from the bank if there is one, otherwise a placeholder made from WordNet
    const fromBank = approvedClue(bank, answers[i])
    const text = fromBank?.clue ?? placeholderClue(entry)
    if (!text) throw new Error(`No usable clue for ${answers[i]}`)
    const hint = fromBank ? fromBank.hint : placeholderHint(entry)

    const key = `${slot.clueRow},${slot.clueCol}`
    const clues = cluesBySquare.get(key) ?? []
    const clue: Clue = { text, hint, answer: answers[i], direction: slot.direction }
    const picture = pictureFor(answers[i])
    if (picture) clue.picture = picture
    clues.push(clue)
    cluesBySquare.set(key, clues)
  })

  const clueCells = pattern.flatMap((cells, row) =>
    cells.flatMap((isLetter, col) =>
      isLetter ? [] : [{ row, col, clues: cluesBySquare.get(`${row},${col}`) ?? [] }],
    ),
  )

  const decoys = Array.from(
    { length: DECOYS_PER_PUZZLE },
    () => DECOY_LETTERS[Math.floor(random() * DECOY_LETTERS.length)],
  )

  const puzzle: Puzzle = { id, width: pattern[0].length, height: pattern.length, clueCells, decoys }
  buildGrid(puzzle) // throws if the puzzle breaks any rule the game relies on
  return puzzle
}
