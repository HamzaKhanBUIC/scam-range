# CSAW 2026 Hackathon: Research & Decision Report

> ## ✅ SETTLED: everything decided before the hackathon
>
> **Decided:**
> - **Idea:** Scam Range, "Code Mat Do".
> - **Language:** English.
> - **Design:** Direction A, "Daylight vs Darkness".
> - **Live AI:** Groq.
> - **Scope:** the full plan, or the emergency plan if time is short (decided at 0:40).
>
> **Before 11:30 (you):**
> - [ ] Create a free Groq key at console.groq.com.
> - [ ] Sleep.
> - [ ] Restart the Claude app.
> - [ ] Charge the laptop.
> - [ ] Phone hotspot ready.
> - [ ] Ask the organisers: "We set up our dev environment and planned beforehand; all project code is written today. OK?"
>
> **At 11:30, in this order:**
> 1. In PowerShell, run `& "C:\Users\Work\Desktop\Claude Laptop Setup\scripts\start-event.ps1"`. This gives a fresh git history plus a new private GitHub repo `scam-range`, and it also removes the old dry-run toy branch.
> 2. Open `hackathon-app` as the Claude session folder, choose **Plan** mode, and paste everything below the line in [BUILD_PROMPT.md](BUILD_PROMPT.md).
> 3. Approve the plan, switch to Auto mode, and add your key with `npx vercel env add GROQ_API_KEY`.
>
> **Player experience, screen by screen:** [WALKTHROUGH.md](WALKTHROUGH.md)
>
> **📂 Start here at 11:30:**
> - [BUILD_PROMPT.md](BUILD_PROMPT.md) is the master prompt to paste.
> - Read with it:
>   - [ORCHESTRATION.md](ORCHESTRATION.md): how Opus orchestrates subagents + Gemini Flash, gates, the recheck pipeline, hosting on uni Wi-Fi.
>   - [GAME_BIBLE.md](GAME_BIBLE.md): missions, Easy/Hard via the NIST Phish Scale, AU facts.
>   - [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md): design direction, motion, ban list, references.
>   - [SHOWTIME.md](SHOWTIME.md): hosting, backups, demo checklist.

## 🏆 FINAL PICK (v2, "everyone has Opus 5.5"): **SCAM RANGE: Code Mat Do**

**Why go bigger, and how:** every team can generate a lot of code now, so code volume no longer wins. Three things do:
1. **A live AI opponent** that other teams' scripted quizzes can't match (Smart Use of AI, Creativity).
2. **Breadth that still teaches ONE lesson** (Impact 25).
3. **Zero broken buttons** (−10).

### The product
A "cyber range" for students. You face **live AI scammers** that talk to you **in English**, in realistic but fictional Pakistani scenarios. Afterwards an **AI coach** shows exactly which manipulation tricks were used on you, line by line.

**One umbrella lesson:** *Scammers don't hack phones, they hack people. Spot the 3 triggers (Authority, Urgency, Secrecy) and never give the code.*

### 🎮 Game structure: 3 modes, 5 story missions

**Mode 1: Story, "One Week at AU"** (the main game, scripted, works offline). A level map styled as a week planner, Monday to Friday. Each day is a new scam on a **different channel**, so every level looks and plays differently. Difficulty rises through the week.

| Day | Mission | Channel / UI skin | Trick it teaches | Win condition |
|---|---|---|---|---|
| Mon | **"AU Admin Office"** | Incoming phone call | Authority + urgency → OTP → GupShup takeover → message to Ammi for Rs 20,000 | Hang up, or refuse the code |
| Tue | **"Courier delivery"** | SMS inbox | "Enter the code to reschedule" (PTA: couriers never need codes) | Don't share the code |
| Wed | **"Paid internship"** | Social-media DM | Reward + a "registration fee" (National Assembly warning) | Spot the fee, verify via the university |
| Thu | **"Bhai's voice note"** | Chat voice note | AI-cloned voice + emotion → money request | Ask the family safe word, call back |
| Fri (boss) | **"StudyBuddy AI"** | AI study-assistant chat | Hidden prompt injection sends you to a fake portal | Reveal the hidden text, don't click |

