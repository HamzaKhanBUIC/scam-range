import { BellRing, Check, CircleCheck, Circle, MessageCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { PERSONAS } from '@/data/personas'
import { href } from '@/lib/route'
import { cn } from '@/lib/utils'
import { Rise } from './parts'

const courier = PERSONAS.find((p) => p.name === 'Courier') ?? PERSONAS[0]
/** The persona's opening, cut to its first clause so the bubble reads whole in a small tile. */
const hook = courier.opening.split(/,\s/)[0].replace(/[.!]?$/, '.')

/**
 * One close-up: a picture area that crops an enlarged piece of the game,
 * and a caption area below it. The two never share space, so nothing can overlap.
 */
function Tile({
  className,
  name,
  line,
  children,
  dark,
  i,
}: {
  className: string
  name: string
  line: string
  children: ReactNode
  dark?: boolean
  i: number
}) {
  return (
    <Rise
      i={i}
      as="li"
      className={cn(
        'flex min-h-[240px] flex-col overflow-hidden rounded-[18px] md:min-h-0',
        dark ? 'text-night-ink' : 'text-ink',
        className,
      )}
    >
      <div data-ui className="relative min-h-[150px] flex-1 overflow-hidden md:min-h-0" aria-hidden>
        {children}
      </div>
      <div className="shrink-0 px-5 pt-3 pb-5 md:px-6 md:pb-6">
        <h3 className="text-[19px] leading-tight font-semibold">{name}</h3>
        <p className="mt-1 max-w-[40ch] text-[15px] leading-snug">{line}</p>
      </div>
    </Rise>
  )
}

const PLAYBOOK: [string, boolean][] = [
  ['Authority', true],
  ['Urgency', true],
  ['Secrecy', false],
  ['Code ask', true],
]

export function Board() {
  return (
    <section
      id="inside"
      aria-labelledby="inside-h"
      className="bg-night py-[clamp(72px,12vw,180px)] text-night-ink"
    >
      <ul className="gutter grid grid-cols-1 gap-2 md:grid-cols-12 md:grid-rows-[repeat(8,104px)]">
        <Rise as="li" className="flex flex-col justify-start md:col-span-6 md:row-span-2">
          <h2
            id="inside-h"
            className="font-display text-[clamp(30px,4.4vw,72px)] leading-[0.98] font-bold tracking-[-0.03em]"
          >
            Look closer.
          </h2>
          <p className="mt-4 max-w-[44ch] text-[clamp(17px,1.3vw,20px)] leading-[1.5]">
            Every piece on screen is part of the lesson, and none of it needs a login.
          </p>
        </Rise>

        <Tile
          i={1}
          className="bg-scam md:col-span-6 md:row-span-2"
          name="Live AI scammer"
          line="Describe any scammer and an AI plays them, adapting to every reply."
        >
          <div className="absolute top-5 right-5 left-5 flex flex-col gap-2 text-[15px] leading-snug md:flex-row md:items-end md:left-[22%]">
            <p className="rounded-[18px] rounded-bl-[6px] bg-paper px-4 py-2.5 text-ink">{hook}</p>
            <p className="shrink-0 self-end rounded-[18px] rounded-br-[6px] bg-you px-4 py-2.5 text-white">
              Which order?
            </p>
          </div>
        </Tile>

        <Tile
          i={2}
          dark
          className="bg-night-2 md:col-span-6 md:row-span-4"
          name="The scammer’s x-ray screen"
          line="Their playbook lights up as they use each trick on you."
        >
          <ul className="absolute top-7 left-7 space-y-[0.3em] text-[clamp(24px,2.6vw,40px)] leading-tight">
            {PLAYBOOK.map(([t, lit]) => (
              <li
                key={t}
                className={cn(
                  'flex items-center gap-[0.35em]',
                  lit ? 'font-semibold text-night-ink' : 'text-night-ink-2',
                )}
              >
                {lit ? (
                  <CircleCheck className="size-[0.9em] text-scam" strokeWidth={2.5} />
                ) : (
                  <Circle className="size-[0.9em]" strokeWidth={2} />
                )}
                {t}
              </li>
            ))}
          </ul>
        </Tile>

        <Tile
          i={3}
          className="bg-paper md:col-span-3 md:row-span-4"
          name="The code arrives"
          line="A made-up code, landing exactly where a real one would."
        >
          <div className="absolute top-6 right-5 left-5 rounded-[18px] bg-stage p-5 text-ink @container">
            <p className="flex items-center gap-2 text-[15px] font-semibold text-ink-2">
              <BellRing className="size-5 text-you" strokeWidth={2.25} /> Student account
            </p>
            <p className="mt-2 text-[18px] leading-snug">Your verification code is</p>
            <p className="num mt-1 text-[min(56px,22cqw)] whitespace-nowrap leading-none font-semibold tracking-tight">
              849 201
            </p>
          </div>
        </Tile>

        <Tile
          i={4}
          dark
          className="bg-you md:col-span-3 md:row-span-4"
          name="Protections that bite"
          line="Switch them on, replay the attack, and watch it fail."
        >
          <div className="absolute top-8 left-6 flex flex-col gap-4">
            <span className="relative block h-[84px] w-[150px] rounded-full border-[3px] border-ink bg-paper">
              <span className="absolute top-[4px] left-[70px] block size-[70px] rounded-full border-[3px] border-ink bg-secure" />
            </span>
            <span className="text-[24px] font-semibold text-white">2-step PIN on</span>
          </div>
        </Tile>

        <Tile
          i={5}
          className="bg-caution md:col-span-3 md:row-span-2"
          name="Who has control"
          line="Every reply pulls the bar."
        >
          <div className="absolute inset-x-6 top-6">
            <div className="relative h-5 overflow-hidden rounded-full bg-scam">
              <div className="absolute inset-y-0 left-0 w-[38%] rounded-full bg-you" />
            </div>
            <div className="mt-2 flex justify-between text-[15px] font-semibold">
              <span>You</span>
              <span>Scammer</span>
            </div>
          </div>
        </Tile>

        <Tile
          i={6}
          className="bg-stage md:col-span-3 md:row-span-2"
          name="Rated with NIST’s Phish Scale"
          line="How hard each call was to spot."
        >
          <span className="absolute top-5 left-6 inline-flex rotate-[-4deg] items-center gap-2 rounded-[8px] border-[4px] border-ink bg-paper px-3 py-1.5 font-display text-[20px] leading-none font-semibold">
            <Check className="size-5" strokeWidth={3} /> Very difficult
          </span>
        </Tile>

        <Tile
          i={7}
          className="bg-secure md:col-span-6 md:row-span-2"
          name="A pass to keep"
          line="Three habits and the helpline, saved as an image for your phone."
        >
          <div className="absolute top-5 right-6 left-6 flex flex-col items-start gap-2 text-[15px] font-semibold md:flex-row md:flex-wrap">
            {['Never share a code', 'Turn on 2-step', 'Scammed? 1799'].map((t) => (
              <span
                key={t}
                className="flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 whitespace-nowrap"
              >
                <Check className="size-4 text-secure" strokeWidth={3} /> {t}
              </span>
            ))}
          </div>
        </Tile>
      </ul>
      <div className="gutter mt-10">
        <a href={href({ name: 'live' })} className="btn bg-paper text-ink hover:bg-caution">
          <MessageCircle className="size-5" strokeWidth={2.25} aria-hidden /> Talk to the AI scammer
        </a>
      </div>
    </section>
  )
}
