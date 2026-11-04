// Shared helpers for the serverless functions. Underscore prefix: not deployed as a route.

export const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
// Checked against Groq's /models on 4 Nov 2026 (llama-3.1-8b-instant was retired).
export const DEFAULT_MODEL = 'openai/gpt-oss-20b'
export const SERVER_TIMEOUT_MS = 5000

export const TACTICS = [
  'authority',
  'urgency',
  'secrecy',
  'fear',
  'reward',
  'emotion',
  'code-ask',
  'payee-change',
] as const
export type TacticId = (typeof TACTICS)[number]

const CNIC_RE = /\b\d{5}-?\d{7}-?\d\b/g
const PHONE_RE = /(\+92|0)\s?3\d{2}[\s-]?\d{7}\b/g
const OTP_RE = /\b\d{3}\s?\d{3}\b/g

/** Masks CNIC-like numbers, Pakistani mobiles and 6-digit codes. */
export function mask(text: string): string {
  return text.replace(CNIC_RE, '[masked]').replace(PHONE_RE, '[masked]').replace(OTP_RE, '[masked]')
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  })
}

export type FallbackReason =
  | 'no_key'
  | 'rate_limited'
  | 'timeout'
  | 'model_unavailable'
  | 'auth_failed'
  | 'upstream_error'
  | 'bad_request'
  | 'offline'

/** HTTP 200 with `{ fallback: true, reason }` so the client can show why the AI is not live. */
export const fallback = (reason: FallbackReason = 'upstream_error'): Response =>
  json({ fallback: true, reason })

export interface GroqMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export type GroqResult = { text: string; model: string } | { reason: FallbackReason }
type GroqOpts = { maxTokens: number; temperature: number; json?: boolean }

/**
 * Calls Groq chat completions. Tries GROQ_API_KEY, then GROQ_API_KEY_2 (a key from a second Groq
 * account, so it has its own rate limit) if the first is rate-limited, failing or slow.
 * Returns the message text, or the reason every key failed (the first key's reason wins).
 * All attempts share one 5 s budget so the client's 6 s fallback still wins. Never logs a key.
 */
export async function callGroq(messages: GroqMessage[], opts: GroqOpts): Promise<GroqResult> {
  const keys = [process.env.GROQ_API_KEY, process.env.GROQ_API_KEY_2].filter(
    (k): k is string => !!k,
  )
  if (keys.length === 0) return { reason: 'no_key' }
  const deadline = Date.now() + SERVER_TIMEOUT_MS
  const reasons: FallbackReason[] = []
  for (const [i, key] of keys.entries()) {
    const left = deadline - Date.now()
    if (left < 500) break
    // With a backup key waiting, give the first attempt at most 3 s.
    const budget = i === 0 && keys.length > 1 ? Math.min(3000, left) : left
    const out = await callGroqOnce(key, messages, opts, budget)
    if ('text' in out) return out
    reasons.push(out.reason)
  }
  return { reason: reasons[0] ?? 'timeout' }
}

async function callGroqOnce(
  key: string,
  messages: GroqMessage[],
  opts: GroqOpts,
  timeoutMs: number,
): Promise<GroqResult> {
  // A configured GROQ_MODEL wins, but if Groq says it doesn't exist we retry with the default.
  const models = [...new Set([process.env.GROQ_MODEL?.trim(), DEFAULT_MODEL].filter((m): m is string => !!m))]
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    for (const model of models) {
      const res = await fetch(GROQ_URL, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          messages,
          max_completion_tokens: opts.maxTokens,
          temperature: opts.temperature,
          // gpt-oss models reason first; keep that short so the reply fits the cap and stays fast.
          ...(model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {}),
          ...(opts.json ? { response_format: { type: 'json_object' } } : {}),
        }),
      })
      if (res.status === 404 || res.status === 400) continue // unknown or unsupported model: try the next
      if (res.status === 401 || res.status === 403) return { reason: 'auth_failed' }
      if (res.status === 429) return { reason: 'rate_limited' }
      if (!res.ok) return { reason: 'upstream_error' }
      const data = (await res.json()) as { choices?: { message?: { content?: unknown } }[] }
      const content = data.choices?.[0]?.message?.content
      return typeof content === 'string' && content.trim()
        ? { text: content.trim(), model }
        : { reason: 'upstream_error' }
    }
    return { reason: 'model_unavailable' }
  } catch (err) {
    const aborted = err instanceof Error && (err.name === 'AbortError' || err.name === 'TimeoutError')
    return { reason: aborted ? 'timeout' : 'upstream_error' }
  } finally {
    clearTimeout(timer)
  }
}

export async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await req.json()
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : null
  } catch {
    return null
  }
}
