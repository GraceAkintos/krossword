import { TopBar } from '../ui/TopBar'

export default function NotFound() {
  return (
    <main className="screen screen-surface">
      <TopBar title="Lost the trail" back={{ name: 'home' }} />
      <div className="screen-content empty-state">
        <p>This page doesn't exist. Let's head back to the village.</p>
        <a className="btn btn-primary" href="#/">
          Back to the village
        </a>
      </div>
    </main>
  )
}
