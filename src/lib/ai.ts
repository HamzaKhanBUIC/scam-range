import { mask } from '@/game/intent'
import { TACTIC_ORDER } from '@/game/tactics'
import type { ChatTurn, CoachTags, ScammerReply, Tactic } from '@/game/types'

const TIMEOUT_MS = 6000
const FALLBACK = { fallback: true } as const

/** POSTs JSON to our own /api route. Any failure (network, timeout, non-200, bad JSON) resolves to null. */
async function post(path: string, body: unknown): Promise<unknown> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object'
}

/** Asks the live scammer for its next line. Never throws; any failure returns `{ fallback: true }`. */
export async function askScammer(personaId: string, history: ChatTurn[]): Promise<ScammerReply> {
  const safe = history.slice(-20).map((t) => ({ role: t.role, text: mask(t.text).slice(0, 400) }))
  const data = await post('/api/scammer', { personaId, history: safe })
  if (!isRecord(data) || data.fallback || typeof data.text !== 'string' || !data.text.trim()) {
    return FALLBACK
  }
  return data.conceded === true
    ? { text: data.text.slice(0, 400), conceded: true }
    : { text: data.text.slice(0, 400) }
}

/** Asks the live coach to tag scammer lines. Never throws; any failure returns `{ fallback: true }`. */
export async function askCoach(lines: string[]): Promise<CoachTags> {
  const data = await post('/api/coach', {
    lines: lines.slice(0, 20).map((l) => mask(l).slice(0, 400)),
  })
  if (
    !isRecord(data) ||
    data.fallback ||
    !Array.isArray(data.tags) ||
    typeof data.score !== 'number'
  ) {
    return FALLBACK
  }
  const tags: { line: number; tactics: Tactic[] }[] = []
  for (const t of data.tags as unknown[]) {
    if (!isRecord(t) || typeof t.line !== 'number' || !Array.isArray(t.tactics)) return FALLBACK
    tags.push({
      line: t.line,
      tactics: t.tactics.filter((x): x is Tactic => TACTIC_ORDER.includes(x as Tactic)),
    })
  }
  return { tags, score: data.score }
}
