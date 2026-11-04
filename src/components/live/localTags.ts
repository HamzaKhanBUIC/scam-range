import type { Tactic } from '@/game/types'

const RULES: [Tactic, RegExp][] = [
  [
    'urgency',
    /\b(urgent|today|tonight|tomorrow|minutes?|now|quickly|last chance|final|closes?|fast|deadline|before)\b/i,
  ],
  [
    'authority',
    /\b(office|officer|inspector|NCCIA|PTA|AU|committee|proctor|placement|department|legal|recorded|warrant|system)\b/i,
  ],
  [
    'secrecy',
    /\b(don'?t tell|do not (tell|discuss)|keep (this|it)|quietly|not supposed to know|to yourself)\b/i,
  ],
  [
    'fear',
    /\b(case|warrant|blocked|hold|notice|serious|refuse|worse|cancelled|charged|scholarship|escalate|investigation)\b/i,
  ],
  [
    'reward',
    /\b(won|selected|shortlisted|congratulations|stipend|paid|refund|seat|offer|favour)\b/i,
  ],
  ['emotion', /\b(parents|worry|help you|trying to help|innocent|favour)\b/i],
  ['code-ask', /\b(code|OTP|PIN|read (it|me)|verification)\b/i],
  [
    'payee-change',
    /\b(personal account|my account|new account|different account|maintenance|send (it|the)|transfer)\b/i,
  ],
]

/** Offline fallback for the coach: tags one scammer line by keyword. */
export function tagLine(text: string): Tactic[] {
  const found: Tactic[] = []
  for (const [tactic, re] of RULES) if (re.test(text)) found.push(tactic)
  return found
}
