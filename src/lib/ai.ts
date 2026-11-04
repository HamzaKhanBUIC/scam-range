import { mask } from '@/game/intent'
import { TACTIC_ORDER } from '@/game/tactics'
import type { AiFallbackReason, ChatTurn, CoachTags, ScammerReply, Tactic } from '@/game/types'

const TIMEOUT_MS = 6000
const REASONS: readonly AiFallbackReason[] = [
  'no_key',
  'rate_limited',
  'timeout',
  'model_unavailable',
  'auth_failed',
  'upstream_error',
  'bad_request',
  'offline',
]
const fb = (reason: AiFallbackReason) => ({ fallback: true, reason }) as const
const asReason = (v: unknown): AiFallbackReason =>
  REASONS.includes(v as AiFallbackReason) ? (v as AiFallbackReason) : 'upstream_error'

type Posted = { ok: true; data: unknown } | { ok: false; reason: AiFallbackReason }

/** POSTs JSON to our own /api route. Never throws; failures carry a reason. */
async function post(path: string, body: unknown): Promise<Posted> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    })
    // A missing route (plain `npm run dev` has no /api) is "offline", a server error is upstream.
    if (!res.ok) return { ok: false, reason: res.status === 404 ? 'offline' : 'upstream_error' }
    return { ok: true, data: await res.json() }
  } catch (err) {
    const aborted = err instanceof Error && err.name === 'AbortError'
    return { ok: false, reason: aborted ? 'timeout' : 'offline' }
  } finally {
    clearTimeout(timer)
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object'
}

/** Asks the live scammer for its next line. Never throws; any failure returns `{ fallback: true }`. */
export async function askScammer(
  personaId: string,
  history: ChatTurn[],
  scenario?: string,
): Promise<ScammerReply> {
  const safe = history.slice(-20).map((t) => ({ role: t.role, text: mask(t.text).slice(0, 400) }))
  const body =
    personaId === 'custom'
      ? { personaId, scenario: mask(scenario ?? '').slice(0, 160), history: safe }
      : { personaId, history: safe }
  const r = await post('/api/scammer', body)
  if (!r.ok) return fb(r.reason)
  const data = r.data
  if (isRecord(data) && data.fallback) return fb(asReason(data.reason))
  if (!isRecord(data) || typeof data.text !== 'string' || !data.text.trim()) {
    return fb('upstream_error')
  }
  return data.conceded === true
    ? { text: data.text.slice(0, 400), conceded: true }
    : { text: data.text.slice(0, 400) }
}

/** Asks the live coach to tag scammer lines. Never throws; any failure returns `{ fallback: true }`. */
export async function askCoach(lines: string[]): Promise<CoachTags> {
  const r = await post('/api/coach', {
    lines: lines.slice(0, 20).map((l) => mask(l).slice(0, 400)),
  })
  if (!r.ok) return fb(r.reason)
  const data = r.data
  if (isRecord(data) && data.fallback) return fb(asReason(data.reason))
  if (!isRecord(data) || !Array.isArray(data.tags) || typeof data.score !== 'number') {
    return fb('upstream_error')
  }
  const tags: { line: number; tactics: Tactic[] }[] = []
  for (const t of data.tags as unknown[]) {
    if (!isRecord(t) || typeof t.line !== 'number' || !Array.isArray(t.tactics)) return fb('upstream_error')
    tags.push({
      line: t.line,
      tactics: t.tactics.filter((x): x is Tactic => TACTIC_ORDER.includes(x as Tactic)),
    })
  }
  return { tags, score: data.score }
}

export type AiStatus = { ai: 'online' | 'offline'; reason?: AiFallbackReason; model?: string }

/** Asks /api/health whether the live AI works. Never throws; any failure is offline. */
export async function checkAi(): Promise<AiStatus> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch('/api/health', { signal: ctrl.signal, cache: 'no-store' })
    if (!res.ok) return { ai: 'offline', reason: 'offline' }
    const data: unknown = await res.json()
    if (!isRecord(data)) return { ai: 'offline', reason: 'offline' }
    if (data.ai === 'online') {
      return { ai: 'online', model: typeof data.model === 'string' ? data.model : undefined }
    }
    return { ai: 'offline', reason: asReason(data.reason) }
  } catch (err) {
    const aborted = err instanceof Error && err.name === 'AbortError'
    return { ai: 'offline', reason: aborted ? 'timeout' : 'offline' }
  } finally {
    clearTimeout(timer)
  }
}
