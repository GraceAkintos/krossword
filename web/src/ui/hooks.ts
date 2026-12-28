import { useSyncExternalStore } from 'react'

function subscribeOnline(listener: () => void) {
  window.addEventListener('online', listener)
  window.addEventListener('offline', listener)
  return () => {
    window.removeEventListener('online', listener)
    window.removeEventListener('offline', listener)
  }
}

export function useOnline(): boolean {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true)
}

const reducedQuery = () => window.matchMedia?.('(prefers-reduced-motion: reduce)')

function subscribeReduced(listener: () => void) {
  const query = reducedQuery()
  query?.addEventListener('change', listener)
  return () => query?.removeEventListener('change', listener)
}

export function useSystemReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReduced, () => reducedQuery()?.matches ?? false, () => false)
}
