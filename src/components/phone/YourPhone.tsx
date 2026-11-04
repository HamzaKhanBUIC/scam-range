import { AnimatePresence, motion } from 'motion/react'
import {
  AudioLines,
  BellRing,
  FileText,
  MessageCircle,
  Phone,
  PhoneOff,
  SendHorizontal,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type Dispatch } from 'react'
import { getMission, getScript, type Action, type GameState } from '@/game/engine'
import { cn } from '@/lib/utils'
import { initials } from '@/lib/initials'
import { dayInfo } from '@/components/shell/week'
import { Avatar, PhoneFrame, StatusBar } from './PhoneFrame'

const bubble = { type: 'spring' as const, bounce: 0, visualDuration: 0.2 }

export function YourPhone({
  state,
  dispatch,
  typing,
  takeoverStep,
  onPreview,
}: {
  state: GameState
  dispatch: Dispatch<Action>
  typing: boolean
  takeoverStep: number
  onPreview: (impact: number | null) => void
}) {
  const mission = getMission(state.missionId)
  const lostIt = state.phase === 'outcome' && state.outcome === 'takeover'
  const broken = lostIt && takeoverStep >= 0 ? mission.takeover.statusBar : null

  return (
    <PhoneFrame tone="day" label="Your phone">
      <StatusBar tone="day" broken={broken} />
      {state.phase === 'lock' ? (
        <LockScreen state={state} onAnswer={() => dispatch({ type: 'ANSWER' })} />
      ) : (
        <Conversation
          state={state}
          dispatch={dispatch}
          typing={typing}
          onPreview={onPreview}
          takeover={takeoverStep >= 1}
        />
      )}

      {/* Takeover: the darkness floods your phone, sweeping in from the scammer's side. */}
      <AnimatePresence>
        {lostIt && takeoverStep >= 2 && (
          <motion.div
            key="night"
            className="absolute inset-0 z-20 flex origin-right flex-col justify-end gap-3 bg-night p-7 text-night-ink"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ type: 'tween', ease: [0.7, 0, 0.2, 1], duration: 0.45 }}
          >
            <PhoneOff className="size-8 text-scam" strokeWidth={2.25} aria-hidden />
            <p className="text-[20px] leading-snug font-semibold">{mission.takeover.lockout}</p>
            <p className="text-[15px] text-night-ink-2">{mission.takeover.aftermath}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {state.phase === 'replay' && <ReplayShield state={state} />}

      <AnimatePresence>
        {state.notification && (state.phase === 'play' || state.phase === 'outcome') && !lostIt && (
          <motion.div
            key="toast"
            role="status"
            className="absolute inset-x-3 top-12 z-10 rounded-[18px] border-2 border-ink/15 bg-paper p-3.5 shadow-[0_12px_24px_-12px_rgba(0,0,0,0.4)]"
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={bubble}
          >
            <div className="flex items-start gap-3">
              <BellRing
                className="mt-0.5 size-5 shrink-0 text-you"
                strokeWidth={2.25}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-ink-2">{state.notification.app}</p>
                <p className="text-[16px] leading-snug">
                  {state.notification.code
                    ? state.notification.text.split(state.notification.code).map((part, i, arr) => (
                        <span key={i}>
                          {part}
                          {i < arr.length - 1 && (
                            <span className="rounded bg-ink/8 px-1 font-mono font-semibold">
                              {state.notification!.code}
                            </span>
                          )}
                        </span>
                      ))
                    : state.notification.text}
                </p>
              </div>
              <button
                type="button"
                className="press -m-1 grid size-11 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-ink/5"
                onClick={() => dispatch({ type: 'DISMISS_NOTIFICATION' })}
                aria-label="Dismiss notification"
              >
                <X className="size-5" strokeWidth={2.25} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PhoneFrame>
  )
}

function LockScreen({ state, onAnswer }: { state: GameState; onAnswer: () => void }) {
  const mission = getMission(state.missionId)
  const isCall = mission.channel === 'call'
  const isVoice = mission.channel === 'voice'
  return (
    <div className="flex flex-1 flex-col items-center px-6 pt-10 pb-8 text-center">
      <p className="num font-display text-[64px] leading-none font-medium tracking-tight">11:42</p>
      <p className="mt-2 text-[17px] text-ink-2">
        {dayInfo(mission.day).name}, {dayInfo(mission.day).date} November
      </p>
      <motion.div
        className="mt-10 w-full rounded-[20px] border-2 border-ink/10 bg-stage p-4 text-left"
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', bounce: 0, visualDuration: 0.3, delay: 0.5 }}
      >
        <div className="flex items-center gap-3">
          <Avatar initials={mission.caller.initials} tone="ink" />
          <div className="min-w-0">
            <p className="text-[17px] font-semibold">{mission.caller.name}</p>
            <p className="text-[15px] text-ink-2">
              {isCall ? 'Incoming call' : isVoice ? 'New voice note' : 'New message'}
            </p>
          </div>
        </div>
      </motion.div>
      <div className="mt-auto w-full">
        <motion.button
          type="button"
          onClick={onAnswer}
          autoFocus
          className="press flex min-h-16 w-full items-center justify-center gap-3 rounded-full bg-[#0b7a5f] text-[18px] font-semibold text-white hover:bg-[#09664f]"
          animate={{ rotate: [0, -2, 2, -2, 2, 0] }}
          transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1.6 }}
        >
          {isCall ? (
            <Phone className="size-6" strokeWidth={2.25} />
          ) : isVoice ? (
            <AudioLines className="size-6" strokeWidth={2.25} />
          ) : (
            <MessageCircle className="size-6" strokeWidth={2.25} />
          )}
          {isCall ? 'Answer the call' : 'Open the message'}
        </motion.button>
      </div>
    </div>
  )
}

