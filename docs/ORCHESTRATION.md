# Orchestration: how we build Scam Range in 2 hours

One brain, several hands. **Claude Opus 5.5 (main session) is the orchestrator.** It owns the contract, the engine, integration and every decision. Subagents and Gemini Flash do bounded jobs in files they own. Humans steer taste and check facts.

## 1. The team

| Role | Who / model | Owns (writes) | Job |
|---|---|---|---|
| **Orchestrator** | Main session, Claude Opus 5.5 | `src/game/**`, `src/components/**`, `src/App.tsx`, `src/index.css`, config, deploys | Contract (`types.ts`), engine, UI, integration, final say |
| **mission-writer** | subagent, Sonnet | `src/data/**` | Mission scripts Easy+Hard, facts, personas, rush pool |
| **api-builder** | subagent, Sonnet | `api/**`, `src/lib/ai.ts` | Groq functions, masking, 6 s fallback client |
| **gemini-drafter** | subagent, Haiku → **Gemini 3.8 Flash** via `agy` | staging folder only | Bulk drafts in about 40 s: 30–40 red-flag lines, phrasing variants, AI_LOG summaries |
| **gemini-researcher** | subagent, Haiku → Gemini Flash | nothing | Quick fact or API lookups (ask ONE narrow question) |
| **ui-reviewer** | subagent, Sonnet, read-only | nothing | Slop, accessibility, dead-button audit at the gates |
| **qa-tester** | subagent, Haiku, read-only | nothing | `npm run check` + leftover grep + evidence |
| **Builder** (human) | you | — | Approves the plan, gives taste guidance at each gate, runs `vercel env add` |
| **Content checker** (human) | teammate | `AI_LOG.md` | Checks every fact line against GAME_BIBLE §6, edits dialogue tone |
| **Pitch** (human) | teammate | slides | Slides, QR slide, rehearsal, backup video |

## 1b. Models and machine budget (measured on this laptop, 4 Nov)

**Measured:** 7.9 GB total RAM, but only **2.7 GB free** while this long planning session was open. The Claude app alone was using **2.6 GB**.

**Before 11:30:**
- **Restart the Claude app**, and use a **new session** for the build. A fresh session is far lighter than this one.
- **Close WhatsApp, Edge and every other app.**

**Who runs what:**

| Model | Runs | Why it gets that job | Local RAM cost |
|---|---|---|---|
| **Claude Opus 5.5** (main session) | Architecture, engine, UI, integration, design taste | The hardest, most visible work needs the best model | Already counted in the Claude app |
| **Claude Sonnet 5.5** | mission-writer, api-builder, ui-reviewer | Fast and strong for bounded jobs | Small: runs inside the Claude app, compute is in the cloud |
| **Claude Haiku 5.5** | qa-tester, the gemini-drafter/researcher wrappers | They only run commands and report | Small |
| **Gemini 3.8 Flash High** (`agy`) | Bulk drafts and lookups, about 40 s each | Saves Claude tokens and time on low-stakes text | Medium: a separate process. **Only 1 agy run at a time** |
| **Groq** (inside the product) | The live scammer and coach | Free and very fast | None (cloud) |

**Resource rules during the build:**

| Resource | Rule | Why |
|---|---|---|
| Dev server | Exactly 1 Vite dev server (about 250 MB) | |
| Browser | Use the **built-in browser pane** for checks | |
| Playwright MCP | **Don't use it.** Disable it with `/mcp` at the start | It launches a separate Chrome (about 500 MB) |
| Claude subagents | 2 writing at once at most | Reviewers only run at G4, after the writers are done |
| `npm run build` / `ship` | Only at gates, never while 2 agents are mid-write | |
| Free RAM | If it drops below about 1 GB, pause new agents and close the browser pane until it recovers | Windows starts swapping |
| Fast vs quality | The main session uses **fast mode** if available, at normal effort. Deep thinking only for the `types.ts` contract and the takeover sequence | |

## 2. Golden rules (these prevent the classic multi-agent mess)

1. **Contract first.** The orchestrator writes `src/game/types.ts` before any agent starts. Agents never edit it. If something is missing, they ask, and the orchestrator changes it.
2. **One writer per file.** Ownership is in the table above. Reviewers are read-only.
3. **Concurrency cap (8 GB RAM):**
   - At most **2 Claude subagents writing at once**, plus at most 2 `agy` runs.
   - One dev server, one browser.
