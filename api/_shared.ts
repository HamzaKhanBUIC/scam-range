// Shared helpers for the serverless functions. Underscore prefix: not deployed as a route.

export const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
export const DEFAULT_MODEL = 'llama-3.1-8b-instant'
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

export const fallback = (): Response => json({ fallback: true })

export interface GroqMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

/**
 * Calls Groq chat completions. Tries GROQ_API_KEY, then GROQ_API_KEY_2 (a key from a second Groq
 * account, so it has its own rate limit) if the first is rate-limited, failing or slow.
 * Returns the message content, or null when every key fails. All attempts share one 5 s budget
 * so the client's 6 s fallback still wins. Never logs a key.
 */
export async function callGroq(
  messages: GroqMessage[],
  opts: { maxTokens: number; temperature: number; json?: boolean },
): Promise<string | null> {
  const keys = [process.env.GROQ_API_KEY, process.env.GROQ_API_KEY_2].filter(
    (k): k is string => !!k,
  )
  const deadline = Date.now() + SERVER_TIMEOUT_MS
  for (const [i, key] of keys.entries()) {
    const left = deadline - Date.now()
    if (left < 500) break
    // With a backup key waiting, give the first attempt at most 3 s.
    const budget = i === 0 && keys.length > 1 ? Math.min(3000, left) : left
    const out = await callGroqOnce(key, messages, opts, budget)
    if (out) return out
  }
  return null
}

async function callGroqOnce(
  key: string,
  messages: GroqMessage[],
  opts: { maxTokens: number; temperature: number; json?: boolean },
  timeoutMs: number,
): Promise<string | null> {
  const model = process.env.GROQ_MODEL || DEFAULT_MODEL
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages,
        max_completion_tokens: opts.maxTokens,
        temperature: opts.temperature,
        ...(opts.json ? { response_format: { type: 'json_object' } } : {}),
      }),
    })
    if (!res.ok) return null
    const data = (await res.json()) as { choices?: { message?: { content?: unknown } }[] }
    const content = data.choices?.[0]?.message?.content
    return typeof content === 'string' && content.trim() ? content.trim() : null
  } catch {
    return null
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
