# PLAN: Scam Range: Code Mat Do (CSAW 2026)

## Context

The CSAW 2026 hackathon started at 11:30, with about 2 h to build (Rule 3: everything is built now). The repo `hackathon-app` holds only a template: Vite 8, React 19, TS 7, Tailwind 4, shadcn (Base UI), motion, qrcode.react, modern-screenshot, and the three fonts. Git history was reset and pushed to `github.com/HamzaKhanBUIC/scam-range`.

**Product:** a browser game in which AU students meet a scammer before a real one reaches them. Two CSS phones sit side by side: yours (light, left) and the scammer's x-ray phone (dark, right). A tug-of-war divider between them shows who controls the conversation.

- Play the scam: give in and you watch the takeover; refuse and you keep control.
- Debrief: find the tricks yourself, with a NIST Phish Scale rating.
- Defend replay: switch on protections and watch the scammer hit a wall.
- Pass card: 3 actions plus NCCIA 1799.

**Lesson:** _Scammers don't hack phones, they hack people. Spot the tricks, never give the code._

**Inputs:** docs in `C:\Users\Work\Desktop\Claude Laptop Setup\` (WALKTHROUGH, ORCHESTRATION, IDEAS, GAME_BIBLE, DESIGN_SYSTEM, SHOWTIME). All six have been read.

**Decided (no re-litigating):** Direction A "Daylight vs Darkness", English with light Pakistani flavour, Groq for live AI, scripted mode must be a complete game offline.

## Scope (cut from the bottom)

| Priority | Piece                                                                                                                                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Must     | Engine + stage shell, Mon (Examination call), Tue (Finance on GupShup), Thu (Bhai voice note), each Easy and Hard; debrief + Phish Scale; defend replay; pass card PNG; mission map; Judge QR; sources sheet |
| Should   | Live Scammer mode (Groq, scripted fallback) + coach tags; Wed (Financial Aid)                                                                                                                                |
| Stretch  | Fri boss (datesheet AitM); Red Flag Rush                                                                                                                                                                     |

**Checkpoints, announced in chat:**

- **0:40:** if Mon isn't playable end to end, switch to the emergency plan (ORCHESTRATION §3b).
- **1:20:** cut whatever isn't finished.
- **1:40:** feature freeze.

New ideas go to the "Later" list at the bottom, not into the build.

## Design record (goes into PLAN.md and `src/index.css`)

- **Fonts:**
  - **Unbounded:** big moments only (title, mission names, "Account taken over", stars).
  - **Instrument Sans:** all UI and chat.
  - **JetBrains Mono:** codes, numbers and the x-ray console.
  - Remove the template's Geist import.
- **Tokens** on `:root`: `--stage #EEF1F6`, `--paper #FFF`, `--ink #121A33`, `--ink-2 #4A5573`, `--you #2B44FF`, `--night #0F1222`, `--night-ink #E8EAF2`, `--scam #FF4D3D`, `--caution #FFC233`, `--secure #0FA37F`.
  - Mapped onto the shadcn variables: primary = `--you`, background = `--stage`, ring = `--you`.
  - Radius tokens: phone 44/34, bubble 18 with a 6 px tail, button 12.
- **Motion:**
  - Press `scale(0.97)`.
  - Bubbles: spring `bounce: 0`, `visualDuration: 0.2`.
  - Typing delays 0.6–2.5 s, plus one type-delete-retype per mission.
  - The meter moves about 400 ms after your reply lands.
  - Divider: spring with bounce 0.15 only on big swings.
  - `MotionConfig reducedMotion="user"`. Transform and opacity only.
- **Projector:** chat ≥ 17 px, key status ≥ about 4 vh, 2 px strokes, colour always paired with a label or icon.
- **Banned:** DESIGN_SYSTEM §6. That means no glass, no gradients, no ALL-CAPS, no stock Card/Badge look, no emoji, no "→" on buttons.
- **Step 0 of the build:** run the `frontend-design` skill to confirm the tokens (not re-derive them).

## Screens (WALKTHROUGH order)

