import { useEffect, useState } from 'react'
import type { Difficulty, MissionId } from '@/game/types'

export type Route =
  | { name: 'home' }
  | { name: 'play'; mission?: MissionId; difficulty?: Difficulty }
  | { name: 'live' }

const MISSIONS: MissionId[] = ['mon', 'tue', 'wed', 'thu', 'fri']

/**
 * Hash routes, so the same build works on Vercel, the LAN preview and the offline single file.
 * `#/play`, `#/play/mon/hard`, `#/live`; anything else is the home page.
 * The old `?demo=1` link still opens the game straight away.
 */
export function parseRoute(hash: string, search: string): Route {
  const [, name, mission, difficulty] = hash.replace(/^#/, '').split('/')
  if (name === 'live') return { name: 'live' }
  if (name === 'play' || new URLSearchParams(search).has('demo')) {
    return {
      name: 'play',
      mission: MISSIONS.includes(mission as MissionId) ? (mission as MissionId) : undefined,
      difficulty: difficulty === 'easy' || difficulty === 'hard' ? difficulty : undefined,
    }
  }
  return { name: 'home' }
}

export function href(route: Route): string {
  if (route.name === 'home') return '#/'
  if (route.name === 'live') return '#/live'
  return ['#/play', route.mission, route.mission && route.difficulty].filter(Boolean).join('/')
}

export function go(route: Route) {
  window.location.hash = href(route)
}

/** Rewrites the hash without adding a history entry or firing hashchange. */
export function replaceHash(route: Route) {
  window.history.replaceState(null, '', href(route))
}

export function useRoute(): Route {
  const read = () => parseRoute(window.location.hash, window.location.search)
  const [route, setRoute] = useState<Route>(read)
  useEffect(() => {
    const on = () => setRoute(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
