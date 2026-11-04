import { motion, useReducedMotion } from 'motion/react'
import { Phone } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { StatusBar } from '@/components/phone/PhoneFrame'
import { cn } from '@/lib/utils'
import { EASE } from './util'

/** Section parts rise into place once, staggered by `i`. */
export function Rise({
  children,
  i = 0,
  className,
  as = 'div',
}: {
  children: ReactNode
  i?: number
  className?: string
  as?: 'div' | 'p' | 'li' | 'h2'
}) {
  const reduce = useReducedMotion()
  const M = motion[as]
  return (
    <M
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.6, ease: EASE, delay: i * 0.08 }}
    >
      {children}
    </M>
  )
}

/** A phone body drawn in CSS, the same chassis the game uses. */
export function MiniPhone({
  children,
  tone = 'day',
  className,
  style,
  label,
}: {
  children: ReactNode
  tone?: 'day' | 'night'
  className?: string
  style?: CSSProperties
  label?: string
}) {
  return (
    <div
      data-ui
      role={label ? 'img' : undefined}
      aria-label={label}
      className={cn('relative flex flex-col rounded-[44px] bg-[#05060d] p-[10px]', className)}
      style={style}
    >
      <div
        className={cn(
          'relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[34px]',
          tone === 'day' ? 'bg-paper text-ink' : 'bg-night text-night-ink',
        )}
      >
        {children}
      </div>
    </div>
  )
}

/** The game's opening screen: Monday 11:42, "AU Examination" calling. */
export function LockFragment({
  onAnswer,
  answerHref,
  compact,
}: {
  onAnswer?: () => void
  answerHref?: string
  compact?: boolean
}) {
  const reduce = useReducedMotion()
  const answer = (
    <>
      <Phone className="size-6" strokeWidth={2.25} aria-hidden /> Answer the call
    </>
  )
  const answerClass =
    'press flex min-h-16 w-full items-center justify-center gap-3 rounded-full bg-[#0b7a5f] text-[18px] font-semibold text-white hover:bg-[#09664f]'
  return (
    <>
      <StatusBar tone="day" />
      <div
        className={cn(
          'flex flex-1 flex-col items-center px-6 text-center',
          compact ? 'pt-6 pb-6' : 'pt-10 pb-8',
        )}
      >
        <p className="num font-display text-[clamp(48px,5vw,64px)] leading-none font-medium tracking-tight">
          11:42
        </p>
        <p className="mt-2 text-[17px] text-ink-2">Monday, 2 November</p>
        <motion.div
          className="mt-8 w-full rounded-[20px] bg-stage p-4 text-left"
          animate={reduce ? undefined : { rotate: [0, -1.5, 1.5, -1.5, 1.5, 0] }}
          transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1.8 }}
        >
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink/10 font-display text-[15px] font-semibold">
              AE
            </span>
            <div className="min-w-0">
              <p className="text-[17px] font-semibold">AU Examination</p>
              <p className="text-[15px] text-ink-2">Incoming call</p>
            </div>
          </div>
        </motion.div>
        <div className="mt-auto w-full pt-6">
          {answerHref ? (
            <a href={answerHref} className={answerClass} onClick={onAnswer}>
              {answer}
            </a>
          ) : (
            <button type="button" className={answerClass} onClick={onAnswer}>
              {answer}
            </button>
          )}
        </div>
      </div>
    </>
  )
}

export function Wordmark({ light }: { light?: boolean }) {
  return (
    <span
      className={cn(
        'flex items-center gap-2.5 font-display text-[20px] font-semibold tracking-tight',
        light ? 'text-night-ink' : 'text-ink',
      )}
    >
      <svg viewBox="0 0 24 24" className="size-7 shrink-0" aria-hidden>
        <path d="M12 2.5a9.5 9.5 0 0 0 0 19z" fill="var(--you)" />
        <path d="M12 2.5a9.5 9.5 0 0 1 0 19z" fill="var(--scam)" />
        <circle
          cx="12"
          cy="12"
          r="9.5"
          fill="none"
          stroke={light ? 'var(--night-ink)' : 'var(--ink)'}
          strokeWidth="2"
        />
        <path d="M12 2.5v19" stroke={light ? 'var(--night-ink)' : 'var(--ink)'} strokeWidth="2" />
      </svg>
      Scam Range
    </span>
  )
}