1. **Mission map:** a week planner, Mon–Fri, with a Fresher/Senior toggle, best stars per day (localStorage), and "Play Monday". Locked days are disabled with a reason.
2. **Lock screen:**
   - Left: 11:42, an incoming-call notification, slide (or press) to answer.
   - Right: "Dialing target: Ayesha R. · BS Cyber Security", ringing, and the spoofed caller ID.
3. **Play:**
   - Skins: CallScreen (Mon, Wed), ChatScreen (`gupshup` Tue, `voice` note Thu, `sms`, `email`).
   - Reply chips plus free text. Hovering or focusing a chip shows the Reigns impact dot.
   - The OTP arrives as a NotificationToast.
   - The x-ray phone shows the target queue, the playbook lighting up, and the next message (typing…).
4. **Outcome:**
   - Takeover: a skippable sequence of about 1.2 s (status bar break, avatar `layoutId` flight, dark sweep, Unbounded headline, message to Ammi, "Contacts messaged" counter).
   - Or safe: "Call ended", daylight fills, "You kept control".
5. **Debrief:**
   - Transcript lines on the left, tactic stamps on the right. Click a line, then a trick; a correct pair locks.
   - Phish Scale band, the coach's one-liner per trick, and a Sources button.
6. **Defend:** switches (2-step PIN, family safe word with a text input, call back on the official number, check the portal or payee per mission). "Replay" runs the same lines, which are blocked; daylight pushes back.
7. **Pass:** wallet card with name, Fresher/Senior, stars, 3 actions and "Scammed? Call NCCIA 1799". Buttons: Save image (PNG), Next mission, Play on your phone.

- **Always visible:**
  - TopBar: wordmark, stepper (Brief, Play, Outcome, Debrief, Defend, Pass) with jump and reset, Judge QR sheet, mute.
  - Footer: "Fictional simulation. Everyone and everything here is made up."
- **Mobile (375 px):**
  - Your phone fills the screen, the divider becomes a thin top bar, and "See the scammer's screen" is a bottom Sheet.
  - Tap targets ≥ 44 px. Page grids use `grid-cols-1`.

## State machine (`src/game/engine.ts`, one `useReducer`)

`map → lock → play → outcome(takeover|safe) → debrief → defend → replay → pass`

The state holds:

- `mission`, `difficulty`, `phase`, `nodeId`, `transcript[]`
- `control` (0–100, starts at 50; 0 = the scammer owns it)
- `pending` (scammer typing), `outcome`, `flags`
- `citations` (lineId → tactic), `protections[]`, `safeWord`
- `stars` (derived), `muted`

Actions: `OPEN_MAP`, `START(missionId, difficulty)`, `ANSWER`, `DELIVER(nodeId)`, `CHOOSE(choiceId)`, `FREE_TEXT(text)`, `SKIP_SEQUENCE`, `CITE(lineId, tactic)`, `TOGGLE_PROTECTION`, `SET_SAFE_WORD`, `START_REPLAY`, `REPLAY_DONE`, `GO(phase)` (stepper jump), `RESET`.

**Timing lives outside the reducer** in `useScammerPacing` (typing delay, retype beat, the 400 ms meter lag), so the reducer stays pure and the Skip and Reset actions are trivial.

**Stars:**

- ★ kept control, or defeated the scammer in the replay.
- ★★ found every trick in the debrief.
- ★★★ chose the mission's correct protections.

Best stars per mission and difficulty go to localStorage, wrapped in try/catch.

`intent.ts` uses keyword rules to turn free text into an intent (`give_code | pay | share_info | question | verify | refuse | hang_up`). Then:

- It picks the current node's choice with that intent.
- If there is none, it picks the node's `question` choice.
- A 6-digit number counts as `give_code`; it is masked in the transcript.

`phishScale.ts`:

- Cues: 1–8 is few, 9–14 some, 15+ many.
- Premise: ≤10 weak, 11–17 medium, ≥18 strong.
- The combination gives "least / moderately / very difficult" (a simplified TN 2276 matrix, labelled as an adaptation).

## Types contract (`src/game/types.ts`, written FIRST; agents never edit it)