**Every mission plays the same way:**
1. Play the scam.
2. The tug-of-war line moves with each reply.
3. Result: hacked or safe.
4. **Debrief:** the tricks are highlighted on the exact lines.
5. **Defend replay**, using the protection you just learned.
6. **1–3 stars**:
   - ★ survived
   - ★★ also spotted the tricks
   - ★★★ also used the right protection (2SV PIN, safe word, call back)

**Mode 2: Live Scammer (AI)** (Groq; falls back to a scripted bot if the API is down).
- A random AI scammer persona chats with you live and adapts to what you say.
- **Survive 8 messages** without giving the code, money or personal info, and earn a resistance score.
- The AI coach then tags each line Authority / Urgency / Secrecy / Reward.

**Mode 3: Red Flag Rush** (60-second arcade, replay value, good for the audience demo).
- Messages slide in one after another. **Tap the exact manipulative phrase** ("account blocked in 10 minutes") before the next arrives. This is more skill-based than a scam/safe swipe.
- Combo multiplier, best score saved on the device.

**Progression and reward:**
- Stars unlock Friday's boss mission.
- At the end, a **"Code-proof rank"** card (PNG + QR to share) with your rank, stars and the 3 actions.
- No badges or confetti.

**What gets built, in order (engine first, missions are just data):**

| Priority | Piece | Why |
|---|---|---|
| Must | Engine: CallScreen + ChatScreen (with SMS/DM/GupShup/AI skins) + tug-of-war + debrief + stars | Every mission reuses it |
| Must | Mon + Tue + Thu missions, level map, rank card | 3 different channels already feel like a game |
| Should | Live Scammer mode (Groq) | The AI wow and the AI points |
| Should | Wed mission | More variety |
| Stretch | Red Flag Rush, Fri boss | Cut first if behind |

Agent A writes all mission scripts as data, in parallel with the engine build. That's why 5 missions fit in 2 hours: each one is about 8 dialogue nodes in a `.ts` file, not new UI.

**Original missions list** (same engine, data-driven, each with split-screen attacker view + defend replay):

| # | Mission | Threat | Status |
|---|---|---|---|
| 1 | **"AU Admin" OTP call** | GupShup account takeover, then a message to Ammi for Rs 20,000 | must-have |
| 2 | **"Bhai" voice note** | AI voice-clone money request, beaten by the family safe word | must-have |
| 3 | **"Paid internship" offer** | fee-based fake internship (National Assembly warning) | if time |
| 4 | **"StudyBuddy" AI notes** | hidden prompt injection sends students to a fake portal | stretch |

**Two modes per mission:**
- **Scripted** (always works, offline). This is the safety net for the −10.
- **Live AI** (`/api/scammer`, a Vercel function calling the Claude API). The scammer adapts to what you say.
  - Guardrails: fictional only, never asks for real data, and the client masks anything that looks like a real CNIC, phone or OTP.
  - If the API fails, it switches to scripted automatically.

**AI Coach debrief** (`/api/coach`, scripted rules as fallback):
- Tags each scammer line with Authority, Urgency, Secrecy or Reward.
- Gives a "resistance score".
- Gives 3 actions with sources (NCCIA 1799, 2SV PIN, safe word).

**Shareable result:** an "I'm code-proof" card as a PNG, plus a QR code so judges and the audience can play on their phones.

### 2-hour build with parallel agents (each writer owns its files, no overlaps)

| Time | Main session (Builder) | Agent A | Agent B | Human teammates |
|---|---|---|---|---|
| 0:00–0:15 | Plan mode: PLAN.md, `Mission` types contract, screen list | — | — | Roles, AI_LOG.md, start slides |
| 0:15–1:05 | Engine: split-screen PhoneFrame, chat/call UI, phase reducer, defend replay | `src/data/missions/*.ts`: scripted trees for missions 1–3, fact-checked against §5 | `api/scammer.ts` + `api/coach.ts` + fallback + input masking | Fact-check scripts, edit the dialogue, slides |
| 1:05–1:20 | Integrate, browser check (desktop + 375px), `npx vercel` deploy | ui-reviewer (read-only) | qa-tester | Test on real phones via QR |
| 1:20–1:40 | Fix review findings, polish, final `--prod` deploy | — | — | Rehearse the pitch |
| 1:40–2:00 | **Feature freeze.** Only fix bugs | — | — | Rehearse twice, Q&A prep |

