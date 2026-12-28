// The adventure hub: the player's explorer in a solarpunk village square.
import horizontalLogo from '../assets/brand/krossworld-horizontal.svg'
import { Avatar } from '../avatar/Avatar'
import { Scene } from '../art/Scene'
import { navigate } from '../app/router'
import { parseLevelId, WORLDS } from '../data/worlds'
import { useStore } from '../state/persist'
import { profileStore } from '../state/profile'
import { currentLevel, progressStore } from '../state/progress'
import { HintChip } from '../ui/HintChip'
import { useOnline } from '../ui/hooks'
import { Icon } from '../ui/icons'

export default function Home() {
  const profile = useStore(profileStore)
  const progress = useStore(progressStore)
  const online = useOnline()
  const nextId = currentLevel(progress)
  const next = parseLevelId(nextId)!
  const totalLevels = WORLDS.reduce((sum, world) => sum + world.levelCount, 0)
  const done = progress.completedLevels.filter((id) => parseLevelId(id)).length

  return (
    <main className="hub" data-world="canopy">
      <div className="hub-scene">
        <Scene scene="hub" />
      </div>

      <header className="hub-top">
        <img className="hub-logo" src={horizontalLogo} alt="Krossworld!" />
        <div className="hub-top-actions">
          <HintChip />
          <button type="button" className="icon-btn" onClick={() => navigate({ name: 'settings' })} aria-label="Settings">
            <Icon name="settings" />
          </button>
        </div>
      </header>

      <button type="button" className="hub-explorer" onClick={() => navigate({ name: 'profile' })} aria-label={`${profile.player.name}: open profile`}>
        <Avatar avatar={profile.player.avatar} className="hub-avatar" />
        <span className="hub-nameplate">{profile.player.name}</span>
      </button>

      <section className="hub-panel panel" aria-label="Adventure">
        <p className="hub-eyebrow">
          {next.world.name} · Level {next.index + 1}
        </p>
        <button type="button" className="btn btn-sun btn-large btn-block" onClick={() => navigate({ name: 'play', levelId: nextId })}>
          <Icon name="play" />
          {done === 0 ? 'Start adventure' : 'Continue adventure'}
        </button>
        <div className="hub-secondary">
          <button type="button" className="btn btn-block" onClick={() => navigate({ name: 'map' })}>
            <Icon name="map" /> World map
          </button>
          <button type="button" className="btn btn-block" onClick={() => navigate({ name: 'profile' })}>
            <Icon name="user" /> Profile
          </button>
        </div>
        <div className="hub-progress">
          <span className="hub-keys" aria-label={`${progress.keys.length} of ${WORLDS.length} keys collected`}>
            {WORLDS.map((world) => (
              <Icon key={world.id} name="key" className={progress.keys.includes(world.id) ? 'key-owned' : 'key-missing'} />
            ))}
          </span>
          <span>
            {done} / {totalLevels} levels
          </span>
        </div>
      </section>

      <nav className="hub-links" aria-label="More">
        <a href="#/how-to-play">How to play</a>
        <a href="#/credits">Credits</a>
        <a href="#/privacy">Privacy</a>
        <a href="#/terms">Terms</a>
        <a href="#/support">Support</a>
      </nav>

      {!online && (
        <p className="offline-badge" role="status">
          <Icon name="offline" /> Offline: everything still works
        </p>
      )}
    </main>
  )
}
