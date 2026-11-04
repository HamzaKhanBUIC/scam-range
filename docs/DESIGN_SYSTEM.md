# Scam Range: Design System

**Goal:** Apple/Google-level craft, playful like a game, smooth on a weak laptop, readable on a projector, and *not* the 2026 AI look that every team with Opus will produce.

## 1. Verdict on the pasted "Staff Design Engineer" prompt

The **structure is excellent. Keep it.** The **visual layer is the exact 2026 AI-slop signature. Replace it.**

### ✅ Keep
- **Two phones on one baseline**, same chassis size, on an 8 px spacing grid.
- **A cause→effect pulse between the phones.** Make it one dot travelling along the divider, using transform and opacity only.
- **A stage stepper with jump and reset** (great for demo control), plus a **Judge Mode QR** sheet.
- **The scammer's "x-ray" phone:**
  - Top: target queue and status.
  - Bottom: a live manipulation playbook that lights up (Authority / Urgency / Secrecy).
- **The OTP notification toast** sliding onto your phone.
- **The takeover:** your lockout, the scammer messaging your contacts, a "Contacts messaged" counter.
- **The AI-coach forensic replay:** clickable tactic tags that highlight the exact sentence.
- **The defend dock:** tactile toggles for 2SV and a safe word. The replay fails visibly.
- **A wallet-pass takeaway card** with the 3 actions and NCCIA, exportable as PNG.
- **No placeholders. Quick-reply chips plus free text.**

### ❌ Fix (with evidence)

