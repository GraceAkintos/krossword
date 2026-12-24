export type Direction = 'across' | 'down'

export interface Clue {
  // Short clue shown in the clue square
  text: string
  // Optional longer trivia line, shown when the player taps the clue square
  hint?: string
  answer: string
  direction: Direction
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