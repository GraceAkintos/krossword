export type Direction = 'across' | 'down'

export interface Clue {
  // Short clue shown in the clue square
  text: string
  // Optional longer trivia line, shown when the player taps the clue square
  hint?: string
  answer: string
  direction: Direction
  // Optional picture clue: the id of one of the game's built-in illustrations (see art/pictures.tsx)
  picture?: string
}

export interface ClueCell {
  row: number
  col: number
  clues: Clue[]
}

export interface Puzzle {
  id: string
  width: number
  height: number
  clueCells: ClueCell[]
  decoys: string[]
}
// A puzzle as shipped in a world's level file
export interface LevelPuzzle extends Puzzle {
  // 1 (gentle) to 5 (tricky), from word familiarity and length
  difficulty: number
  // How many clues were written by the reviewed AI pipeline vs. dictionary placeholders
  clueSource: { reviewed: number; placeholder: number }
}
