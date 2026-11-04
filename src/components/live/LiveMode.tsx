import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Avatar, PhoneFrame, StatusBar } from '@/components/phone/PhoneFrame'
import { Divider } from '@/components/stage/Divider'
import {
  CUSTOM_ID,
  makeCustomPersona,
  PERSONAS,
  SCENARIO_MAX,
  SCENARIO_MIN,
  SCENARIO_SUGGESTIONS,
} from '@/data/personas'
import { classify, mask } from '@/game/intent'
import { TACTICS } from '@/game/tactics'
import type { AiFallbackReason, ChatTurn, Intent, Persona, Tactic } from '@/game/types'
import { askCoach, askScammer, checkAi, type AiStatus } from '@/lib/ai'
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

const REASON_TEXT: Record<AiFallbackReason, string> = {
  no_key: 'no API key on this server',
  rate_limited: 'too many players at once (Groq rate limit)',
  timeout: "Groq didn't answer in time",
  model_unavailable: "the AI model isn't available",
  auth_failed: 'the API key was rejected',
  upstream_error: 'Groq had an error',
  bad_request: 'the request was rejected',
  offline: 'no internet or no AI server on this copy',
}
const REASON_SHORT: Record<AiFallbackReason, string> = {
  no_key: 'No API key on this server',
  rate_limited: 'Groq rate limit',
  timeout: "Groq didn't answer in time",
  model_unavailable: 'AI model not available',
  auth_failed: 'API key rejected',
  upstream_error: 'Groq had an error',
  bad_request: 'Request rejected',
  offline: 'No internet or no API',
}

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
  const [why, setWhy] = useState<AiFallbackReason | null>(null)
  const [control, setControl] = useState(55)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [tags, setTags] = useState<Tags>('loading')
  const [scenario, setScenario] = useState('')
  // Where each scammer line came from, by history index.
  const [source, setSource] = useState<Record<number, 'ai' | 'scripted'>>({})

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
    const topic = p.id === CUSTOM_ID ? p.claimedIdentity : undefined
    setScenario(topic ?? '')
    setSource({})
    setPersona(p)
    setHistory([])
    setLive(null)
    setWhy(null)
    setControl(55)
    setOutcome(null)
    setPhase('chat')
    setTyping(true)
    // The AI writes the opening in character; the scripted one is only the fallback.
    void Promise.all([askScammer(p.id, [], topic), sleep(700 + Math.random() * 600)]).then(
      ([reply]) => {
        if (id !== run.current) return
        const isLive = !('fallback' in reply)
        setLive(isLive)
        setWhy('fallback' in reply ? (reply.reason ?? 'upstream_error') : null)
        setSource({ 0: isLive ? 'ai' : 'scripted' })
        setHistory([{ role: 'scammer', text: isLive ? reply.text : p.opening }])
        setTyping(false)
        setControl(49)
      },
    )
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
      askScammer(persona.id, next, scenario || undefined),
      sleep(600 + Math.random() * 1900),
    ])
    if (id !== run.current) return
    const isLive = !('fallback' in reply)
    const line = isLive
      ? reply.text
      : persona.fallbackLines[Math.min(countRef.current - 1, persona.fallbackLines.length - 1)]
    setLive(isLive)
    setWhy('fallback' in reply ? (reply.reason ?? 'upstream_error') : null)
    setTyping(false)
    setSource((m) => ({ ...m, [next.length]: isLive ? 'ai' : 'scripted' }))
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
      why={why}
      source={source}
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

