import { cn } from '@/lib/utils'

/** Daylight vs darkness: a circle split down the middle, you on the left, the scammer on the right. */
export function SplitMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('size-7 shrink-0', className)} aria-hidden>
      <path d="M12 2.5a9.5 9.5 0 0 0 0 19z" fill="var(--you)" />
      <path d="M12 2.5a9.5 9.5 0 0 1 0 19z" fill="var(--scam)" />
      <circle cx="12" cy="12" r="9.5" fill="none" stroke="var(--ink)" strokeWidth="2" />
      <path d="M12 2.5v19" stroke="var(--ink)" strokeWidth="2" />
    </svg>
  )
}
