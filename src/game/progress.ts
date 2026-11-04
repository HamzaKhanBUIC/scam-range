import type { Difficulty, MissionId } from './types'

const KEY = 'scam-range:stars:v1'
type Best = Partial<Record<`${MissionId}:${Difficulty}`, number>>

export function loadBest(): Best {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Best) : {}
  } catch {
    return {}
  }
}

export function saveBest(id: MissionId, d: Difficulty, stars: number): Best {
  const best = loadBest()
  const k = `${id}:${d}` as const
  if ((best[k] ?? 0) < stars) best[k] = stars
  try {
    localStorage.setItem(KEY, JSON.stringify(best))
  } catch {
    // Storage blocked (private mode): stars just aren't remembered.
  }
  return best
}
