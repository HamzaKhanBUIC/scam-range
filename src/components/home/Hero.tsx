import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import type { PointerEvent } from 'react'
import { href } from '@/lib/route'
import { LockFragment, MiniPhone, Wordmark } from './parts'
import { EASE, scrollToId } from './util'

const NAV = [
  { id: 'story', label: 'The story' },
  { id: 'demo', label: 'Demo' },
  { id: 'week', label: 'The week' },
  { id: 'sources', label: 'Sources' },
]

const LINES = ["Don't give", 'the code']

/**
 * Waterline hero. Daylight above, the scammer's night below. The seam cuts the second line,
 * so "the code" sinks into the dark and turns red. Two copies of the headline, each clipped
 * to its own field; the lower one is hidden from assistive tech.
 */
export function Hero() {
  return (
    <header className="hero relative isolate flex h-[100svh] min-h-[640px] flex-col overflow-hidden md:max-h-[1000px]">
      <div className="absolute inset-x-0 top-0 -z-10 h-[var(--seam)] bg-stage" aria-hidden />
      <div className="absolute inset-x-0 top-[var(--seam)] bottom-0 -z-10 bg-night" aria-hidden />

      <nav aria-label="Main" className="gutter relative z-10 flex items-center gap-6 pt-5">
        <a href={href({ name: 'home' })} className="press" aria-label="Scam Range, home">
          <Wordmark />
        </a>
        <ul className="ml-auto hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <li key={n.id}>
              <a
                href={`#${n.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  scrollToId(n.id)
                }}
                className="press inline-flex min-h-11 items-center rounded-[10px] px-3 text-[16px] font-semibold text-ink hover:bg-ink/6"
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <a href={href({ name: 'play' })} className="btn-you ml-auto lg:ml-2">
          Play now
        </a>
      </nav>

      {/* Upper copy: in daylight, ink. */}
      <div className="absolute inset-x-0 top-0 h-[var(--seam)] overflow-hidden">
        <Headline className="text-ink" top="calc(100% - var(--hs) * 1.32)" />
      </div>
      {/* Lower copy: under the seam, the same words in the scammer's red. */}
      <div className="absolute inset-x-0 top-[var(--seam)] bottom-0 overflow-hidden" aria-hidden>
        <Headline className="text-scam" top="calc(var(--hs) * -1.32)" hidden />
      </div>

      <div className="gutter relative mt-auto bg-night pb-8 md:pb-12">
        <motion.div
          className="max-w-[46ch]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.9 }}
        >
          <p className="text-[clamp(18px,1.4vw,20px)] leading-[1.5] text-night-ink">
            Scam Range is a free browser game for university students. Take a scammer&apos;s call in
            a safe place, watch their screen while they work on you, and learn the tricks before a
            real one rings.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={href({ name: 'play' })}
              className="btn bg-paper text-ink hover:bg-caution md:hidden"
            >
              Start playing
            </a>
            <button
              type="button"
              className="btn border-2 border-night-ink/60 text-night-ink hover:border-night-ink hover:bg-night-ink/10"
              onClick={() => scrollToId('demo')}
            >
              <ArrowDown className="size-5" strokeWidth={2.25} aria-hidden /> Watch it play
            </button>
          </div>
        </motion.div>
      </div>
      <HeroPhone />
    </header>
  )
}

function Headline({
  className,
  top,
  hidden,
}: {
  className: string
  top: string
  hidden?: boolean
}) {
  const reduce = useReducedMotion()
  const Tag = hidden ? 'p' : 'h1'
  return (
    <Tag
      className={`gutter absolute inset-x-0 font-display text-[length:var(--hs)] leading-[0.88] font-bold tracking-[-0.035em] uppercase ${className}`}
      style={{ top }}
    >
      {!hidden && <span className="sr-only">Scam Range: </span>}
      {LINES.map((line, i) => (
        <span key={line} className="block overflow-hidden pb-[0.04em]">
          <motion.span
            className="block"
            initial={{ y: reduce ? 0 : '105%', opacity: reduce ? 0 : 1 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.15 + i * 0.11 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

/** The real opening screen of the game, straddling the seam. It leans toward the pointer. */
function HeroPhone() {
  const reduce = useReducedMotion()
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const sx = useSpring(rx, { stiffness: 120, damping: 18 })
  const sy = useSpring(ry, { stiffness: 120, damping: 18 })

  function move(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 16)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 12)
  }

  return (
    <div
      className="absolute top-[calc(var(--seam)-var(--ph-hero)*0.56)] right-[var(--gutter)] hidden md:block"
      style={{ perspective: 1200 }}
      onPointerMove={move}
      onPointerLeave={() => {
        rx.set(0)
        ry.set(0)
      }}
    >
      <motion.div
        style={{ rotateX: sx, rotateY: sy }}
        initial={{ opacity: 0, y: reduce ? 0 : 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
      >
        <MiniPhone className="h-[var(--ph-hero)] w-[calc(var(--ph-hero)*0.49)]">
          <LockFragment answerHref={href({ name: 'play', mission: 'mon', difficulty: 'hard' })} />
        </MiniPhone>
      </motion.div>
    </div>
  )
}
