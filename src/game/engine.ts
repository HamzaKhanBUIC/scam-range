import { missions } from '@/data/missions'
import { choiceForText, mask } from './intent'
import type {
  Difficulty,
  Flag,
  Mission,
  MissionId,
  ProtectionId,
  Script,
  ScriptNode,
  Tactic,
} from './types'

export type Phase = 'brief' | 'lock' | 'play' | 'outcome' | 'debrief' | 'defend' | 'replay' | 'pass'
export const PHASES: Phase[] = [
  'brief',
  'lock',
  'play',
  'outcome',
  'debrief',
  'defend',
  'replay',
  'pass',
]

export interface Line {
  id: string
  from: 'scammer' | 'you' | 'system'
  text: string
  nodeId?: string
  tactics?: Tactic[]
}

export interface GameState {
  phase: Phase
  furthest: number
  missionId: MissionId
  difficulty: Difficulty
  /** Last delivered node. */
  nodeId: string | null
  /** Next node the scammer is "typing". */
  queued: string | null
  transcript: Line[]
  control: number
  flags: Flag[]
  outcome: 'takeover' | 'safe' | null
  notification: ScriptNode['notification'] | null
  lit: Tactic[]
  citations: Record<string, Tactic>
  miss: { lineId: string; tactic: Tactic; at: number } | null
  protections: ProtectionId[]
  safeWord: string
  replayWon: boolean | null
}

export type Action =
  | { type: 'START'; missionId: MissionId; difficulty: Difficulty }
  | { type: 'SET_DIFFICULTY'; difficulty: Difficulty }
  | { type: 'ANSWER' }
  | { type: 'DELIVER'; nodeId: string }
  | { type: 'CHOOSE'; choiceId: string }
  | { type: 'FREE_TEXT'; text: string }
  | { type: 'DISMISS_NOTIFICATION' }
  | { type: 'CITE'; lineId: string; tactic: Tactic }
  | { type: 'TOGGLE_PROTECTION'; id: ProtectionId }
  | { type: 'SET_SAFE_WORD'; value: string }
  | { type: 'START_REPLAY' }
  | { type: 'REPLAY_DONE'; won: boolean }
  | { type: 'GO'; phase: Phase }
  | { type: 'ADVANCE'; phase: Phase }
  | { type: 'RESET' }

export function getMission(id: MissionId): Mission {
  return missions.find((m) => m.id === id) ?? missions[0]
}
export function getScript(s: Pick<GameState, 'missionId' | 'difficulty'>): Script {
  return getMission(s.missionId).scripts[s.difficulty]
}

export function initialState(difficulty: Difficulty = 'hard'): GameState {
  return {
    phase: 'brief',
    furthest: 0,
    missionId: missions[0]?.id ?? 'mon',
    difficulty,
    nodeId: null,
    queued: null,
    transcript: [],
    control: 50,
    flags: [],
    outcome: null,
    notification: null,
    lit: [],
    citations: {},
    miss: null,
    protections: [],
    safeWord: '',
    replayWon: null,
  }
}

const clamp = (n: number) => Math.max(0, Math.min(100, n))
const goTo = (s: GameState, phase: Phase): GameState => ({
  ...s,
  phase,
  furthest: Math.max(s.furthest, PHASES.indexOf(phase)),
})

/** Scammer lines the player can cite in the debrief. */
export function citable(s: GameState): Line[] {
  return s.transcript.filter((l) => l.from === 'scammer' && (l.tactics?.length ?? 0) > 0)
}

export function stars(s: GameState) {
  const m = getMission(s.missionId)
  const lines = citable(s)
  const survived = s.outcome === 'safe' || s.replayWon === true
  const spotted = lines.length > 0 && lines.every((l) => s.citations[l.id])
  const protectedRight = m.defend.correct.every((p) => s.protections.includes(p))
  return {
    survived,
    spotted,
    protectedRight,
    count: [survived, spotted, protectedRight].filter(Boolean).length,
  }
}

