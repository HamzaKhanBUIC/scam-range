interface Props {
  caption: string
  step: number
  total: number
  onStop: () => void
}

export function DemoBar({ caption, step, total, onStop }: Props) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 md:px-4 md:pb-4">
      <div className="pointer-events-auto mx-auto flex max-w-3xl flex-col gap-3 border-t-2 border-caution bg-ink px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-white sm:flex-row sm:items-center sm:gap-5 md:rounded-2xl md:px-5 md:py-3">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] tabular-nums text-white/70">
            Step {step} of {total}
          </p>
          <p aria-live="polite" className="text-[18px] leading-snug font-medium md:text-[20px]">
            {caption}
          </p>
        </div>
        <button
          type="button"
          onClick={onStop}
          className="min-h-11 shrink-0 rounded-lg border border-white/40 px-4 text-[15px] font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-caution"
        >
          Stop demo
        </button>
      </div>
    </div>
  )
}
