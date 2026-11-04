import { AnimatePresence, motion } from 'motion/react'
import { AudioLines, Mail, MessageSquare, Phone, Play, Star } from 'lucide-react'
import { useState } from 'react'
import { missions } from '@/data/missions'
import { phishScale } from '@/game/phishScale'
import { loadBest } from '@/game/progress'
import type { Channel, Day, Difficulty, MissionId } from '@/game/types'
import { STUDY, WEEK } from '@/components/shell/week'
import { href } from '@/lib/route'
import { cn } from '@/lib/utils'
import { Rise } from './parts'
import { EASE } from './util'

const CHANNEL: Record<Channel, { icon: typeof Phone; label: string }> = {
  call: { icon: Phone, label: 'Phone call' },
  voice: { icon: AudioLines, label: 'Voice note' },
  sms: { icon: MessageSquare, label: 'Text message' },
  gupshup: { icon: MessageSquare, label: 'GupShup chat' },
  dm: { icon: MessageSquare, label: 'Direct message' },
  email: { icon: Mail, label: 'Email' },
}

/** What each scammer is really after, in plain words. */
const WANTS: Partial<Record<MissionId, string>> = {
  mon: 'The 6-digit code that unlocks your student account',
  tue: 'A fee payment to a 1-Link ID that is not AU’s',
  wed: 'Your CNIC, then the code to your mobile wallet',
  thu: 'Rs 20,000 to an EasyCash number you don’t know',
}

function opening(id: MissionId, d: Difficulty) {
  const m = missions.find((x) => x.id === id)
  if (!m) return ''
  const s = m.scripts[d]
  let node = s.nodes[s.start]
  while (node && node.speaker !== 'scammer' && node.next) node = s.nodes[node.next]
  return node?.text ?? ''
}