**Cut order if behind:** mission 4, then mission 3, then the live AI (the scripted versions still work). Missions 1 and 2, the scripted mode, the debrief and the deploy are never cut.

### ✅ Decided: live AI runs on **Groq** (free tier)
- The backend calls Groq with plain `fetch` to `https://api.groq.com/openai/v1/chat/completions`. No SDK to install.
- Key is in the `GROQ_API_KEY` env var, server-side only.
- **Language: English only** (decided). This removes the Roman Urdu quality risk.
- **First 10 minutes of the hackathon:** pick the model from the Groq dashboard's current list and test its response speed and how well it stays in character.

### 🎨 Design direction: "Tug of War"

**The game:** two sides fight over one conversation, and the screen shows who is winning.

- **Signature element (the one bold idea):**
  - The screen is split between **your phone** (left) and **the scammer's phone** (right).
  - The divider between them is a **tug-of-war line**. Every risky reply drags it toward you.
  - On takeover the scammer's side sweeps across the whole screen, and your profile picture lands on their phone.
  - In the defend replay, the line snaps back.
  - Everything else stays quiet.
- **Colour has a job** (team colours, not decoration):

  | Token | Hex | Role |
  |---|---|---|
  | Fog | `#EEF1F6` | page background (light and cool: no cream, no dark hacker look) |
  | Paper | `#FFFFFF` | phone screens |
  | Ink | `#121A33` | text (navy, not near-black) |
  | Signal Blue | `#2B44FF` | **you** and safe actions |
  | Scam Coral | `#FF4D3D` | **the scammer** |
  | Caution | `#FFC233` | highlighter on manipulation tricks in the debrief, used sparingly |

- **Type:** **Unbounded** (wide, chunky, arcade feel) for mission titles, the score and big moments. **Instrument Sans** for chat and UI. Sentence case everywhere. Both are installed via @fontsource.
- **Game feel** (motion only answers player actions, plus one orchestrated takeover):
  - The incoming call shakes.
  - Typing dots, message ticks.
  - The divider eases when it moves.
  - Tiny WebAudio sounds (ringtone, message pop) with a mute toggle.
  - Respects reduced-motion settings.
- **Debrief:** the scammer's exact phrases get a Caution highlight. Tapping one shows the trick in sentence case, e.g. "Urgency: a fake deadline so you don't stop to think".
- **Mobile:** your phone fills the screen, and "See the scammer's screen" slides up as a peek.
- **Copy:** second person and plain verbs. Buttons say what they do: "Hang up", "Read the code", "Ask who's calling", "Call Ammi back".
- **Banned (slop and cyber clichés):**
  - Matrix-green terminals, hooded hacker art, padlock and shield icons everywhere.
  - Gradients, glassmorphism, emoji icons, Inter or system fonts.
  - ALL-CAPS eyebrow labels, the generic 3-card grid, confetti.
  - "A · B · C" meta strings, "→" on buttons.
- **Rejected directions:**
  - A dark hacker terminal with acid green: the #1 cyber cliché.
  - A cream "case file" evidence board: a generic AI default.
  - Chosen instead: a light, two-team game board, because a scam is literally a two-sided fight for control.

**Design workflow at the hackathon:**
1. The `frontend-design` skill locks these tokens before any CSS.
2. Build, with a browser screenshot after every screen.
3. At feature freeze: `ui-reviewer` agent → `/impeccable critique` → `/impeccable polish`.
4. Final check at 375px and on a real phone via QR.

### Needed before 11:30 (not code, so it's allowed)
- **An LLM API key** for the live AI mode. Choose one:
  - **Groq** (free, no card, very fast, OpenAI-compatible at `api.groq.com/openai/v1`). Free tier is about 30 requests per minute per organization, so a whole auditorium playing at once will fall back to scripted.
  - **Anthropic** (higher quality, paid).
- Add the key yourself with `npx vercel env add GROQ_API_KEY` (or `ANTHROPIC_API_KEY`). Claude never types keys.
- **Never use a `VITE_` prefix for keys:** that ships the key to every visitor's browser. Keys live only in the `api/` functions.
- Build the backend provider-agnostic (an OpenAI-style request with a `LLM_PROVIDER` env var), so we can swap Groq and Anthropic in one line.
- Without a key, everything still works in scripted mode, and the AI story becomes "how we used Claude to build it".

