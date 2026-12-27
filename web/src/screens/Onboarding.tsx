// First launch: welcome, the rules in three pictures, then create your explorer.
import { useState } from 'react'
import titleLogo from '../assets/brand/krossworld-title.svg'
import { AvatarEditor } from '../avatar/AvatarEditor'
import { Scene } from '../art/Scene'
import { navigate } from '../app/router'
import { useStore } from '../state/persist'
import { profileStore } from '../state/profile'
import { Icon } from '../ui/icons'

export default function Onboarding() {
  const profile = useStore(profileStore)
  const [step, setStep] = useState(0)

  function finish(look = profile.player) {
    profileStore.set({ ...profile, player: look, onboarded: true })
    navigate({ name: 'home' }, { replace: true })
  }

  return (
    <main className="onboarding" data-world="canopy">
      <div className="onboarding-scene">
        <Scene scene="hub" simple />
      </div>
      <div className="onboarding-card panel" key={step}>
        <ol className="onboarding-dots" aria-label={`Step ${step + 1} of 3`}>
          {[0, 1, 2].map((i) => (
            <li key={i} className={i === step ? 'is-current' : undefined} />
          ))}
        </ol>

        {step === 0 && (
          <section className="onboarding-step">
            <img className="onboarding-logo" src={titleLogo} alt="Krossworld!" />
            <h1 className="onboarding-title">Words that grow worlds</h1>
            <p>
              Explore five cozy worlds by solving arrow-word crosswords with a friend. Every level you finish helps
              the next region bloom.
            </p>
            <button type="button" className="btn btn-sun btn-large btn-block" onClick={() => setStep(1)}>
              Begin
            </button>
          </section>
        )}

        {step === 1 && (
          <section className="onboarding-step">
            <h1 className="onboarding-title">How it plays</h1>
            <ul className="onboarding-rules">
              <li>
                <span className="rule-art rule-clue" aria-hidden="true">
                  Sky light <b>▸</b>
                </span>
                <span>
                  <b>Clues live inside the grid.</b> The arrow shows where each answer goes.
                </span>
              </li>
              <li>
                <span className="rule-art" aria-hidden="true">
                  <span className="mini-tile">S</span>
                  <span className="mini-tile">U</span>
                  <span className="mini-tile">N</span>
                </span>
                <span>
                  <b>Take turns placing letter tiles.</b> Tap a tile, then a square, or drag it there.
                </span>
              </li>
              <li>
                <span className="rule-art rule-score" aria-hidden="true">
                  +3
                </span>
                <span>
                  <b>Score for every right letter,</b> plus a bonus for each word you finish.
                </span>
              </li>
            </ul>
            <button type="button" className="btn btn-primary btn-large btn-block" onClick={() => setStep(2)}>
              Next
            </button>
          </section>
        )}

        {step === 2 && (
          <section className="onboarding-step">
            <h1 className="onboarding-title">Create your explorer</h1>
            <AvatarEditor initial={profile.player} saveLabel="Start adventure" onSave={finish} />
          </section>
        )}

        {step < 2 && (
          <button type="button" className="btn btn-quiet onboarding-skip" onClick={() => finish()}>
            Skip for now
          </button>
        )}
        {step > 0 && (
          <button type="button" className="icon-btn onboarding-back" onClick={() => setStep(step - 1)} aria-label="Previous step">
            <Icon name="back" />
          </button>
        )}
      </div>
    </main>
  )
}
