import type { CSSProperties } from 'react'
import { buildGrid, type Cell } from './grid'
import type { Puzzle } from './types'
import './GridView.css'

interface GridViewProps {
  puzzle: Puzzle
}

export function GridView({ puzzle }: GridViewProps) {
  const grid = buildGrid(puzzle)
  const style = { '--cols': puzzle.width } as CSSProperties

  return (
    <div className="grid" style={style}>
      {grid.flatMap((cells, row) =>
        cells.map((cell, col) => <GridCell key={`${row}-${col}`} cell={cell} />),
      )}
    </div>
  )
}

function GridCell({ cell }: { cell: Cell }) {
  if (cell.kind === 'letter') {
    return <div className="cell cell-letter" />
  }

  return (
    <div className="cell cell-clue">
      {cell.clues.map((clue) => (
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
