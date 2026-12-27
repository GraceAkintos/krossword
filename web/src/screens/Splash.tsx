import titleLogo from '../assets/brand/krossworld-title.svg'

// Shown while a screen's code loads (and during first launch)
export function Splash() {
  return (
    <main className="splash" aria-busy="true" aria-label="Loading Krossworld!">
      <img className="splash-logo" src={titleLogo} alt="" />
      <div className="splash-sprouts" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </main>
  )
}
