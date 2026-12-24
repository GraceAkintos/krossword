export type Direction = 'across' | 'down'

export interface Clue {
  text: string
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