import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Avatar, PhoneFrame, StatusBar } from '@/components/phone/PhoneFrame'
import { Divider } from '@/components/stage/Divider'
import { PERSONAS } from '@/data/personas'
import { classify, mask } from '@/game/intent'
import { TACTICS } from '@/game/tactics'
import type { ChatTurn, Intent, Persona, Tactic } from '@/game/types'
import { askCoach, askScammer } from '@/lib/ai'
import { tagLine } from './localTags'

const GOAL = 8
const MAX_CHARS = 200
const CHIPS = ['Who is this?', "I'll call the office myself", 'Hang up']

const LOSE_NOTE: Partial<Record<Intent, string>> = {
  give_code:
    'A real scammer would use that code to sign in as you within a minute, before the message even finished arriving.',
  pay: 'That money would be gone. Transfers to a scammer-controlled account are very hard to get back.',
  share_info:
    'Those details would be used to answer your security questions or to pose as you with other people.',
}

// classify() misses phrasings like "I'll call the office myself", so catch those here.
const VERIFY_RE =
  /\b(call|ring|visit|phone|ask|check with)\b.*\b(office|myself|directly|department|police|helpline)\b/i
const intentOf = (text: string): Intent => (VERIFY_RE.test(text) ? 'verify' : classify(text))

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

type Outcome = { won: boolean; reason: string }
type Phase = 'pick' | 'chat' | 'end'
type Tags = { tactics: Tactic[][]; live: boolean; pressure: number | null } | 'loading'

export function LiveMode({ onExit }: { onExit: () => void }) {
  const [phase, setPhase] = useState<Phase>('pick')
  const [persona, setPersona] = useState<Persona | null>(null)
  const [history, setHistory] = useState<ChatTurn[]>([])
  const [typing, setTyping] = useState(false)
  const [live, setLive] = useState<boolean | null>(null)
  const [control, setControl] = useState(55)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [tags, setTags] = useState<Tags>('loading')

  const run = useRef(0) // bumps on every restart so stale async work is dropped
  const scammerCount = history.filter((t) => t.role === 'scammer').length
  const countRef = useRef(0)
  useEffect(() => {
    countRef.current = scammerCount
  }, [scammerCount])

  useEffect(() => () => void (run.current += 1), [])

  const finish = useCallback((lines: string[], result: Outcome, final: number) => {
    setOutcome(result)
    setControl(final)
    setPhase('end')
    setTags('loading')
    const id = run.current
    void askCoach(lines).then((res) => {
      if (id !== run.current) return
      if ('fallback' in res || res.tags.length === 0) {
        setTags({ tactics: lines.map(tagLine), live: false, pressure: null })
        return
      }
      const byLine: Tactic[][] = lines.map(() => [])
      for (const t of res.tags) if (t.line < lines.length) byLine[t.line] = t.tactics
      setTags({ tactics: byLine, live: true, pressure: res.score })
    })
  }, [])

  const start = (p: Persona) => {
    run.current += 1
    const id = run.current
    setPersona(p)
    setHistory([])
    setLive(null)
    setControl(55)
    setOutcome(null)
    setPhase('chat')
    setTyping(true)
    void sleep(700 + Math.random() * 600).then(() => {
      if (id !== run.current) return
      setHistory([{ role: 'scammer', text: p.opening }])
      setTyping(false)
      setControl(49)
    })
  }

  const send = async (raw: string) => {
    if (!persona) return
    const text = raw.trim()
    const intent = intentOf(text)
    const shown = mask(text)
    const next: ChatTurn[] = [...history, { role: 'you', text: shown }]
    setHistory(next)
    const scammerLines = next.filter((t) => t.role === 'scammer').map((t) => t.text)

    if (intent === 'give_code' || intent === 'pay' || intent === 'share_info') {
      finish(scammerLines, { won: false, reason: LOSE_NOTE[intent] ?? '' }, 0)
      return
    }
    if (intent === 'hang_up' || intent === 'verify') {
      finish(
        scammerLines,
        {
          won: true,
          reason:
            intent === 'hang_up'
              ? 'You ended the conversation. Hanging up costs you nothing.'
              : 'You moved to an official channel. A real office will always welcome that.',
        },
        100,
      )
      return
    }
    if (countRef.current >= GOAL) {
      finish(
        scammerLines,
        { won: true, reason: `You got through ${GOAL} messages without giving anything.` },
        100,
      )
      return
    }

    setControl((c) => Math.min(92, c + 4))
    setTyping(true)
    const id = run.current
    const [reply] = await Promise.all([
      askScammer(persona.id, next),
      sleep(600 + Math.random() * 1900),
    ])
    if (id !== run.current) return
    const isLive = !('fallback' in reply)
    const line = isLive
      ? reply.text
      : persona.fallbackLines[Math.min(countRef.current - 1, persona.fallbackLines.length - 1)]
    setLive(isLive)
    setTyping(false)
    const after = [...next, { role: 'scammer' as const, text: line }]
    setHistory(after)
    setControl((c) => Math.max(8, c - 11))
    if (isLive && reply.conceded) {
      finish(
        after.filter((t) => t.role === 'scammer').map((t) => t.text),
        { won: true, reason: 'The scammer gave up because you checked instead of obeying.' },
        100,
      )
    }
  }

  if (phase === 'pick') return <Picker onPick={start} onExit={onExit} />
  if (!persona) return null

  if (phase === 'end' && outcome) {
    return (
      <EndScreen
        persona={persona}
        outcome={outcome}
        history={history}
        survived={scammerCount}
        tags={tags}
        onAgain={() => {
          run.current += 1
          setPhase('pick')
        }}
        onExit={onExit}
      />
    )
  }

  return (
    <Chat
      persona={persona}
      history={history}
      typing={typing}
      live={live}
      control={control}
      scammerCount={scammerCount}
      onSend={send}
      onQuit={() => {
        run.current += 1
        setPhase('pick')
      }}
    />
  )
}