```ts
export type Difficulty = "easy" | "hard";
export type MissionId = "mon" | "tue" | "wed" | "thu" | "fri";
export type Channel = "call" | "sms" | "gupshup" | "voice" | "dm" | "email";
export type Tactic =
  | "authority"
  | "urgency"
  | "secrecy"
  | "fear"
  | "reward"
  | "emotion"
  | "code-ask"
  | "payee-change";
export type CueType =
  "errors" | "technical" | "visual" | "language" | "tactics"; // NIST's 5 cue types
export type Intent =
  | "give_code"
  | "pay"
  | "share_info"
  | "question"
  | "verify"
  | "refuse"
  | "hang_up";
export type ProtectionId =
  "two-step-pin" | "safe-word" | "call-back" | "check-portal" | "check-payee";
export type Flag =
  | "refused"
  | "verified"
  | "called-back"
  | "asked-safe-word"
  | "checked-portal"
  | "spotted-payee";

export interface Cue {
  id: string;
  type: CueType;
  label: string;
  nodeId: string;
  phrase: string;
} // phrase = exact substring of that node's text
export interface Choice {
  id: string;
  label: string; // ≤ 6 words, plain verb
  intent: Intent;
  next: string;
  pull: number; // −30..+30 change to control; + = you gain control
  flags?: Flag[];
}
export interface ScriptNode {
  id: string;
  speaker: "scammer" | "system"; // what lands on your phone
  text: string; // ≤ 2 sentences
  tactics?: Tactic[]; // lights up the x-ray playbook; a debrief citation target
  retype?: { draft: string }; // type-delete-retype beat (exactly one per script)
  typingMs?: number; // 600–2500, overrides the default pacing
  xray?: string; // the scammer console's status line at this beat
  notification?: { app: string; text: string; code?: string }; // OTP toast, e.g. code '849 201'
  choices?: Choice[]; // absent = auto-advance via `next`, or an ending
  next?: string;
  ending?: "takeover" | "safe";
}
export interface Script {
  start: string;
  nodes: Record<string, ScriptNode>;
  cues: Cue[];
  premiseScore: number;
} // premise 0–25
export interface TakeoverScript {
  headline: string; // "Account taken over"
  lockout: string; // your phone's rule-break line
  scammerStatus: string; // "Account recovered ✓"
  contactName: string;
  contactMessage: string;
  contactsMessaged: number;
}
export interface Protection {
  id: ProtectionId;
  label: string;
  detail: string;
  factId: string;
}
export interface ReplayBeat {
  speaker: "scammer" | "system" | "contact";
  text: string;
  blockedBy?: ProtectionId;
}
export interface Mission {
  id: MissionId;
  day: "Mon" | "Tue" | "Wed" | "Thu" | "Fri";
  title: string;
  channel: Channel;
  caller: { name: string; number: string; initials: string }; // number masked: +92 3•• ••• 4417
  target: { name: string; programme: string };
  scripts: Record<Difficulty, Script>;
  takeover: TakeoverScript;
  defend: {
    protections: Protection[];
    correct: ProtectionId[];
    replay: ReplayBeat[];
  };
  lessons: { text: string; factId: string }[]; // debrief truth lines
  passActions: [string, string, string];
  unlockedByDefault: boolean;
}
export interface Fact {
  id: string;
  claim: string;
  source: string;
  date: string;
  url: string;
}
export interface Persona {
  id: string;
  name: string;
  claimedIdentity: string;
  goal: string;
  pressure: string;
  opening: string;
  fallbackLines: string[];
}
export type RushCue =
  | "urgency"
  | "authority"
  | "secrecy"
  | "credential-ask"
  | "payee-change"
  | "generic-greeting"
  | "too-good-to-be-true";
export interface RushItem {
  text: string;
  phrase: string;
  cueType: RushCue;
}
// AI client contract (B1 implements it in src/lib/ai.ts)
export interface ChatTurn {
  role: "scammer" | "you";
  text: string;
}
export type ScammerReply =
  { text: string; conceded?: boolean } | { fallback: true };
export type CoachTags =
  | { tags: { line: number; tactics: Tactic[] }[]; score: number }
  | { fallback: true };
```

Data rules for the agents:

