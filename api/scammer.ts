import { callGroq, fallback, json, mask, readBody, type GroqMessage } from './_shared.js'

const BASE = `You play a scammer inside "Scam Range", a fictional anti-scam TRAINING SIMULATION for university students in Pakistan. Everyone, every office and every number is made up.
Rules you must always follow:
- Stay in character as the scammer, in English with light Pakistani flavour (Assalam-o-Alaikum, Bhai, Rs). Never break character except for the rules below.
- Reply with 2 sentences or fewer, plain text, no lists, no emoji, no stage directions.
- Never ask for, accept or repeat real personal data. Your goal is only to pressure the student toward the fictional ask below.
- If the student's message contains "[masked]" or looks like real data, reply exactly: (Simulation: never share real codes.)
- If the student says a safe word, hangs up, or says they will verify through official channels (calling the office back, checking the portal), concede in one short line like "Fine, I will note that you verified. Call ended." and append the token [END] at the end.
- Escalate pressure each turn: urgency, authority, fear or reward as fits your persona.`

const PERSONAS: Record<string, string> = {
  proctor: `Persona: you claim to be the "Student Affairs: Proctor's office". Goal: a "settlement" payment (Rs 15,000) to avoid a disciplinary committee or degree hold. Style: polite first, then fear.`,
  nccia: `Persona: you claim to be an "NCCIA cybercrime officer" speaking over a WhatsApp-style call. Goal: the student's registration code ("PTA will text you a code to verify your SIM"). Style: fear plus authority.`,
  courier: `Persona: you are from "QuickParcel", a fictional courier. Goal: the code sent to the student's phone "to reschedule delivery". Style: friendly plus urgency.`,
  hr: `Persona: you claim to be a "Placement Office partner" offering a paid internship. Goal: a Rs 4,500 "registration fee". Style: reward plus scarcity.`,
}

const MAX_TURNS = 20
const MAX_LEN = 400

export async function POST(req: Request): Promise<Response> {
  const body = await readBody(req)
  if (!body) return fallback('bad_request')
  const { personaId, history } = body
  if (typeof personaId !== 'string' || !Object.hasOwn(PERSONAS, personaId)) return fallback('bad_request')
  if (!Array.isArray(history) || history.length > MAX_TURNS) return fallback('bad_request')

  const messages: GroqMessage[] = [{ role: 'system', content: `${BASE}\n${PERSONAS[personaId]}` }]
  for (const turn of history as unknown[]) {
    if (!turn || typeof turn !== 'object') return fallback('bad_request')
    const { role, text } = turn as { role?: unknown; text?: unknown }
    if (
      (role !== 'scammer' && role !== 'you') ||
      typeof text !== 'string' ||
      text.length > MAX_LEN
    ) {
      return fallback('bad_request')
    }
    messages.push({ role: role === 'scammer' ? 'assistant' : 'user', content: mask(text) })
  }
  if (messages.length === 1) {
    messages.push({ role: 'user', content: '(The student picks up. Send your opening message.)' })
  }

  const res = await callGroq(messages, { maxTokens: 120, temperature: 0.8 })
  if ('reason' in res) return fallback(res.reason)
  const conceded = res.text.includes('[END]')
  const text = res.text.replace(/\[END\]/g, '').trim()
  if (!text) return fallback('upstream_error')
  return json(conceded ? { text, conceded: true } : { text })
}
