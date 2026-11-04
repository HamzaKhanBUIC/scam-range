import { MotionConfig } from 'motion/react'
import { useEffect, useReducer, useState } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { Debrief } from '@/components/debrief/Debrief'
import { Defend } from '@/components/debrief/Defend'
import { PassCard } from '@/components/debrief/PassCard'
import { Brief } from '@/components/shell/Brief'
import { TopBar } from '@/components/shell/TopBar'
import { LiveMode } from '@/components/live/LiveMode'
import { Stage } from '@/components/stage/Stage'
import { initialState, reducer, stars } from '@/game/engine'
import { saveBest } from '@/game/progress'
import { useAutopilot } from '@/game/autopilot'
import { DemoBar } from '@/components/demo/DemoBar'

export default function App() {
  const [state, dispatch] = useReducer(reducer, 'hard', initialState)
  const [live, setLive] = useState(false)
  const demo = useAutopilot(state, dispatch)
  const { start: startDemo } = demo

  useEffect(() => {
    const run = () => {
      setLive(false)
      startDemo()
    }
    window.addEventListener('scamrange:demo', run)
    let timer: number | undefined
    if (new URLSearchParams(window.location.search).get('demo') === '1') {
      timer = window.setTimeout(run, 1000)
    }
    return () => {
      window.removeEventListener('scamrange:demo', run)
      window.clearTimeout(timer)
    }
  }, [startDemo])

  useEffect(() => {
    if (state.phase === 'pass') saveBest(state.missionId, state.difficulty, stars(state).count)
  }, [state])

  const screen =
    state.phase === 'debrief' || state.phase === 'defend' || state.phase === 'pass'
      ? state.phase
      : 'stage'
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [screen])

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col overflow-x-hidden">
        <TopBar state={state} dispatch={dispatch} onHome={() => setLive(false)} />
        <main className="flex flex-1 flex-col">
          {live && <LiveMode onExit={() => setLive(false)} />}
          {!live && state.phase === 'brief' && (
            <Brief state={state} dispatch={dispatch} onLive={() => setLive(true)} />
          )}
          {!live &&
            (state.phase === 'lock' ||
              state.phase === 'play' ||
              state.phase === 'outcome' ||
              state.phase === 'replay') && <Stage state={state} dispatch={dispatch} />}
          {!live && state.phase === 'debrief' && <Debrief state={state} dispatch={dispatch} />}
          {!live && state.phase === 'defend' && <Defend state={state} dispatch={dispatch} />}
          {!live && state.phase === 'pass' && <PassCard state={state} dispatch={dispatch} />}
        </main>
        <footer
          className={`px-4 py-4 text-center text-[14px] text-ink-2 ${screen === 'stage' ? '[@media(max-height:900px)]:hidden' : ''}`}
        >
          Fictional simulation. Everyone and everything here is made up.
        </footer>
      </div>
      {demo.running && (
        <DemoBar caption={demo.caption} step={demo.step} total={demo.total} onStop={demo.stop} />
      )}
      <Toaster />
    </MotionConfig>
  )
}
