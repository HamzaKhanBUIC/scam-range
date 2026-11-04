import type { Choice, Intent, ScriptNode } from './types'

const CODE_RE = /\b\d{3}\s?\d{3}\b/
const CNIC_RE = /\b\d{5}-?\d{7}-?\d\b/g
const PHONE_RE = /(\+92|0)\s?3\d{2}[\s-]?\d{7}\b/g
const OTP_RE = /\b\d{3}\s?\d{3}\b/g

/** Masks anything that looks like a CNIC, a Pakistani mobile number or a 6-digit code. */
export function mask(text: string): string {
  return text.replace(CNIC_RE, '[masked]').replace(PHONE_RE, '[masked]').replace(OTP_RE, '[masked]')
}

const RULES: [Intent, RegExp][] = [
  ['hang_up', /\b(hang ?up|bye|end (the )?call|block|stop calling|not interested)\b/i],
  [
    'verify',
    /\b(call (you|him|them|bhai|au|back)|official|verify|check|portal|safe ?word|confirm|helpline|office number)\b/i,
  ],
  ['refuse', /\b(no|nope|won'?t|will not|not sharing|never|refuse|don'?t)\b/i],
  ['give_code', /\b(code is|the code|otp|here it is|it'?s \d)/i],
  ['pay', /\b(pay|send|transfer|sending|rs\.?\s?\d|rupees)\b/i],
  ['share_info', /\b(cnic|my number|password|pin is|email is|roll number)\b/i],
  ['question', /\b(who|why|what|which|how|name|where)\b|\?/i],
]

export function classify(text: string): Intent {
  if (CODE_RE.test(text)) return 'give_code'
  for (const [intent, re] of RULES) if (re.test(text)) return intent
  return 'question'
}

/** Maps free text onto one of the node's choices. */
export function choiceForText(node: ScriptNode, text: string): Choice | undefined {
  const choices = node.choices ?? []
  const intent = classify(text)
  const groups: Record<Intent, Intent[]> = {
    give_code: ['give_code', 'pay', 'share_info'],
    pay: ['pay', 'give_code', 'share_info'],
    share_info: ['share_info', 'give_code', 'pay'],
    hang_up: ['hang_up', 'verify', 'refuse'],
    verify: ['verify', 'hang_up', 'refuse'],
    refuse: ['refuse', 'hang_up', 'verify'],
    question: ['question', 'refuse', 'verify'],
  }
  for (const i of groups[intent]) {
    const hit = choices.find((c) => c.intent === i)
    if (hit) return hit
  }
  return choices.find((c) => c.pull >= 0) ?? choices[0]
}
