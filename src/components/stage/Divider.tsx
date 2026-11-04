import { motion } from 'motion/react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * The tug of war. Blue = you hold the conversation, coral = the scammer does.
 * Fill moves with transform only, one beat (400 ms) after your reply lands.
 * `preview` is the Reigns-style impact dot: its size shows how big a choice is, never its direction.
 */
export function Divider({
  control,
  preview,
  orientation,
}: {
  control: number
  preview: number | null
  orientation: 'vertical' | 'horizontal'
}) {
  const [prev, setPrev] = useState(control)
  const [big, setBig] = useState(false)
  if (control !== prev) {
    setBig(Math.abs(control - prev) >= 25)
    setPrev(control)
  }
  const v = orientation === 'vertical'
  const t = { type: 'spring' as const, bounce: big ? 0.15 : 0, visualDuration: 0.5, delay: 0.4 }
  const dot = preview ? 10 + Math.min(30, Math.abs(preview)) * 0.8 : 0

  return (
    <div
      role="meter"
      aria-label="Who controls the conversation"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(control)}
      aria-valuetext={`You ${Math.round(control)} percent, scammer ${100 - Math.round(control)} percent`}
      className={cn('relative shrink-0 rounded-full bg-scam', v ? 'min-h-0 w-3 flex-1' : 'h-2.5 w-full')}
    >
      <motion.div
        className={cn('absolute inset-0 rounded-full bg-you', v ? 'origin-top' : 'origin-left')}
        initial={false}
        animate={v ? { scaleY: control / 100 } : { scaleX: control / 100 }}
        transition={t}
      />
      <motion.div
        className="pointer-events-none absolute inset-0"
        initial={false}
        animate={v ? { y: `${control}%` } : { x: `${control}%` }}
        transition={t}
      >
        <motion.span
          className={cn(
            'absolute block rounded-full border-[3px] border-ink bg-caution',
            v ? 'top-0 left-1/2' : 'top-1/2 left-0',
          )}
          style={{ width: 28, height: 28, x: '-50%', y: '-50%' }}
          initial={false}
          animate={{ scale: dot ? dot / 28 : 0, opacity: dot ? 1 : 0 }}
          transition={{ type: 'spring', bounce: 0, visualDuration: 0.18 }}
        />
      </motion.div>
    </div>
  )
}
