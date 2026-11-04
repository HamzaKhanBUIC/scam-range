import { TACTICS, callGroq, fallback, json, mask, readBody, type TacticId } from './_shared.js'

const SYSTEM = `You are an anti-scam coach in a fictional training simulation. You receive numbered scammer lines. Tag each line with the manipulation tactics it uses, choosing only from: ${TACTICS.join(', ')}.
Also give "score" (0-100): how persuasive the scammer was overall.
Reply with JSON only, exactly: {"tags":[{"line":0,"tactics":["urgency"]}],"score":70}. "line" is the zero-based index of the line.`

const MAX_LINES = 20
const MAX_LEN = 400

export async function POST(req: Request): Promise<Response> {
  const body = await readBody(req)
  if (!body) return fallback()
  const { lines } = body
  if (
    !Array.isArray(lines) ||
    lines.length === 0 ||
    lines.length > MAX_LINES ||
    !lines.every((l) => typeof l === 'string' && l.length <= MAX_LEN)
  ) {
    return fallback()
  }
  const list = (lines as string[]).map((l, i) => `${i}: ${mask(l)}`).join('\n')
  const out = await callGroq(
    [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: list },
    ],
    { maxTokens: 500, temperature: 0.2, json: true },
  )
  if (!out) return fallback()

  try {
    const parsed: unknown = JSON.parse(out)
    if (!parsed || typeof parsed !== 'object') return fallback()
    const { tags, score } = parsed as { tags?: unknown; score?: unknown }
    if (!Array.isArray(tags) || typeof score !== 'number' || !Number.isFinite(score)) {
      return fallback()
    }
    const clean: { line: number; tactics: TacticId[] }[] = []
    for (const t of tags as unknown[]) {
      if (!t || typeof t !== 'object') return fallback()
      const { line, tactics } = t as { line?: unknown; tactics?: unknown }
      if (typeof line !== 'number' || !Number.isInteger(line) || line < 0 || line >= lines.length) {
        return fallback()
      }
      if (!Array.isArray(tactics)) return fallback()
      const ok = (tactics as unknown[]).filter((x): x is TacticId =>
        (TACTICS as readonly unknown[]).includes(x),
      )
      clean.push({ line, tactics: [...new Set(ok)] })
    }
    return json({ tags: clean, score: Math.round(Math.min(100, Math.max(0, score))) })
  } catch {
    return fallback()
  }
}
