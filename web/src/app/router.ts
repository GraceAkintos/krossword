// Hash-based routes (#/map, #/world/canopy, #/play/canopy-3 ...). Hash routing works on static
// hosting (S3 + CloudFront) and offline without any server rewrites.
import { useSyncExternalStore } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'onboarding' }
  | { name: 'map' }
  | { name: 'world'; worldId: string }
  | { name: 'play'; levelId: string }
  | { name: 'profile' }
  | { name: 'avatar'; who: 'player' | 'rival' }
  | { name: 'settings' }
  | { name: 'how-to-play' }
  | { name: 'privacy' }
  | { name: 'terms' }
  | { name: 'credits' }
  | { name: 'support' }
  | { name: 'not-found' }

const SIMPLE = ['onboarding', 'map', 'profile', 'settings', 'how-to-play', 'privacy', 'terms', 'credits', 'support'] as const

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  if (parts.length === 0) return { name: 'home' }
  const [head, arg] = parts
  if (parts.length === 1 && (SIMPLE as readonly string[]).includes(head)) {
    return { name: head as (typeof SIMPLE)[number] }
  }
  if (parts.length === 2 && head === 'world') return { name: 'world', worldId: arg }
  if (parts.length === 2 && head === 'play') return { name: 'play', levelId: arg }
  if (parts.length === 2 && head === 'avatar' && (arg === 'player' || arg === 'rival')) {
    return { name: 'avatar', who: arg }
  }
  return { name: 'not-found' }
}

export function routeHref(route: Route): string {
  switch (route.name) {
    case 'home':
    case 'not-found':
      return '#/'
    case 'world':
      return `#/world/${encodeURIComponent(route.worldId)}`
    case 'play':
      return `#/play/${encodeURIComponent(route.levelId)}`
    case 'avatar':
      return `#/avatar/${route.who}`
    default:
      return `#/${route.name}`
  }
}

export function navigate(route: Route, options: { replace?: boolean } = {}) {
  const href = routeHref(route)
  if (options.replace) {
    history.replaceState(null, '', href)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    window.location.hash = href
  }
}

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '')
  return parseRoute(hash)
}
