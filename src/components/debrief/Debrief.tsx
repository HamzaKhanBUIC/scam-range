import { useMemo, useState, type Dispatch } from 'react'
import { motion } from 'motion/react'
import { Check, ExternalLink } from 'lucide-react'
import { citable, getMission, getScript, type Action, type GameState } from '@/game/engine'
import { TACTICS, TACTIC_ORDER } from '@/game/tactics'
import { phishScale } from '@/game/phishScale'
import { facts } from '@/data/facts'
import type { Tactic } from '@/game/types'

export function Debrief({ state, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const mission = getMission(state.missionId)
  const lines = citable(state)
  const [selected, setSelected] = useState<string | null>(null)
  const [hint, setHint] = useState('')

  const tactics = useMemo(() => {
    const present = new Set<Tactic>(lines.flatMap((l) => l.tactics ?? []))
    const decoys = TACTIC_ORDER.filter((t) => !present.has(t)).slice(-2)
    return TACTIC_ORDER.filter((t) => present.has(t) || decoys.includes(t))
  }, [lines])

  const found = lines.filter((l) => state.citations[l.id]).length
  const allFound = lines.length > 0 && found === lines.length
  const scale = phishScale(getScript(state))
  const noun = mission.channel === 'call' || mission.channel === 'voice' ? 'call' : 'message'

  function pick(tactic: Tactic) {
    if (!selected) {
      setHint('Pick a line on the left first.')
      return
    }
    setHint('')
    dispatch({ type: 'CITE', lineId: selected, tactic })
    const line = lines.find((l) => l.id === selected)
    if (line?.tactics?.includes(tactic)) setSelected(null)
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl leading-tight font-semibold text-ink sm:text-4xl">
          Find the tricks
        </h1>
        <p className="mt-3 text-[17px] text-ink-2">
          Pick a line they said, then pick the trick it used.
        </p>
        <p className="num mt-4 text-[17px] font-semibold text-ink" aria-live="polite">
          {allFound
            ? 'All tricks found. Second star earned.'
            : `${found} of ${lines.length} tricks found`}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="said-h" className="min-w-0">
          <h2 id="said-h" className="mb-3 text-[15px] font-semibold text-ink-2">
            What they said
          </h2>
          <ul className="grid grid-cols-1 gap-3">
            {lines.map((l) => {
              const cited = state.citations[l.id]
              const isSel = selected === l.id
              const missed = state.miss?.lineId === l.id && !cited
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    aria-pressed={isSel}
                    disabled={!!cited}
                    onClick={() => {
                      setSelected(isSel ? null : l.id)
                      setHint('')
                    }}
                    className={`press block w-full rounded-[12px] border-2 px-4 py-3 text-left text-[17px] leading-snug ${
                      cited
                        ? 'border-ink bg-caution text-ink'
                        : isSel
                          ? 'border-you bg-paper text-ink'
                          : 'border-line bg-paper text-ink hover:border-ink'
                    }`}
                  >
                    {l.text}
                  </button>
                  {cited && (
                    <motion.div
                      initial={{ scale: 1.15, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', bounce: 0, duration: 0.2 }}
                      className="mt-2 ml-1"
                    >
                      <span className="inline-flex items-center gap-1.5 rounded-[8px] border-2 border-ink bg-paper px-2.5 py-1 text-[15px] font-semibold text-ink">
                        <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                        {TACTICS[cited].label}
                      </span>
                      <p className="mt-1.5 text-[15px] text-ink-2">{TACTICS[cited].coach}</p>
                    </motion.div>
                  )}
                  {missed && (
                    <p role="alert" className="mt-2 ml-1 text-[15px] font-semibold text-ink">
                      Not that one. Look at the words again.
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </section>

        <section aria-labelledby="tricks-h" className="min-w-0">
          <h2 id="tricks-h" className="mb-3 text-[15px] font-semibold text-ink-2">
            Tricks
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {tactics.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => pick(t)}
                className="press min-h-12 rounded-[12px] border-2 border-ink/80 bg-paper px-3 py-2 text-left text-[15px] font-semibold text-ink hover:border-ink"
              >
                {TACTICS[t].label}
              </button>
            ))}
          </div>
          <p className="mt-3 min-h-6 text-[15px] text-ink-2" aria-live="polite">
            {hint}
          </p>
        </section>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section
          aria-labelledby="scale-h"
          className="min-w-0 rounded-[16px] border-2 border-ink bg-paper p-5"
        >
          <h2 id="scale-h" className="text-[15px] font-semibold text-ink-2">
            How hard was it to spot
          </h2>
          <p className="mt-3 font-display text-2xl leading-tight font-semibold text-ink sm:text-3xl">
            {scale.rating.charAt(0).toUpperCase() + scale.rating.slice(1)}
          </p>
          <p className="mt-3 text-[17px] text-ink">
            This {noun} had <span className="num">{scale.cues}</span> cues and a {scale.premise}{' '}
            premise, so NIST&apos;s Phish Scale rates it {scale.rating}.
          </p>
          <p className="mt-2 text-[15px] text-ink-2">
            The scale was built for email; we adapted it to calls and chats.
          </p>
        </section>

        <section aria-labelledby="true-h" className="min-w-0">
          <h2 id="true-h" className="mb-3 text-[15px] font-semibold text-ink-2">
            What&apos;s true
          </h2>
          <ul className="grid grid-cols-1 gap-4">
            {mission.lessons.map((l) => {
              const fact = facts.find((f) => f.id === l.factId)
              return (
                <li key={l.text} className="text-[17px] leading-snug text-ink">
                  {l.text}
                  {fact && (
                    <a
                      href={fact.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 flex items-center gap-1.5 text-[15px] font-semibold text-you underline underline-offset-2"
                    >
                      {fact.source}
                      <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <div className="mt-10">
        <button
          type="button"
          className="btn-you"
          onClick={() => dispatch({ type: 'ADVANCE', phase: 'defend' })}
        >
          Arm yourself
        </button>
      </div>
    </div>
  )
}