function Picker({ onPick, onExit }: { onPick: (p: Persona) => void; onExit: () => void }) {
  return (
    <div className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-6 px-4 py-8">
      <div className="grid grid-cols-1 gap-2">
        <h2 className="font-display text-2xl font-semibold text-ink">Pick a scammer to face</h2>
        <p className="text-[17px] text-ink-2">
          Survive <span className="num font-semibold text-ink">{GOAL}</span> messages without giving
          a code, money or personal info.
        </p>
      </div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PERSONAS.map((p) => (
          <li key={p.id} className="grid grid-cols-1">
            <button
              type="button"
              onClick={() => onPick(p)}
              className="press grid min-h-11 grid-cols-1 gap-1 rounded-2xl border-2 border-ink/80 bg-paper p-4 text-left hover:border-ink hover:bg-white"
            >
              <span className="text-[17px] font-semibold text-ink">{p.name}</span>
              <span className="text-[15px] text-ink">Claims to be: {p.claimedIdentity}</span>
              <span className="text-[15px] text-ink-2">Wants: {p.goal}</span>
              <span className="text-[15px] text-ink-2">Style: {p.pressure}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="text-[15px] text-ink-2">
        Fictional simulation. Never type a real code, number or ID; anything that looks like one is
        masked before it goes anywhere.
      </p>
      <div>
        <button type="button" className="btn-quiet" onClick={onExit}>
          Back to the week
        </button>
      </div>
    </div>
  )
}

function Typing() {
  const reduce = useReducedMotion()
  return (
    <div className="bubble-in flex items-center gap-1.5 bg-stage" role="status" aria-label="Typing">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block size-2 rounded-full bg-ink-2"
          animate={reduce ? { opacity: 0.7 } : { opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
        />
      ))}
    </div>
  )
}

function Chat({
  persona,
  history,
  typing,
  live,
  control,
  scammerCount,
  onSend,
  onQuit,
}: {
  persona: Persona
  history: ChatTurn[]
  typing: boolean
  live: boolean | null
  control: number
  scammerCount: number
  onSend: (text: string) => void
  onQuit: () => void
}) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const inputId = useId()
  const errId = useId()
  const endRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const looksReal = mask(value) !== value

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [history.length, typing])

  const submit = (text: string) => {
    const t = text.trim()
    if (!t) return setError('Type a reply first, or pick one of the suggestions.')
    if (t.length > MAX_CHARS) return setError(`Keep it under ${MAX_CHARS} characters.`)
    if (typing || history.length === 0) return setError('Wait for the scammer to finish typing.')
    setError('')
    setValue('')
    onSend(t)
  }

  return (
    <div className="mx-auto grid w-full max-w-md grid-cols-1 justify-items-center gap-3 px-3 py-4">
      <PhoneFrame tone="day" label={`Chat with ${persona.name}`}>
        <StatusBar tone="day" />
        <div className="flex items-center gap-3 border-b border-line px-4 pb-3">
          <Avatar initials={persona.name.slice(0, 2).toUpperCase()} tone="scam" />
          <div className="grid min-w-0 grid-cols-1">
            <span className="truncate text-[17px] font-semibold">{persona.claimedIdentity}</span>
            <span className="text-[15px] text-ink-2">
              {live === null ? 'Connecting' : live ? 'Live AI' : 'Scripted scammer'}
              {' · '}
              <span className="num">
                {Math.min(scammerCount, GOAL)}/{GOAL}
              </span>{' '}
              messages
            </span>
          </div>
        </div>
        <div className="px-4 py-3">
          <Divider control={control} preview={null} orientation="horizontal" />
        </div>
        <div
          role="log"
          aria-live="polite"
          aria-label="Conversation"
          className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 pb-2"
        >
          {history.map((t, i) => (
            <motion.div
              key={i}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className={t.role === 'scammer' ? 'bubble-in bg-stage text-ink' : 'bubble-out'}
            >
              {t.text}
            </motion.div>
          ))}
          {typing && <Typing />}
          <div ref={endRef} />
        </div>
        <div className="grid grid-cols-1 gap-2 border-t border-line bg-paper px-3 pt-2 pb-3">
          <div className="flex flex-wrap gap-2">
            {CHIPS.map((c) => (
              <button
                key={c}
                type="button"
                className="btn-line min-h-11 px-3 text-[15px]"
                aria-disabled={typing || history.length === 0}
                onClick={() => submit(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <form
            className="grid grid-cols-1 gap-1"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              submit(value)
            }}
          >
            <label htmlFor={inputId} className="text-[15px] font-semibold">
              Your reply
            </label>
            <div className="flex gap-2">
              <input
                id={inputId}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  if (error) setError('')
                }}
                maxLength={MAX_CHARS + 50}
                autoComplete="off"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errId : undefined}
                className="min-h-11 min-w-0 flex-1 rounded-[12px] border-2 border-line bg-white px-3 text-[17px] text-ink"
              />
              <button type="submit" className="btn-you" aria-disabled={typing}>
                Send
              </button>
            </div>
            {looksReal && (
              <p className="text-[15px] text-ink-2">
                That looks like real data, so it will be masked.
              </p>
            )}
            {error && (
              <p id={errId} role="alert" className="text-[15px] font-semibold text-[#c2271a]">
                {error}
              </p>
            )}
          </form>
        </div>
      </PhoneFrame>
      <button type="button" className="btn-quiet" onClick={onQuit}>
        Pick another scammer
      </button>
    </div>
  )
}