---

**Event:** Wed 4 Nov 2026, hackathon from 11:30 AM, about 2 h to build. 5-min pitch + 2-min Q&A.
**Research:** done 4 Nov, early morning, by 3 Claude research agents and 2 Gemini agents. Every fact in §5 was checked on its source page.

> ⚠️ **Rule 3: build everything during the event.** Pre-built work can be disqualified.
> - Tonight we only prepared ideas, facts and libraries.
> - The template (`hackathon-app`, branch `main`) has no project code.

---

## 1. What the rubric rewards

| Criterion | Pts | How we win it |
|---|---|---|
| Awareness Impact & Clarity | **25** (and the tie-breaker) | One threat, one memorable moment, 3 concrete actions |
| Creativity & Originality | 20 | **Play the attacker.** This mechanic won the Secureworks 2022 challenge. Avoid quizzes and password meters |
| Accuracy & Relevance | 20 | Use only the verified facts in §5, show a Sources screen, and avoid the "DO NOT SAY" list |
| Design & UX | 15 | Phone-style mock UI, works at 375px, judges can play via QR |
| Smart Use of AI | 10 | Explain *our* decisions: threat chosen from FIA/NCCIA data, scripts written by AI then fact-checked by us. Keep an AI log |
| Presentation & Teamwork | 10 | Every member presents a part, live demo, practised answers |
| Code deduction | up to −10 | Frontend only, so there's no backend to disconnect. Zero console errors, no dead buttons |

**What past winners had in common:**
- **They let you play the attacker.**
  - *Cyber Security Escape Room* won 1st and $10k at the Secureworks Literacy Challenge 2022.
  - *Bad News* and *Harmony Square* are research-backed "inoculation" games.
- **They target one specific local threat.**
  - *SecureLah* took 1st of 40 teams at APU Malaysia, built around local scam calls.
- **Story beats quiz.** Judges keep praising polish.

**What judges have seen too often:** phishing-email quizzes, password-strength meters, real-or-fake image games, Gandalf clones, "ask the cyber chatbot" apps.

---

## 2. All 7 ideas, scored

Each score shows Impact / Creativity / Accuracy / Design / AI / Presentation, then the expected deduction.

| Rank | Idea | Scores | Est. total | Verdict |
|---|---|---|---|---|
| **1** | **Code Mat Do (OTP Heist)** | 24 / 16 / 19 / 13 / 7 / 9 / 0 | **≈88** | ⭐ Pakistan's most-reported threat, attacker view, cheap to build |
| 2 | StudyBuddy Got Hacked (prompt injection) | 19 / 18 / 18 / 12 / 10 / 8 / 0 | ≈85 | Best AI angle, but students know this threat less |
| 3 | Call from Bhai (AI voice clone) | 22 / 18 / 16 / 12 / 8 / 9 / −1 | ≈84 | Emotional. Browser speech sounds robotic. **Use it as Code Mat Do's finale** |
| 4 | Scam Studio (build a fake internship ad) | 21 / 17 / 18 / 12 / 7 / 8 / 0 | ≈83 | Proven mechanic but a lot of writing. A judge may ask "are you teaching scams?" |
| 5 | Overshare (OSINT → recovery questions) | 21 / 17 / 16 / 12 / 7 / 8 / 0 | ≈81 | Good, but NIST already discourages security questions, so a judge may push back |
| 6 | Scan Me (campus QR posters) | 22 / 18 / 17 / 12 / 6 / 10 / −5 | ≈80 | Needs a live backend plus venue internet. Too risky |
| 7 | Chain Reaction (password reuse) | 20 / 12 / 18 / 13 / 6 / 8 / 0 | ≈77 | Looks good, but passwords are the most overused topic |

---

## 3. ⭐ Recommended: **"Code Mat Do"** (Don't Give the Code)

**One-line lesson:** *Nobody legitimate ever needs your 6-digit code. Turn on Two-Step Verification and check Linked Devices.*

**Why this one:**
- WhatsApp hijacking is Pakistan's most-reported cyber threat:
  - FIA logged 1,426 hacked-WhatsApp complaints from July 2024 *(secondary source)*.
  - National CERT warned again in Apr 2026.
  - Hijacked accounts are then used to ask contacts for money.
