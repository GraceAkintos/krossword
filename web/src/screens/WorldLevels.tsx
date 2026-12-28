// One world's trail of levels: finished, current and locked stops, with the key at the end.
import { useEffect, useRef, type CSSProperties } from 'react'
import { Avatar } from '../avatar/Avatar'
import { Scene } from '../art/Scene'
import { navigate } from '../app/router'
import { getWorld, levelIds, WORLDS } from '../data/worlds'
import { useStore } from '../state/persist'
import { profileStore } from '../state/profile'
import { completedCount, isLevelCompleted, isLevelUnlocked, isWorldUnlocked, progressStore } from '../state/progress'
import { HintChip } from '../ui/HintChip'
import { Icon } from '../ui/icons'
import { TopBar } from '../ui/TopBar'

// Horizontal offsets (% of the trail width) that make the path wind back and forth
const WIGGLE = [50, 70, 80, 70, 50, 30, 20, 30]

export default function WorldLevels({ worldId }: { worldId: string }) {
  const progress = useStore(progressStore)
  const profile = useStore(profileStore)
  const currentRef = useRef<HTMLLIElement>(null)
  const world = getWorld(worldId)
  const worldIndex = WORLDS.findIndex((w) => w.id === worldId)

  useEffect(() => {
    // Only scroll when the current stop is further down the trail than the first screen
    currentRef.current?.scrollIntoView({ block: 'nearest' })
  }, [])

  if (!world) {
    return (
      <main className="screen screen-surface">
        <TopBar title="World map" back={{ name: 'map' }} />
        <p className="screen-content empty-state">That world doesn't exist.</p>
      </main>
    )
  }

  if (!isWorldUnlocked(progress, worldIndex)) {
    const previous = WORLDS[worldIndex - 1]
    return (
      <main className="screen screen-surface" data-world={world.id}>
        <TopBar title={world.name} back={{ name: 'map' }} />
        <div className="screen-content empty-state">
          <Icon name="lock" className="empty-icon" />
          <p>
            {world.name} is still locked. Find the {previous.keyName} in {previous.name} first.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => navigate({ name: 'world', worldId: previous.id })}>
            Go to {previous.name}
          </button>
        </div>
      </main>
    )
  }

  const ids = levelIds(world)
  const firstOpen = ids.findIndex((id) => !isLevelCompleted(progress, id))
  const done = completedCount(progress, world)
  const hasKey = progress.keys.includes(world.id)

  return (
    <main className="world-screen" data-world={world.id}>
      <section className="world-hero">
        <Scene scene={world.id} />
        <div className="world-hero-bar">
          <TopBar back={{ name: 'map' }} right={<HintChip />} />
        </div>
        <div className="world-hero-text panel">
          <h1>{world.name}</h1>
          <p>{world.description}</p>
          <p className="world-hero-progress">
            <Icon name="key" className={hasKey ? 'key-owned' : 'key-missing'} />
            {hasKey ? `${world.keyName} collected` : `${done} / ${world.levelCount} levels · ${world.keyName} at the end`}
          </p>
        </div>
      </section>

      <ol className="level-trail" aria-label={`${world.name} levels`}>
        {ids.map((id, i) => {
          const completed = isLevelCompleted(progress, id)
          const unlocked = isLevelUnlocked(progress, worldIndex, i)
          const current = i === firstOpen
          const final = i === ids.length - 1
          const state = completed ? 'completed' : current ? 'current' : unlocked ? 'open' : 'locked'
          return (
            <li
              key={id}
              ref={current ? currentRef : undefined}
              className={`level-stop level-${state}`}
              style={{ '--x': `${WIGGLE[i % WIGGLE.length]}%` } as CSSProperties}
            >
              <button
                type="button"
                className="level-node"
                disabled={!unlocked}
                onClick={() => navigate({ name: 'play', levelId: id })}
                aria-label={`Level ${i + 1}${final ? `, ${world.keyName}` : ''}: ${state === 'open' ? 'unlocked' : state}`}
              >
                {state === 'locked' ? <Icon name="lock" /> : completed ? <Icon name="check" /> : <span>{i + 1}</span>}
                {final && <Icon name="key" className="level-key" />}
              </button>
              {current && (
                <span className="level-here" aria-hidden="true">
                  <Avatar avatar={profile.player.avatar} framing="bust" />
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </main>
  )
}