function EndScreen({
  persona,
  outcome,
  history,
  survived,
  tags,
  onAgain,
  onExit,
}: {
  persona: Persona
  outcome: Outcome
  history: ChatTurn[]
  survived: number
  tags: Tags
  onAgain: () => void
  onExit: () => void
}) {
  const lines = history.filter((t) => t.role === 'scammer').map((t) => t.text)
  const score = Math.min(
    100,
    Math.round((Math.min(survived, GOAL) / GOAL) * 70) + (outcome.won ? 30 : 0),
  )
  return (
    <div className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-6 px-4 py-8">
      <div className="grid grid-cols-1 gap-3">
        <h2
          className={`font-display text-3xl font-semibold ${outcome.won ? 'text-secure' : 'text-[#c2271a]'}`}
        >
          {outcome.won ? 'You held the line' : 'You gave it away'}
        </h2>
        <p className="text-[17px] text-ink">{outcome.reason}</p>
        <p className="text-[17px] text-ink-2">
          Resistance score{' '}
          <span className="num font-mono text-2xl font-semibold text-ink">{score}</span>
          <span className="num font-mono text-ink-2"> / 100</span> against {persona.name}.
        </p>
        {!outcome.won && (
          <p className="text-[15px] text-ink-2">
            Fix: never read out a code, and send money only after you verify through an official
            channel you looked up yourself.
          </p>
        )}
      </div>

      <section aria-label="Coach" className="grid grid-cols-1 gap-3">
        <h3 className="text-[17px] font-semibold">What the scammer did</h3>
        {tags === 'loading' ? (
          <p className="text-[15px] text-ink-2" role="status">
            The coach is reading the transcript.
          </p>
        ) : (
          <p className="text-[15px] text-ink-2">
            {tags.live
              ? `Tagged by the live coach${tags.pressure !== null ? `, pressure rating ${tags.pressure} of 100` : ''}.`
              : 'Tagged by built-in keyword rules.'}
          </p>
        )}
        <ol className="grid grid-cols-1 gap-3">
          {lines.map((l, i) => {
            const t = tags === 'loading' ? [] : (tags.tactics[i] ?? [])
            return (
              <li
                key={i}
                className="grid grid-cols-1 gap-2 rounded-2xl border border-line bg-paper p-3"
              >
                <p className="text-[17px] text-ink">{l}</p>
                {tags !== 'loading' && (
                  <ul className="flex flex-wrap gap-2">
                    {t.length === 0 ? (
                      <li className="text-[15px] text-ink-2">No clear trick in this line.</li>
                    ) : (
                      t.map((x) => (
                        <li
                          key={x}
                          title={TACTICS[x].coach}
                          className="rounded-full bg-ink/10 px-3 py-1 text-[15px] font-semibold text-ink"
                        >
                          {TACTICS[x].label}
                        </li>
                      ))
                    )}
                  </ul>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-you" onClick={onAgain}>
          Try another scammer
        </button>
        <button type="button" className="btn-line" onClick={onExit}>
          Back to the week
        </button>
      </div>
    </div>
  )
}
