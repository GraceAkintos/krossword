import { useMemo, type CSSProperties } from 'react'
import { JOKER, type BoardCell } from './engine'
import { buildGrid } from './grid'
import type { Clue, Puzzle } from './types'
import './GridView.css'

interface GridViewProps {
  puzzle: Puzzle
  board: BoardCell[][]
  highlighted: [number, number] | null
  onCellTap: (row: number, col: number) => void
}

export function GridView({ puzzle, board, highlighted, onCellTap }: GridViewProps) {
  const grid = useMemo(() => buildGrid(puzzle), [puzzle])
  const style = { '--cols': puzzle.width } as CSSProperties

  return (
    <div className="grid" style={style}>
      {grid.flatMap((cells, row) =>
        cells.map((cell, col) => {
          const key = `${row}-${col}`
          if (cell.kind === 'clue') {
            return <ClueCellView key={key} clues={cell.clues} />
          }
          return (
            <LetterCellView
              key={key}
              cell={board[row][col]}
              row={row}
              col={col}
              highlighted={highlighted?.[0] === row && highlighted?.[1] === col}
              onTap={() => onCellTap(row, col)}
            />
          )
        }),
      )}
    </div>
  )
}

function ClueCellView({ clues }: { clues: Clue[] }) {
  return (
    <div className="cell cell-clue">
      {clues.map((clue) => (
        <div key={clue.direction} className={`clue clue-${clue.direction}`}>
          <span>{clue.text}</span>
          <span className="clue-arrow" aria-hidden="true">
            {clue.direction === 'across' ? '▸' : '▾'}
          </span>
        </div>
      ))}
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
