import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { navigate, useRoute, type Route } from './app/router'
import { Splash } from './screens/Splash'
import { useStore } from './state/persist'
import { profileStore } from './state/profile'
import { prefersReducedMotion, settingsStore } from './state/settings'
import { useSystemReducedMotion } from './ui/hooks'

// Each screen is its own chunk, downloaded the first time it's opened
const Home = lazy(() => import('./screens/Home'))
const Onboarding = lazy(() => import('./screens/Onboarding'))
const WorldMap = lazy(() => import('./screens/WorldMap'))
const WorldLevels = lazy(() => import('./screens/WorldLevels'))
const Play = lazy(() => import('./screens/Play'))
const Profile = lazy(() => import('./screens/Profile'))
const AvatarEditorScreen = lazy(() => import('./screens/AvatarEditorScreen'))
const Settings = lazy(() => import('./screens/Settings'))
const HowToPlay = lazy(() => import('./screens/HowToPlay'))
const LegalPage = lazy(() => import('./screens/LegalPage'))
const Credits = lazy(() => import('./screens/Credits'))
const Support = lazy(() => import('./screens/Support'))
const NotFound = lazy(() => import('./screens/NotFound'))

function screenFor(route: Route): ReactNode {
  switch (route.name) {
    case 'home':
      return <Home />
    case 'onboarding':
      return <Onboarding />
    case 'map':
      return <WorldMap />
    case 'world':
      return <WorldLevels worldId={route.worldId} />
    case 'play':
      return <Play key={route.levelId} levelId={route.levelId} />
    case 'profile':
      return <Profile />
    case 'avatar':
      return <AvatarEditorScreen who={route.who} />
    case 'settings':
      return <Settings />
    case 'how-to-play':
      return <HowToPlay />
    case 'privacy':
      return <LegalPage doc="privacy" />
    case 'terms':
      return <LegalPage doc="terms" />
    case 'credits':
      return <Credits />
    case 'support':
      return <Support />
    case 'not-found':
      return <NotFound />
  }
}

// Policy and help pages stay reachable before onboarding is finished
const OPEN_BEFORE_ONBOARDING = new Set<Route['name']>(['onboarding', 'privacy', 'terms', 'credits', 'support', 'how-to-play'])

export default function App() {
  const route = useRoute()
  const profile = useStore(profileStore)
  const settings = useStore(settingsStore)
  const systemReduced = useSystemReducedMotion()
  const reduced = prefersReducedMotion(settings.motion, systemReduced)
  const mustOnboard = !profile.onboarded && !OPEN_BEFORE_ONBOARDING.has(route.name)

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full'
  }, [reduced])

  useEffect(() => {
    if (mustOnboard) navigate({ name: 'onboarding' }, { replace: true })
  }, [mustOnboard])

  // Each screen starts at the top
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route.name])

  return (
    <ErrorBoundary>
      <Suspense fallback={<Splash />}>{mustOnboard ? <Splash /> : screenFor(route)}</Suspense>
    </ErrorBoundary>
  )
}

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="screen error-screen">
        <div className="panel screen-content error-panel">
          <h1>Something went wrong</h1>
          <p>Your progress is saved on this device. Reloading usually fixes this.</p>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload
          </button>
          <a className="btn btn-quiet" href="#/" onClick={() => this.setState({ failed: false })}>
            Back to the village
          </a>
        </div>
      </main>
    )
  }
}
