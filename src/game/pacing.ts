import { useEffect, useState, type Dispatch } from 'react'
import { getScript, type Action, type GameState } from './engine'

export interface Typing {
  /** The scammer is composing the next line. */
  active: boolean
  /** Type-delete-retype: the blunt draft currently visible in the x-ray console. */
  draft: string | null
  /** The draft has been deleted (shown struck through, then removed). */
  deleted: boolean
}

const IDLE: Typing = { active: false, draft: null, deleted: false }

/** Lifeline-style pacing: variable typing delays, and one type-delete-retype beat per mission. */
export function useScammerPacing(state: GameState, dispatch: Dispatch<Action>): Typing {
  const [typing, setTyping] = useState<Typing>(IDLE)
  const { phase, queued } = state

  useEffect(() => {
    if (phase !== 'play' || !queued) return
    const node = getScript(state).nodes[queued]
    if (!node) return
    const timers: number[] = []
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))

    const base =
      node.typingMs ??
      (node.speaker === 'system' ? 700 : Math.min(2500, Math.max(600, 500 + node.text.length * 16)))

    // Defer the first state change so the effect body stays free of synchronous setState.
    later(0, () => setTyping({ active: true, draft: null, deleted: false }))
    if (node.retype) {
      later(400, () => setTyping({ active: true, draft: node.retype!.draft, deleted: false }))
      later(2000, () => setTyping({ active: true, draft: node.retype!.draft, deleted: true }))
      later(2700, () => setTyping({ active: true, draft: null, deleted: false }))
      later(2700 + base, () => {
        setTyping(IDLE)
        dispatch({ type: 'DELIVER', nodeId: queued })
      })
    } else {
      later(base, () => {
        setTyping(IDLE)
        dispatch({ type: 'DELIVER', nodeId: queued })
      })
    }
    return () => timers.forEach((t) => window.clearTimeout(t))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, queued, state.missionId, state.difficulty, dispatch])

  return phase === 'play' && queued ? typing : IDLE
}
