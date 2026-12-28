// The adventure map: five regions joined by a winding trail. Each region's key unlocks the next.
import { useState } from 'react'
import { Scene } from '../art/Scene'
import { navigate } from '../app/router'
import { WORLDS, type WorldDef } from '../data/worlds'
import { useStore } from '../state/persist'
import { completedCount, isWorldUnlocked, progressStore } from '../state/progress'
import { HintChip } from '../ui/HintChip'
import { Icon } from '../ui/icons'
import { Sheet } from '../ui/Sheet'
import { TopBar } from '../ui/TopBar'

export default function WorldMap() {
  const progress = useStore(progressStore)
  const [locked, setLocked] = useState<{ world: WorldDef; previous: WorldDef } | null>(null)

  return (
    <main className="screen map-screen">
      <TopBar title="World map" back={{ name: 'home' }} right={<HintChip />} />
      <ol className="map-trail screen-content">
        {WORLDS.map((world, i) => {
          const unlocked = isWorldUnlocked(progress, i)
          const done = completedCount(progress, world)
          const hasKey = progress.keys.includes(world.id)
          return (
            <li key={world.id} className={`map-stop ${i % 2 ? 'map-stop-right' : 'map-stop-left'}`} data-world={world.id}>
              <button
                type="button"
                className={`map-world ${unlocked ? '' : 'is-locked'}`}
                onClick={() =>
                  unlocked ? navigate({ name: 'world', worldId: world.id }) : setLocked({ world, previous: WORLDS[i - 1] })
                }
                aria-label={`${world.name}: ${unlocked ? `${done} of ${world.levelCount} levels finished` : 'locked'}`}
              >
                <span className="map-world-art">
                  <Scene scene={world.id} simple />
                  {!unlocked && (
                    <span className="map-world-lock">
                      <Icon name="lock" />
                    </span>
                  )}
                </span>
                <span className="map-world-info">
                  <span className="map-world-number">World {i + 1}</span>
                  <span className="map-world-name">{world.name}</span>
                  <span className="map-world-tagline">{world.tagline}</span>
                  <span className="map-world-meter" aria-hidden="true">
                    <span style={{ width: `${(done / world.levelCount) * 100}%` }} />
                  </span>
                  <span className="map-world-status">
                    <Icon name="key" className={hasKey ? 'key-owned' : 'key-missing'} />
                    {hasKey ? `${world.keyName} found` : unlocked ? `${done} / ${world.levelCount} levels` : 'Locked'}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      {locked && (
        <Sheet title={`${locked.world.name} is locked`} onClose={() => setLocked(null)}>
          <p className="sheet-text">
            Finish all {locked.previous.levelCount} levels of {locked.previous.name} to find the{' '}
            <b>{locked.previous.keyName}</b>. It opens the way here.
          </p>
          <div className="sheet-actions">
            <button type="button" className="btn btn-primary" onClick={() => navigate({ name: 'world', worldId: locked.previous.id })}>
              Go to {locked.previous.name}
            </button>
            <button type="button" className="btn" onClick={() => setLocked(null)}>
              Close
            </button>
          </div>
        </Sheet>
      )}
    </main>
  )
}
