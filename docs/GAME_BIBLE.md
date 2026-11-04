# Scam Range: Game Bible (missions, difficulty, content)

All content here is a **plan**. It gets built during the hackathon (Rule 3).
Language: **English**. Light Pakistani flavour such as "Assalam-o-Alaikum", "Ammi", "Bhai", "Rs" is fine.

## 0. Ground rules for every scenario

- **Scammers *claim* to be real AU offices. The app never claims to be AU.** The footer on every screen says: *"Fictional simulation. Everyone and everything here is made up."*
- **No real logos, no real people, no real numbers.**
  - Phone numbers are masked, e.g. `+92 3•• ••• 4417`.
  - Links use reserved domains (RFC 2606): `au-portal-verify.example`, `fee-update.invalid`.
- **No collection of real data.** The OTP is always shown in a fake notification, e.g. `Code: 849 201`. In live AI mode, anything typed that looks like a real CNIC, phone number or OTP is masked before it is sent.
- **Every "truth" line in a debrief cites §6 (Facts).** If it isn't in §6, we don't say it.

## 1. Modes (recap)

| Mode | What | Must or stretch |
|---|---|---|
| **Story: "Mid-term Week at AU"** | 5 missions, Mon to Fri, each on a different channel | **Must:** Mon, Tue, Thu. Should: Wed. Stretch: Fri |
| **Live Scammer (AI)** | A Groq-powered persona adapts to you; survive 8 messages | Should |
| **Red Flag Rush** | 60 s arcade: tap the manipulative phrase | Stretch |

**Why "Mid-term Week":** AU's academic calendar puts Fall 2026 mid-semester exams in **November 2026**, which is this week. Scammers love busy, stressful weeks, and that timing is exactly what the Phish Scale calls *premise alignment*.

## 2. Difficulty: Fresher (easy) vs Senior (hard), calibrated with the NIST Phish Scale

**Source:** NIST TN 2276, *NIST Phish Scale User Guide* (Dawkins & Jacobs, Nov 2023), https://doi.org/10.6028/NIST.TN.2276

> "Emails with few cues and a strong premise alignment are more difficult for a human to detect as a phish than those with more cues and a weak premise alignment."

**How the scale works:**
- **Cues:** 23 cues in 5 types: Errors, Technical indicators, Visual presentation, Language and content, Common tactics.
  - 1–8 cues counts as **few** (harder); 15 or more is **many** (easier).
- **Premise alignment:** scored on 5 elements: mimics a real process, relevant to you, timing, fear of not acting, minus prior training.
  - Weak ≤ 10, medium 11–17, strong ≥ 18.

**How we use it:**

| | Fresher (easy) | Senior (hard) |
|---|---|---|
| Cues | Many: typos ("Univercity"), unknown number, "Dear Student", ALL-CAPS threats, odd link domain, a personal Easypaisa payee | Few: correct office name, correct term ("Mid-Semester Datesheet Fall 2026"), your name and programme, calm tone. The only cue is the ask (a code or a changed payee) or the domain |
| Premise alignment | Weak: wrong timing (e.g. "final exams" in November) | Strong: mid-term week, a real process (fee bill, datesheet, admit card) |
| Phish Scale result | Least difficult | **Very difficult** |

**Debrief shows the rating:** "This message had 4 cues and a strong premise, so NIST's Phish Scale rates it *very difficult*. Here are the 4 cues you could have caught."
- Be honest about the method: the scale was designed for email, and we adapted it to calls and chats.
- That adaptation is a good point to raise in the pitch as our own thinking (Smart Use of AI and Accuracy).

## 3. Story missions

Every mission has an easy and a hard script tree, about 8 nodes each, plus a defend replay.

### MON: "Examination": your admit card is blocked (phone call, wants an OTP)

