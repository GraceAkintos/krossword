import { useState } from 'react'
import { profileStore } from '../state/profile'
import { useStore } from '../state/persist'
import { progressStore } from '../state/progress'
import { deleteAllData, resetProgress } from '../state/dataControls'
import { settingsStore, type MotionSetting } from '../state/settings'
import { Icon } from '../ui/icons'
import { Sheet } from '../ui/Sheet'
import { TopBar } from '../ui/TopBar'

const MOTION_OPTIONS: { value: MotionSetting; label: string }[] = [
  { value: 'system', label: 'Device' },
  { value: 'reduced', label: 'Reduced' },
  { value: 'full', label: 'Full' },
]

export default function Settings() {
  const settings = useStore(settingsStore)
  const [confirm, setConfirm] = useState<'reset' | 'delete' | null>(null)
  const [done, setDone] = useState<string | null>(null)

  function toggle(key: 'largeClues' | 'turnScreen') {
    settingsStore.set({ ...settings, [key]: !settings[key] })
  }

  function doReset() {
    resetProgress()
    progressStore.reset()
    setConfirm(null)
    setDone('Adventure progress reset. Your explorer, settings and hints are kept.')
  }

  function doDelete() {
    deleteAllData()
    // Start over completely, back to the first-launch welcome
    window.location.hash = '#/onboarding'
    window.location.reload()
  }

  return (
    <main className="screen screen-surface">
      <TopBar title="Settings" back={{ name: 'home' }} />
      <div className="screen-content settings">
        <section className="panel settings-group">
          <h2>Play</h2>
          <div className="switch-row">
            <span className="switch-row-text">
              <span id="large-clues">Larger clue text</span>
              <small>Easier to read on small screens</small>
            </span>
            <button type="button" role="switch" className="switch" aria-checked={settings.largeClues} aria-labelledby="large-clues" onClick={() => toggle('largeClues')} />
          </div>
          <div className="switch-row">
            <span className="switch-row-text">
              <span id="turn-screen">Hide tiles between turns</span>
              <small>Shows a "pass the device" screen so players can't peek</small>
            </span>
            <button type="button" role="switch" className="switch" aria-checked={settings.turnScreen} aria-labelledby="turn-screen" onClick={() => toggle('turnScreen')} />
          </div>
        </section>

        <section className="panel settings-group">
          <h2 id="motion-label">Animation</h2>
          <div className="segmented" role="group" aria-labelledby="motion-label">
            {MOTION_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={settings.motion === option.value}
                onClick={() => settingsStore.set({ ...settings, motion: option.value })}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="muted">"Device" follows your phone's reduce-motion setting.</p>
        </section>

        <section className="panel settings-group">
          <h2>Your data</h2>
          <p className="muted">
            Everything is stored only on this device: your explorer, progress, hints and settings. Nothing is sent to
            us.
          </p>
          <button type="button" className="btn btn-block" onClick={() => setConfirm('reset')}>
            <Icon name="restart" /> Reset adventure progress
          </button>
          <button type="button" className="btn btn-danger btn-block" onClick={() => setConfirm('delete')}>
            <Icon name="trash" /> Delete all data on this device
          </button>
          {done && (
            <p className="settings-done" role="status">
              {done}
            </p>
          )}
        </section>

        <nav className="panel settings-links" aria-label="Information">
          <a href="#/how-to-play">
            <Icon name="help" /> How to play
          </a>
          <a href="#/privacy">
            <Icon name="shield" /> Privacy policy
          </a>
          <a href="#/terms">
            <Icon name="doc" /> Terms of service
          </a>
          <a href="#/credits">
            <Icon name="heart" /> Credits and licences
          </a>
          <a href="#/support">
            <Icon name="mail" /> Support
          </a>
        </nav>
      </div>

      {confirm === 'reset' && (
        <Sheet title="Reset progress?" onClose={() => setConfirm(null)}>
          <p className="sheet-text">
            This forgets every finished level, collected key and game in progress. Your explorer, settings and hints
            stay.
          </p>
          <div className="sheet-actions">
            <button type="button" className="btn btn-danger" onClick={doReset}>
              Reset progress
            </button>
            <button type="button" className="btn" onClick={() => setConfirm(null)}>
              Cancel
            </button>
          </div>
        </Sheet>
      )}
      {confirm === 'delete' && (
        <Sheet title="Delete all data?" onClose={() => setConfirm(null)}>
          <p className="sheet-text">
            This removes your explorer{profileStore.get().player.name ? ` (${profileStore.get().player.name})` : ''},
            progress, hints, settings and saved games from this device. It can't be undone.
          </p>
          <div className="sheet-actions">
            <button type="button" className="btn btn-danger" onClick={doDelete}>
              Delete everything
            </button>
            <button type="button" className="btn" onClick={() => setConfirm(null)}>
              Cancel
            </button>
          </div>
        </Sheet>
      )}
    </main>
  )
}
