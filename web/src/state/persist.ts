// A tiny persistent store: a value kept in localStorage, validated on load, that React components
// can subscribe to. Storage can be swapped for tests.
import { useSyncExternalStore } from 'react'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

// localStorage can throw (blocked in some private modes), so every access is guarded
export function browserStorage(): StorageLike | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export interface PersistentStore<T> {
  get(): T
  set(next: T): void
  update(change: (current: T) => T): void
  subscribe(listener: () => void): () => void
  // Forget the saved value and go back to the default
  reset(): void
}

export function createPersistentStore<T>(
  key: string,
  fallback: () => T,
  // Turns whatever was saved into a valid value, or null if it's unusable
  parse: (raw: unknown) => T | null,
  storage: () => StorageLike | null = browserStorage,
): PersistentStore<T> {
  const listeners = new Set<() => void>()
  let value = load()

  function load(): T {
    try {
      const raw = storage()?.getItem(key)
      if (raw == null) return fallback()
      return parse(JSON.parse(raw)) ?? fallback()
    } catch {
      return fallback()
    }
  }

  function save() {
    try {
      storage()?.setItem(key, JSON.stringify(value))
    } catch {
      // Storage full or blocked: keep working in memory
    }
  }

  function notify() {
    for (const listener of listeners) listener()
  }

  return {
    get: () => value,
    set(next) {
      value = next
      save()
      notify()
    },
    update(change) {
      this.set(change(value))
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    reset() {
      try {
        storage()?.removeItem(key)
      } catch {
        // ignore
      }
      value = fallback()
      notify()
    },
  }
}

export function useStore<T>(store: PersistentStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get)
}

// Validation helpers for parse functions
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function stringList(value: unknown, max = 1000): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string' && item.length < 100).slice(-max)
}
