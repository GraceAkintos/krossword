import { PRIVACY, TERMS } from '../legal/documents'
import { TopBar } from '../ui/TopBar'

export default function LegalPage({ doc }: { doc: 'privacy' | 'terms' }) {
  const page = doc === 'privacy' ? PRIVACY : TERMS
  return (
    <main className="screen screen-surface">
      <TopBar title={page.title} back={{ name: 'home' }} />
      <article className="screen-content prose panel">{page.body}</article>
    </main>
  )
}
