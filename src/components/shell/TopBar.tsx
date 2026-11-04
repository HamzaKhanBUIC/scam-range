import {
  BookOpen,
  House,
  CircleHelp,
  Eye,
  Hand,
  MessageSquareReply,
  PhoneCall,
  QrCode,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useState, type Dispatch } from 'react'
import { PHASES, type Action, type GameState, type Phase } from '@/game/engine'
import { facts } from '@/data/facts'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { SplitMark } from './Wordmark'

const STEPS: { label: string; phases: Phase[] }[] = [
  { label: 'Brief', phases: ['brief', 'lock'] },
  { label: 'Play', phases: ['play'] },
  { label: 'Outcome', phases: ['outcome'] },
  { label: 'Debrief', phases: ['debrief'] },
  { label: 'Defend', phases: ['defend', 'replay'] },
  { label: 'Pass', phases: ['pass'] },
]

const GUIDE = [
  {
    Icon: PhoneCall,
    title: 'Answer the call',
    body: 'A scammer contacts you. Pick up and stay calm.',
  },
  {
    Icon: MessageSquareReply,
    title: 'Reply with a chip or type',
    body: 'The yellow dot on the bar shows how big a choice is, not which way it pulls.',
  },
  {
    Icon: Eye,
    title: "Watch the scammer's x-ray phone",
    body: 'See what they plan while you talk.',
  },
  {
    Icon: Hand,
    title: 'Find the tricks in the debrief',
    body: 'Tap the lines where they pressured or fooled you.',
  },
  {
    Icon: ShieldCheck,
    title: 'Switch on protections and replay',
    body: 'Turn on protections, replay the same attack, then save your pass.',
  },
]

