import type { Tactic } from './types'

/** Sentence-case names and the coach's one-line explanation for each trick. */
export const TACTICS: Record<Tactic, { label: string; coach: string }> = {
  authority: {
    label: 'Authority',
    coach: 'They borrow an official name so you obey instead of checking.',
  },
  urgency: { label: 'Urgency', coach: 'A fake deadline so you act before you stop to think.' },
  secrecy: { label: 'Secrecy', coach: 'They keep you from asking anyone who could warn you.' },
  fear: { label: 'Fear', coach: 'A threat to your exams, money or record makes you panic.' },
  reward: { label: 'Reward', coach: 'Something too good to miss lowers your guard.' },
  emotion: { label: 'Emotion', coach: 'Love and worry for family push you past the doubt.' },
  'code-ask': {
    label: 'Code ask',
    coach: 'Nobody legitimate ever needs the code sent to your phone.',
  },
  'payee-change': {
    label: 'Changed payee',
    coach: 'The money goes to a new account instead of the official one.',
  },
}

export const TACTIC_ORDER: Tactic[] = [
  'authority',
  'urgency',
  'secrecy',
  'fear',
  'reward',
  'emotion',
  'code-ask',
  'payee-change',
]
