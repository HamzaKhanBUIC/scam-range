import { motion } from 'motion/react'
import { AudioLines, Mail, MessageSquare, Phone, Play, Star } from 'lucide-react'
import { type Dispatch } from 'react'
import { missions } from '@/data/missions'
import type { Action, GameState } from '@/game/engine'
import { loadBest } from '@/game/progress'
import type { Channel } from '@/game/types'
import { cn } from '@/lib/utils'
import { STUDY, WEEK, type WeekSlot } from './week'

const ICON: Record<Channel, typeof Phone> = {
  call: Phone,
  voice: AudioLines,
  sms: MessageSquare,
  gupshup: MessageSquare,
  dm: MessageSquare,
  email: Mail,
}
const KIND: Record<Channel, string> = {
  call: 'incoming call',
  voice: 'voice note',
  sms: 'new message',
  gupshup: 'new message',
  dm: 'new message',
  email: 'new email',
}

const SCAM_TIME = '11:42'

export function Brief({
  state,
  dispatch,
  onLive,
}: {
  state: GameState
  dispatch: Dispatch<Action>
  onLive: () => void
}) {
  const best = loadBest()
  const d = state.difficulty
  return (
    <motion.div
      className="mx-auto w-full max-w-[1120px] px-4 pt-4 pb-10 md:px-6"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', bounce: 0, visualDuration: 0.3 }}
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-[clamp(36px,5.6vw,68px)] leading-[0.98] font-semibold tracking-tight">
            Mid-term week at AU.
          </h1>
          <p className="mt-4 max-w-[40ch] text-[19px] leading-snug text-ink-2">
            Scammers love a stressful week. Take their calls here first, and don't give them the
            code.
          </p>
        </div>

        <fieldset className="shrink-0">
          <legend className="text-[15px] font-semibold text-ink-2">How sharp are the scams?</legend>
          <div className="mt-2 inline-flex rounded-[14px] border-2 border-ink p-1">
            {(['easy', 'hard'] as const).map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={d === level}
                onClick={() => dispatch({ type: 'SET_DIFFICULTY', difficulty: level })}
                className={cn(
                  'press min-h-11 rounded-[10px] px-4 text-left text-[16px] font-semibold',
                  d === level ? 'bg-ink text-white' : 'text-ink hover:bg-ink/6',
                )}
              >
                {level === 'easy' ? 'Fresher' : 'Senior'}
                <span
                  className={cn(
                    'block text-[13px] font-normal',
                    d === level ? 'text-white/75' : 'text-ink-2',
                  )}
                >
                  {level === 'easy' ? 'Obvious scams' : 'Hard to spot'}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <section
        aria-label="Mid-term week, 2 to 6 November 2026"
        className="mt-8 overflow-hidden rounded-[20px] border-2 border-ink bg-paper"
      >
        <ol className="grid grid-cols-1 md:grid-cols-5">
          {WEEK.map((w) => {
            const m = missions.find((x) => x.day === w.day)
            const stars = m ? (best[`${m.id}:${d}`] ?? 0) : 0
            const Icon = m ? ICON[m.channel] : Phone
            const classFirst = w.slot.time.padStart(5, '0') < SCAM_TIME.padStart(5, '0')
            return (
              <li
                key={w.day}
                className="flex flex-col border-t-2 border-ink/15 first:border-t-0 md:border-t-0 md:border-l-2 md:first:border-l-0"
              >
                <div className="flex items-baseline justify-between gap-x-2 border-b-2 border-ink bg-stage px-3 py-3 md:flex-col md:justify-start md:gap-0">
                  <h2 className="font-display text-[17px] font-semibold">{w.name}</h2>
                  <p className="num font-mono text-[14px] font-semibold text-ink-2">{w.date} Nov</p>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-3">
                  {m ? (
                    <>
                      {classFirst && <Slot slot={w.slot} />}
                      <div className="flex flex-col gap-3 rounded-[14px] bg-ink p-3.5 text-white">
                        <div className="flex items-start gap-2.5">
                          <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-scam text-white">
                            <Icon className="size-5" strokeWidth={2.25} aria-hidden />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[17px] leading-tight font-semibold">
                              {m.caller.name}
                            </p>
                            <p className="mt-0.5 text-[14px] text-white/80">
                              <span className="num font-mono font-semibold text-white">
                                {SCAM_TIME}
                              </span>
                              , {KIND[m.channel]}
                            </p>
                          </div>
                        </div>
                        <p
                          className="flex items-center gap-0.5"
                          role="img"
                          aria-label={`${stars} of 3 stars`}
                        >
                          {[0, 1, 2].map((i) => (
                            <Star
                              key={i}
                              className={cn(
                                'size-[18px]',
                                i < stars ? 'fill-caution text-caution' : 'text-white/55',
                              )}
                              strokeWidth={2}
                              aria-hidden
                            />
                          ))}
                        </p>
                        <button
                          type="button"
                          className="btn bg-paper text-ink hover:bg-caution"
                          aria-label={`Play ${w.name}: ${m.summary}`}
                          onClick={() =>
                            dispatch({ type: 'START', missionId: m.id, difficulty: d })
                          }
                        >
                          <Play className="size-4" strokeWidth={2.5} aria-hidden /> Play
                        </button>
                      </div>
                      {!classFirst && <Slot slot={w.slot} />}
                    </>
                  ) : (
                    <>
                      <Slot slot={w.slot} />
                      <Slot slot={STUDY} quiet />
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" className="btn-line" onClick={onLive}>
          Live scammer (AI)
        </button>
        <p className="text-[16px] text-ink-2">
          An AI scammer adapts to what you type. Survive 8 messages.
        </p>
      </div>
    </motion.div>
  )
}

function Slot({ slot, quiet }: { slot: WeekSlot; quiet?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-[14px] border-2 px-3.5 py-3',
        quiet ? 'border-dashed border-line' : 'border-line',
      )}
    >
      <p className="num font-mono text-[14px] font-semibold text-ink-2">{slot.time}</p>
      <p className="mt-0.5 text-[16px] leading-snug font-semibold">{slot.title}</p>
      <p className="text-[14px] text-ink-2">{slot.place}</p>
    </div>
  )
}
