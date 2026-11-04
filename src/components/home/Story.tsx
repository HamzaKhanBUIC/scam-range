import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react'
import { Ban, BellRing, Check, PhoneOff } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { monExam } from '@/data/missions/mon-exam'
import { StatusBar } from '@/components/phone/PhoneFrame'
import { cn } from '@/lib/utils'
import { LockFragment, MiniPhone } from './parts'
import { EASE } from './util'

const script = monExam.scripts.hard
const N = script.nodes

/** Monday, Senior level: the lines below are the game's own, word for word. */
const BEATS: { title: string; body: string; night: number }[] = [
  {
    title: '11:42, Monday.',
    body: 'Mid-term week. Your phone rings, and the screen says AU Examination. Caller ID can be faked in seconds.',
    night: 0.04,
  },
  {
    title: 'They know your name.',
    body: 'Your name, your programme, the right office. A calm voice that sounds like a process, not a threat.',
    night: 0.16,
  },
  {
    title: 'They know your week.',
    body: 'Mid-terms, an attendance flag, a datesheet that locks tonight. Real timing makes a fake call feel routine.',
    night: 0.26,
  },
  {
    title: 'Then a code lands.',
    body: "Six digits from the real sign-in page, because they've just asked to reset your account. They only need you to read it out.",
    night: 0.34,
  },
  {
    title: 'One answer. Gone.',
    body: 'They sign in as you and message everyone you know. Ammi gets asked for Rs 20,000.',
    night: 1,
  },
  {
    title: 'Now find the tricks.',
    body: 'Back through the call, line by line. Match each sentence to the trick it used, and see how hard NIST rates it to spot.',
    night: 0.3,
  },
  {
    title: 'Replay it, armed.',
    body: 'Same scammer, same lines. This time 2-step verification is on, and they hit a wall.',
    night: 0.06,
  },
]

export function Story() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const [beat, setBeat] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const b = Math.min(BEATS.length - 1, Math.max(0, Math.floor(v * BEATS.length)))
    if (b !== beat) setBeat(b)
  })
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })
  const b = BEATS[beat]
  const dark = b.night >= 0.9

  return (
    <section
      id="story"
      ref={ref}
      aria-labelledby="story-h"
      className="relative"
      style={{ height: `${BEATS.length * 85 + 15}svh` }}
    >
      <div
        className={cn(
          'sticky top-0 isolate flex h-[100svh] flex-col overflow-hidden bg-stage transition-colors duration-500',
          dark && 'max-md:bg-night',
        )}
      >
        {/* The night creeps in from the scammer's side, as it does in the game. On a phone
            the words and the phone share the width, so the whole field changes instead. */}
        <motion.div
          className="absolute inset-0 -z-10 hidden origin-right bg-night md:block"
          initial={false}
          animate={{ scaleX: b.night }}
          transition={{ duration: reduce ? 0 : 0.7, ease: EASE }}
          aria-hidden
        />

        <div className="gutter grid h-full min-h-0 grid-cols-1 grid-rows-[auto_1fr] gap-6 py-[clamp(20px,5svh,64px)] md:grid-cols-[minmax(0,1fr)_auto_auto] md:grid-rows-1 md:items-center md:gap-[clamp(24px,4vw,72px)]">
          <div className="min-w-0">
            <h2 id="story-h" className="sr-only">
              How a scam call plays out in the game
            </h2>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={beat}
                className="md:max-w-[min(100%,50vw)]"
                initial={{ opacity: 0, y: reduce ? 0 : 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -16 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <p
                  className={cn(
                    'font-display text-[clamp(34px,5.6vw,92px)] leading-[0.95] font-bold tracking-[-0.03em]',
                    dark ? 'text-night-ink' : beat === 4 ? 'text-scam' : 'text-ink',
                  )}
                  aria-live="polite"
                >
                  {b.title}
                </p>
                <p
                  className={cn(
                    'mt-5 max-w-[40ch] text-[clamp(17px,1.4vw,20px)] leading-[1.5]',
                    dark ? 'text-night-ink' : 'text-ink',
                  )}
                >
                  {b.body}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* The tug of war: how much of the call you still control. */}
          <div
            className="hidden h-[min(68svh,600px)] flex-col items-center gap-2 md:flex"
            aria-hidden
          >
            <span className="rounded-full border-2 border-you bg-paper px-2.5 py-0.5 text-[14px] font-semibold text-you">
              You
            </span>
            <div className="relative w-3 flex-1 overflow-hidden rounded-full bg-scam">
              <motion.div
                className="absolute inset-0 origin-top rounded-full bg-you"
                initial={false}
                animate={{ scaleY: 1 - b.night }}
                transition={{ type: 'spring', bounce: 0, visualDuration: 0.6 }}
              />
            </div>
            <span className="rounded-full border-2 border-scam bg-night px-2.5 py-0.5 text-[14px] font-semibold text-night-ink">
              Scammer
            </span>
          </div>

          <div className="flex min-h-0 justify-center md:block">
            <MiniPhone
              className="h-full max-h-[min(72svh,640px)] w-auto md:h-[min(72svh,640px)]"
              style={{ aspectRatio: '0.49' }}
              label="Ayesha's phone during the call"
            >
              <PhoneScreen beat={beat} />
            </MiniPhone>
          </div>
        </div>

        <motion.div
          className="absolute inset-x-0 bottom-0 h-1.5 origin-left bg-caution"
          style={{ scaleX: progress }}
          aria-hidden
        />
      </div>
    </section>
  )
}

