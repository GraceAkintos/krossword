import { useRef, useState, type PointerEvent } from 'react'
import { JOKER, type Tile } from './engine'
import './Rack.css'

type CellPosition = [row: number, col: number]

interface RackProps {
  tiles: Tile[]
  selectedTileId: number | null
  onTileTap: (tileId: number) => void
  onTileDrop: (tileId: number, row: number, col: number) => void
  onDragOverCell: (cell: CellPosition | null) => void
}

interface DragState {
  tile: Tile
  startX: number
  startY: number
  x: number
  y: number
  dragging: boolean
}

// A drag only starts after the finger moves this far, so small wobbles still count as taps.
const DRAG_THRESHOLD_PX = 8

// Finds the grid cell under a screen point, using the data-row/data-col attributes on letter cells.
function cellAt(x: number, y: number): CellPosition | null {
  const element = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-row]')
  if (!element) return null
  return [Number(element.dataset.row), Number(element.dataset.col)]
}

export function Rack({ tiles, selectedTileId, onTileTap, onTileDrop, onDragOverCell }: RackProps) {
  const [drag, setDrag] = useState<DragState | null>(null)
  const justDragged = useRef(false)

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>, tile: Tile) {
    if (event.button !== 0) return
    justDragged.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({
      tile,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
    })
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!drag) return
    const moved = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY)
    const dragging = drag.dragging || moved > DRAG_THRESHOLD_PX
    setDrag({ ...drag, x: event.clientX, y: event.clientY, dragging })
    if (dragging) {
      onDragOverCell(cellAt(event.clientX, event.clientY))
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLButtonElement>) {
    if (!drag) return
    if (drag.dragging) {
      justDragged.current = true
      const cell = cellAt(event.clientX, event.clientY)
      if (cell) {
        onTileDrop(drag.tile.id, cell[0], cell[1])
      }
      onDragOverCell(null)
    }
    setDrag(null)
  }

  function handlePointerCancel() {
    setDrag(null)
    onDragOverCell(null)
  }

  function handleClick(tile: Tile) {
    // Some browsers also fire a click at the end of a drag: ignore it.
    if (justDragged.current) {
      justDragged.current = false
      return
    }
    onTileTap(tile.id)
  }

  if (tiles.length === 0) {
    return <p className="rack-empty">No tiles left</p>
  }

  return (
    <div className="rack" aria-label="Your tiles">
      {tiles.map((tile) => {
        const isJoker = tile.letter === JOKER
        const classes = [
          'tile',
          isJoker && 'tile-joker',
          tile.id === selectedTileId && 'is-selected',
          drag?.dragging && drag.tile.id === tile.id && 'is-dragging',
        ]
          .filter(Boolean)
          .join(' ')

        return (
          <button
            key={tile.id}
            type="button"
            className={classes}
            aria-label={isJoker ? 'Joker' : tile.letter}
            aria-pressed={tile.id === selectedTileId}
            onPointerDown={(event) => handlePointerDown(event, tile)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            onClick={() => handleClick(tile)}
          >
            {isJoker ? '★' : tile.letter}
          </button>
        )
      })}

      {drag?.dragging && (
        <div
          className={drag.tile.letter === JOKER ? 'tile tile-ghost tile-joker' : 'tile tile-ghost'}
          style={{ left: drag.x, top: drag.y }}
          aria-hidden="true"
        >
          {drag.tile.letter === JOKER ? '★' : drag.tile.letter}
        </div>
      )}
    </div>
  )
}
