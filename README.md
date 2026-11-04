# Scam Range: Code Mat Do

**Don't give the code.** A browser game where university students take a scammer's call in a safe place, watch the scammer's screen while it happens, and learn the tricks before a real one rings.

**Play it:** https://hackathon-app-silk.vercel.app

Built for the **Cyber Security Awareness Week hackathon (CSAW 2026)** at Air University, in two hours.

|            |                                                |
| ---------- | ---------------------------------------------- |
| Project by | **Hamza Imran** (2540221) and **Hamza Asif**   |
| Team lead  | **Hamza Imran**                                |
| Event      | CSAW 2026 hackathon, Air University, Islamabad |

---

## Why

Scammers don't hack phones, they hack people. In Pakistan the most common attacks on students are a phone call or a chat that sounds official and ends with one request: _read me the code_, _pay this bill_, _send money to this number_. Reading a poster about it doesn't help much. Hearing it once, safely, does.

Scam Range puts two phones side by side. Yours is in daylight. The scammer's is in the dark, and you can see everything on it: who they think you are, which trick they are using right now, and the next message they are typing. A bar between the phones shows who controls the conversation, and every reply you pick pulls it one way or the other.

## How a round works

1. **Answer.** It's 11:42 on a Monday in mid-term week. "AU Examination" is calling.
2. **Play.** Reply with the quick chips or type your own answer. The scammer adapts.
3. **Outcome.** Give in and you watch the takeover: your account opens on their phone, and Ammi gets a message asking for Rs 20,000. Refuse and you keep control.
4. **Debrief.** Go back through the call line by line and match each sentence to the trick it used. The call gets a difficulty rating from NIST's Phish Scale.
5. **Defend.** Switch on the protections that would have stopped it (2-step PIN, a family safe word, calling back on the official number) and replay the same attack. This time it hits a wall.
6. **Pass.** Save a card with three habits and the NCCIA helpline, **1799**.

Each mission has two levels. **Fresher** scams are full of mistakes and shouting. **Senior** scams use your name, your programme and the right office, and have almost nothing to catch.

## The week

| Day       | Caller           | Channel      | What they want                                     |
| --------- | ---------------- | ------------ | -------------------------------------------------- |
| Monday    | AU Examination   | Phone call   | The 6-digit code that unlocks your student account |
| Tuesday   | AU Finance       | GupShup chat | A fee payment to a 1-Link ID that isn't AU's       |
| Wednesday | AU Financial Aid | Phone call   | Your CNIC, then the code to your mobile wallet     |
| Thursday  | Bhai             | Voice note   | Rs 20,000 to an EasyCash number you don't know     |

**Live AI scammer.** Describe any scammer and an AI plays them, adapting to every reply. Without a connection, scripted lines take over so the mode still works.

## Every lesson has a source

Each "what's true" line in the debrief cites a public advisory: PTA, HEC, NCCIA, National CERT, the FBI, the FTC, the UK NCSC, USPTO, Google and NIST TN 2276 (the Phish Scale). The full list with links is in the game under **Sources**, and in [`src/data/facts.ts`](src/data/facts.ts).

Everything in the game is fictional. The offices are named the way a scammer would name them, but every person, number, link and app (GupShup, EasyCash, QuickParcel) is made up. The game is not an Air University service, collects no personal data, and masks anything typed into the live AI that looks like a code, CNIC or phone number before it leaves the browser.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command           | What it does                                                               |
| ----------------- | -------------------------------------------------------------------------- |
| `npm run dev`     | Development server                                                         |
| `npm run check`   | Typecheck, lint and production build                                       |
| `npm run demo`    | Build and serve on your Wi-Fi (port 4173) so phones can join               |
| `npm run offline` | Rebuild `offline/ScamRange.html`, a single file that runs with no internet |

For the live AI scammer, put a Groq key in `.env.local` (see `.env.example`). Without one, the scammer falls back to scripted lines.

**Links that are handy in a presentation**

- `/` the home page, with the game playing itself in the demo section
- `/#/play` the game
- `/#/play/mon/hard` straight into Monday on Senior
- `/#/live` the live AI scammer
- `/?demo=1` the 90-second demo, full screen

## Built with

Vite, React 19, TypeScript, Tailwind CSS 4, Motion, and Vercel functions calling Groq for the live scammer. Type is set in Unbounded, Instrument Sans and JetBrains Mono.

```
src/
  components/home/   the landing page
  components/stage/  the two phones, the control bar and the takeover
  components/debrief the debrief, defend and pass screens
  data/missions/     the four scenarios, Fresher and Senior scripts
  data/facts.ts      every sourced claim the game makes
  game/              the game engine, pacing, demo autopilot, Phish Scale
api/                 serverless functions for the live AI scammer and coach
```

## If it happens for real

Hang up. Call the office back on the number from its official website. Never read out a code, whoever asks. If you've already lost money or an account, call the **NCCIA helpline on 1799**, change your passwords, and tell your family before the scammer messages them.