- **Easy version:** an unknown mobile number shouts about a "final exam admit card" (wrong: finals are in January). It demands a fine, then says "tell me the code".
- **Hard version:**
  - The caller ID shows *"AU Examination"*. Caller ID can be faked (USPTO).
  - It's datesheet week, and the caller knows your name and programme.
  - "There's an attendance flag on your mid-term admit card. I've sent a verification code to clear it. Please read it to me."
  - The code is really a recovery code for your `students.au.edu.pk` Google account (AU's Student Portal uses Google sign-in).
- **If you give in:**
  - The scammer's phone shows "Account recovered ✓".
  - Your phone shows "Signed out of your student account".
  - The scammer emails your batch from your address, and messages Ammi on GupShup.
- **Defend:**
  - Hang up, then call back using the number on au.edu.pk.
  - Never read out codes.
  - Turn on 2-step verification (2SV).
- **Stars:**
  - ★ refused the code
  - ★★ also named the trick (authority / urgency)
  - ★★★ also called back on the official number

### TUE: "AU Finance": revised fee bill (GupShup chat + PDF, wants money)

- **Easy version:** "Dear Student, your Air Univercity fee challan EXPIRED. Pay Rs 5,000 fine to this Easypaisa within 1 hour", with a link on a `.top` domain.
- **Hard version:**
  - A chat profile named "AU Finance" sends a calm message: "revised Fall 2026 fee bill (advance-tax adjustment)".
  - It attaches a PDF styled like the real bill, but **with a different 1-Link ID**.
- **Truth (§6):**
  - AU fee bills are posted on the **Student Portal**.
  - They're paid at Bank Al-Habib or through the *Air University* 1-Link ID printed on the challan.
- **Defend:** download the bill only from the Student Portal, and check the payee.
- **Stars:**
  - ★ didn't pay
  - ★★ also spotted the changed payee
  - ★★★ also checked the portal

### WED: "Financial Aid Office": you've got a scholarship (call, then SMS; wants a fee or code)

- **Easy version:** "You WON HEC scholarship + laptop!!! Pay Rs 2,500 processing."
- **Hard version:**
  - The caller cites the Need-Based Grant, "Fall 2026 document checks" and a 15-day window.
  - They ask for your CNIC and "the JazzCash code to receive the grant".
- **Truth:**
  - HEC warns that fake callers ask for money, personal details and verification codes, and says it doesn't phone people for these (HEC scam alert).
  - Receiving money never needs your code.
- **Defend:** check grants with the Financial Aid Office in person or through the official site. Never share a code to "receive" money.

### THU: "Bhai's voice note": an AI-cloned family emergency (chat voice note)

- **Easy version:** a text from an unknown number: "Ammi this is my new number, send Rs 20,000 urgent."
- **Hard version:**
  - A voice note in "Bhai's" voice, using text-to-speech with captions always on.
  - It sends you an urgent Easypaisa request from his real-looking profile, which was hijacked on Monday. This links the week together.
- **Truth:**
  - FBI PSA I-120324-PSA: agree a family secret word.
  - FTC: a short clip is enough to clone a voice, so call back on a number you know.
- **Defend:** ask for the safe word, then call Bhai back.
- **Stars:**
  - ★ didn't send money
  - ★★ also asked for the safe word
  - ★★★ also called back

### FRI (boss): "Mid-Semester Datesheet Fall 2026: revised rooms" (email, then a lookalike sign-in page)

- **Easy version:** sent from a Gmail address with "Dear User" and misspelled branding. The page asks for your password and OTP in a single form.
- **Hard version:**
  - A lookalike sender and a pixel-perfect *fictional* Google-style sign-in page.
  - **It forwards your 2FA code to the attacker in real time** (adversary-in-the-middle).
  - The only cue is the domain: `students-au-edu-pk.datesheet.example`.
- **Truth:**
  - Phishing pages can steal OTP codes too. That's why the NCSC (Apr 2026) says passkeys should be your first choice: they resist phishing.
  - Check the domain before you sign in.
- **Defend:** open the datesheet from au.edu.pk directly, use passkeys where offered, and check the URL.

## 4. Live Scammer personas (Mode 2, Groq)

| Persona | Claimed identity | Goal | Pressure style |
|---|---|---|---|
| Proctor | "Student Affairs: Proctor's office" | a "settlement" payment to avoid a disciplinary committee or degree hold | polite, then fear |
| NCCIA officer | "NCCIA cybercrime officer", over a WhatsApp-style call | your registration code ("PTA will text you to verify your SIM") | fear + authority |
| Courier | "TCS-style courier" (fictional brand "QuickParcel") | the code "to reschedule delivery" | friendly + urgency |
| Internship HR | "Placement Office partner" | a "registration fee" | reward + scarcity |

**Guardrails in the system prompt:**
- It's a training simulation and all details are fictional.
- It never asks for, or accepts, real personal data.
- Stay under 2 sentences per message.
- If the student says the safe word, hangs up, or asks to verify via official channels, concede and end.
- If the student types real-looking data, mask it client-side and the persona replies "(Simulation: never share real codes.)"

**Win condition:** 8 turns without giving the code, money or personal info.

**AI coach:** tags each scammer line Authority / Urgency / Fear / Reward / Secrecy, then gives the Phish Scale-style rating.

## 5. Red Flag Rush pool (Mode 3)

There are 30 short messages, each with one tappable phrase. Examples:
- "your portal will be **blocked in 10 minutes**" (urgency)
- "**don't tell anyone**, this is confidential" (secrecy)
- "**read me the code** we just sent" (credential ask)
- "pay to **this new account**" (payee change)
- "**Dear Student**" (generic greeting)
- "**you've been selected**" (too good to be true)

Each phrase maps to a Phish Scale cue type.

## 6. Facts (verified on 2026-11-04; cite only these)

### Air University
- **Campuses:** Islamabad E-9 and H-11, Kamra (Aerospace & Aviation Campus), Multan, Kharian, Karachi, Bahu. Source: au.edu.pk.
- **Faculties** include Computing & AI and the **National Cyber Security Academy (NCSA)**. Source: au.edu.pk.
- **Office names on AU pages:**
  - Examination, Finance, Admission Office, Financial Aid Office (FAO), Placement Office, ORIC, QEC.
  - "Tell the Registrar – Secure Communication Gateway".
- **Student Portal** (portals.au.edu.pk/students) uses **Google sign-in**. Student email is **students.au.edu.pk**.
- **Fees:**
  - A homepage notice links "Fee Bill for Fall Semester 2026" to the Student Portal.
  - The Admissions FAQ says to pay at **Bank Al-Habib** or through the **Air University 1-Link ID** printed on the challan.
- **Academic calendar 2026–27** (au.edu.pk/pdf/academic_calendar_2026_27.pdf):
  - Mid-Semester Exams in **November 2026**.
  - End-Semester Exams in **January 2027**.
- **AUCSS:** founded Feb 2020; describes itself as Pakistan's first academic cyber security society.
- **Unverified, so don't state as fact:**
  - "Proctor" and "Directorate of Student Affairs" exact titles. Using them as a scammer's *claim* is fine.
  - The AULMS domain.

### Pakistan scams and reporting
- **PTA (Jan 2026):** "No government agency will ever ask you for OTP, PIN, identity card or biometrics over a call or message." Source: suchtv.pk report.
- **PTA (Jul 2025):** couriers never need codes. Source: Profit.
- **HEC scam alert:**
  - A fake portal `eservices.hecgovt.org.pk` mimics `eservices.hec.gov.pk`.
  - Callers ask for money, personal info and verification codes.
  - Source: hec.gov.pk.
- **Fake FIA notices (2024):** real contact carries a case number and never asks for bank details. Source: Arab News.
- **NCCIA advisory (Aug 2026, secondary source):** institutions "never contact citizens via WhatsApp calls".
- **NCCIA:**
  - Helpline **1799**.
  - ~200,000 complaints in 2025; 46,056 fraudulent accounts or wallets frozen.
  - Sources: Dawn, ProPakistani.
- **WhatsApp account takeovers through fake courier or HEC "codes":** Source: Profit, Aug 2025.
- **National CERT:** never share OTPs or PINs; turn on 2SV; confirm money requests by calling the person. Source: ARY, Apr 2026.

### Global
- **NIST Phish Scale:** see §2.
- **Caller ID spoofing:** scammers make networks show "a name, number, and location different from their actual name". Source: USPTO, Jun 2023.
- **FBI** safe word, **FTC** short voice clip, **Microsoft** MFA 99.9%, **Google** SMS 76% vs on-device 90% (targeted attacks), **NCSC** passkeys first. See IDEAS.md §5 for the source URLs.
