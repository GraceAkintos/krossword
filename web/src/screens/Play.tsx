// A level: loads its puzzle, shows the introduction, runs the game and records the outcome.
import { useEffect, useState } from 'react'
import { Avatar } from '../avatar/Avatar'
import { Scene } from '../art/Scene'
import { navigate } from '../app/router'
import { loadWorldPuzzles, parseLevelId, WORLDS, type WorldDef, type WorldId } from '../data/worlds'
import { GameScreen, type CompletionReport } from '../game/GameScreen'
import { loadLevelGame, type SavedGame } from '../game/storage'
import type { LevelPuzzle } from '../game/types'
import { HINTS_PER_WIN, walletStore } from '../game/wallet'
import { useStore } from '../state/persist'
import { profileStore } from '../state/profile'
import { claimGameReward, isLevelUnlocked, progressStore, recordLevelComplete } from '../state/progress'
import { Icon } from '../ui/icons'
import { TopBar } from '../ui/TopBar'

type Load = { status: 'loading' } | { status: 'error' } | { status: 'ready'; puzzle: LevelPuzzle }

export default function Play({ levelId }: { levelId: string }) {
  const parsed = parseLevelId(levelId)
  const progress = useStore(progressStore)
  const [load, setLoad] = useState<Load>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  // null = show the introduction; otherwise the game to play (fresh or resumed)
  const [session, setSession] = useState<{ saved: SavedGame | null } | null>(null)

  useEffect(() => {
    const level = parseLevelId(levelId)
    if (!level) return
    let cancelled = false
    loadWorldPuzzles(level.world.id)
      .then((levels) => {
        if (cancelled) return
        const puzzle = levels[level.index]
        setLoad(puzzle ? { status: 'ready', puzzle } : { status: 'error' })
      })
      .catch(() => !cancelled && setLoad({ status: 'error' }))
    return () => {
      cancelled = true
    }
  }, [levelId, attempt])

  if (!parsed) {
    return <Problem title="Level not found" text="That level doesn't exist." worldId={null} />
  }

  const { world, index } = parsed
  const worldIndex = WORLDS.indexOf(world)
  if (!isLevelUnlocked(progress, worldIndex, index)) {
    return (
      <Problem
        title="Level locked"
        text={`Finish the levels before it in ${world.name} to open level ${index + 1}.`}
        worldId={world.id}
      />
    )
  }

  if (load.status === 'loading') {
    return (
      <main className="play-loading" data-world={world.id} aria-busy="true">
        <Scene scene={world.id} simple />
        <p className="panel">Unpacking level {index + 1}…</p>
      </main>
    )
  }

  if (load.status === 'error') {
    return (
      <main className="screen screen-surface" data-world={world.id}>
        <TopBar title={world.name} back={{ name: 'world', worldId: world.id }} />
        <div className="screen-content empty-state">
          <p>This level couldn't be loaded. If you're offline, open the app once while online so it can save every level.</p>
          <button type="button" className="btn btn-primary" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      </main>
    )
  }

  const { puzzle } = load

  if (!session) {
    return (
      <LevelIntro
        world={world}
        index={index}
        puzzle={puzzle}
        saved={loadLevelGame(levelId, puzzle.id)}
        onStart={(saved) => setSession({ saved })}
      />
    )
  }

  function report(gameKey: string, completed: boolean): CompletionReport {
    const current = progressStore.get()
    let next = current
    let hintEarned = false
    let firstClear = false
    let newKey: WorldId | null = null
    if (completed) {
      const outcome = recordLevelComplete(next, worldIndex, index)
      next = outcome.progress
      firstClear = outcome.firstClear
      newKey = outcome.newKey
      const claimed = claimGameReward(next, gameKey)
      if (claimed) {
        next = claimed
        hintEarned = true
        walletStore.set(walletStore.get() + HINTS_PER_WIN)
      }
    }
    if (next !== current) progressStore.set(next)
    return { hintEarned, firstClear, newKey }
  }

  return (
    <GameScreen
      key={session.saved?.gameKey ?? 'new'}
      levelId={levelId}
      world={world}
      levelIndex={index}
      puzzle={puzzle}
      saved={session.saved}
      onReport={report}
      onRestart={() => setSession({ saved: null })}
    />
  )
}

function LevelIntro({
  world,
  index,
  puzzle,
  saved,
  onStart,
}: {
  world: WorldDef
  index: number
  puzzle: LevelPuzzle
  saved: SavedGame | null
  onStart: (saved: SavedGame | null) => void
}) {
  const profile = useStore(profileStore)
  const clues = puzzle.clueCells.flatMap((cell) => cell.clues)
  const pictures = clues.filter((clue) => clue.picture).length
  const final = index === world.levelCount - 1

  return (
    <main className="level-intro" data-world={world.id}>
      <div className="level-intro-scene">
        <Scene scene={world.id} />
      </div>
      <div className="level-intro-top">
        <TopBar back={{ name: 'world', worldId: world.id }} />
      </div>
      <section className="level-intro-card panel" aria-labelledby="level-title">
        <p className="level-intro-world">{world.name}</p>
        <h1 id="level-title">Level {index + 1}</h1>
        <div className="level-intro-facts">
          <span aria-label={`Difficulty ${puzzle.difficulty} of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Icon key={n} name="star" className={n <= puzzle.difficulty ? 'star-on' : 'star-off'} />
            ))}
          </span>
          <span>{clues.length} words</span>
          {pictures > 0 && <span>{pictures} picture {pictures === 1 ? 'clue' : 'clues'}</span>}
        </div>
        {final && (
          <p className="level-intro-key">
            <Icon name="key" className="key-owned" /> Finish this level to collect the {world.keyName}!
          </p>
        )}
        <div className="level-intro-versus" aria-label={`${profile.player.name} versus ${profile.rival.name}`}>
          <figure>
            <Avatar avatar={profile.player.avatar} framing="bust" />
            <figcaption>{profile.player.name}</figcaption>
          </figure>
          <span className="versus-badge" aria-hidden="true">
            vs
          </span>
          <figure>
            <Avatar avatar={profile.rival.avatar} framing="bust" />
            <figcaption>{profile.rival.name}</figcaption>
          </figure>
        </div>
        <p className="muted level-intro-note">Pass-and-play: take turns on this device.</p>
        <div className="sheet-actions">
          {saved && (
            <button type="button" className="btn btn-sun btn-large" onClick={() => onStart(saved)}>
              <Icon name="play" /> Resume game
            </button>
          )}
          <button type="button" className={saved ? 'btn' : 'btn btn-sun btn-large'} onClick={() => onStart(null)}>
            {saved ? 'Start over' : 'Play'}
          </button>
          <a className="btn btn-quiet" href="#/how-to-play">
            How to play
          </a>
        </div>
      </section>
    </main>
  )
}

function Problem({ title, text, worldId }: { title: string; text: string; worldId: string | null }) {
  return (
    <main className="screen screen-surface">
      <TopBar title={title} back={worldId ? { name: 'world', worldId } : { name: 'map' }} />
      <div className="screen-content empty-state">
        <Icon name="lock" className="empty-icon" />
        <p>{text}</p>
        <button type="button" className="btn btn-primary" onClick={() => navigate(worldId ? { name: 'world', worldId } : { name: 'map' })}>
          Back to the map
        </button>
      </div>
    </main>
  )
}