4. **Gemini drafts are never used raw.** They land in staging. The mission-writer or orchestrator rewrites and checks them, and the AI_LOG records "Gemini drafted X, we changed Y" (good for Smart Use of AI).
5. **Every gate ends with `npm run check` green.** The Stop hook enforces typecheck and lint anyway.
6. **Scripted mode first, AI second.** Something that works without network always exists.
7. **No silent scope growth.** New ideas go to a "later" list in PLAN.md. Cut order: Fri boss, Red Flag Rush, Wed, Live mode.

## 3. Timeline with gates

| Time | Orchestrator | Parallel workers | Gate (pass to continue) | Human guidance |
|---|---|---|---|---|
| 0:00–0:12 | Plan mode → PLAN.md + `types.ts` + screen list | — | **G0:** plan approved, `types.ts` compiles | Builder approves the plan, confirms Direction A |
| 0:12 | Dispatch A1 + B1 (prompts in §4). Start engine + phones | **A1** mission-writer: Mon/Tue/Thu. **B1** api-builder. **D1** gemini-drafter: rush pool | — | Content checker reviews D1 output |
| 0:15 | First `npx vercel` preview | | **G1:** URL loads on a phone | Builder: `npx vercel env add GROQ_API_KEY` |
| 0:12–0:55 | Engine, divider, call and chat screens, Mon end to end with A1's data | A1 finishes → **A2** (Wed + facts polish). D2 if needed | **G2 (0:55):** Mon playable, both endings, browser screenshots at 1280 and 375 | Builder gives taste notes on the screenshots ("bubbles feel slow", "divider needs more weight") |
| 0:55–1:20 | Debrief + Phish Scale, defend replay, pass card, map, Judge QR, Live mode wiring | B1 done → **B2** (wire Live UI, if time) | **G3 (1:20):** all must-haves done, `npm run check` green | Content checker reads every truth line |
| 1:20–1:40 | Fix review findings, `/impeccable polish`, `npm run ship` | **R1** ui-reviewer + **R2** qa-tester in parallel | **G4 (1:40): FREEZE.** Prod URL tested on 2 phones + the projector | Pitch person records the 90 s video |
| 1:40–2:00 | Bug fixes only | — | **G5:** demo rehearsed twice | Everyone rehearses |

## 3a. Scope decision rule (decided with the team)

- **At the start:** if the build window is under about 75 minutes, use the emergency plan (§3b) from minute 0.
- **At 0:40, check on the full plan:**
  - If the Mon mission is playable end to end (Easy and Hard, both endings), **continue the full plan**.
  - If not, **switch to the emergency plan immediately**: finish Mon, add the debrief, the pass card and the deploy, then freeze.
- **At 1:20:** if the must-haves aren't green, cut everything that isn't finished. Ship what works.

The orchestrator announces the decision out loud at each checkpoint. No silent overruns.

## 3b. If we only get ~1 hour (emergency scope)

| Time | Build |
|---|---|
| 0:00–0:07 | Plan + `types.ts` (no long plan) |
| 0:07–0:40 | **Mon mission only** (Easy + Hard), two phones, divider, takeover, defend replay. A1 writes Mon + Thu data. B1 is skipped (no live AI) |
| 0:40–0:50 | Debrief with tricks highlighted + pass card with 3 actions + NCCIA 1799 + sources sheet |
| 0:50–0:55 | `npm run check`, `npm run ship`, QR |
| 0:55–1:00 | Thu mission if A1's data is ready; otherwise freeze |

Cut entirely: Live AI mode, Red Flag Rush, Wed, Fri, mission map (Mon starts straight from the lock screen).

## 4. Ready-to-send dispatch prompts

**A1, mission-writer:**
> Write `src/data/missions/mon-exam.ts`, `tue-finance.ts` and `thu-bhai.ts`, each with `easy` and `hard` scripts per `docs/GAME_BIBLE.md` §3. Also write `src/data/facts.ts` from §6 only.
> - Follow `src/game/types.ts` exactly.
> - About 8 nodes per script, and both endings must be reachable.
> - Tag cues and tactics, and mark one type-delete-retype node.
> - Run `npm run typecheck` until it's clean. Report node counts and reachable endings.

**A2, mission-writer:**
> Write `wed-fao.ts` the same way, then `src/data/personas.ts` from GAME_BIBLE §4.
> - If time remains: `fri-datesheet.ts`, then `rush.ts` from the staged Gemini draft at `<path>`.
> - Rewrite every line of the draft and tag each phrase with a cue type.

**B1, api-builder:**
> Build `api/scammer.ts`, `api/coach.ts` and `src/lib/ai.ts` per your agent instructions and GAME_BIBLE §4.
> - Verify the Vercel Functions and Groq docs first.
> - Prove the fallback works without a key. Report request and response shapes.

