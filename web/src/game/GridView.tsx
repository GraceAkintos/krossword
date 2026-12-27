import { useMemo, type CSSProperties } from 'react'
import { clueKey, JOKER, type BoardCell } from './engine'
import { buildGrid } from './grid'
import type { Clue, Puzzle } from './types'
import './GridView.css'

interface GridViewProps {
  puzzle: Puzzle
  board: BoardCell[][]
  // Letter cells to highlight, as "row,col"
  highlighted: ReadonlySet<string>
  selectedClue: string | null
  onCellTap: (row: number, col: number) => void
  onClueTap: (key: string) => void
}

export function GridView({
  puzzle,
  board,
  highlighted,
  selectedClue,
  onCellTap,
  onClueTap,
}: GridViewProps) {
  const grid = useMemo(() => buildGrid(puzzle), [puzzle])
  const style = { '--cols': puzzle.width } as CSSProperties

  return (
    <div className="grid" style={style}>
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
          return (
            <LetterCellView
              key={key}
              cell={board[row][col]}
              row={row}
              col={col}
              highlighted={highlighted.has(`${row},${col}`)}
              onTap={() => onCellTap(row, col)}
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

function ClueCellView({ row, col, clues, selectedClue, onClueTap }: ClueCellViewProps) {
  return (
    <div className="cell cell-clue">
      {clues.map((clue) => {
        const key = clueKey(row, col, clue.direction)
        const classes = ['clue', `clue-${clue.direction}`, key === selectedClue && 'is-selected']
        return (
          <button
            key={clue.direction}
            type="button"
            className={classes.filter(Boolean).join(' ')}
            aria-label={`Clue, ${clue.direction}: ${clue.text}`}
            onClick={() => onClueTap(key)}
          >
            <span>{clue.text}</span>
            <span className="clue-arrow" aria-hidden="true">
              {clue.direction === 'across' ? '▸' : '▾'}
            </span>
          </button>
        )
      })}
    </div>
  )
}

interface LetterCellViewProps {
  cell: BoardCell
  row: number
  col: number
  highlighted: boolean
  onTap: () => void
}

function LetterCellView({ cell, row, col, highlighted, onTap }: LetterCellViewProps) {
  const label = `Row ${row + 1}, column ${col + 1}`
  const filled = cell?.filledBy != null
  const pendingLetter = cell?.pending?.letter === JOKER ? '★' : cell?.pending?.letter
  const letter = pendingLetter ?? (filled ? cell?.solution : '')
  const classes = [
    'cell',
    'cell-letter',
    highlighted && 'is-highlighted',
    cell?.pending && 'is-pending',
    filled && `filled-by-${cell?.filledBy}`,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={classes}
      aria-label={letter ? `${label}: ${letter}` : label}
      data-row={row}
      data-col={col}
      disabled={filled}
      onClick={onTap}
    >
      {letter}
    </button>
  )
}
