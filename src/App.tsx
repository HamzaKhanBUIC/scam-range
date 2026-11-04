import { MotionConfig } from 'motion/react'
import { useEffect, useReducer } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { Debrief } from '@/components/debrief/Debrief'
import { Defend } from '@/components/debrief/Defend'
import { PassCard } from '@/components/debrief/PassCard'
import { Brief } from '@/components/shell/Brief'
import { TopBar } from '@/components/shell/TopBar'
import { Stage } from '@/components/stage/Stage'
import { initialState, reducer, stars } from '@/game/engine'
import { saveBest } from '@/game/progress'

export default function App() {
  const [state, dispatch] = useReducer(reducer, 'hard', initialState)

  useEffect(() => {
    if (state.phase === 'pass') saveBest(state.missionId, state.difficulty, stars(state).count)
  }, [state])

  const screen = state.phase === 'debrief' || state.phase === 'defend' || state.phase === 'pass' ? state.phase : 'stage'
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [screen])

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col overflow-x-hidden">
        <TopBar state={state} dispatch={dispatch} />
        <main className="flex-1">
          {state.phase === 'brief' && <Brief state={state} dispatch={dispatch} />}
          {(state.phase === 'lock' ||
            state.phase === 'play' ||
            state.phase === 'outcome' ||
            state.phase === 'replay') && <Stage state={state} dispatch={dispatch} />}
          {state.phase === 'debrief' && <Debrief state={state} dispatch={dispatch} />}
          {state.phase === 'defend' && <Defend state={state} dispatch={dispatch} />}
          {state.phase === 'pass' && <PassCard state={state} dispatch={dispatch} />}
        </main>
        <footer className="px-4 py-4 text-center text-[14px] text-ink-2">
          Fictional simulation. Everyone and everything here is made up.
        </footer>
      </div>
      <Toaster />
    </MotionConfig>
  )
}