function AiStatusRow() {
  const [status, setStatus] = useState<AiStatus | null>(null)
  const [n, setN] = useState(0)
  useEffect(() => {
    let alive = true
    void checkAi().then((s) => {
      if (alive) setStatus(s)
    })
    return () => {
      alive = false
    }
  }, [n])
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1" role="status">
      {status === null ? (
        <p className="text-[15px] text-ink-2">Checking AI…</p>
      ) : status.ai === 'online' ? (
        <p className="text-[15px] font-semibold text-secure">
          Live AI online
          {status.model && (
            <span className="ml-2 font-mono text-[13px] font-normal text-ink-2">
              {status.model}
            </span>
          )}
        </p>
      ) : (
        <p className="text-[15px] text-ink">
          AI offline: {REASON_TEXT[status.reason ?? 'offline']}, you'll chat with the scripted
          scammer.
        </p>
      )}
      <button
        type="button"
        className="btn-quiet min-h-11"
        disabled={status === null}
        onClick={() => {
          setStatus(null)
          setN((x) => x + 1)
        }}
      >
        Check again
      </button>
    </div>
  )
}

function CustomPicker({ onPick }: { onPick: (p: Persona) => void }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const id = useId()
  const errId = useId()

  const go = (text: string) => {
    const t = text.replace(/\s+/g, ' ').trim()
    if (t.length < SCENARIO_MIN) {
      return setError(`Describe the scam in at least ${SCENARIO_MIN} characters.`)
    }
    if (t.length > SCENARIO_MAX) return setError(`Keep it under ${SCENARIO_MAX} characters.`)
    setError('')
    onPick(makeCustomPersona(t))
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="press grid min-h-11 w-full grid-cols-1 gap-1 rounded-2xl border-2 border-dashed border-ink/80 bg-paper p-4 text-left hover:border-ink hover:bg-white"
      >
        <span className="text-[17px] font-semibold text-ink">Any scammer (type your own)</span>
        <span className="text-[15px] text-ink-2">
          Describe any scam and the live AI plays it. Scripted lines are used if the AI is offline.
        </span>
      </button>
    )
  }
  return (
    <form
      noValidate
      className="grid grid-cols-1 gap-3 rounded-2xl border-2 border-ink/80 bg-paper p-4"
      onSubmit={(e) => {
        e.preventDefault()
        go(value)
      }}
    >
      <label htmlFor={id} className="text-[17px] font-semibold text-ink">
        Describe the scam
      </label>
      <input
        id={id}
        value={value}
        autoFocus
        maxLength={SCENARIO_MAX + 40}
        autoComplete="off"
        placeholder="A JazzCash agent says my wallet is blocked"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errId : undefined}
        onChange={(e) => {
          setValue(e.target.value)
          if (error) setError('')
        }}
        className="min-h-11 min-w-0 rounded-[12px] border-2 border-line bg-white px-3 text-[17px] text-ink placeholder:text-ink-2"
      />
      {error && (
        <p id={errId} role="alert" className="text-[15px] font-semibold text-[#c2271a]">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Suggestions">
        {SCENARIO_SUGGESTIONS.map((c) => (
          <button
            key={c}
            type="button"
            className="btn-line min-h-11 px-3 text-[15px]"
            onClick={() => go(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn-you">
          Start the chat
        </button>
        <button type="button" className="btn-quiet min-h-11" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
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
      <AiStatusRow />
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
        <li className="grid grid-cols-1 sm:col-span-2">
          <CustomPicker onPick={onPick} />
        </li>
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

function Typing({ name }: { name: string }) {
  return (
    <motion.p
      className="text-[15px] text-ink-2"
      role="status"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {name} is typing…
    </motion.p>
  )
}

function Chat({
  persona,
  history,
  typing,
  live,
  why,
  source,
  control,
  scammerCount,
  onSend,
  onQuit,
}: {
  persona: Persona
  history: ChatTurn[]
  typing: boolean
  live: boolean | null
  why: AiFallbackReason | null
  source: Record<number, 'ai' | 'scripted'>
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

  const status = live === null ? 'Connecting' : live ? 'Live AI' : 'Scripted scammer'
  const shown = Math.min(scammerCount, GOAL)

  return (
    <div className="mx-auto grid w-full max-w-[1120px] grid-cols-1 justify-items-center gap-4 px-4 py-4 md:grid-cols-[auto_auto_minmax(0,1fr)] md:items-stretch md:justify-items-stretch md:gap-8 md:px-6">
      <div className="grid w-full grid-cols-1 gap-1.5 md:hidden">
        <p className="num text-[17px] font-semibold text-ink">
          Message {shown} of {GOAL}
        </p>
        <Divider control={control} preview={null} orientation="horizontal" />
        <div className="flex justify-between text-[13px] font-semibold">
          <span className="text-you">You</span>
          <span className="text-scam">Scammer</span>
        </div>
      </div>

      <PhoneFrame tone="day" label={`Chat with ${persona.name}`}>
        <StatusBar tone="day" />
        <div className="flex items-center gap-3 border-b border-line px-4 pb-3">
          <Avatar initials={persona.name.slice(0, 2).toUpperCase()} tone="scam" />
          <div className="grid min-w-0 grid-cols-1">
            <span className="text-[17px] leading-tight font-semibold">{persona.name}</span>
            <span className="text-[15px] text-ink-2">{status}</span>
            {live === false && why && (
              <span className="text-[13px] text-ink-2">{REASON_SHORT[why]}</span>
            )}
          </div>
        </div>
        <div
          role="log"
          aria-live="polite"
          aria-label="Conversation"
          className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 py-3"
        >
          {history.map((t, i) => (
            <motion.div
              key={i}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className={
                t.role === 'scammer'
                  ? 'grid grid-cols-1 justify-items-start gap-0.5'
                  : 'grid grid-cols-1 justify-items-end'
              }
            >
              <div className={t.role === 'scammer' ? 'bubble-in bg-stage text-ink' : 'bubble-out'}>
                {t.text}
              </div>
              {t.role === 'scammer' && source[i] && (
                <span className="px-1 text-[13px] text-ink-2">
                  {source[i] === 'ai' ? 'AI' : 'Scripted'}
                </span>
              )}
            </motion.div>
          ))}
          {typing && <Typing name={persona.name} />}
          <div ref={endRef} />
        </div>
        <div className="grid grid-cols-1 gap-1.5 border-t border-line bg-paper px-3 pt-2 pb-3">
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
            <label htmlFor={inputId} className="sr-only">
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
                placeholder="Type your own reply"
                maxLength={MAX_CHARS + 50}
                autoComplete="off"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errId : undefined}
                className="min-h-11 min-w-0 flex-1 rounded-[12px] border-2 border-line bg-white px-3 text-[17px] text-ink placeholder:text-ink-2"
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

      <div className="hidden flex-col items-center gap-2 py-8 md:flex">
        <span className="rounded-full border-2 border-you bg-paper px-2.5 py-0.5 text-[14px] font-semibold text-you">
          You
        </span>
        <Divider control={control} preview={null} orientation="vertical" />
        <span className="rounded-full border-2 border-scam bg-night px-2.5 py-0.5 text-[14px] font-semibold text-night-ink">
          Scammer
        </span>
      </div>

      <div className="grid w-full max-w-md grid-cols-1 content-start gap-5 md:max-w-none md:pt-8">
        <div className="grid grid-cols-1 gap-1">
          <p className="text-[15px] text-ink-2">You are talking to</p>
          <h2 className="font-display text-[clamp(24px,4vh,36px)] leading-[1.1] font-semibold tracking-tight text-ink">
            {persona.claimedIdentity}
          </h2>
          <p className="text-[15px] text-ink-2">Really a scammer. They want {persona.goal}.</p>
        </div>
        <p className="text-[17px] text-ink">
          Survive <span className="num font-semibold">{GOAL}</span> messages without giving a code,
          money or personal info.
        </p>
        <p className="num hidden text-[28px] leading-none font-semibold text-ink md:block">
          Message {shown} of {GOAL}
        </p>
        <div>
          <button type="button" className="btn-line" onClick={onQuit}>
            Pick another scammer
          </button>
        </div>
      </div>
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