function Bubble({ children, out }: { children: ReactNode; out?: boolean }) {
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, scale: 0.93 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', bounce: 0, visualDuration: 0.25 }}
      className={cn(
        'max-w-[88%] rounded-[18px] px-3.5 py-2.5 text-[clamp(13px,1.9svh,16px)] leading-snug',
        out
          ? 'origin-bottom-right self-end rounded-br-[6px] bg-you text-white'
          : 'origin-bottom-left rounded-bl-[6px] bg-stage text-ink',
      )}
    >
      {children}
    </motion.div>
  )
}

function CallHeader() {
  return (
    <div className="flex items-center gap-3 border-b-2 border-ink/8 px-4 pb-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink/10 font-display text-[14px] font-semibold">
        AE
      </span>
      <div className="min-w-0">
        <p className="text-[16px] font-semibold">AU Examination</p>
        <p className="num text-[13px] text-ink-2">On call 01:26</p>
      </div>
    </div>
  )
}

/** Highlights the debrief cue phrase inside a scammer line, the way the debrief does. */
function Cued({ text, phrase, tactic }: { text: string; phrase: string; tactic: string }) {
  const at = text.indexOf(phrase)
  return (
    <div className="relative mt-3">
      <span className="absolute -top-3 right-2 z-10 inline-flex rotate-[-4deg] items-center gap-1 rounded-[6px] border-[3px] border-ink bg-paper px-2 py-0.5 font-display text-[12px] leading-none font-semibold text-ink">
        <Check className="size-3.5" strokeWidth={3} aria-hidden /> {tactic}
      </span>
      <p className="rounded-[4px] border-2 border-ink bg-paper px-3 py-2.5 text-[clamp(13px,1.8svh,15px)] leading-snug text-ink">
        {at < 0 ? (
          text
        ) : (
          <>
            {text.slice(0, at)}
            <mark className="bg-caution px-0.5 text-ink">{phrase}</mark>
            {text.slice(at + phrase.length)}
          </>
        )}
      </p>
    </div>
  )
}

