import { BatteryMedium, Signal, Wifi, WifiOff } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function PhoneFrame({
  tone,
  label,
  children,
  className,
}: {
  tone: 'day' | 'night'
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      aria-label={label}
      className={cn(
        'phone shadow-[0_2px_0_2px_rgba(18,26,51,0.08),0_24px_48px_-24px_rgba(18,26,51,0.35)]',
        tone === 'day' ? 'bg-[#d9dee8]' : 'bg-[#05060d]',
        className,
      )}
    >
      <div
        className={cn(
          'phone-screen',
          tone === 'day' ? 'bg-paper text-ink' : 'bg-night text-night-ink',
        )}
      >
        {children}
      </div>
    </section>
  )
}

export function StatusBar({
  tone,
  time = '11:42',
  broken,
}: {
  tone: 'day' | 'night'
  time?: string
  broken?: string | null
}) {
  return (
    <div
      className={cn(
        'num flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-[15px] font-semibold',
        broken ? 'bg-scam text-white' : tone === 'day' ? 'text-ink' : 'text-night-ink',
      )}
    >
      <span>{broken ?? time}</span>
      <span className="flex items-center gap-1.5" aria-hidden>
        <Signal className="size-4" strokeWidth={2.25} />
        {broken ? (
          <WifiOff className="size-4" strokeWidth={2.25} />
        ) : (
          <Wifi className="size-4" strokeWidth={2.25} />
        )}
        <BatteryMedium className="size-5" strokeWidth={2} />
      </span>
    </div>
  )
}

export function Avatar({
  initials,
  tone,
  className,
}: {
  initials: string
  tone: 'you' | 'scam' | 'ink'
  className?: string
}) {
  return (
    <span
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-full font-display text-[15px] font-semibold',
        tone === 'you' && 'bg-you text-white',
        tone === 'scam' && 'bg-scam text-white',
        tone === 'ink' && 'bg-ink/10 text-ink',
        className,
      )}
      aria-hidden
    >
      {initials}
    </span>
  )
}
