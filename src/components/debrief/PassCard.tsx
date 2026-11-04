import { useRef, useState, type Dispatch } from 'react'
import { domToPng } from 'modern-screenshot'
import { toast } from 'sonner'
import { Star } from 'lucide-react'
import { getMission, stars, type Action, type GameState } from '@/game/engine'

export function PassCard({ state, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const mission = getMission(state.missionId)
  const s = stars(state)
  const card = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')

  async function save() {
    if (!card.current) return
    setError('')
    try {
      const url = await domToPng(card.current, { scale: 2 })
      const a = document.createElement('a')
      a.href = url
      a.download = 'scam-range-pass.png'
      a.click()
      toast('Pass saved')
    } catch {
      setError('Could not save the image. Take a screenshot of the pass instead.')
    }
  }

  const rows = [
    { ok: s.survived, text: 'Survived the attack' },
    { ok: s.spotted, text: 'Spotted all the tricks' },
    { ok: s.protectedRight, text: 'Picked the right protections' },
  ]

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl leading-tight font-semibold text-ink sm:text-4xl">
        Your pass
      </h1>

      <div className="mt-8 overflow-x-auto pb-2">
        <div
          ref={card}
          className="flex min-h-[220px] w-full max-w-[360px] min-w-[300px] flex-col justify-between gap-4 rounded-[24px] bg-ink p-5 text-white"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-2xl leading-none font-semibold">Code-proof</p>
              <p className="mt-2 text-[15px] text-white/80">
                {state.difficulty === 'easy' ? 'Fresher' : 'Senior'} · {mission.day}
              </p>
            </div>
            <div className="flex gap-0.5" role="img" aria-label={`${s.count} of 3 stars`}>
              {[0, 1, 2].map((i) => (
                <Star
                  key={i}
                  size={22}
                  strokeWidth={2}
                  aria-hidden="true"
                  className={i < s.count ? 'fill-caution text-caution' : 'text-white/60'}
                />
              ))}
            </div>
          </div>
          <p className="text-[17px] font-semibold">{mission.target.name}</p>
          <ol className="grid list-decimal grid-cols-1 gap-1 pl-5 text-[15px]">
            {mission.passActions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
          <p className="text-[15px] text-white/90">
            Scammed? Call NCCIA <span className="font-mono font-semibold text-caution">1799</span>
          </p>
        </div>
      </div>

      <ul className="mt-6 grid grid-cols-1 gap-2">
        {rows.map((r) => (
          <li key={r.text} className="flex items-center gap-2 text-[17px] text-ink">
            <Star
              size={18}
              strokeWidth={2}
              aria-hidden="true"
              className={r.ok ? 'fill-caution text-ink' : 'text-ink-2'}
            />
            <span>
              {r.text}
              <span className="sr-only">{r.ok ? ': earned' : ': not earned'}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" className="btn-you" onClick={save}>
          Save image
        </button>
        <button type="button" className="btn-line" onClick={() => dispatch({ type: 'RESET' })}>
          Play again
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-[15px] font-semibold text-scam">
          {error}
        </p>
      )}
    </div>
  )
}