| Pasted prompt says | Problem | Replace with |
|---|---|---|
| Obsidian `#070709`, permanent dark, glass `backdrop-filter: blur(20px)`, Inter, uppercase mono tags, a "LIVE SIMULATION //" pill | This is the documented AI-design signature ([Krebs 2026](https://adriankrebs.ch/blog/design-slop/), [impeccable slop list](https://www.impeccable.style/slop)). Low-alpha hairlines vanish on a projector in a lit room ([PolicyViz](https://policyviz.com/2014/04/03/light-vs-dark-backgrounds/), [VUMC](https://edgeforscholars.vumc.org/optimizing-colors-for-projected-presentations/)). Blur stutters on weak GPUs ([web.dev](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count)) | Direction A or B below: solid surfaces, 2 px strokes, sentence case, our own fonts |
| Roman Urdu dialogue | We decided on English | English, with "Assalam-o-Alaikum", "Ammi", "Bhai" and "Rs" for flavour |
| A single "AU Admission Office fee" mission | One scenario. Weak premise in November | The 5-mission mid-term week with Easy/Hard levels from the NIST Phish Scale (GAME_BIBLE.md) |
| A "WhatsApp verified-lookalike" banner | Real brand imitation | Fictional "GupShup" chat app, no real logos |
| "No university office… will ever ask for your OTP" | We can't speak for AU | "No government agency will ever ask for your OTP" (PTA, Jan 2026). "Nobody legitimate needs your code" |
| "2SV on WhatsApp and student accounts" | Partly inaccurate | "2-step verification on WhatsApp, plus 2FA or passkeys on your Google student account" (AU uses Google sign-in) |
| "Call NCCIA immediately" | No number given | **"Call NCCIA helpline 1799"** (verified) |

## 2. Direction: ✅ A (Daylight vs Darkness) chosen on 2026-11-04

Pick one. **A is recommended.**

### Direction A (recommended): **"Daylight vs Darkness"**

Your phone lives in daylight and the scammer's phone lives in the dark. **The divider between them *is* the tug of war:**
- Risky replies let the dark spill toward you.
- At takeover, darkness floods your phone.
- In the defend replay, daylight pushes it back.

The dark/light contrast carries the story instead of decorating the page. The page is light, so it projects crisply in a lit lab, and it looks nothing like the obsidian AI default.

| Token | Hex | Use |
|---|---|---|
| `--stage` | `#EEF1F6` | page background (cool fog) |
| `--paper` | `#FFFFFF` | your phone screen, cards |
| `--ink` | `#121A33` | primary text (navy, not black) |
| `--ink-2` | `#4A5573` | secondary text (about 6.9:1 on stage) |
| `--you` | `#2B44FF` | you, your bubbles, safe actions (white text about 6.3:1) |
| `--night` | `#0F1222` | the scammer's phone screen |
| `--night-ink` | `#E8EAF2` | text on night |
| `--scam` | `#FF4D3D` | the scammer's pressure, meter, x-ray accents |
| `--caution` | `#FFC233` | highlighter on manipulation tricks (ink text on it) |
| `--secure` | `#0FA37F` | used only for "Defended" or "Secured" confirmations |

### Direction B: **"Night Range"** (dark, done right)

Choose this if you love dark. **There's no obsidian and no glass.**

| Token | Hex |
|---|---|
| stage | `#0E1430` (deep navy) |
| surfaces | `#172042`, solid |
| borders | 2 px `#2C3A6B` |
| text | `#EEF1FA` |
| secondary text | `#B5BFDB` |
| you | `#6F84FF` |
| scam | `#FF6B5E` |
| caution | `#FFC233` |

- Your phone stays light, so the contrast still tells the story.
- **Test it in the actual room**, since dark projects poorly in lit rooms.

### Both directions
- **Type:**
  - **Unbounded** (wide, chunky, game energy) only for big moments: game title, mission names, score, "Account taken over".
  - **Instrument Sans** for all UI and chat.
  - **JetBrains Mono** only for codes, phone numbers and the scammer's console. That's diegetic, not decorative.
  - All three are installed via @fontsource.
- **Sentence case everywhere.** No ALL-CAPS labels, no "A · B" meta strings, no "→" on buttons.
- **Projector minimums:**
  - Key status text is at least about 4% of viewport height. Nothing is below about 2.5% (at 1080p that's about 27 px).
  - Chat text inside the phones is 17 px or larger.
  - Strokes are at least 2 px.
  - Colour is always paired with a label or icon.
- **Shape:**
  - Phones are CSS-drawn chassis (like Stripe's): radius 44 px, screen radius 34 px.
  - Bubbles are 18 px with a 6 px tail corner on the sender side.
  - Buttons are 12 px. No extreme radius on everything.
  - 8 px spacing grid.
- **Restyle shadcn.** Stock Card/Badge is itself a tell (Krebs). Use our radius, tokens and fonts, and borderless rows.

## 3. Signature moments (spend boldness only here)

1. **Lock-screen opening** (from *Replica*). The game starts on your locked phone: "AU Examination: incoming call". Slide to answer.
2. **The tug-of-war divider.**
   - A vertical bar whose fill shifts between `--you` and `--scam` through transform `scaleY`/`translate` (a motion value, never width or a CSS variable).
   - **Reigns-style preview** (from *Reigns*): hovering a reply shows a dot on the divider. A bigger dot means more impact, but it **doesn't show the direction**.
3. **Takeover: the phone breaks its own rules once** (from *Sara Is Missing*).
   - Your status bar changes, then your avatar flies (`layoutId`) onto the scammer's phone.
   - The dark sweeps across, then "Account taken over" appears in Unbounded.
   - About 1.2 s in total, and skippable.
4. **The debrief as inspection** (from *Papers, Please*).
   - Click a scammer line, then a tactic (Urgency, Authority…). A correct pair locks with a stamp-like press, and earns ★★.
   - Highlighted lines fly from their original bubbles (`layoutId`).
   - It shows the NIST Phish Scale-style difficulty.
5. **Defend replay.** Toggles are physical switches, and the same attack plays out and hits a wall: "2-step PIN required" or "Safe word?". Daylight pushes back across the divider.

## 4. Motion spec (numbers)

| What | Spec |
|---|---|
| Press feedback | `scale(0.97)`, about 100 ms, on pointer-down |
| Chat bubble enter | from the sender's corner, scale 0.93→1 + opacity, spring `bounce: 0`, `visualDuration: 0.2` |
| Typing indicator | variable 0.6–2.5 s (*Lifeline* pacing). Once per mission the scammer **types, deletes and retypes** the manipulative line (*Emily Is Away*) |
| Consequence delay | the meter moves one beat (about 400 ms) *after* your reply lands (*Bury Me, My Love*) |
| Divider | spring `bounce: 0.15` only on big swings, otherwise 0 |
| Colour and opacity | tweens only, never overshoot (Material motion: effects never bounce) |
| Hero moments | only the takeover and the debrief reveal. Everything else stays quiet (Emil Kowalski: spend motion by rarity) |
| Reduced motion | `<MotionConfig reducedMotion="user">`: crossfades instead of movement |
| Never | animate width/height/left/top, `backdrop-filter`, animated box-shadow (pre-render on a pseudo-element and fade it), `transition: all`, more than 3 `will-change` |

## 5. Interaction rules (Vercel guidelines, Apple HIG)
- Tap targets ≥ 44 px, `touch-action: manipulation` (judges' phones).
- Hover and active states get *more* contrast than rest. Visible focus rings.
- `tabular-nums` on the timer, the counters and the score.
- Show status right where it happens (meter, badges). **The only full-screen interruption is the takeover.**
- Every sequence can be skipped. A "Reset" button is always available.
- Sound (ringtone and message pop via WebAudio) is optional with a mute toggle. Captions always carry the meaning.

## 6. Banned (AI-slop list for 2026, with sources)
- Permanent obsidian dark, glassmorphism or blur panels, coloured glows, radial halos or spotlights, gradient text, purple or indigo, cream/beige (the "next default").
- Inter, Geist, Space Grotesk, Instrument *Serif*, a serif-italic accent word in a headline.
- ALL-CAPS section labels, a badge above the H1, tiny numbered section labels, "1-2-3" step rows, stat banners.
- Identical icon feature cards, coloured left/top borders on cards, stock shadcn Card or Badge.
- Pulsing status dots, decorative blinking cursors, marquees, bounce or elastic easing, confetti.
- Hooded hackers, matrix code, padlock and shield clip-art, emoji icons.
- Em-dash-heavy copy, "seamless", "unlock", "leverage".

Sources: [Krebs, "Design slop" (Apr 2026)](https://adriankrebs.ch/blog/design-slop/), [impeccable.style/slop](https://www.impeccable.style/slop), [why the AI purple](https://prg.sh/ramblings/Why-Your-AI-Keeps-Building-the-Same-Purple-Gradient-Website).

## 7. Reference library (what we took from each)

**Games**
- [Reigns](https://www.gamedeveloper.com/design/game-design-deep-dive-creating-an-adaptive-narrative-in-i-reigns-i-): impact preview dots.
- [Papers, Please](https://dukope.com/devlogs/papers-please/tig-00): the inspect-and-cite debrief.
- [Lifeline](https://www.gamedeveloper.com/design/building-a-narrative-out-of-push-notifications-in-i-lifeline-i-): human reply pacing.
- [Emily Is Away](https://emshort.blog/tag/kyle-seeley/): type-delete-retype.
- [SIMULACRA 2](https://www.gamedeveloper.com/design/deep-dive-turning-phone-ux-into-game-mechanics-in-horror-game-i-simulacra-2-i-): badges as quest markers; the NPC drives the conversation.
- [Sara Is Missing](https://kotaku.com/a-horror-game-about-finding-a-strangers-phone-1789275686): the phone breaks its rules once.
- [Bury Me, My Love](https://kotaku.com/bury-me-my-love-tells-a-moving-story-with-text-message-1820228225): delayed consequence.
- [Replica](http://www.148apps.com/reviews/replica-review/): open on a lock screen.

**Motion craft**
- [Emil Kowalski: 7 tips](https://emilkowal.ski/ui/7-practical-animation-tips), [Great animations](https://emilkowal.ski/ui/great-animations).
- [Rauno: interaction design](https://rauno.me/craft/interaction-design).
- [WWDC18: Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/).
- [Family Values](https://benji.org/family-values).
- motion.dev: [transitions](https://motion.dev/docs/react-transitions), [layout animations](https://motion.dev/docs/react-layout-animations), [performance](https://motion.dev/docs/performance), [accessibility](https://motion.dev/docs/react-accessibility).

**Systems**
- [Material 3 Expressive research](https://design.google/library/expressive-material-design-google-research): people spotted key elements up to 4× faster, but only when standard patterns were kept.
- [M3 MotionScheme](https://developer.android.com/reference/kotlin/androidx/compose/material3/MotionScheme).
- Apple HIG: [feedback](https://developer.apple.com/design/human-interface-guidelines/feedback), [motion](https://developer.apple.com/design/human-interface-guidelines/motion), [designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games).

**Websites**
- [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines).
- [Stripe: CSS device frames](https://stripe.com/blog/connect-front-end-experience).
- [Linear redesign: 3-variable themes and contrast](https://linear.app/now/how-we-redesigned-the-linear-ui).
- [apple.com/iphone](https://www.apple.com/iphone/): one idea per module, terse headlines.