- Every student has WhatsApp and Easypaisa/JazzCash, so the lesson is personal.
- The split-screen attacker view is the original part, and it's the moment judges remember.

### The experience (about 3 minutes to play, about 90 s in the demo)

**Screen 1: Intro.**
- "Two phones. Left is you, Ayesha, an AU student. Right is the scammer."
- The app uses a **fictional chat app called "GupShup"**: green, chat-like, with no real logos (rulebook §6 says to use mock interfaces).

**Screen 2: The call (split screen).**
- Left phone: an incoming call from "AU Admin Office" (or a courier, or "PTA"): *"Your student portal will be blocked. We've sent a 6-digit code. Read it to us."*
- Choices: read the code / ask why / hang up and call AU's official number.
- Right phone (the attacker's screen) shows the attacker's script and their "waiting for code…" status live.

**Screen 3: The takeover.** This happens if you give the code.
- The right phone animates: "GupShup registered on new device ✓". Ayesha's phone shows "You've been logged out."
- The attacker opens Ayesha's chats and messages **"Ammi"**: *"Ammi urgent, send Rs 20,000 to this Easypaisa number, phone kharab hai, call nahi kar sakti."*
- **Finale (optional):** a voice note in "Ayesha's" voice, with captions always on, as a nod to voice cloning.
- Ammi's reply bubble shows that she's about to send it.

**Screen 4: Why it worked.**
- A timeline reveal of the three tricks used: authority (AU Admin), urgency (portal blocked), and the code itself.
- Each trick links to the line where it was used.

**Screen 5: Defend (replay).**
- The player turns on: ✅ Two-Step Verification PIN, ✅ check Linked Devices, ✅ family safe word.
- Replay: the attacker gets the code but is **stopped at "Enter 6-digit 2SV PIN"**.
- Ammi asks for the safe word, and the scammer fails.
- The red attacker screen goes grey: "Attack failed."

**Screen 6: Your 3 actions + Sources.**
1. **Never share codes.** PTA says couriers never need them, and banks never ask for OTP or PIN.
2. **Turn on Two-Step Verification.** Shown as fictional "GupShup" steps that mirror the real WhatsApp menu path, as text only.
3. **Agree a family safe word**, and verify any money request by calling (FBI and National CERT).
- **If it happens:** call **NCCIA 1799**.
- A shareable "I'm code-proof" card as a PNG (modern-screenshot), plus a QR code to play on your phone.

### Build blueprint

- **Data** (`src/data/scenario.ts`): a script tree.
  - Nodes: `{ id, speaker, text, roman?, choices: [{ label, next, risk }] }`
  - Attacker timeline: `{ step, label, trickTag }`
  - Facts: `{ claim, source, url }`
- **State:** a single `useReducer`.
  - Phases: `intro → call → takeover|safe → why → defend → replay → actions`
  - Flags: `{ twoSV, linkedDevicesChecked, safeWord }`
- **Components:**
  - `PhoneFrame`: a Tailwind div, no package.
  - `ChatBubble`, `CallScreen`.
  - `AttackerConsole`: monospace log lines appearing with `motion` stagger.
  - `Timeline`, `ActionCard`, `SourcesSheet` (shadcn `sheet`), `QRCodeSVG`.
- **Voice note:**
  - `speechSynthesis` after a user tap, with captions always showing.
  - Fallback: animated waveform plus captions only.
- **Risky parts and fallbacks:**
  - Split screen at 375px: switch to tabs, "Your phone / Attacker's phone".
  - Voice: captions-only fallback.
  - Too much text: script nodes ≤ 2 lines each.

### 5-minute pitch
| Time | Who | Content |
|---|---|---|
| 0:00–0:40 | A | Hook: "Raise your hand if you've had a call asking for a code." FIA's 1,426 WhatsApp-hack complaints; NCCIA's ~200,000 complaints in 2025 |
| 0:40–2:40 | B | **Live demo:** give the code → takeover → Ammi message → defend → replay fails |
| 2:40–3:30 | C | The 3 actions, plus why each is true (show the Sources screen) |
| 3:30–4:20 | A | How we used AI: Claude Code built it; the AI drafted scripts and we rewrote them in Roman Urdu; we fact-checked every claim against NIST/FBI/PTA/National CERT; a fact we rejected (e.g. the public Wi-Fi myth) |
| 4:20–5:00 | all | QR on screen: "Try it on your phone now." Close: "Code mat do." |

**Q&A prep:**
- *Is this real?* Yes: FIA complaint data, PTA courier warning, National CERT advisory.
- *Why not just a poster?* You remember what you experience: inoculation research.
- *What did AI do vs you?* See the AI log.
- *Is SMS 2FA enough?* No. Use a 2SV PIN or passkeys (NCSC 2026).

---

## 4. Runner-up blueprints (if you choose differently)

- **StudyBuddy Got Hacked**
  - A fictional AI study assistant summarises lecture notes.
  - White-on-white hidden text in the notes makes it send students to a fake "re-verify portal".
  - The player toggles "reveal hidden text", then fixes the workflow.
  - Fully scripted: no live AI call, so no internet risk.
  - Lesson: AI tools can be steered by hidden content, so verify any link an AI gives you.
- **Overshare**
  - Attack a fictional profile using only its posts, then defend.
  - Reframe the lesson as "your posts let scammers impersonate you", not only "security questions", because NIST already discourages those.
- **Call from Bhai:** fold it into Code Mat Do's finale rather than building it on its own.

---

## 5. Verified fact pack (Accuracy: 20 pts)

**Pakistan**
- **NCCIA replaced the FIA Cyber Crime Wing**, and cybercrime complaints go to the NCCIA. Source: Aaj, 22 Apr 2025 ([link](https://english.aaj.tv/news/amp/330413083)).
- **Helpline: 1799.** Source: ProPakistani, 3 Jun 2025 ([link](https://propakistani.pk/2025/06/03/cyber-helpline-1799-launched/)).
  - Police 15 is now connected to the NCCIA. Source: APP ([link](https://www.app.com.pk/?p=1292933)).
- **NCCIA 2025:**
  - About **200,000 complaints**. Source: Dawn, 18 Dec 2025 ([link](https://www.dawn.com/news/1961738)).
  - **2,196 cases** investigated, **46,056 fraudulent accounts or wallets frozen**, over **Rs461m recovered**. Source: Dawn, 31 Dec 2025 ([link](https://www.dawn.com/news/1964176)).
- **PTA:** "Legitimate courier companies do not require recipients to input codes"; "Do not share any codes received via SMS or messaging apps". Source: Profit, 24 Jul 2025 ([link](https://profit.pakistantoday.com.pk/2025/07/24/pta-warns-public-against-fake-courier-messages-seeking-verification-codes)).
- **National CERT:** never share OTPs or PINs, enable two-step verification, confirm money requests by calling the person directly. Source: ARY, 8 Apr 2026 ([link](https://arynews.tv/whatapp-hacking-pakistan-issues-alert-for-users)).
- **FIA:** 1,426 hacked-WhatsApp complaints since July 2024. *Secondary source:* [Global Village Space](https://www.globalvillagespace.com/pakistans-whatsapp-hack-count-surpasses-1400-in-fia-report). Say "reported".
- **Hijacked accounts used to ask for money:** an Assistant Commissioner's WhatsApp was hijacked. Source: ProPakistani, Jan 2026 ([link](https://propakistani.pk/2026/01/27/scammers-hijack-assistant-commissioners-whatsapp-use-account-to-seek-money/)).
- **National CERT honey-trap warning:** fake job and freelancing WhatsApp groups target "youth, students, and freelancers". Source: ProPakistani, 23 Jul 2025 ([link](https://propakistani.pk/2025/07/23/govt-warns-against-honey-trap-freelancing-scams-targeting-youth-in-punjab/)).
- **National Assembly:** "no public call for internship applications" was issued through online portals; universities nominate students directly. Source: APP, 27 Apr 2026 ([link](https://www.app.com.pk/?p=1200618)).

**MFA / 2FA**
- **Microsoft:** "MFA can block over 99.9 percent of account compromise attacks". Source: 20 Aug 2019 ([link](https://www.microsoft.com/en-us/security/blog/2019/08/20/one-simple-action-you-can-take-to-prevent-99-9-percent-of-account-attacks/)).
  - Microsoft Research: −99.22% overall risk and −98.56% with leaked credentials. Source: 2023 ([arXiv](https://arxiv.org/abs/2305.00945)).
- **Google 2019** ([link](https://security.googleblog.com/2019/05/new-research-how-effective-is-basic.html)):
  - SMS code blocked **100% of bots / 96% of bulk phishing / 76% of targeted attacks**.
  - On-device prompt blocked **100 / 99 / 90%**.
  - Security keys: zero victims.
- **NCSC (Apr 2026):** "Passkeys should now be consumers' first choice of login." Source: [link](https://www.ncsc.gov.uk/news/ncsc-leave-passwords-in-the-past-passkeys-are-the-future).

**Social engineering, voice clones, oversharing**
- **FBI PSA I-120324-PSA (3 Dec 2024):** "Create a secret word or phrase with your family to verify their identity." Source: [link](https://www.ic3.gov/PSA/2024/PSA241203).
- **FTC (2023):** a scammer only needs "a short audio clip of your family member's voice"; "Don't trust the voice"; call them back on a number you know. Source: [link](https://consumer.ftc.gov/consumer-alerts/2023/03/scammers-use-ai-enhance-their-family-emergency-schemes).
- **NCSC:** criminals use what you post to impersonate you or make phishing convincing. Source: [link](https://www.ncsc.gov.uk/guidance/social-media-how-to-use-it-safely).
- **NIST SP 800-63B-4 (final, Jul 2025):** verifiers SHALL NOT prompt for KBA or security questions when users choose passwords. SMS/voice OTP is "restricted". Source: [link](https://pages.nist.gov/800-63-4/sp800-63b.html).
- **Google 2015** ([link](https://security.googleblog.com/2015/05/new-research-some-tough-questions-for.html)):
  - "Favorite food" is guessed in one try **19.7%** of the time.
  - **40%** of users couldn't recall their answers.
  - **37%** give false answers on purpose.

**Passwords and breaches**
- **Verizon DBIR 2025:** credential abuse **22%** is a leading initial attack vector. Source: [link](https://www.verizon.com/about/news/2025-data-breach-investigations-report).
- **HIBP:** about **17.8 billion** pwned accounts as of Nov 2026 ([haveibeenpwned.com](https://haveibeenpwned.com)).
- **NCSC:** "three random words". Source: [link](https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online/three-random-words).

### ❌ DO NOT SAY (judges will catch these)
- "Public Wi-Fi lets anyone see your passwords." The FTC says it's usually safe thanks to HTTPS; the risk is fake sites and hotspots.
- "The padlock means a site is legit" or "Incognito protects you."
- "2FA makes you unhackable" or "SMS 2FA blocks 99%." It's 76% of targeted attacks (Google), and the NCSC prefers passkeys.
- "Report to FIA Cyber Crime Wing." Outdated: say **NCCIA, 1799**.
- "AI needs hours of audio to clone a voice." The FTC says a short clip.
- US FTC loss figures presented as Pakistani data.
- Any DBIR percentage other than the 22%.

---

## 6. Ready in the template (`hackathon-app`, `main`)

- **Already in the stack:**
  - Vite 8, React 19, TS 7, Tailwind 4.
  - 22 shadcn (Base UI) components, lucide icons, sonner toasts.
  - `motion` for animation, `qrcode.react` for the phone QR.
  - `@zxcvbn-ts` (password strength, if needed).
- **New tonight:**
  - `modern-screenshot`: PNG share card.
  - `@vercel/analytics`: optional live play count.
- **Skipped on purpose:**
  - confetti (slop).
  - xyflow (too heavy).
  - typewriter libs (outdated).
  - a PWA.
  - any live AI API (needs a backend and key, risks the −10).

## 7. Hackathon-day checklist

1. Open **`hackathon-app`** as the Claude session folder, otherwise the project agents don't load.
2. Pull up this file, choose an idea, use Plan mode, then Auto mode.
3. Deploy early with `npx vercel` (0:15), then deploy `--prod` at the end.
4. Assign roles: Builder / Content and facts / Pitch.
5. Keep an AI log (`AI_LOG.md`): what AI drafted, what we changed, what we rejected.
