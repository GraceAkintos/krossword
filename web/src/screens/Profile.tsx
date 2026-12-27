import { Avatar } from '../avatar/Avatar'
import { navigate } from '../app/router'
import { WORLDS } from '../data/worlds'
import { walletStore } from '../game/wallet'
import { useStore } from '../state/persist'
import { profileStore } from '../state/profile'
import { completedCount, progressStore } from '../state/progress'
import { Icon } from '../ui/icons'
import { TopBar } from '../ui/TopBar'

export default function Profile() {
  const profile = useStore(profileStore)
  const progress = useStore(progressStore)
  const hints = useStore(walletStore)

  return (
    <main className="screen screen-surface" data-world="canopy">
      <TopBar
        title="Profile"
        back={{ name: 'home' }}
        right={
          <button type="button" className="icon-btn" onClick={() => navigate({ name: 'settings' })} aria-label="Settings">
            <Icon name="settings" />
          </button>
        }
      />
      <div className="screen-content profile">
        <section className="profile-hero panel">
          <Avatar avatar={profile.player.avatar} className="profile-avatar" />
          <h2 className="profile-name">{profile.player.name}</h2>
          <button type="button" className="btn btn-primary" onClick={() => navigate({ name: 'avatar', who: 'player' })}>
            <Icon name="edit" /> Customise explorer
          </button>
        </section>

        <section className="profile-stats" aria-label="Progress">
          <div className="stat panel">
            <span className="stat-value">{progress.completedLevels.length}</span>
            <span className="stat-label">levels finished</span>
          </div>
          <div className="stat panel">
            <span className="stat-value">{progress.keys.length}</span>
            <span className="stat-label">keys found</span>
          </div>
          <div className="stat panel">
            <span className="stat-value">{hints}</span>
            <span className="stat-label">hints</span>
          </div>
        </section>

        <section className="panel profile-worlds">
          <h2>Worlds</h2>
          <ul>
            {WORLDS.map((world) => (
              <li key={world.id} data-world={world.id}>
                <Icon name="key" className={progress.keys.includes(world.id) ? 'key-owned' : 'key-missing'} />
                <span className="profile-world-name">{world.name}</span>
                <span>
                  {completedCount(progress, world)} / {world.levelCount}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel profile-rival">
          <Avatar avatar={profile.rival.avatar} framing="bust" className="profile-rival-avatar" />
          <div>
            <h2>{profile.rival.name}</h2>
            <p className="muted">Your pass-and-play opponent on this device.</p>
          </div>
          <button type="button" className="icon-btn" onClick={() => navigate({ name: 'avatar', who: 'rival' })} aria-label="Customise rival">
            <Icon name="edit" />
          </button>
        </section>

        <p className="muted profile-note">
          Your profile stays on this device. There are no online accounts, so nothing here is uploaded.
        </p>
      </div>
    </main>
  )
}
