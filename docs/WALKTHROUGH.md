# Scam Range: player walkthrough (what the user sees, screen by screen)

**Design:** Direction A, "Daylight vs Darkness".
- A light, cool-grey stage.
- **Your phone is light (left), the scammer's phone is dark (right).**
- The bar between them is a tug of war: blue = you are in control, coral = the scammer is.

**Fonts:**
- **Unbounded** (chunky) for big moments.
- **Instrument Sans** for chat.
- **JetBrains Mono** for codes and the scammer's console.

**Always visible:**
- **Top bar:** "Scam Range" · a stepper (Brief → Play → Outcome → Debrief → Defend → Pass) · "Play on your phone" (QR) · mute · reset.
- **Footer:** "Fictional simulation. Everyone and everything here is made up."

---

## Screen 1: Title and week planner *(skipped in the emergency plan)*

```
┌──────────────────────────────────────────────────────────────┐
│ Scam Range                         [Play on your phone] [🔇] │
│                                                              │
│  Mid-term week at AU.                                        │
│  Five scammers. Five days. Don't give them the code.         │
│                                                              │
│  [Fresher (easy) | Senior (hard)]                            │
│                                                              │
│  Mon  Exam office call      ★★☆                              │
│  Tue  Fee bill on GupShup   ☆☆☆                              │
│  Wed  Scholarship call      locked                           │
│  Thu  Bhai's voice note     ☆☆☆                              │
│  Fri  Datesheet email       locked (boss)                    │
│                                                              │
│  [Play Monday]   [Live scammer (AI)]                         │
└──────────────────────────────────────────────────────────────┘
```

- It looks like a week planner. Stars show your best result per day.
- **Fresher** gives obvious scams; **Senior** gives hard ones. Both are calibrated with the NIST Phish Scale.

## Screen 2: Lock screen (the game opens on your phone)

- **Left (your phone, light):** 11:42. A notification slides in: "AU Examination: incoming call". Slide to answer.
- **Right (scammer, dark):** `Dialing target: Ayesha R. · BS Cyber Security`, a ringing animation, and the caller ID they chose: "AU Examination".
- **Divider:** about half blue, half coral, tense.

## Screen 3: The conversation (the main gameplay)

```
 YOUR PHONE (light)        ┃        SCAMMER'S PHONE (dark x-ray)
 ───────────────────       ┃        ────────────────────────────
 AU Examination  00:42     ┃        Target queue
                           ┃        Student account → awaiting code…
 "Assalam-o-Alaikum.       ┃
  Your mid-term admit      ┃        Playbook
  card has an attendance   ┃        ● Authority   (lit)
  flag. I've sent a code   ┃        ● Urgency     (lit)
  to clear it."            ┃        ○ Secrecy
                           ┃
 [ Who is this exactly? ]  ┃        Next message (typing…)
 [ Read the code      ]  ● ┃  ← dot = how big this choice's
 [ Hang up, call AU   ]    ┃    impact is (not the direction)
 [ type your reply…   ]    ┃
```

- **Replies:** tap a chip, or type freely. In Live mode, the AI adapts to what you type.
- **Hover preview (Reigns-style):** hovering a reply shows a dot on the divider. A bigger dot means a bigger impact, but it doesn't show the direction, so you have to judge.
- **Human pacing:** the scammer types with realistic pauses. Once per mission they **type, delete and retype** the manipulative line, and you can see them calculating.
- **The x-ray phone** shows what the scammer is really doing while they talk nicely: the target queue, and tactics lighting up.
- **The code arrives** as a notification toast on your phone: *"Your verification code is 849 201. Don't share it with anyone."*

## Screen 4a: Takeover (if you give the code)

This is the one big cinematic moment, about 1.2 s, and skippable:
1. Your phone breaks its own rules: the status bar changes, then "You've been signed out. Your account was opened on another device."
2. Your profile picture **flies across** to the scammer's phone.
3. **Darkness sweeps over the divider** and floods your side.
4. "Account taken over" appears in big Unbounded type.
5. The scammer's phone opens *your* chats and sends to **Ammi**: *"Ammi, emergency. My bank app isn't working. Please send Rs 20,000 to this number right now."*
6. A counter ticks: `Contacts messaged: 14`.

## Screen 4b: Safe ending (if you hang up or verify)

- The scammer's phone shows "Call ended". Daylight fills the divider.
- "You kept control" appears in Unbounded, with a quiet confirmation in `--secure` green.

## Screen 5: Debrief, "find the tricks" (Papers, Please-style inspection)

```
 TRANSCRIPT                              TRICKS
 "I'm calling from AU Examination"  ──▶  [Authority]  ✓ stamped
 "clear it before the datesheet…"   ──▶  [Urgency]    ✓
 "don't involve your class rep"     ──▶  [Secrecy]    ?
 "read me the code"                 ──▶  [Code ask]   ?

 NIST Phish Scale: 4 cues · strong premise → very difficult
 ★★☆   Find all 4 tricks for the second star
```

- **Click a line, then a trick.** A correct pair locks with a stamp-like press. The lines fly from the original bubbles into the transcript.
- **The AI coach** explains each trick in one sentence (in Live mode it is generated, in scripted mode it's written).
- **Sources** button: every claim comes with its link (PTA, NCCIA, FBI, NIST…).

## Screen 6: Defend, "arm yourself and replay"

- **Switches** (tactile, physical-feeling):
  - Two-step verification PIN.
  - Family safe word (you type one, e.g. "chai-42").
  - Call back on the official number.
- **Replay:** the same scammer and the same lines, and **they hit a wall**:
  - The scammer's phone: "2-step PIN required. Access denied."
  - Ammi replies to the fake request: "What's our safe word?"
  - Daylight pushes the darkness back across the divider.
- **The third star** is for choosing the right protections.

## Screen 7: Your pass (the takeaway)

A wallet-style card:

```
┌──────────────────────────────────┐
│ CODE-PROOF · Senior              │
│ Ayesha R.            ★★★  Mon    │
│ 1  Never share a code.           │
│ 2  Turn on 2-step verification.  │
│ 3  Agree a family safe word.     │
│ Scammed? Call NCCIA 1799         │
└──────────────────────────────────┘
[Save image]  [Next: Tuesday]  [Play on your phone]
```

- **"Save image"** exports a PNG (`modern-screenshot`).
- **The QR** lets anyone in the room play on their own phone.

## Live Scammer mode (AI)

1. Pick a persona: Proctor's office / NCCIA "officer" / courier / internship HR.
2. Chat freely. It's a Groq-powered scammer that adapts, with 2 sentences max per reply.
3. Survive 8 messages without giving a code, money or personal info.
4. **The coach** tags every scammer line with its tactic and gives you a resistance score.

**Safety:**
- Anything that looks like a real CNIC, phone number or OTP is masked automatically.
- If the AI is down, a scripted scammer takes over without breaking the flow.

## On a phone (judges scanning the QR)

- **Your phone fills the screen.** The divider becomes a thin bar along the top.
- **"See the scammer's screen"** slides up as a peek sheet.
- Every button is at least 44 px. The game works at 375 px wide.

## 90-second demo path (for the pitch)

1. **Lock screen.** Slide to answer the "AU Examination" call.
2. **Read the code.**
3. **Takeover.** The room sees Ammi get the Rs 20,000 message.
4. **Debrief.** Pair two tricks live, and show "very difficult" on the Phish Scale.
5. **Defend.** Flip two switches and replay. The scammer hits the wall.
6. **Pass card.** Then put the QR on screen: "Play it on your phone right now."
