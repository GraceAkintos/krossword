import { memo, useMemo, type CSSProperties } from 'react'
import { hasPicture } from '../art/pictureArt'
import { Picture } from '../art/pictures'
import { clueKey, JOKER, type BoardCell } from './engine'
import { buildGrid } from './grid'
import type { Clue, Puzzle } from './types'

interface GridEffects {
  placed: ReadonlySet<string>
  wrong: ReadonlySet<string>
  completed: ReadonlySet<string>
}

interface GridViewProps {
  puzzle: Puzzle
  board: BoardCell[][]
  // Letter cells to highlight, as "row,col"
  highlighted: ReadonlySet<string>
  selectedClue: string | null
  onCellTap: (row: number, col: number) => void
  onClueTap: (key: string) => void
  effects?: GridEffects
  largeClues?: boolean
}

const NONE: ReadonlySet<string> = new Set()

export function GridView({
  puzzle,
  board,
  highlighted,
  selectedClue,
  onCellTap,
  onClueTap,
  effects,
  largeClues = false,
}: GridViewProps) {
  const grid = useMemo(() => buildGrid(puzzle), [puzzle])
  const style = { '--cols': puzzle.width, '--rows': puzzle.height } as CSSProperties
  const placed = effects?.placed ?? NONE
  const wrong = effects?.wrong ?? NONE
  const completed = effects?.completed ?? NONE

  return (
    <div className={largeClues ? 'grid grid-large-clues' : 'grid'} style={style} role="group" aria-label="Crossword grid">
      {grid.flatMap((cells, row) =>
        cells.map((cell, col) => {
          const key = `${row}-${col}`
          if (cell.kind === 'clue') {
            return (
              <ClueCellView
                key={key}
                row={row}
                col={col}
                clues={cell.clues}
                selectedClue={selectedClue}
                onClueTap={onClueTap}
              />
            )
          }
          const id = `${row},${col}`
          return (
            <LetterCellView
              key={key}
              cell={board[row][col]}
              row={row}
              col={col}
              highlighted={highlighted.has(id)}
              justPlaced={placed.has(id)}
              wrong={wrong.has(id)}
              completed={completed.has(id)}
              onTap={onCellTap}
            />
          )
        }),
      )}
    </div>
  )
}

interface ClueCellViewProps {
  row: number
  col: number
  clues: Clue[]
  selectedClue: string | null
  onClueTap: (key: string) => void
}

const ClueCellView = memo(function ClueCellView({ row, col, clues, selectedClue, onClueTap }: ClueCellViewProps) {
  if (clues.length === 0) return <div className="cell cell-block" aria-hidden="true" />
  return (
    <div className={`cell cell-clue ${clues.length > 1 ? 'is-split' : ''}`}>
      {clues.map((clue) => {
        const key = clueKey(row, col, clue.direction)
        const picture = hasPicture(clue.picture)
        const classes = ['clue', `clue-${clue.direction}`, picture && 'clue-picture', key === selectedClue && 'is-selected']
        return (
          <button
            key={clue.direction}
            type="button"
            className={classes.filter(Boolean).join(' ')}
            aria-label={`${picture ? 'Picture clue' : 'Clue'}, ${clue.direction}, ${clue.answer.length} letters: ${clue.text}`}
            aria-pressed={key === selectedClue}
            onClick={() => onClueTap(key)}
          >
            {picture ? <Picture id={clue.picture!} className="clue-image" /> : <span className="clue-text">{clue.text}</span>}
            <span className="clue-arrow" aria-hidden="true">
              {clue.direction === 'across' ? '▸' : '▾'}
            </span>
          </button>
        )
      })}
    </div>
  )
})

interface LetterCellViewProps {
  cell: BoardCell
  row: number
  col: number
  highlighted: boolean
  justPlaced: boolean
  wrong: boolean
  completed: boolean
  onTap: (row: number, col: number) => void
}

const LetterCellView = memo(function LetterCellView({
  cell,
  row,
  col,
  highlighted,
  justPlaced,
  wrong,
  completed,
  onTap,
}: LetterCellViewProps) {
  const label = `Row ${row + 1}, column ${col + 1}`
  const filled = cell?.filledBy != null
  const isJoker = cell?.pending?.letter === JOKER
  const pendingLetter = isJoker ? '★' : cell?.pending?.letter
  const letter = pendingLetter ?? (filled ? cell?.solution : '')
  const classes = [
    'cell',
    'cell-letter',
    highlighted && 'is-highlighted',
    cell?.pending && 'is-pending',
    isJoker && 'is-joker',
    filled && `filled-by-${cell?.filledBy}`,
    justPlaced && 'is-new',
    wrong && 'is-wrong',
    completed && 'is-complete',
  ]
    .filter(Boolean)
    .join(' ')

  let state = 'empty'
  if (filled) state = `${letter}, placed by ${cell?.filledBy === 'you' ? 'player one' : 'player two'}`
  else if (cell?.pending) state = `${isJoker ? 'joker' : letter}, not submitted yet`

  return (
    <button
      type="button"
      className={classes}
      aria-label={`${label}: ${state}`}
      data-row={row}
      data-col={col}
      disabled={filled}
      onClick={() => onTap(row, col)}
    >
      {letter}
    </button>
  )
})
