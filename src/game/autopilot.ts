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
      if (!s.protections.includes('safe-word')) {
        return { delay: 1000, action: { type: 'TOGGLE_PROTECTION', id: 'safe-word' } }
      }
      if (s.safeWord !== 'chai-42') {
        return { delay: 1000, action: { type: 'SET_SAFE_WORD', value: 'chai-42' } }
      }
      return { delay: 1000, action: { type: 'START_REPLAY' } }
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
      return { caption: 'Defend: 2-step PIN and a family safe word.', step: 5 }
    case 'replay':
      return { caption: 'Same scammer, same lines. This time they hit a wall.', step: 6 }
    case 'pass':
      return { caption: 'Her pass: never share a code. Scammed? Call NCCIA 1799.', step: 7 }
  }
}

export function useAutopilot(state: GameState, dispatch: Dispatch<Action>) {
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
    const id = window.setTimeout(() => {
      if (p.stop) stop()
      else if (p.action) dispatch(p.action)
    }, p.delay)
    return () => window.clearTimeout(id)
  }, [running, state, dispatch, stop])

  const { caption, step } = describe(state)
  return { running, caption, step, total: TOTAL, start, stop }
}
