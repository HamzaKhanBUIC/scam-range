import { useMemo, useState, type Dispatch } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Check, ExternalLink } from 'lucide-react'
import { citable, getMission, getScript, type Action, type GameState } from '@/game/engine'
import { TACTICS, TACTIC_ORDER } from '@/game/tactics'
import { phishScale } from '@/game/phishScale'
import { facts } from '@/data/facts'
import type { Tactic } from '@/game/types'

export function Debrief({ state, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const reduce = !!useReducedMotion()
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
      setHint('Pick a line they said first.')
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
          <ul className="grid grid-cols-1 gap-5">
            {lines.map((l, i) => {
              const cited = state.citations[l.id]
              const isSel = selected === l.id
              const missed = state.miss?.lineId === l.id && !cited
              return (
                <li key={l.id} className="relative" data-line={l.id}>
                  <button
                    type="button"
                    aria-pressed={isSel}
                    disabled={!!cited}
                    onClick={() => {
                      setSelected(isSel ? null : l.id)
                      setHint('')
                    }}
                    style={{ rotate: `${i % 2 ? 0.3 : -0.3}deg` }}
                    className={`press block w-full rounded-[4px] border-2 bg-paper px-4 py-3.5 pr-4 text-left text-[17px] leading-snug text-ink ${
                      cited
                        ? 'border-ink pt-5 shadow-[0_3px_0_0_var(--ink)]'
                        : isSel
                          ? '-translate-y-0.5 border-you shadow-[0_5px_0_0_var(--you)]'
                          : 'border-line shadow-[0_3px_0_0_var(--line)] hover:border-ink hover:shadow-[0_3px_0_0_var(--ink)]'
                    }`}
                  >
                    {l.text}
                  </button>
                  {cited && (
                    <>
                      <motion.span
                        initial={reduce ? { opacity: 0 } : { scale: 1.15, opacity: 0, rotateX: 25 }}
                        animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                        transition={{ type: 'tween', ease: 'easeOut', duration: 0.16 }}
                        style={{ rotate: -4, transformPerspective: 600 }}
                        className="pointer-events-none absolute -top-3.5 right-3 inline-flex items-center gap-1.5 rounded-[6px] border-[3px] border-ink bg-paper px-2.5 py-1 font-display text-[15px] leading-none font-semibold text-ink"
                      >
                        <Check size={16} strokeWidth={3} aria-hidden="true" />
                        {TACTICS[cited].label}
                      </motion.span>
                      <p className="mt-4 ml-1 text-[15px] text-ink-2">{TACTICS[cited].coach}</p>
                    </>
                  )}
                  {missed && (
                    <p role="alert" className="mt-3 ml-1 text-[15px] font-semibold text-ink">
                      Not that one. Look at the words again.
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </section>

        <section
          aria-labelledby="tricks-h"
          className={`min-w-0 ${
            // On a phone the tricks ride along at the bottom of the screen, so a line and
            // its trick are both in reach without scrolling back and forth.
            allFound
              ? ''
              : 'max-lg:sticky max-lg:bottom-0 max-lg:z-10 max-lg:-mx-4 max-lg:border-t-2 max-lg:border-ink max-lg:bg-stage max-lg:px-4 max-lg:pt-3 max-lg:pb-[max(8px,env(safe-area-inset-bottom))]'
          }`}
        >
          <h2 id="tricks-h" className="mb-3 text-[15px] font-semibold text-ink-2 max-lg:mb-2">
            Tricks
          </h2>
          <div className="grid grid-cols-3 gap-2 lg:grid-cols-2 lg:gap-3">
            {tactics.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => pick(t)}
                className="press min-h-12 rounded-[12px] border-2 border-ink/80 bg-paper px-2 py-1.5 text-center text-[15px] leading-tight font-semibold text-ink hover:border-ink lg:px-3 lg:py-2 lg:text-left"
              >
                {TACTICS[t].label}
              </button>
            ))}
          </div>
          <p className="mt-3 min-h-6 text-[15px] text-ink-2 max-lg:mt-1.5" aria-live="polite">
            {hint}
          </p>
        </section>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section
          aria-labelledby="scale-h"
          className="min-w-0 border-y-2 border-ink bg-paper px-4 py-4"
        >
          <h2 id="scale-h" className="text-[15px] font-semibold text-ink-2">
            Assessment, NIST Phish Scale
          </h2>
          <p className="mt-3 flex items-end gap-3">
            <span className="shrink-0 text-[17px] font-semibold text-ink">Difficulty to spot</span>
            <span className="mb-1.5 min-w-4 flex-1 border-b-2 border-dotted border-ink/60" aria-hidden />
            <span className="rounded-[6px] border-[3px] border-ink px-2.5 py-1 text-right font-display text-[18px] leading-tight font-semibold text-ink">
              {scale.rating.charAt(0).toUpperCase() + scale.rating.slice(1)}
            </span>
          </p>
          <p className="mt-4 text-[17px] text-ink">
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
