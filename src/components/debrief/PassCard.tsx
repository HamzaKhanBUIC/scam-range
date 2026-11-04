import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { useRef, useState, type CSSProperties, type Dispatch } from 'react'
import { domToPng } from 'modern-screenshot'
import { QRCodeSVG } from 'qrcode.react'
import { toast } from 'sonner'
import { Star } from 'lucide-react'
import { getMission, stars, type Action, type GameState } from '@/game/engine'
import { dayInfo } from '@/components/shell/week'
import { SplitMark } from '@/components/shell/Wordmark'

/** Two half-circle cut-outs on the left and right edges: the pass is perforated here. */
const PERFORATION: CSSProperties = {
  WebkitMask:
    'radial-gradient(circle 13px at 0 50%, #0000 97%, #000) left / 51% 100% no-repeat, radial-gradient(circle 13px at 100% 50%, #0000 97%, #000) right / 51% 100% no-repeat',
  mask: 'radial-gradient(circle 13px at 0 50%, #0000 97%, #000) left / 51% 100% no-repeat, radial-gradient(circle 13px at 100% 50%, #0000 97%, #000) right / 51% 100% no-repeat',
}

export function PassCard({ state, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const mission = getMission(state.missionId)
  const s = stars(state)
  const card = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')
  const reduce = !!useReducedMotion()
  const rx = useSpring(useMotionValue(0), { stiffness: 140, damping: 20 })
  const ry = useSpring(useMotionValue(0), { stiffness: 140, damping: 20 })
  const canTilt =
    !reduce && typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const origin = typeof window === 'undefined' ? '' : window.location.origin
  const when = dayInfo(mission.day)

  async function save() {
    if (!card.current) return
    setError('')
    rx.jump(0)
    ry.jump(0)
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    try {
      const url = await domToPng(card.current, { scale: 2, backgroundColor: '#eef1f6' })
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
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl leading-tight font-semibold text-ink sm:text-4xl">
        Your pass
      </h1>

      <div className="mt-8 grid grid-cols-1 items-start gap-8 md:grid-cols-[auto_1fr]">
        <div
          className="overflow-x-auto"
          style={{ perspective: 1000 }}
          onPointerMove={(e) => {
            if (!canTilt) return
            const r = e.currentTarget.getBoundingClientRect()
            ry.set(((e.clientX - r.left) / r.width - 0.5) * 16)
            rx.set(-((e.clientY - r.top) / r.height - 0.5) * 16)
          }}
          onPointerLeave={() => {
            rx.set(0)
            ry.set(0)
          }}
        >
          <motion.div
            ref={card}
            className="w-[340px] bg-stage p-3"
            style={canTilt ? { rotateX: rx, rotateY: ry } : undefined}
          >
            <div className="flex flex-col">
              <div className="rounded-t-[24px] border-2 border-b-0 border-ink bg-ink px-5 pt-5 pb-4 text-white">
                <div className="flex items-center gap-2 text-[15px] font-semibold text-white/85">
                  <span className="grid size-7 place-items-center rounded-full bg-paper">
                    <SplitMark className="size-5" />
                  </span>
                  Scam Range
                </div>
                <p className="mt-4 font-display text-[30px] leading-none font-semibold whitespace-nowrap">
                  Code-proof
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <p className="text-[15px] text-white/80">
                    {state.difficulty === 'easy' ? 'Fresher' : 'Senior'}, {when.name}{' '}
                    <span className="num">{when.date}</span> Nov
                  </p>
                  <div className="flex gap-0.5" role="img" aria-label={`${s.count} of 3 stars`}>
                    {[0, 1, 2].map((i) => (
                      <Star
                        key={i}
                        size={20}
                        strokeWidth={2}
                        aria-hidden="true"
                        className={i < s.count ? 'fill-caution text-caution' : 'text-white/55'}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div
                className="relative h-7 border-x-2 border-ink bg-paper"
                style={PERFORATION}
                aria-hidden
              >
                <div className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-ink/35" />
              </div>

              <div className="rounded-b-[24px] border-2 border-t-0 border-ink bg-paper px-5 pt-3 pb-5 text-ink">
                <p className="text-[19px] leading-tight font-semibold">{mission.target.name}</p>
                <p className="text-[14px] text-ink-2">{mission.target.programme}</p>
                <ol className="mt-3 grid list-decimal grid-cols-1 gap-1.5 pl-5 text-[15px] leading-snug">
                  {mission.passActions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ol>
                <div className="mt-4 flex items-end justify-between gap-3 border-t-2 border-ink/12 pt-4">
                  <div>
                    <p className="text-[14px] text-ink-2">Scammed? Call NCCIA</p>
                    <p className="num font-mono text-[34px] leading-none font-bold">1799</p>
                  </div>
                  <div className="text-right">
                    <div className="ml-auto w-fit rounded-[8px] border-2 border-ink bg-paper p-1.5">
                      <QRCodeSVG
                        value={origin}
                        size={84}
                        fgColor="#121A33"
                        bgColor="#FFFFFF"
                        marginSize={0}
                        title="QR code to play Scam Range"
                      />
                    </div>
                    <p className="mt-1 text-[13px] text-ink-2">Scan to play</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div>
          <ul className="grid grid-cols-1 gap-2">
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
      </div>
    </div>
  )
}
