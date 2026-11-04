import { useCallback, useEffect, useRef, useState, type Dispatch } from 'react'
import { citable, getScript, type Action, type GameState } from './engine'

const TOTAL = 7

interface Plan {
  delay: number
  action?: Action
  stop?: boolean
}

/** Decide the next scripted move from the current state, or null to wait for the game. */
function plan(s: GameState): Plan | null {
  switch (s.phase) {
    case 'lock':
      return { delay: 1500, action: { type: 'ANSWER' } }
    case 'play': {
      const node = s.nodeId ? getScript(s).nodes[s.nodeId] : undefined
      if (!node?.choices?.length || s.queued) return null
      const pick =
        node.choices.find((c) => c.intent === 'give_code') ??
        [...node.choices].sort((a, b) => a.pull - b.pull)[0]
      return { delay: 1800, action: { type: 'CHOOSE', choiceId: pick.id } }
    }
    case 'outcome':
      return { delay: 3500, action: { type: 'ADVANCE', phase: 'debrief' } }
    case 'debrief': {
      const next = citable(s).find((l) => !s.citations[l.id])
      if (next?.tactics?.[0]) {
        return { delay: 1200, action: { type: 'CITE', lineId: next.id, tactic: next.tactics[0] } }
      }
      return { delay: 2000, action: { type: 'ADVANCE', phase: 'defend' } }
    }
    case 'defend':
      if (!s.protections.includes('two-step-pin')) {
        return { delay: 1000, action: { type: 'TOGGLE_PROTECTION', id: 'two-step-pin' } }
      }
      if (!s.protections.includes('call-back')) {
        return { delay: 1000, action: { type: 'TOGGLE_PROTECTION', id: 'call-back' } }
      }
      return { delay: 1400, action: { type: 'START_REPLAY' } }
    case 'replay':
      if (s.replayWon === null) return null
      return { delay: 2500, action: { type: 'ADVANCE', phase: 'pass' } }
    case 'pass':
      return { delay: 6000, stop: true }
    default:
      return null
  }
}

function describe(s: GameState): { caption: string; step: number } {
  switch (s.phase) {
    case 'brief':
    case 'lock':
      return { caption: "A call from 'AU Examination'. It's mid-term week.", step: 1 }
    case 'play':
      return s.queued === null && s.transcript.some((l) => l.from === 'you')
        ? { caption: 'The scammer asks for the code. Ayesha reads it out.', step: 2 }
        : { caption: 'The scammer builds pressure with a fake exam block.', step: 2 }
    case 'outcome':
      return {
        caption: 'Account taken over. The scammer messages Ammi for Rs 20,000.',
        step: 3,
      }
    case 'debrief':
      return { caption: 'Debrief: match each line to the trick it used.', step: 4 }
    case 'defend':
      return { caption: 'Defend: turn on 2-step PIN, and hang up to call AU back.', step: 5 }
    case 'replay':
      return { caption: 'Same scammer, same lines. This time Ayesha calls AU back.', step: 6 }
    case 'pass':
      return { caption: 'Her pass: never share a code. Scammed? Call NCCIA 1799.', step: 7 }
  }
}

/** The element an action touches, so the demo can scroll it into view. */
function targetOf(a: Action): string | null {
  switch (a.type) {
    case 'CITE':
      return `[data-line="${a.lineId}"]`
    case 'TOGGLE_PROTECTION':
      return `[data-protection="${a.id}"]`
    default:
      return null
  }
}

/** The demo runs on its own, so keep what it is doing on screen. */
function follow(selector: string | null) {
  if (!selector) return
  const el = document.querySelector(selector)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Scroll this window only. scrollIntoView would also scroll a page that embeds the game.
  const r = el.getBoundingClientRect()
  const top = window.scrollY + r.top - Math.max(16, (window.innerHeight - r.height) / 2)
  window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' })
}

export function useAutopilot(
  state: GameState,
  dispatch: Dispatch<Action>,
  { loop = false }: { loop?: boolean } = {},
) {
  const [running, setRunning] = useState(false)
  const leftBrief = useRef(false)

  const stop = useCallback(() => {
    leftBrief.current = false
    setRunning(false)
  }, [])

  const start = useCallback(() => {
    leftBrief.current = false
    setRunning(true)
    dispatch({ type: 'START', missionId: 'mon', difficulty: 'hard' })
  }, [dispatch])

  // Drive the game from state. One timer per state change; cleanup cancels it.
  useEffect(() => {
    if (!running) return
    if (state.phase !== 'brief') leftBrief.current = true
    else if (leftBrief.current) {
      // The user reset the game: end the demo.
      stop()
      return
    }
    const p = plan(state)
    if (!p) return
    // Bring the next target on screen before the action lands on it.
    const lead = p.action ? targetOf(p.action) : null
    const pre = lead ? window.setTimeout(() => follow(lead), Math.max(0, p.delay - 700)) : 0
    const id = window.setTimeout(() => {
      if (p.stop && loop) {
        leftBrief.current = false
        dispatch({ type: 'START', missionId: 'mon', difficulty: 'hard' })
      } else if (p.stop) stop()
      else if (p.action) dispatch(p.action)
    }, p.delay)
    return () => {
      window.clearTimeout(pre)
      window.clearTimeout(id)
    }
  }, [running, state, dispatch, stop, loop])

  const { caption, step } = describe(state)
  return { running, caption, step, total: TOTAL, start, stop }
}
