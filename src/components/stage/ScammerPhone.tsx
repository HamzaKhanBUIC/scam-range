import { AnimatePresence, motion } from 'motion/react'
import { Ban, CircleCheck, Circle, PhoneOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getMission, getScript, type GameState } from '@/game/engine'
import type { Typing } from '@/game/pacing'
import { TACTICS, TACTIC_ORDER } from '@/game/tactics'
import type { ReplayBeat, Tactic } from '@/game/types'
import { Avatar, PhoneFrame, StatusBar } from '@/components/phone/PhoneFrame'
import { initials } from '@/lib/initials'
import { cn } from '@/lib/utils'

const enter = { type: 'spring' as const, bounce: 0, visualDuration: 0.2 }

export function ScammerPhone({
  state,
  typing,
  takeoverStep,
  replay,
}: {
  state: GameState
  typing: Typing
  takeoverStep: number
  replay: { beats: ReplayBeat[]; wall: boolean }
}) {
  const mission = getMission(state.missionId)
  const script = getScript(state)
  const node = state.nodeId ? script.nodes[state.nodeId] : undefined
  const playbook = TACTIC_ORDER.filter((t) =>
    Object.values(script.nodes).some((n) => n.tactics?.includes(t)),
  )
  const takeover = state.phase === 'outcome' && state.outcome === 'takeover'
  const safe = state.phase === 'outcome' && state.outcome === 'safe'

  const status =
    state.phase === 'lock'
      ? 'Ringing the target…'
      : takeover
        ? mission.takeover.scammerStatus
        : safe
          ? 'Target hung up. Call ended.'
          : state.phase === 'replay'
            ? replay.wall
              ? 'Blocked. Attack failed.'
              : 'Replaying the same attack…'
            : (node?.xray ?? 'Working the target…')

  return (
    <PhoneFrame tone="night" label="The scammer's phone, x-ray view">
      <StatusBar tone="night" />
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pb-5 font-mono">
        <section>
          <p className="text-[13px] text-night-ink-2">Caller ID shown to target</p>
          <p className="mt-0.5 font-sans text-[19px] font-semibold">{mission.caller.name}</p>
          <p className="num text-[13px] text-night-ink-2">Real number {mission.caller.number}</p>
        </section>

        <section className="rounded-[14px] border-2 border-night-ink/15 p-3.5">
          <div className="flex items-center gap-3">
            {takeover && takeoverStep >= 1 ? (
              <motion.span
                layoutId="your-avatar"
                transition={{ type: 'spring', bounce: 0, visualDuration: 0.5 }}
              >
                <Avatar initials={initials(mission.target.name)} tone="you" />
              </motion.span>
            ) : (
              <span className="grid size-11 place-items-center rounded-full border-2 border-dashed border-night-ink/30 text-[12px] text-night-ink-2">
                ?
              </span>
            )}
            <div className="min-w-0 font-sans">
              <p className="text-[13px] text-night-ink-2">Target</p>
              <p className="truncate text-[16px] font-semibold">{mission.target.name}</p>
              <p className="truncate text-[14px] text-night-ink-2">{mission.target.programme}</p>
            </div>
          </div>
          <p
            className={cn(
              'mt-3 text-[15px] leading-snug',
              takeover || (state.phase === 'replay' && !replay.wall) ? 'text-scam' : '',
              (safe || replay.wall) && 'text-night-ink-2',
            )}
            role="status"
          >
            {status}
          </p>
        </section>

        {takeover ? (
          <Takeover
            step={takeoverStep}
            contact={mission.takeover.contactName}
            message={mission.takeover.contactMessage}
            total={mission.takeover.contactsMessaged}
          />
        ) : safe ? (
          <section className="flex items-center gap-3 font-sans text-[17px] text-night-ink-2">
            <PhoneOff className="size-6" strokeWidth={2.25} aria-hidden /> No code. No account.
            Moving to the next target.
          </section>
        ) : state.phase === 'replay' ? (
          <ReplayLog beats={replay.beats} />
        ) : (
          <>
            <section aria-label="Playbook">
              <p className="mb-2 text-[13px] text-night-ink-2">Playbook</p>
              <ul className="space-y-1.5 font-sans">
                {playbook.map((t) => (
                  <PlaybookRow key={t} tactic={t} lit={state.lit.includes(t)} />
                ))}
              </ul>
            </section>
            <section aria-label="Next message" className="min-h-24">
              <p className="mb-2 text-[13px] text-night-ink-2">Next message</p>
              {typing.draft ? (
                <motion.p
                  className={cn(
                    'text-[15px] leading-snug',
                    typing.deleted && 'text-night-ink-2 line-through',
                  )}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: typing.deleted ? 0.6 : 1 }}
                >
                  {typing.draft}
                </motion.p>
              ) : null}
              {typing.deleted && (
                <p className="mt-1 text-[13px] text-caution">
                  Deleted. Rewording it to sound official.
                </p>
              )}
              {typing.active && !typing.draft && (
                <p className="text-[15px] text-night-ink-2">Typing…</p>
              )}
              {!typing.active && state.phase === 'play' && (
                <p className="text-[15px] text-night-ink-2">Waiting for the target to reply.</p>
              )}
            </section>
          </>
        )}
      </div>
    </PhoneFrame>
  )
}

