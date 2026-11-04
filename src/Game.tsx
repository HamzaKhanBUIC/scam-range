import { useEffect, useReducer, useState } from 'react'
import { Debrief } from '@/components/debrief/Debrief'
import { Defend } from '@/components/debrief/Defend'
import { PassCard } from '@/components/debrief/PassCard'
import { Brief } from '@/components/shell/Brief'
import { TopBar } from '@/components/shell/TopBar'
import { LiveMode } from '@/components/live/LiveMode'
import { Stage } from '@/components/stage/Stage'
import { DemoBar } from '@/components/demo/DemoBar'
import { initialState, reducer, stars } from '@/game/engine'
import { saveBest } from '@/game/progress'
import { useAutopilot } from '@/game/autopilot'
import { go, replaceHash, type Route } from '@/lib/route'

const params = new URLSearchParams(window.location.search)
/** `?demo=loop` replays the demo forever; the home page embeds the game this way. */
const DEMO = params.get('demo')
const EMBED = params.has('embed')

// Embedded on the home page, the game must never take focus: focusing inside the frame
// would pull keyboard focus away from the page and scroll the page to the frame.
if (EMBED) HTMLElement.prototype.focus = () => {}

export function Game({ route }: { route: Exclude<Route, { name: 'home' }> }) {
  const [state, dispatch] = useReducer(reducer, 'hard', initialState)
  const [live, setLive] = useState(route.name === 'live')
  const demo = useAutopilot(state, dispatch, { loop: DEMO === 'loop' })
  const { start: startDemo } = demo

  // Deep link from the home page: #/play/mon/hard starts that mission at once.
  const deepMission = route.name === 'play' ? route.mission : undefined
  const deepDifficulty = route.name === 'play' ? route.difficulty : undefined
  useEffect(() => {
    if (route.name === 'live') return
    if (deepMission) {
      dispatch({ type: 'START', missionId: deepMission, difficulty: deepDifficulty ?? 'hard' })
      replaceHash({ name: 'play' })
    } else if (deepDifficulty) {
      dispatch({ type: 'SET_DIFFICULTY', difficulty: deepDifficulty })
    }
  }, [route.name, deepMission, deepDifficulty])

  useEffect(() => {
    const run = () => {
      setLive(false)
      startDemo()
    }
    window.addEventListener('scamrange:demo', run)
    let timer: number | undefined
    if (DEMO) timer = window.setTimeout(run, EMBED ? 600 : 1000)
    return () => {
      window.removeEventListener('scamrange:demo', run)
      window.clearTimeout(timer)
    }
  }, [startDemo])

  useEffect(() => {
    if (state.phase === 'pass' && !demo.running) {
      saveBest(state.missionId, state.difficulty, stars(state).count)
    }
  }, [state, demo.running])

  const screen =
    state.phase === 'debrief' || state.phase === 'defend' || state.phase === 'pass'
      ? state.phase
      : 'stage'
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [screen])

  function exitLive() {
    setLive(false)
    replaceHash({ name: 'play' })
  }

  return (
    <>
      <div
        className={`flex min-h-dvh flex-col overflow-x-clip ${
          // On a phone the call screen is the whole screen: no page scroll while you play.
          screen === 'stage' && !live ? 'max-md:h-dvh max-md:min-h-[600px]' : ''
        }`}
      >
        <TopBar
          state={state}
          dispatch={dispatch}
          onHome={() => go({ name: 'home' })}
          onWeek={exitLive}
        />
        <main className="flex min-h-0 flex-1 flex-col">
          {live && <LiveMode onExit={exitLive} />}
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
          className={`px-4 py-4 text-center text-[14px] text-ink-2 ${screen === 'stage' ? 'max-md:hidden [@media(max-height:900px)]:hidden' : ''}`}
        >
          Fictional simulation. Everyone and everything here is made up.
        </footer>
      </div>
      {demo.running && (
        <DemoBar caption={demo.caption} step={demo.step} total={demo.total} onStop={demo.stop} />
      )}
    </>
  )
}