**D1, gemini-drafter:**
> Draft 40 short scam messages (≤ 18 words each) for a 60-second "tap the manipulative phrase" game. They're aimed at Pakistani university students (fictional, English).
> - Each item: `{ text, phrase, cueType }`, where `phrase` is an exact substring, and `cueType` is one of urgency, authority, secrecy, credential-ask, payee-change, generic-greeting, too-good-to-be-true.
> - Output `rush-draft.json`.

**R1, ui-reviewer** (read-only, at G4):
> Audit `src/` against `docs/DESIGN_SYSTEM.md` §2–§6 and CLAUDE.md. Rank the top 12 issues with `file:line` and the fix.

**R2, qa-tester** (read-only, at G4):
> Run `npm run check`, grep for leftovers, and report PASS/FAIL with output.

## 5. When to use Gemini Flash (and when not to)

| ✅ Use Flash (fast, about 40 s, costs no Claude tokens) | ❌ Don't |
|---|---|
| Bulk lists: rush messages, alternate wordings, persona line variants | Writing `src/` code |
| One narrow lookup ("Vercel function signature for /api in Vite") | Architecture or design decisions |
| A second opinion on copy tone | Facts that go in the game without checking them against §6 |
| Turning AI_LOG notes into a pitch paragraph | Anything that blocks the critical path |

## 6. The recheck pipeline (after building)

1. **Automatic:** the Stop hook (typecheck + lint) on every turn, and `npm run check` at each gate.
2. **Functional:** the orchestrator plays every must-have mission in the browser pane: Easy and Hard × takeover and safe ending (12 runs), with zero console errors. Then the same at 375 px.
3. **Network:** set Chrome DevTools to offline and confirm scripted mode still runs. Kill the API and confirm Live mode falls back within 6 s.
4. **Design:** R1 ui-reviewer, then `/impeccable critique`, then fixes, then `/impeccable polish`.
5. **Accuracy:** the content checker ticks every truth line against GAME_BIBLE §6, and the Sources sheet has every URL.
6. **Devices:** the prod URL on 2 different phones (Android + iPhone if possible), the laptop and the projector.

## 7. Hosting so EVERY device on the uni Wi-Fi can play

**Short answer: use the cloud link (Vercel) for everyone.**
- It works on any device with internet: uni Wi-Fi or mobile data.
- Live AI works, there are no firewall prompts, and the laptop's 8 GB of RAM isn't a factor.
- Local hosting is the backup.

| Situation | Run | Every device can open |
|---|---|---|
| Internet OK (normal) | `npm run ship`, then share the Vercel URL / QR | ✅ yes |
| Internet down or slow, phones still on the same Wi-Fi | `npm run lan` (scripted, offline) | ✅ if the Wi-Fi allows device-to-device (test it) |
| You want live AI served from the laptop | `npm run lan:ai` (needs `npx vercel env pull` first) | ✅ same condition, plus the laptop needs internet for Groq |
| Uni Wi-Fi blocks device-to-device ("client isolation") | Turn on a **phone hotspot**. The laptop and judges' phones join it, then `npm run lan` | ✅ yes, even with no mobile data (scripted mode) |

**Local hosting checklist (do it at 0:05, not during the pitch):**
1. **Windows Firewall:** the first time `npm run lan` starts, Windows asks to allow Node.js. **Click "Allow access" yourself.**
   - This laptop marks Wi-Fi networks as *Public*, so tick Public.
   - I can't change firewall settings for you.
2. **Use the Wi-Fi address.**
   - Vite prints several URLs. Use the Wi-Fi one (e.g. `192.168.x.x`). On this laptop, `192.168.56.1` is a VirtualBox adapter and won't work for phones.
   - **Open the app on the laptop through that LAN URL, not `localhost`**, so the Judge QR encodes an address phones can reach.
3. **Test with one teammate's phone right away.** If it doesn't load within 10 s, the Wi-Fi isolates clients, so switch to the hotspot.
4. **Capacity:** an i3 serves the static build to dozens of phones easily. For live AI, every turn is a Groq call, and the free tier allows about 30 requests per minute, so heavy crowd play falls back to scripted mode automatically.

## 8. Orchestrator speed habits
- Plan mode for ≤ 12 minutes, then Auto mode.
- Batch independent tool calls in parallel. Don't re-read docs you've already read.
- Take screenshots at gates, not after every edit. Use `read_page` or JS checks for state; screenshots can lag.
- If the account has fast mode (`/fast`), turn it on for the build sprint.
- Commit at every gate (`/commit`) so any broken step can be rolled back in seconds.
