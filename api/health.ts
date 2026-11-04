import { DEFAULT_MODEL, callGroq, json } from './_shared.js'

/** GET /api/health: one tiny Groq call so the app can show whether the live AI works. */
export async function GET(): Promise<Response> {
  const t0 = Date.now()
  const res = await callGroq([{ role: 'user', content: 'Reply with the word ok.' }], {
    // gpt-oss reasons before answering; 5 tokens left the reply empty and read as an error.
    maxTokens: 64,
    temperature: 0,
  })
  if ('reason' in res) return json({ ai: 'offline', reason: res.reason })
  return json({ ai: 'online', model: res.model || DEFAULT_MODEL, ms: Date.now() - t0 })
}
