import { motion } from 'motion/react'
import { Play, Star } from 'lucide-react'
import { type Dispatch } from 'react'
import { missions } from '@/data/missions'
import type { Action, GameState } from '@/game/engine'
import { loadBest } from '@/game/progress'
import type { Day } from '@/game/types'
import { cn } from '@/lib/utils'

const WEEK: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export function Brief({ state, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const best = loadBest()
  const d = state.difficulty
  return (
    <motion.div
      className="mx-auto grid w-full max-w-[1120px] grid-cols-1 gap-10 px-4 pt-6 pb-12 md:grid-cols-[1.1fr_1fr] md:px-6"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', bounce: 0, visualDuration: 0.3 }}
    >
      <section className="min-w-0">
        <h1 className="font-display text-[clamp(36px,6.5vw,72px)] leading-[0.98] font-semibold tracking-tight">
          Mid-term week at AU.
        </h1>
        <p className="mt-5 max-w-[34ch] text-[20px] leading-snug text-ink-2">
          Scammers love a stressful week. Take their calls here first, and don't give them the code.
        </p>

        <fieldset className="mt-8">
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
      </section>

      <section
        aria-label="This week"
        className="min-w-0 rounded-[24px] border-2 border-ink/12 bg-paper p-2"
      >
        <ul>
          {WEEK.map((day) => {
            const m = missions.find((x) => x.day === day)
            const stars = m ? (best[`${m.id}:${d}`] ?? 0) : 0
            return (
              <li
                key={day}
                className="flex min-h-[72px] items-center gap-4 border-b-2 border-ink/6 px-4 py-3 last:border-0"
              >
                <span className="w-12 shrink-0 font-display text-[18px] font-semibold">{day}</span>
                {m ? (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[17px] font-semibold">{m.summary}</p>
                      <p
                        className="flex items-center gap-0.5 text-ink-2"
                        aria-label={`${stars} of 3 stars`}
                      >
                        {[0, 1, 2].map((i) => (
                          <Star
                            key={i}
                            className={cn('size-4', i < stars && 'fill-caution text-ink')}
                            strokeWidth={2}
                            aria-hidden
                          />
                        ))}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={day === 'Mon' ? 'btn-you' : 'btn-line'}
                      onClick={() => dispatch({ type: 'START', missionId: m.id, difficulty: d })}
                    >
                      <Play className="size-4" strokeWidth={2.5} aria-hidden /> Play
                      <span className="sr-only sm:not-sr-only">
                        {day === 'Mon' ? 'Monday' : 'Thursday'}
                      </span>
                    </button>
                  </>
                ) : (
                  <p className="flex-1 text-[16px] text-ink-2">Quiet day. Classes as usual.</p>
                )}
              </li>
            )
          })}
        </ul>
      </section>
    </motion.div>
  )
}
