import { useRef, useState, type Dispatch } from 'react'
import { ExternalLink } from 'lucide-react'
import { getMission, type Action, type GameState } from '@/game/engine'
import { facts } from '@/data/facts'

export function Defend({ state, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const mission = getMission(state.missionId)
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const safeOn = state.protections.includes('safe-word')
  const none = state.protections.length === 0

  function replay() {
    if (none) return
    if (safeOn && !state.safeWord.trim()) {
      setError('Type a safe word first.')
      input.current?.focus()
      return
    }
    dispatch({ type: 'START_REPLAY' })
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <header className="mb-8">
        <h1 className="font-display text-3xl leading-tight font-semibold text-ink sm:text-4xl">
          Arm yourself
        </h1>
        <p className="mt-3 text-[17px] text-ink-2">
          Switch on what would have stopped them, then replay the attack.
        </p>
      </header>

      <ul className="grid grid-cols-1 gap-4">
        {mission.defend.protections.map((p) => {
          const on = state.protections.includes(p.id)
          const fact = facts.find((f) => f.id === p.factId)
          const labelId = `prot-${p.id}`
          return (
            <li
              key={p.id}
              data-protection={p.id}
              className="rounded-[16px] border-2 border-ink bg-paper p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p id={labelId} className="text-[17px] font-semibold text-ink">
                    {p.label}
                  </p>
                  <p className="mt-1 text-[15px] text-ink-2">{p.detail}</p>
                  {fact && (
                    <a
                      href={fact.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-you underline underline-offset-2"
                    >
                      {fact.source}
                      <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-labelledby={labelId}
                  onClick={() => dispatch({ type: 'TOGGLE_PROTECTION', id: p.id })}
                  className="press flex shrink-0 items-center gap-2 rounded-full sm:gap-3"
                >
                  <span
                    className={`relative block h-11 w-[78px] rounded-full sm:h-14 sm:w-[100px] border-2 border-ink transition-colors duration-150 ease-out ${
                      on ? 'bg-you' : 'bg-stage'
                    }`}
                  >
                    <span
                      className={`absolute top-[2px] left-[2px] block size-[36px] rounded-full border-2 border-ink bg-paper shadow-[inset_0_-4px_0_rgba(0,0,0,0.14)] transition-transform duration-150 ease-out sm:size-[48px] ${
                        on ? 'translate-x-[34px] sm:translate-x-[44px]' : 'translate-x-0'
                      }`}
                    />
                  </span>
                  <span className="w-9 text-left text-[17px] font-semibold text-ink">
                    {on ? 'On' : 'Off'}
                  </span>
                </button>
              </div>

              {p.id === 'safe-word' && on && (
                <div className="mt-4">
                  <label
                    htmlFor="safe-word-input"
                    className="block text-[15px] font-semibold text-ink"
                  >
                    Your family safe word
                  </label>
                  <input
                    id="safe-word-input"
                    ref={input}
                    type="text"
                    value={state.safeWord}
                    placeholder="chai-42"
                    autoComplete="off"
                    aria-invalid={!!error}
                    aria-describedby={error ? 'safe-word-error' : undefined}
                    onChange={(e) => {
                      setError('')
                      dispatch({ type: 'SET_SAFE_WORD', value: e.target.value })
                    }}
                    className="mt-1.5 min-h-11 w-full rounded-[12px] border-2 border-ink/80 bg-paper px-3 text-[17px] text-ink"
                  />
                  {error && (
                    <p
                      id="safe-word-error"
                      role="alert"
                      className="mt-1.5 text-[15px] font-semibold text-scam"
                    >
                      {error}
                    </p>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <div className="mt-8">
        <button
          type="button"
          className="btn-you"
          aria-disabled={none}
          aria-describedby={none ? 'none-hint' : undefined}
          onClick={replay}
          style={none ? { opacity: 0.55 } : undefined}
        >
          Replay the attack
        </button>
        {none && (
          <p id="none-hint" className="mt-2 text-[15px] text-ink-2" aria-live="polite">
            Turn on at least one protection.
          </p>
        )}
      </div>
    </div>
  )
}
