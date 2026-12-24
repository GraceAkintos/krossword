import type { Puzzle } from './types'

// Layout (# = clue cell):
//   #  #  #  #
//   #  H  A  T
//   #  O  R  E
//   #  T  E  N
export const samplePuzzle: Puzzle = {
  id: 'sample-4x4',
  width: 4,
  height: 4,
  clueCells: [
    { row: 0, col: 0, clues: [] },
    { row: 0, col: 1, clues: [{ text: 'Opposite of cold', answer: 'HOT', direction: 'down' }] },
    { row: 0, col: 2, clues: [{ text: '"You ___ here"', answer: 'ARE', direction: 'down' }] },
    { row: 0, col: 3, clues: [{ text: 'A perfect score', answer: 'TEN', direction: 'down' }] },
    { row: 1, col: 0, clues: [{ text: 'Head covering', answer: 'HAT', direction: 'across' }] },
    { row: 2, col: 0, clues: [{ text: 'Mined rock', answer: 'ORE', direction: 'across' }] },
    { row: 3, col: 0, clues: [{ text: 'Number after nine', answer: 'TEN', direction: 'across' }] },
  ],
  decoys: ['S', 'L'],
}