- Every choice node has at least one risky choice (pull < 0) and one safe choice, preferably including a `question` choice.
- Both endings must be reachable.

## Files

- **Orchestrator (me):**
  - `src/game/{types,engine,intent,phishScale,pacing,progress}.ts`
  - `src/components/phone/*`, `src/components/stage/*`, `src/components/debrief/*`, `src/components/shell/*`
  - `src/App.tsx`, `src/index.css`
  - Docs and config: `docs/` (copies of the six docs), `PLAN.md` (this plan), `AI_LOG.md`
- **A1 mission-writer:** `src/data/missions/{mon-exam,tue-finance,thu-bhai}.ts` and `src/data/facts.ts`.
- **A2 mission-writer:** `wed-fao.ts` and `personas.ts`, then Fri and `rush.ts` if there's time.
- **B1 api-builder:** `api/scammer.ts`, `api/coach.ts`, `src/lib/ai.ts`, and the api tsconfig coverage. Groq via plain fetch, masking on the client and the server, 6 s abort, then `{ fallback: true }`.
- **D1 gemini-drafter:** rush draft into staging (`staging/rush-draft.json`, never `src/`).

## Agent split and timeline (ORCHESTRATION §3, at most 2 Claude subagents at once per CLAUDE.md)

| When  | Me                                                                                                                   | Workers                                              | Gate                                                                        |
| ----- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------- |
| 0:12  | Copy docs, AI_LOG, PLAN.md, `types.ts`, tokens, shell; `npm run check`; commit + push                                | Dispatch **A1** and **B1** in the background         | **G0**                                                                      |
| 0:15  | First `npx vercel` preview. You may need to log in or link interactively, then run `npx vercel env add GROQ_API_KEY` |                                                      | **G1**                                                                      |
| ~0:20 | Engine, phones, divider, x-ray, lock screen, Mon with A1's data, takeover and safe ending                            | A1 done → **D1** (gemini, staging). B1 done → **A2** | **G2 (0:55)**: Mon Easy and Hard, both endings, screenshots at 1280 and 375 |
| 0:55  | Debrief + Phish Scale, defend + replay, pass PNG, map, Judge QR, sources sheet, Tue and Thu skins                    | A2                                                   | **G3 (1:20)**: must-haves, check green, commit, push, preview               |
| 1:20  | Live mode UI (if B1 is green), review fixes, `/impeccable polish`, `npm run ship`                                    | **R1** ui-reviewer + **R2** qa-tester (read-only)    | **G4 (1:40)**: freeze                                                       |

**Every gate:** `npm run check` green, then `/commit`, then `git push`, then screenshots for your taste notes.

**Skipped:** D1 is dispatched after A1 (not alongside it), to respect the 2-subagent RAM cap in CLAUDE.md.

## 90-second demo

1. Lock screen: slide to answer "AU Examination".
2. Read the code.
3. Takeover: the room sees Ammi get the Rs 20,000 message.
4. Debrief: pair two tricks live, and show "very difficult".
5. Defend: flip the 2-step PIN and safe word, replay, and the scammer hits the wall.
6. Pass card, then the QR: "Play it on your phone right now."

## Verification

- **At each gate:** `npm run check` (typecheck + lint + build) green; the Stop hook enforces it too.
- **Browser pane (dev server from `.claude/launch.json`):**
  - Play Mon, Tue and Thu in Easy and Hard, each to takeover and to safe (12 runs).
  - `read_console_messages` must show zero errors.
  - At 375 px: `scrollWidth === clientWidth`.
  - Use `read_page` or JS checks before trusting screenshots.
- **Offline:**
  - Scripted mode with network blocked (`lan` build).
  - Live mode with the API unreachable must fall back within 6 s.
- **Pass card:** the PNG downloads. Sources sheet: every fact shows its URL.
- **Judge QR:** opens the prod URL on a real phone (your check).
- **Final:** `npx vercel --prod`, then R1 + R2 reports, and AI_LOG entries present.

## Later (not in scope unless time appears)

- Voice-note TTS via `speechSynthesis` (captions-only first).
- WebAudio ringtone (mute toggle ships regardless).
- Vercel Analytics play count.
