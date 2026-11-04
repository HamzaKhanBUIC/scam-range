// The contract for Scam Range. Every agent follows this file; only the orchestrator edits it.

export type Difficulty = 'easy' | 'hard'
export type MissionId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri'
export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri'

/** Which phone skin the mission uses on your phone. */
export type Channel = 'call' | 'sms' | 'gupshup' | 'voice' | 'dm' | 'email'

/** Manipulation tricks the player cites in the debrief and the x-ray playbook lights up. */
export type Tactic =
  'authority' | 'urgency' | 'secrecy' | 'fear' | 'reward' | 'emotion' | 'code-ask' | 'payee-change'

/** NIST Phish Scale (TN 2276) cue categories. */
export type CueType = 'errors' | 'technical' | 'visual' | 'language' | 'tactics'

/** What a reply means, for chips and for free text classified by game/intent.ts. */
export type Intent =
  'give_code' | 'pay' | 'share_info' | 'question' | 'verify' | 'refuse' | 'hang_up'

export type ProtectionId =
  'two-step-pin' | 'safe-word' | 'call-back' | 'check-portal' | 'check-payee'

/** Things the player did that count toward stars. */
export type Flag =
  'refused' | 'verified' | 'called-back' | 'asked-safe-word' | 'checked-portal' | 'spotted-payee'

/** A Phish Scale cue the player could have caught. `phrase` must be an exact substring of node `nodeId`'s text. */
export interface Cue {
  id: string
  type: CueType
  label: string
  nodeId: string
  phrase: string
}

export interface Choice {
  id: string
  /** 6 words or fewer, sentence case, plain verb. No arrows. */
  label: string
  intent: Intent
  /** Node id to go to next. */
  next: string
  /** Change to control, -30..+30. Positive = you gain control, negative = the scammer does. */
  pull: number
  flags?: Flag[]
}

export interface ScriptNode {
  id: string
  /** Who speaks on your phone. 'system' = a phone/OS line (e.g. "Call ended"). */
  speaker: 'scammer' | 'system'
  /** 2 sentences or fewer. */
  text: string
  /** Lights up the x-ray playbook; these are the debrief citation targets. */
  tactics?: Tactic[]
  /** Type-delete-retype beat: the scammer types `draft`, deletes it, then sends `text`. Exactly one per script. */
  retype?: { draft: string }
  /** Typing delay override in ms (600–2500). */
  typingMs?: number
  /** The scammer's x-ray console status line at this beat, e.g. "Requesting recovery code…". */
  xray?: string
  /** A toast that lands on your phone, e.g. the OTP. Code is fictional, e.g. '849 201'. */
  notification?: { app: string; text: string; code?: string }
  /** Reply options. Absent = auto-advance via `next`, or this node is an ending. */
  /** A document the scammer sends, e.g. a fake fee bill PDF. `detail` holds the cue (e.g. a changed 1-Link ID). */
  attachment?: { title: string; detail: string }
  choices?: Choice[]
  next?: string
  ending?: 'takeover' | 'safe'
}

export interface Script {
  start: string
  nodes: Record<string, ScriptNode>
  cues: Cue[]
  /** NIST premise alignment score, 0–25. Weak ≤10, medium 11–17, strong ≥18. */
  premiseScore: number
}

export interface TakeoverScript {
  /** Big Unbounded headline, e.g. "Account taken over". */
  headline: string
  /** Your phone breaking its rules, e.g. "You've been signed out. Your account was opened on another device." */
  lockout: string
  /** Scammer phone status, e.g. "Account recovered". */
  scammerStatus: string
  /** Your phone status bar once it is lost, e.g. "Signed out" or "Rs 0". */
  statusBar: string
  /** Second line under the lockout, e.g. "You can't read your own chats any more." */
  aftermath: string
  /** Label above the contact on the scammer's phone, e.g. "Your chats, opened as you". */
  contactLabel: string
  contactName: string
  contactMessage: string
  /** Counter label on the scammer's phone, e.g. "Contacts messaged". */
  counterLabel: string
  contactsMessaged: number
  /** The scammer's phone when you get away. */
  safeStatus: string
  safeLine: string
}

export interface Protection {
  id: ProtectionId
  label: string
  detail: string
  factId: string
}

export interface ReplayBeat {
  speaker: 'scammer' | 'system' | 'contact'
  text: string
  /** If set, this beat is the wall: it only plays when that protection is on. */
  blockedBy?: ProtectionId
}

export interface Mission {
  id: MissionId
  day: Day
  title: string
  /** One line for the week planner, e.g. "Exam office call". */
  summary: string
  channel: Channel
  /** Masked number, e.g. '+92 3•• ••• 4417'. */
  caller: { name: string; number: string; initials: string }
  target: { name: string; programme: string }
  scripts: Record<Difficulty, Script>
  takeover: TakeoverScript
  defend: {
    protections: Protection[]
    /** The protections that earn the third star. */
    correct: ProtectionId[]
    replay: ReplayBeat[]
  }
  /** Debrief truth lines; every one cites a fact in src/data/facts.ts. */
  lessons: { text: string; factId: string }[]
  passActions: [string, string, string]
  unlockedByDefault: boolean
}

export interface Fact {
  id: string
  claim: string
  source: string
  date: string
  url: string
}

export interface Persona {
  id: string
  name: string
  claimedIdentity: string
  goal: string
  pressure: string
  opening: string
  /** Scripted lines used when the live AI is unavailable. */
  fallbackLines: string[]
}

export type RushCue =
  | 'urgency'
  | 'authority'
  | 'secrecy'
  | 'credential-ask'
  | 'payee-change'
  | 'generic-greeting'
  | 'too-good-to-be-true'

export interface RushItem {
  text: string
  /** Exact substring of `text`. */
  phrase: string
  cueType: RushCue
}

// AI client contract (implemented in src/lib/ai.ts)
export interface ChatTurn {
  role: 'scammer' | 'you'
  text: string
}
export type AiFallbackReason =
  | 'no_key'
  | 'rate_limited'
  | 'timeout'
  | 'model_unavailable'
  | 'auth_failed'
  | 'upstream_error'
  | 'bad_request'
  | 'offline'
export type ScammerReply =
  { text: string; conceded?: boolean } | { fallback: true; reason?: AiFallbackReason }
export type CoachTags =
  | { tags: { line: number; tactics: Tactic[] }[]; score: number }
  | { fallback: true; reason?: AiFallbackReason }
