import type { Script } from './types'

export type CueBand = 'few' | 'some' | 'many'
export type PremiseBand = 'weak' | 'medium' | 'strong'
export type Rating = 'least difficult' | 'moderately difficult' | 'very difficult'

/**
 * Adapted from NIST TN 2276 (Phish Scale). Designed for email; we apply it to calls and chats.
 * Few cues + strong premise = very difficult to spot. Many cues + weak premise = least difficult.
 */
export function phishScale(script: Script) {
  const cues = script.cues.length
  const cueBand: CueBand = cues <= 8 ? 'few' : cues <= 14 ? 'some' : 'many'
  const p = script.premiseScore
  const premise: PremiseBand = p <= 10 ? 'weak' : p <= 17 ? 'medium' : 'strong'

  let rating: Rating
  if (premise === 'strong') rating = cueBand === 'many' ? 'moderately difficult' : 'very difficult'
  else if (premise === 'medium')
    rating = cueBand === 'few' ? 'very difficult' : 'moderately difficult'
  else rating = cueBand === 'few' ? 'moderately difficult' : 'least difficult'

  return { cues, cueBand, premise, rating }
}