function Conversation({
  state,
  dispatch,
  typing,
  onPreview,
  takeover,
}: {
  state: GameState
  dispatch: Dispatch<Action>
  typing: boolean
  onPreview: (impact: number | null) => void
  takeover: boolean
}) {
  const mission = getMission(state.missionId)
  const node = state.nodeId ? getScript(state).nodes[state.nodeId] : undefined
  const canReply = state.phase === 'play' && !state.queued && !!node?.choices?.length
  const isCall = mission.channel === 'call'
  const chat = mission.channel === 'gupshup'
  const script = getScript(state)
  const scroller = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const seconds = useCallClock(state.phase === 'play' && isCall)

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [state.transcript.length, typing, canReply])

  // When the box shrinks (reply chips appear, the replay shield slides in), keep the newest line in view.
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const ro = new ResizeObserver(() => el.scrollTo({ top: el.scrollHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const send = () => {
    if (!draft.trim()) {
      setError('Type a reply first, or tap one above.')
      return
    }
    setError(null)
    onPreview(null)
    dispatch({ type: 'FREE_TEXT', text: draft })
    setDraft('')
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b-2 border-ink/8 px-5 pb-3">
        <Avatar initials={mission.caller.initials} tone="ink" />
        <div className="min-w-0 flex-1">
          {chat && (
            <p className="flex items-center gap-1 text-[13px] font-semibold text-secure">
              <MessageCircle className="size-3.5" strokeWidth={2.25} aria-hidden /> GupShup
            </p>
          )}
          <p className="truncate text-[17px] font-semibold">{mission.caller.name}</p>
          <p className="num truncate font-mono text-[13px] text-ink-2">
            {isCall
              ? state.phase === 'play'
                ? `On call ${fmt(seconds)}`
                : 'Call ended'
              : mission.caller.number}
          </p>
        </div>
        {state.phase === 'outcome' && state.outcome === 'takeover' && takeover ? (
          <span className="size-11" aria-hidden />
        ) : (
          <motion.span
            layoutId="your-avatar"
            title={`You: ${mission.target.name}`}
            transition={{ type: 'spring', bounce: 0, visualDuration: 0.5 }}
          >
            <Avatar initials={initials(mission.target.name)} tone="you" />
          </motion.span>
        )}
      </header>

      <div
        ref={scroller}
        className={cn(
          'flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-4',
          chat && 'bg-stage',
        )}
        aria-live="polite"
      >
        {state.transcript.map((l) => {
          const attachment = l.nodeId ? script.nodes[l.nodeId]?.attachment : undefined
          return (
            <motion.div
              key={l.id}
              className={cn(
                l.from === 'you' && 'bubble-out origin-bottom-right',
                l.from === 'scammer' &&
                  cn('bubble-in origin-bottom-left text-ink', chat ? 'bg-paper' : 'bg-stage'),
                l.from === 'system' &&
                  'self-center rounded-full bg-ink/6 px-3 py-1 text-[14px] font-semibold text-ink-2',
              )}
              initial={{ opacity: 0, scale: 0.93 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={bubble}
            >
              {l.from === 'scammer' && mission.channel === 'voice' && (
                <span className="mb-1.5 flex items-center gap-2 text-[13px] font-semibold text-ink-2">
                  <AudioLines className="size-4" strokeWidth={2.25} aria-hidden /> Voice note,
                  captions on
                </span>
              )}
              {attachment && (
                <span className="mb-2 flex items-center gap-3 rounded-[12px] border-2 border-line bg-stage p-2.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-scam text-white">
                    <FileText className="size-5" strokeWidth={2.25} aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] leading-tight font-semibold break-words">
                      {attachment.title}
                    </span>
                    <span className="block text-[13px] text-ink-2">PDF, 1 page</span>
                    <span className="block text-[13px] leading-snug text-ink">
                      {attachment.detail}
                    </span>
                  </span>
                </span>
              )}
              {l.text}
            </motion.div>
          )
        })}
        {typing && (
          <motion.p
            className="text-[15px] text-ink-2"
            role="status"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            {mission.caller.name} is typing…
          </motion.p>
        )}
      </div>

      {canReply && node?.choices && (
        <div className="border-t-2 border-ink/8 px-3 pt-2.5 pb-3">
          <div
            className={cn(
              'grid grid-cols-1 gap-1.5',
              node.choices.length === 3 && 'md:grid-cols-2 [&>*:first-child]:md:col-span-2',
            )}
            role="group"
            aria-label="Your reply"
          >
            {node.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                className="press min-h-11 rounded-[12px] border-2 border-you/25 bg-paper px-4 py-1.5 text-left text-[16px] font-semibold text-you hover:border-you hover:bg-you/5"
                onPointerEnter={() => onPreview(c.pull)}
                onPointerLeave={() => onPreview(null)}
                onFocus={() => onPreview(c.pull)}
                onBlur={() => onPreview(null)}
                onClick={() => {
                  onPreview(null)
                  dispatch({ type: 'CHOOSE', choiceId: c.id })
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
          <form
            className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
          >
            <label htmlFor="reply" className="sr-only">
              Type your own reply
            </label>
            <input
              id="reply"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value)
                if (error) setError(null)
              }}
              placeholder="Or type your reply"
              autoComplete="off"
              aria-invalid={!!error}
              aria-describedby={error ? 'reply-error' : undefined}
              className="min-h-11 min-w-0 flex-1 rounded-[12px] border-2 border-ink/15 bg-stage px-3 text-[16px] placeholder:text-ink-2 focus:border-you focus:outline-none"
            />
            <button type="submit" className="btn-you w-11 px-0" aria-label="Send reply">
              <SendHorizontal className="size-5" strokeWidth={2.25} />
            </button>
          </form>
          {error && (
            <p id="reply-error" className="mt-1.5 text-[14px] font-semibold text-scam">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function ReplayShield({ state }: { state: GameState }) {
  const mission = getMission(state.missionId)
  const on = mission.defend.protections.filter((p) => state.protections.includes(p.id))
  return (
    // In the flow, not over it: the replay's newest lines stay visible above the shield.
    <div className="mx-3 mb-3 shrink-0 rounded-[18px] border-2 border-you bg-paper px-4 py-3">
      <p className="flex items-center gap-2 text-[15px] font-semibold text-you">
        <ShieldCheck className="size-5" strokeWidth={2.25} aria-hidden /> Your protections are on
      </p>
      <ul className="mt-1 space-y-0.5 text-[15px]">
        {on.map((p) => (
          <li key={p.id}>
            {p.id === 'safe-word' && state.safeWord ? `${p.label}: ${state.safeWord}` : p.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

function useCallClock(running: boolean) {
  const [s, setS] = useState(0)
  useEffect(() => {
    if (!running) return
    const t = window.setInterval(() => setS((n) => n + 1), 1000)
    return () => window.clearInterval(t)
  }, [running])
  return s
}

const fmt = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
