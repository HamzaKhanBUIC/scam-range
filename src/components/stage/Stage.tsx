import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { Eye, ShieldCheck, SkipForward } from 'lucide-react'
import { useEffect, useState, type Dispatch } from 'react'
import { getMission, type Action, type GameState } from '@/game/engine'
import { useScammerPacing } from '@/game/pacing'
import type { ReplayBeat } from '@/game/types'
import { YourPhone } from '@/components/phone/YourPhone'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { controlLabel } from '@/game/control'
import { Divider } from './Divider'
import { useStage3d } from './useStage3d'
import { ScammerPhone } from './ScammerPhone'

const TAKEOVER_STEPS = [0, 250, 500, 900, 1300] // ms: status bar breaks, avatar flies, dark sweeps, chats open, message sent

export function Stage({ state, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const mission = getMission(state.missionId)
  const typing = useScammerPacing(state, dispatch)
  const [preview, setPreview] = useState<number | null>(null)
  const [peek, setPeek] = useState(false)
  const takeoverStep = useTakeover(state.phase === 'outcome' && state.outcome === 'takeover')
  const replay = useReplay(state, dispatch)
  const d3 = useStage3d({
    takeover: state.phase === 'outcome' && state.outcome === 'takeover' && takeoverStep >= 2,
    replayWon: state.phase === 'replay' && state.replayWon === true,
  })

  const takeover = state.phase === 'outcome' && state.outcome === 'takeover'
  const safe = state.phase === 'outcome' && state.outcome === 'safe'
  const replaying = state.phase === 'replay'

  let headline = controlLabel(state.control)
  let tone = state.control < 40 ? 'text-scam' : 'text-ink'
  if (state.phase === 'lock')
    headline =
      mission.channel === 'call'
        ? 'Your phone is ringing'
        : mission.channel === 'voice'
          ? 'A voice note just arrived'
          : 'A new message just arrived'
  if (takeover) [headline, tone] = [mission.takeover.headline, 'text-scam']
  if (safe) [headline, tone] = ['You kept control', 'text-you']
  if (state.phase === 'replay')
    [headline, tone] =
      state.replayWon === null
        ? ['Same scammer, same lines', 'text-ink']
        : state.replayWon
          ? ['The scammer hit a wall', 'text-you']
          : ['They got through again', 'text-scam']

  const finished = takeover ? takeoverStep >= 4 : safe

  // How much of the stage the darkness covers, anchored to the right edge (scaleX only).
  let night = Math.max(0.06, (100 - state.control) / 100)
  if (takeover) night = takeoverStep >= 2 ? 1 : night
  if (state.phase === 'replay')
    night = state.replayWon === null ? 0.5 : state.replayWon ? 0.15 : 0.92

  return (
    <LayoutGroup>
      <div className="relative isolate flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* The darkness spreads across the stage: it creeps toward your phone as control drops. */}
        <div className="pointer-events-none absolute inset-0 -z-10 hidden md:block" aria-hidden>
          <motion.div
            className="absolute inset-0 origin-right bg-night"
            initial={false}
            animate={{ scaleX: night }}
            transition={
              takeover && takeoverStep >= 2
                ? { type: 'tween', ease: [0.7, 0, 0.2, 1], duration: 0.45 }
                : { type: 'spring', bounce: 0, visualDuration: 0.5, delay: 0.4 }
            }
          />
        </div>
        <div className="mx-auto flex min-h-0 w-full max-w-[1120px] flex-1 flex-col gap-3 px-4 pb-4 md:flex-none md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="min-w-0">
              <p
                className={`text-[15px] font-semibold ${night >= 0.9 ? 'text-night-ink-2' : 'text-ink-2'}`}
              >
                {mission.day}: {mission.title}, {state.difficulty === 'easy' ? 'Fresher' : 'Senior'}
              </p>
              <AnimatePresence mode="wait">
                <motion.h1
                  key={headline}
                  className={`font-display text-[22px] leading-[1.05] md:text-[clamp(24px,4vh,40px)] font-semibold tracking-tight md:max-w-[min(38vw,520px)] ${tone}`}
                  initial={{ opacity: 0, y: takeover ? 12 : 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    type: 'spring',
                    bounce: 0,
                    visualDuration: takeover ? 0.35 : 0.2,
                    delay: takeover ? 0.9 : 0,
                  }}
                >
                  {headline}
                </motion.h1>
              </AnimatePresence>
            </div>
            <div className="flex flex-wrap gap-2">
              {takeover && !finished && (
                <button
                  type="button"
                  className="btn-line"
                  onClick={() => takeoverStep < 4 && skipTakeover()}
                >
                  <SkipForward className="size-5" strokeWidth={2.25} aria-hidden /> Skip
                </button>
              )}
              {finished && (
                <button
                  type="button"
                  className="btn-you"
                  onClick={() => dispatch({ type: 'ADVANCE', phase: 'debrief' })}
                  autoFocus
                >
                  Find the tricks they used
                </button>
              )}
              {state.phase === 'replay' && state.replayWon !== null && (
                <>
                  <button
                    type="button"
                    className="btn-line"
                    onClick={() => dispatch({ type: 'GO', phase: 'defend' })}
                  >
                    Change protections
                  </button>
                  {state.replayWon && (
                    <button
                      type="button"
                      className="btn-you"
                      onClick={() => dispatch({ type: 'ADVANCE', phase: 'pass' })}
                      autoFocus
                    >
                      <ShieldCheck className="size-5" strokeWidth={2.25} aria-hidden /> Get your
                      pass
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Mobile: the divider becomes a thin bar along the top */}
          <div className="md:hidden">
            <Divider control={state.control} preview={preview} orientation="horizontal" />
            <div className="mt-1.5 flex justify-between text-[13px] font-semibold">
              <span className="text-you">You</span>
              <span className="text-scam">Scammer</span>
            </div>
          </div>

          <div
            className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] justify-items-center gap-6 md:flex-none md:grid-cols-[1fr_auto_1fr] md:grid-rows-none md:items-stretch"
            style={{ perspective: d3.on3d ? 1600 : undefined }}
            {...d3.handlers}
          >
            <motion.div
              className={`w-full max-md:h-full max-md:[&_.phone]:h-full max-md:[&_.phone]:min-h-[380px] md:justify-self-end ${replaying ? 'max-md:hidden' : ''} [&_.phone]:md:shadow-[3px_0_0_0_#aeb6c6,0_24px_48px_-24px_rgba(0,0,0,0.3)]`}
              style={{ maxWidth: 380, ...d3.youStyle }}
            >
              <YourPhone
                state={state}
                dispatch={dispatch}
                typing={typing.active}
                takeoverStep={takeoverStep}
                onPreview={setPreview}
              />
            </motion.div>
            <div className="hidden flex-col items-center gap-2 py-8 md:flex">
              <span className="rounded-full border-2 border-you bg-paper px-2.5 py-0.5 text-[14px] font-semibold text-you">
                You
              </span>
              <Divider control={state.control} preview={preview} orientation="vertical" />
              <span className="rounded-full border-2 border-scam bg-night px-2.5 py-0.5 text-[14px] font-semibold text-night-ink">
                Scammer
              </span>
            </div>
            {/* On a phone the replay is the payoff, and it plays on their screen: show theirs instead of yours. */}
            <motion.div
              className={`w-full md:block md:justify-self-start ${replaying ? 'max-md:h-full max-md:[&_.phone]:h-full max-md:[&_.phone]:min-h-[380px]' : 'hidden'} [&_.phone]:md:shadow-[-3px_0_0_0_#000,0_24px_48px_-24px_rgba(0,0,0,0.3)]`}
              style={{ maxWidth: 380, ...d3.scamStyle }}
              animate={{ scale: d3.takeScale }}
              transition={{ type: 'tween', ease: [0.2, 0, 0, 1], duration: 0.4 }}
            >
              <ScammerPhone
                state={state}
                typing={typing}
                takeoverStep={takeoverStep}
                replay={replay}
              />
            </motion.div>
          </div>

          <button
            type="button"
            className={`btn-line w-full md:hidden ${replaying ? 'hidden' : ''}`}
            onClick={() => setPeek(true)}
          >
            <Eye className="size-5" strokeWidth={2.25} aria-hidden /> See the scammer's screen
          </button>
          <Sheet open={peek} onOpenChange={setPeek}>
            <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto bg-stage p-4">
              <SheetHeader className="p-0">
                <SheetTitle>The scammer's screen</SheetTitle>
                <SheetDescription>What they see and plan while they talk to you.</SheetDescription>
              </SheetHeader>
              <div className="mx-auto w-full max-w-[380px]">
                <ScammerPhone
                  state={state}
                  typing={typing}
                  takeoverStep={takeoverStep}
                  replay={replay}
                />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </LayoutGroup>
  )

  function skipTakeover() {
    window.dispatchEvent(new Event('scamrange:skip'))
  }
}

/** The one orchestrated sequence (~1.3 s), skippable. */
function useTakeover(active: boolean) {
  const [step, setStep] = useState(-1)
  useEffect(() => {
    if (!active) return
    const timers = TAKEOVER_STEPS.map((ms, i) => window.setTimeout(() => setStep(i), ms))
    const skip = () => {
      timers.forEach((t) => window.clearTimeout(t))
      setStep(TAKEOVER_STEPS.length - 1)
    }
    window.addEventListener('scamrange:skip', skip)
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      window.removeEventListener('scamrange:skip', skip)
      setStep(-1)
    }
  }, [active])
  return active ? step : -1
}

/** Plays the defend replay: beats whose protection is off are skipped; the first enabled wall stops the attack. */
function useReplay(state: GameState, dispatch: Dispatch<Action>) {
  const [shown, setShown] = useState<ReplayBeat[]>([])
  const active = state.phase === 'replay'
  const { protections, missionId } = state

  useEffect(() => {
    if (!active) return
    const beats: ReplayBeat[] = []
    let won = false
    for (const b of getMission(missionId).defend.replay) {
      if (b.blockedBy && !protections.includes(b.blockedBy)) continue
      beats.push(b)
      if (b.blockedBy) {
        won = true
        break
      }
    }
    const timers = [window.setTimeout(() => setShown([]), 0)]
    beats.forEach((_, i) =>
      timers.push(window.setTimeout(() => setShown(beats.slice(0, i + 1)), 700 + i * 1100)),
    )
    timers.push(
      window.setTimeout(() => dispatch({ type: 'REPLAY_DONE', won }), 700 + beats.length * 1100),
    )
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [active, protections, missionId, dispatch])

  const wall = active && shown.some((b) => b.blockedBy)
  return { beats: active ? shown : [], wall }
}