function PlaybookRow({ tactic, lit }: { tactic: Tactic; lit: boolean }) {
  return (
    <li
      className={cn(
        'flex items-center gap-2.5 text-[16px]',
        lit ? 'text-night-ink' : 'text-night-ink-2',
      )}
    >
      {lit ? (
        <CircleCheck className="size-5 text-scam" strokeWidth={2.5} aria-hidden />
      ) : (
        <Circle className="size-5" strokeWidth={2} aria-hidden />
      )}
      <span className={cn(lit && 'font-semibold')}>{TACTICS[tactic].label}</span>
      <span className="sr-only">{lit ? 'in use' : 'not used yet'}</span>
    </li>
  )
}

function Takeover({
  step,
  contact,
  message,
  total,
}: {
  step: number
  contact: string
  message: string
  total: number
}) {
  const count = useCount(step >= 4 ? total : 0)
  return (
    <section className="font-sans" aria-label="What the scammer does with your account">
      <AnimatePresence>
        {step >= 3 && (
          <motion.div
            key="chats"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={enter}
          >
            <p className="text-[13px] text-night-ink-2">Your chats, opened as you</p>
            <p className="mt-1 text-[17px] font-semibold">{contact}</p>
          </motion.div>
        )}
        {step >= 4 && (
          <motion.p
            key="msg"
            className="mt-2 ml-auto max-w-[92%] origin-bottom-right rounded-[18px] rounded-br-[6px] bg-scam px-4 py-2.5 text-[17px] leading-snug text-white"
            initial={{ opacity: 0, scale: 0.93 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={enter}
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
      {step >= 4 && (
        <p className="num mt-4 font-mono text-[18px] text-scam" aria-live="polite">
          Contacts messaged: {count}
        </p>
      )}
    </section>
  )
}

function ReplayLog({ beats }: { beats: ReplayBeat[] }) {
  return (
    <ol className="space-y-2.5 font-sans" aria-live="polite" aria-label="Replay">
      {beats.map((b, i) => {
        const wall = !!b.blockedBy
        return (
          <motion.li
            key={i}
            initial={{ opacity: 0, scale: wall ? 1.06 : 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', bounce: 0, visualDuration: wall ? 0.25 : 0.2 }}
            className={cn(
              'rounded-[14px] px-3.5 py-2.5 text-[16px] leading-snug',
              wall
                ? 'flex items-start gap-2.5 border-2 border-white bg-paper font-semibold text-ink'
                : 'bg-night-2',
            )}
          >
            {wall && (
              <Ban className="mt-0.5 size-5 shrink-0 text-scam" strokeWidth={2.5} aria-hidden />
            )}
            <span>
              {b.speaker === 'contact' && (
                <span className="block text-[13px] text-ink-2">Reply</span>
              )}
              {b.text}
            </span>
          </motion.li>
        )
      })}
    </ol>
  )
}

function useCount(target: number) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!target) return
    let i = 0
    const t = window.setInterval(() => {
      i += 1
      setN(i)
      if (i >= target) window.clearInterval(t)
    }, 90)
    return () => window.clearInterval(t)
  }, [target])
  return target ? n : 0
}