export function TopBar({
  state,
  dispatch,
  onHome,
  onWeek,
}: {
  state: GameState
  dispatch: Dispatch<Action>
  /** Back to the home page. */
  onHome: () => void
  /** Leave live mode and show the week. */
  onWeek: () => void
}) {
  const [qr, setQr] = useState(false)
  const [sources, setSources] = useState(false)
  const [guide, setGuide] = useState(false)
  const url = typeof window === 'undefined' ? '' : window.location.origin
  const local = /localhost|127\.0\.0\.1|\[::1\]/.test(url)

  return (
    <header className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-2 max-md:gap-x-2 md:px-6">
      <button
        type="button"
        className="press flex min-h-11 items-center gap-2.5 font-display text-[22px] font-semibold tracking-tight text-ink"
        onClick={onHome}
        aria-label="Scam Range, back to the home page"
      >
        <SplitMark />
        <span className="max-sm:sr-only">Scam Range</span>
      </button>

      <nav aria-label="Progress" className="hidden md:block md:flex-1">
        <ol className="flex gap-1 overflow-x-auto">
          {STEPS.map((s, i) => {
            const current = s.phases.includes(state.phase)
            const reachable = PHASES.indexOf(s.phases[0]) <= state.furthest
            return (
              <li key={s.label} className="shrink-0">
                <button
                  type="button"
                  aria-current={current ? 'step' : undefined}
                  aria-disabled={!reachable}
                  onClick={() =>
                    reachable && !current && dispatch({ type: 'GO', phase: s.phases[0] })
                  }
                  className={cn(
                    'press min-h-11 rounded-[10px] px-3 text-[15px] font-semibold',
                    current
                      ? 'bg-ink text-white'
                      : reachable
                        ? 'text-ink hover:bg-ink/6'
                        : 'cursor-not-allowed text-ink-2/60',
                  )}
                  title={reachable ? undefined : 'Play up to this step first'}
                >
                  <span className="num mr-1.5 text-[13px] opacity-70">{i + 1}</span>
                  {s.label}
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="ml-auto flex gap-1">
        <button
          type="button"
          className="btn-line min-h-11 px-3"
          onClick={onHome}
          title="Back to the main website"
        >
          <House className="size-5" strokeWidth={2.25} aria-hidden /> Home
        </button>
        <button type="button" className="btn-quiet" onClick={() => setGuide(true)}>
          <CircleHelp className="size-5" strokeWidth={2.25} aria-hidden />{' '}
          <span className="hidden min-[1400px]:inline">How to play</span>
          <span className="sr-only min-[1400px]:hidden">How to play</span>
        </button>
        <button type="button" className="btn-quiet" onClick={() => setSources(true)}>
          <BookOpen className="size-5" strokeWidth={2.25} aria-hidden />{' '}
          <span className="hidden min-[1400px]:inline">Sources</span>
          <span className="sr-only min-[1400px]:hidden">Sources</span>
        </button>
        <button type="button" className="btn-quiet max-md:hidden" onClick={() => setQr(true)}>
          <QrCode className="size-5" strokeWidth={2.25} aria-hidden />{' '}
          <span className="hidden min-[1400px]:inline">Play on your phone</span>
          <span className="sr-only min-[1400px]:hidden">Play on your phone</span>
        </button>
        <button
          type="button"
          className="btn-quiet"
          onClick={() => {
            onWeek()
            dispatch({ type: 'RESET' })
          }}
        >
          <RotateCcw className="size-5" strokeWidth={2.25} aria-hidden />{' '}
          <span className="hidden min-[1400px]:inline">Reset</span>
          <span className="sr-only min-[1400px]:hidden">Reset</span>
        </button>
      </div>

      <Sheet open={guide} onOpenChange={setGuide}>
        <SheetContent side="right" className="w-full overflow-y-auto bg-paper p-6 sm:max-w-md">
          <SheetHeader className="p-0">
            <SheetTitle className="font-display text-[26px]">How to play</SheetTitle>
            <SheetDescription className="text-[16px] text-ink-2">
              Five steps, about three minutes.
            </SheetDescription>
          </SheetHeader>
          <ol className="mt-4 divide-y-2 divide-ink/8">
            {GUIDE.map(({ Icon, title, body }, i) => (
              <li key={title} className="flex items-start gap-3 py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-ink text-white">
                  <Icon className="size-5" strokeWidth={2.25} aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-[17px] leading-tight font-semibold">
                    <span className="num mr-1.5 font-mono text-ink-2">{i + 1}</span>
                    {title}
                  </p>
                  <p className="mt-1 text-[15px] leading-snug text-ink-2">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-4 space-y-2 rounded-[14px] border-2 border-ink px-4 py-3 text-[15px] leading-snug">
            <p>
              <span className="font-semibold">Fresher</span> = obvious scams,{' '}
              <span className="font-semibold">Senior</span> = hard to spot (NIST Phish Scale).
            </p>
            <p>
              <span className="font-semibold">Live scammer (AI):</span> an AI scammer adapts to what
              you type. If the AI is offline a scripted scammer takes over.
            </p>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={qr} onOpenChange={setQr}>
        <SheetContent side="right" className="w-full bg-paper p-6 sm:max-w-md">
          <SheetHeader className="p-0">
            <SheetTitle className="font-display text-[26px]">Play on your phone</SheetTitle>
            <SheetDescription className="text-[16px] text-ink-2">
              Point your camera at the code.
            </SheetDescription>
          </SheetHeader>
          <div className="mt-4 w-fit rounded-[18px] border-2 border-ink p-4">
            <QRCodeSVG
              value={url}
              size={264}
              fgColor="#121A33"
              bgColor="#FFFFFF"
              marginSize={0}
              title="QR code for this game"
            />
          </div>
          <p className="mt-4 font-mono text-[16px] break-all">{url}</p>
          {local && (
            <p className="mt-3 rounded-[12px] bg-caution px-3 py-2 text-[15px] font-semibold text-ink">
              Phones can't open localhost. Use the LAN URL or the live link.
            </p>
          )}
        </SheetContent>
      </Sheet>

      <Sheet open={sources} onOpenChange={setSources}>
        <SheetContent side="right" className="w-full overflow-y-auto bg-paper p-6 sm:max-w-lg">
          <SheetHeader className="p-0">
            <SheetTitle className="font-display text-[26px]">Sources</SheetTitle>
            <SheetDescription className="text-[16px] text-ink-2">
              Every claim in the game, and where it comes from.
            </SheetDescription>
          </SheetHeader>
          <ul className="mt-4 divide-y-2 divide-ink/8">
            {facts.map((f) => (
              <li key={f.id} className="py-3">
                <p className="text-[16px] leading-snug">{f.claim}</p>
                <a
                  href={f.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-[14px] font-semibold text-you underline underline-offset-2"
                >
                  {f.source}, {f.date}
                </a>
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
    </header>
  )
}
