import { describe, expect, it } from 'vitest'
import { parseRoute, routeHref, type Route } from './router'

describe('router', () => {
  it('parses every screen', () => {
    expect(parseRoute('')).toEqual({ name: 'home' })
    expect(parseRoute('#/')).toEqual({ name: 'home' })
    expect(parseRoute('#/map')).toEqual({ name: 'map' })
    expect(parseRoute('#/world/coast')).toEqual({ name: 'world', worldId: 'coast' })
    expect(parseRoute('#/play/frost-12')).toEqual({ name: 'play', levelId: 'frost-12' })
    expect(parseRoute('#/avatar/rival')).toEqual({ name: 'avatar', who: 'rival' })
    expect(parseRoute('#/privacy')).toEqual({ name: 'privacy' })
  })

  it('sends unknown paths to not found', () => {
    expect(parseRoute('#/avatar/someone')).toEqual({ name: 'not-found' })
    expect(parseRoute('#/map/extra')).toEqual({ name: 'not-found' })
    expect(parseRoute('#/nowhere')).toEqual({ name: 'not-found' })
  })

  it('round-trips links', () => {
    const routes: Route[] = [
      { name: 'home' },
      { name: 'world', worldId: 'bloom' },
      { name: 'play', levelId: 'ember-20' },
      { name: 'avatar', who: 'player' },
      { name: 'how-to-play' },
    ]
    for (const route of routes) expect(parseRoute(routeHref(route))).toEqual(route)
  })
})