function PhoneScreen({ beat }: { beat: number }) {
  if (beat === 0) return <LockFragment compact answerHref="#/play/mon/hard" />

  if (beat === 4) {
    return (
      <>
        <StatusBar tone="day" broken={monExam.takeover.statusBar} />
        <motion.div
          className="flex flex-1 origin-right flex-col justify-end gap-3 bg-night p-6 text-night-ink"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.45, ease: [0.7, 0, 0.2, 1] }}
        >
          <PhoneOff className="size-8 text-scam" strokeWidth={2.25} aria-hidden />
          <p className="text-[clamp(16px,2.4svh,20px)] leading-snug font-semibold">
            {monExam.takeover.lockout}
          </p>
          <p className="mt-2 text-[13px] text-night-ink-2">Sent from your account</p>
          <p className="rounded-[18px] rounded-br-[6px] bg-scam px-3.5 py-2.5 text-[clamp(13px,1.9svh,15px)] leading-snug text-white">
            {monExam.takeover.contactMessage}
          </p>
          <p className="num text-[16px] text-scam">
            {monExam.takeover.counterLabel}: {monExam.takeover.contactsMessaged}
          </p>
        </motion.div>
      </>
    )
  }

  if (beat === 5) {
    const cues = script.cues
    return (
      <>
        <StatusBar tone="day" />
        <div className="flex flex-1 flex-col gap-2 overflow-hidden px-4 pt-2">
          <p className="font-display text-[18px] font-semibold">Find the tricks</p>
          <Cued text={N.h1.text} phrase={cues[0].phrase} tactic="Authority" />
          <Cued text={N.h4.text} phrase={cues[1].phrase} tactic="Code ask" />
          <Cued text={N.h5.text} phrase={cues[2].phrase} tactic="Fear" />
        </div>
      </>
    )
  }

  if (beat === 6) {
    return (
      <>
        <StatusBar tone="day" />
        <div className="flex flex-1 flex-col justify-center gap-3 px-5">
          <p className="rounded-[14px] bg-stage px-3.5 py-2.5 text-[15px] leading-snug">
            {monExam.defend.replay[0].text}
          </p>
          <p className="rounded-[14px] bg-stage px-3.5 py-2.5 text-[15px] leading-snug">
            Code entered on new device.
          </p>
          <motion.p
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', bounce: 0, visualDuration: 0.3, delay: 0.25 }}
            className="flex items-start gap-2.5 rounded-[14px] border-2 border-ink bg-paper px-3.5 py-3 text-[16px] leading-snug font-semibold"
          >
            <Ban className="mt-0.5 size-5 shrink-0 text-scam" strokeWidth={2.5} aria-hidden />
            2-step PIN required. Access denied.
          </motion.p>
          <p className="mt-2 text-center font-display text-[20px] font-semibold text-you">
            You kept control
          </p>
        </div>
      </>
    )
  }

  // Beats 1–3: the call builds up.
  return (
    <>
      <StatusBar tone="day" />
      <CallHeader />
      <div className="relative flex flex-1 flex-col justify-end gap-2.5 overflow-hidden px-3.5 pb-4">
        <Bubble>{N.h1.text}</Bubble>
        {beat >= 2 && <Bubble>{N.h2.text}</Bubble>}
        {beat >= 2 && <Bubble out>Who is this exactly?</Bubble>}
        {beat >= 3 && <Bubble>{N.h4.text}</Bubble>}
        <AnimatePresence>
          {beat === 3 && (
            <motion.div
              key="otp"
              className="absolute inset-x-2.5 top-2 rounded-[18px] border-2 border-ink/15 bg-paper p-3"
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', bounce: 0, visualDuration: 0.25, delay: 0.3 }}
            >
              <p className="flex items-center gap-2 text-[13px] font-semibold text-ink-2">
                <BellRing className="size-4 text-you" strokeWidth={2.25} aria-hidden />
                {N.h4.notification?.app}
              </p>
              <p className="mt-1 text-[15px] leading-snug">
                Your verification code is{' '}
                <span className="rounded bg-ink/8 px-1 font-mono font-semibold">
                  {N.h4.notification?.code}
                </span>
                . Don&apos;t share it with anyone.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