export function Week() {
  const [day, setDay] = useState<Day>('Mon')
  const [d, setD] = useState<Difficulty>('hard')
  const best = loadBest()
  const w = WEEK.find((x) => x.day === day) ?? WEEK[0]
  const m = missions.find((x) => x.day === day)

  return (
    <section id="week" aria-labelledby="week-h" className="bg-paper py-[clamp(72px,12vw,180px)]">
      <div className="gutter">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Rise
            as="h2"
            className="font-display text-[clamp(30px,4.4vw,72px)] leading-[0.98] font-bold tracking-[-0.03em]"
          >
            <span id="week-h">Four scams by Thursday.</span>
          </Rise>
          <Rise
            as="p"
            i={1}
            className="max-w-[40ch] text-[clamp(17px,1.3vw,20px)] leading-[1.5] lg:hidden"
          >
            Mid-term week at AU, 2 to 6 November. Pick a day and a level, then answer.
          </Rise>
          <Rise i={1}>
            <fieldset>
              <legend className="text-[15px] font-semibold text-ink-2">
                How sharp are the scams?
              </legend>
              <div className="mt-2 inline-flex rounded-[14px] bg-stage p-1">
                {(['easy', 'hard'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={d === level}
                    onClick={() => setD(level)}
                    className={cn(
                      'press min-h-11 rounded-[10px] px-4 py-1.5 text-left text-[16px] font-semibold',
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
          </Rise>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-[150px_minmax(0,1fr)] md:gap-10">
          <div
            role="tablist"
            aria-label="Days of mid-term week"
            className="grid grid-cols-5 gap-1 md:flex md:flex-col md:gap-1.5"
          >
            {WEEK.map((x) => {
              const on = x.day === day
              return (
                <button
                  key={x.day}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="week-panel"
                  id={`tab-${x.day}`}
                  onClick={() => setDay(x.day)}
                  className={cn(
                    'press flex min-h-16 min-w-0 flex-col items-center justify-center rounded-[10px] px-1 text-center md:items-start md:px-3 md:text-left',
                    on ? 'bg-ink text-white' : 'bg-stage text-ink hover:bg-[#e2e6ee]',
                  )}
                >
                  <span className="text-[15px] font-semibold md:text-[16px]">
                    <span className="md:hidden">{x.day}</span>
                    <span className="hidden md:inline">{x.name}</span>
                  </span>
                  <span className={cn('num text-[13px]', on ? 'text-white/75' : 'text-ink-2')}>
                    {x.date} Nov
                  </span>
                </button>
              )
            })}
          </div>

          <div id="week-panel" role="tabpanel" aria-labelledby={`tab-${day}`} className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.ol
                key={day + d}
                className="grid grid-cols-1 gap-1.5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: EASE }}
              >
                {w.slot.time.padStart(5, '0') < '11:42' && (
                  <Band time={w.slot.time} title={w.slot.title} note={w.slot.place} />
                )}
                {m ? (
                  <li className="grid grid-cols-1 gap-6 rounded-[10px] bg-ink p-5 text-white md:grid-cols-[72px_minmax(0,1fr)_auto] md:p-6">
                    <p className="num text-[20px] font-semibold">11:42</p>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[18px] font-semibold">
                        {m.caller.name}
                        <span className="inline-flex items-center gap-1.5 text-[15px] font-normal text-white/75">
                          {(() => {
                            const I = CHANNEL[m.channel].icon
                            return <I className="size-4" strokeWidth={2.25} aria-hidden />
                          })()}
                          {CHANNEL[m.channel].label}
                        </span>
                      </p>
                      <blockquote className="mt-4 max-w-[52ch] border-l-0 text-[clamp(19px,1.7vw,24px)] leading-[1.35]">
                        &ldquo;{opening(m.id, d)}&rdquo;
                      </blockquote>
                      <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3 text-[15px] sm:grid-cols-2">
                        <div>
                          <dt className="text-white/70">What they want</dt>
                          <dd className="mt-0.5 font-semibold">{WANTS[m.id]}</dd>
                        </div>
                        <div>
                          <dt className="text-white/70">NIST Phish Scale</dt>
                          <dd className="mt-0.5 font-semibold">
                            {(() => {
                              const r = phishScale(m.scripts[d]).rating
                              return r.charAt(0).toUpperCase() + r.slice(1) + ' to spot'
                            })()}
                          </dd>
                        </div>
                      </dl>
                    </div>
                    <div className="flex items-center gap-4 md:flex-col md:items-end md:justify-between">
                      <p
                        className="flex gap-0.5"
                        role="img"
                        aria-label={`Your best: ${best[`${m.id}:${d}`] ?? 0} of 3 stars`}
                      >
                        {[0, 1, 2].map((i) => (
                          <Star
                            key={i}
                            className={cn(
                              'size-5',
                              i < (best[`${m.id}:${d}`] ?? 0)
                                ? 'fill-caution text-caution'
                                : 'text-white/45',
                            )}
                            strokeWidth={2}
                            aria-hidden
                          />
                        ))}
                      </p>
                      <a
                        href={href({ name: 'play', mission: m.id, difficulty: d })}
                        className="btn bg-paper text-ink hover:bg-caution"
                        aria-label={`Play ${w.name}, ${m.title}, ${d === 'easy' ? 'Fresher' : 'Senior'}`}
                      >
                        <Play className="size-4" strokeWidth={2.5} aria-hidden /> Play {w.name}
                      </a>
                    </div>
                  </li>
                ) : (
                  <Band
                    time="11:42"
                    title="No call today"
                    note="Friday is quiet. Replay a day on Senior, or try the live AI scammer."
                  />
                )}
                {w.slot.time.padStart(5, '0') > '11:42' && (
                  <Band time={w.slot.time} title={w.slot.title} note={w.slot.place} alt />
                )}
                {w.slot.time.padStart(5, '0') < '11:42' && (
                  <Band time={STUDY.time} title={STUDY.title} note={STUDY.place} alt />
                )}
              </motion.ol>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}

function Band({
  time,
  title,
  note,
  alt,
}: {
  time: string
  title: string
  note: string
  alt?: boolean
}) {
  return (
    <li
      className={cn(
        'grid min-h-[76px] grid-cols-[72px_minmax(0,1fr)] items-center gap-4 rounded-[10px] px-5 py-3 md:px-6',
        alt ? 'bg-[#e2e6ee]' : 'bg-stage',
      )}
    >
      <span className="num text-[20px] font-semibold">{time}</span>
      <span className="min-w-0">
        <span className="block text-[18px] font-semibold">{title}</span>
        <span className="block text-[15px] text-ink-2">{note}</span>
      </span>
    </li>
  )
}