function choose(s: GameState, choiceId: string, typed?: string): GameState {
  const node = s.nodeId ? getScript(s).nodes[s.nodeId] : undefined
  const choice = node?.choices?.find((c) => c.id === choiceId)
  if (!node || !choice || s.queued) return s
  return {
    ...s,
    transcript: [
      ...s.transcript,
      { id: `you-${s.transcript.length}`, from: 'you', text: typed ? mask(typed) : choice.label },
    ],
    control: clamp(s.control + choice.pull),
    flags: [...new Set([...s.flags, ...(choice.flags ?? [])])],
    queued: choice.next,
  }
}

export function reducer(s: GameState, a: Action): GameState {
  switch (a.type) {
    case 'START':
      return goTo(
        {
          ...initialState(a.difficulty),
          missionId: a.missionId,
          queued: getMission(a.missionId).scripts[a.difficulty].start,
        },
        'lock',
      )
    case 'SET_DIFFICULTY':
      return { ...s, difficulty: a.difficulty }
    case 'ANSWER':
      return s.phase === 'lock' ? goTo(s, 'play') : s
    case 'DELIVER': {
      if (s.queued !== a.nodeId) return s
      const node = getScript(s).nodes[a.nodeId]
      if (!node) return s
      const line: Line = {
        id: `${node.speaker}-${s.transcript.length}`,
        from: node.speaker,
        text: node.text,
        nodeId: node.id,
        tactics: node.tactics,
      }
      const next: GameState = {
        ...s,
        nodeId: node.id,
        queued: !node.choices?.length && !node.ending ? (node.next ?? null) : null,
        transcript: [...s.transcript, line],
        notification: node.notification ?? s.notification,
        lit: [...new Set([...s.lit, ...(node.tactics ?? [])])],
      }
      if (node.ending) {
        return goTo(
          { ...next, outcome: node.ending, control: node.ending === 'safe' ? 100 : 0 },
          'outcome',
        )
      }
      return next
    }
    case 'CHOOSE':
      return choose(s, a.choiceId)
    case 'FREE_TEXT': {
      const node = s.nodeId ? getScript(s).nodes[s.nodeId] : undefined
      const text = a.text.trim()
      if (!node || !text) return s
      const choice = choiceForText(node, text)
      return choice ? choose(s, choice.id, text) : s
    }
    case 'DISMISS_NOTIFICATION':
      return { ...s, notification: null }
    case 'CITE': {
      const line = s.transcript.find((l) => l.id === a.lineId)
      if (!line || s.citations[a.lineId]) return s
      if (line.tactics?.includes(a.tactic)) {
        return { ...s, citations: { ...s.citations, [a.lineId]: a.tactic }, miss: null }
      }
      return { ...s, miss: { lineId: a.lineId, tactic: a.tactic, at: Date.now() } }
    }
    case 'TOGGLE_PROTECTION': {
      const on = s.protections.includes(a.id)
      return {
        ...s,
        protections: on ? s.protections.filter((p) => p !== a.id) : [...s.protections, a.id],
      }
    }
    case 'SET_SAFE_WORD':
      return { ...s, safeWord: a.value.slice(0, 24) }
    case 'START_REPLAY':
      return goTo({ ...s, replayWon: null, control: 0 }, 'replay')
    case 'REPLAY_DONE':
      return { ...s, replayWon: a.won, control: a.won ? 100 : 0 }
    case 'GO': {
      const i = PHASES.indexOf(a.phase)
      if (i > s.furthest) return s
      // Going back into the conversation restarts the mission cleanly.
      if (a.phase === 'lock' || a.phase === 'play')
        return reducer(s, { type: 'START', missionId: s.missionId, difficulty: s.difficulty })
      if (a.phase === 'brief') return { ...initialState(s.difficulty), missionId: s.missionId }
      return { ...s, phase: a.phase }
    }
    case 'ADVANCE':
      return goTo(s, a.phase)
    case 'RESET':
      return { ...initialState(s.difficulty), missionId: s.missionId }
  }
}
