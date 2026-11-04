import { ArrowUp, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { facts } from '@/data/facts'
import type { Difficulty } from '@/game/types'
import { href } from '@/lib/route'
import { cn } from '@/lib/utils'
import { LockFragment, MiniPhone, Rise, Wordmark } from './parts'
import { scrollToId } from './util'

/** Short names for the bodies the game cites; each links to the fact it backs. */
const BODIES: { name: string; fact: string }[] = [
  { name: 'NIST Phish Scale', fact: 'nist-phish-scale' },
  { name: 'PTA', fact: 'pta-no-agency-otp' },
  { name: 'HEC', fact: 'hec-scam-alert' },
  { name: 'NCCIA', fact: 'nccia-1799' },
  { name: 'National CERT', fact: 'national-cert-whatsapp' },
  { name: 'FBI', fact: 'fbi-safe-word' },
  { name: 'FTC', fact: 'ftc-voice-clone' },
  { name: 'UK NCSC', fact: 'ncsc-passkeys' },
  { name: 'USPTO', fact: 'uspto-caller-id' },
  { name: 'Google', fact: 'google-2sv-targeted' },
]

export function Sources() {
  const linked = BODIES.map((b) => ({ ...b, f: facts.find((f) => f.id === b.fact) })).filter(
    (b) => b.f,
  )
  return (
    <section
      id="sources"
      aria-labelledby="sources-h"
      className="bg-caution py-[clamp(72px,10vw,150px)] text-ink"
    >
      <div className="gutter grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <Rise
            as="h2"
            className="font-display text-[clamp(30px,4.4vw,72px)] leading-[0.98] font-bold tracking-[-0.03em]"
          >
            <span id="sources-h">Every lesson has a source.</span>
          </Rise>
          <Rise
            as="p"
            i={1}
            className="mt-6 max-w-[44ch] text-[clamp(17px,1.3vw,20px)] leading-[1.5]"
          >
            Each &ldquo;what&rsquo;s true&rdquo; line in the debrief cites a public advisory,
            checked on 4 November 2026. If it isn&rsquo;t in a source, the game doesn&rsquo;t say
            it.
          </Rise>
        </div>
        <Rise i={2} className="lg:col-span-7">
          <ul className="border-b-2 border-ink">
            {linked.map((b) => (
              <li key={b.name} className="border-t-2 border-ink">
                <a
                  href={b.f!.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-1 py-4 hover:bg-ink/6 sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:px-2"
                >
                  <span className="font-display text-[20px] leading-tight font-semibold">
                    {b.name}
                  </span>
                  <ExternalLink
                    className="mt-1 size-5 shrink-0 transition-transform group-hover:translate-x-0.5 sm:order-last"
                    strokeWidth={2.25}
                    aria-hidden
                  />
                  <span className="col-span-2 text-[16px] leading-snug sm:col-span-1">
                    {b.f!.claim}
                  </span>
                  <span className="sr-only"> (opens {b.f!.source} in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </Rise>
      </div>
    </section>
  )
}

export function Ring() {
  const [d, setD] = useState<Difficulty>('hard')
  return (
    <section aria-labelledby="ring-h" className="bg-you text-white">
      <div className="gutter grid min-h-[90svh] grid-cols-1 items-center gap-12 py-[clamp(64px,9vw,140px)] md:grid-cols-12">
        <div className="self-end md:col-span-6">
          <Rise
            as="h2"
            className="font-display text-[clamp(40px,5.6vw,92px)] leading-[0.95] font-bold tracking-[-0.035em]"
          >
            <span id="ring-h">
              <span className="block">Your phone</span>
              <span className="block">is ringing.</span>
            </span>
          </Rise>
          <Rise
            as="p"
            i={1}
            className="mt-6 max-w-[40ch] text-[clamp(17px,1.3vw,20px)] leading-[1.5]"
          >
            Pick a level, then answer. No sign-up, and the scripted missions run entirely in your
            browser. The live AI scammer is the only part that talks to a server.
          </Rise>
        </div>
        <Rise i={1} className="flex flex-col items-center gap-5 md:col-span-5 md:col-start-8">
          <fieldset className="w-full max-w-[340px]">
            <legend className="sr-only">Level</legend>
            <div className="grid grid-cols-2 gap-1 rounded-[14px] bg-[#1f35d9] p-1">
              {(['easy', 'hard'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  aria-pressed={d === level}
                  onClick={() => setD(level)}
                  className={cn(
                    'press min-h-11 rounded-[10px] px-3 text-[16px] font-semibold',
                    d === level ? 'bg-paper text-ink' : 'text-white hover:bg-white/10',
                  )}
                >
                  {level === 'easy' ? 'Fresher' : 'Senior'}
                </button>
              ))}
            </div>
          </fieldset>
          <MiniPhone className="aspect-[0.49] h-[min(64svh,600px)] min-h-[480px]">
            <LockFragment answerHref={href({ name: 'play', mission: 'mon', difficulty: d })} />
          </MiniPhone>
        </Rise>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="bg-scam text-ink">
      <div className="gutter flex min-h-[80svh] flex-col py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="grid max-w-[880px] grid-cols-1 gap-x-10 gap-y-4 text-[15px] leading-snug sm:grid-cols-2">
            <div>
              <Wordmark />
              <p className="mt-3">
                A fictional simulation. Every name, number, office and app in it is made up. Not an
                Air University service.
              </p>
            </div>
            <div>
              <p className="font-semibold">Project by Hamza Imran (2540221) and Hamza Asif.</p>
              <p className="mt-1">
                Led by Hamza Imran. Built in two hours for the Cyber Security Awareness Week
                hackathon, CSAW 2026.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="press inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-semibold underline underline-offset-4"
            onClick={() => scrollToId('top')}
          >
            <ArrowUp className="size-4" strokeWidth={2.5} aria-hidden /> Back to top
          </button>
        </div>

        <div className="mt-auto pt-24">
          <p className="text-[clamp(17px,1.4vw,20px)] font-semibold">
            Scammed, or think you might be?
          </p>
          <a
            href="tel:1799"
            className="mt-2 block font-display text-[clamp(44px,13vw,220px)] leading-[0.9] font-bold tracking-[-0.04em] hover:text-paper"
          >
            Call 1799
          </a>
          <p className="mt-3 text-[clamp(16px,1.3vw,19px)]">
            NCCIA, Pakistan&rsquo;s cybercrime helpline. Then change your passwords and tell your
            family.
          </p>
        </div>

        <div className="mt-14 flex flex-col gap-2 text-[14px] sm:flex-row sm:items-center sm:justify-between">
          <a
            href="https://github.com/HamzaKhanBUIC/scam-range"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"
          >
            Source code on GitHub{' '}
            <ExternalLink className="size-3.5" strokeWidth={2.5} aria-hidden />
          </a>
          <p>Scam Range: Code Mat Do</p>
          <p>Islamabad, 2026</p>
        </div>
      </div>
    </footer>
  )
}
