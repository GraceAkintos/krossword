import { OWNER, ownerText } from '../legal/owner'
import { TopBar } from '../ui/TopBar'

export default function Support() {
  return (
    <main className="screen screen-surface">
      <TopBar title="Support" back={{ name: 'home' }} />
      <article className="screen-content prose panel">
        <h2>Need a hand?</h2>
        <p>
          Most questions are answered in <a href="#/how-to-play">How to play</a>.
        </p>
        <h2>Contact</h2>
        <p>
          Email:{' '}
          {OWNER.contactEmail ? (
            <a href={`mailto:${OWNER.contactEmail}`}>{OWNER.contactEmail}</a>
          ) : (
            ownerText(null, 'Support email')
          )}
        </p>
        <p className="note">
          Please don't include personal details you don't need to share. We'll only use what you send to answer you.
        </p>
        <h2>Common fixes</h2>
        <ul>
          <li>
            <b>The game looks out of date:</b> close every Krossworld! tab or the installed app, then open it again.
            Updates install automatically.
          </li>
          <li>
            <b>Progress disappeared:</b> progress is saved in this browser on this device. Clearing site data or
            using private browsing removes it, and it doesn't move between devices.
          </li>
          <li>
            <b>Start completely fresh:</b> Settings → Delete all data on this device.
          </li>
        </ul>
      </article>
    </main>
  )
}
