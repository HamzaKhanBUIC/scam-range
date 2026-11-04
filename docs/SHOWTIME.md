# Showtime: hosting, backups and the demo run-of-show

Goal: the demo **cannot fail**. Each layer below has a fallback.

## 1. Three ways to run (all from the same code)

| # | Mode | Command | Live AI? | Needs internet? | Use it when |
|---|---|---|---|---|---|
| 1 | **Cloud (primary)** | `npx vercel --prod` | ✅ Groq through `api/` functions | yes | Main demo; the QR for judges' phones |
| 2 | **Local production** | `npm run build` then `npm run preview -- --host` | ❌ (scripted mode switches on automatically) | no | Venue internet is down, or Vercel has a problem |
| 3 | **Local with AI** | `npx vercel env pull` then `npx vercel dev` | ✅ | yes (for Groq) | Testing the API locally during the build |

- **Scripted mode needs no internet.** Fonts come from `@fontsource`, bundled locally (no Google Fonts CDN), and all mission content is local data. Mode 2 is a complete game with zero network.
- **Demo from a production build, never the dev server.** `npm run dev` on a 2-core i3 is noticeably slower and can stutter during animations.
- **Shortcuts:** `npm run lan` = build + preview on `0.0.0.0:4173`. `npm run lan:ai` = `vercel dev` on `0.0.0.0:3000`. `npm run ship` = prod deploy.
  - Full "every device on uni Wi-Fi" checklist: ORCHESTRATION.md §7. In short:
    - Click **Allow access** on the Windows Firewall prompt (tick Public).
    - Use the Wi-Fi IP, not `192.168.56.1` (that's the VirtualBox adapter).
    - Open the app on the laptop through the LAN URL, so the QR code works.
- **Phones on local mode:** `--host` prints a LAN URL such as `http://192.168.x.x:4173`.
  - University Wi-Fi often blocks device-to-device traffic (client isolation).
  - Fix: start a **phone hotspot** and connect the laptop and the judges' phones to it.

## 2. Deploy early, deploy often

| Time | Action |
|---|---|
| 0:15 | First `npx vercel` (preview) with the skeleton. Proves the pipeline before there's anything to lose |
| 0:20 | You add the key yourself with `npx vercel env add GROQ_API_KEY`, for both Production and Preview |
| Each working slice | `npx vercel` (preview) and check it on a real phone |
| 1:25 | `npx vercel --prod`. This is the URL in the QR code and on the slides |
| 1:40 | **Freeze.** No deploys after this unless something is broken |

**Key safety:** the key lives only in Vercel env and the `api/` functions. Never use a `VITE_` prefix. Never commit `.env*` (it's already in `.gitignore`).

## 3. Backups (prepare at 1:30–1:40)

1. **A 90-second demo video.**
   - Record it with **Win + Alt + R** (Xbox Game Bar), which records the browser window.
   - Save it to the Desktop and drop it into the slides.
   - If everything fails, play the video and narrate.
2. **Screenshots** of each key moment in the slides: split screen, takeover, debrief, defend, rank card.
3. **A second device.** A teammate's phone with the prod URL already open and scripted mode loaded.
4. **Live AI fails?** The app falls back to scripted mode on its own. Say in the pitch: "it falls back so the lesson never breaks". That's a point in your favour, not an embarrassment.
5. **Laptop fails?** Open the prod URL from any lab PC or phone. Nothing is installed client-side.

## 4. Judge Mode (QR)

- The top bar has a "Play on your phone" button that opens a sheet with a large QR code (`qrcode.react`).
- **The QR encodes the deployed URL.** If the page is running on `localhost`, the sheet warns: *"Phones can't open localhost. Use the LAN URL or the live link."*
- Also show the short URL in text, for anyone whose camera fails.

## 5. T-minus 10 minutes before the pitch

- [ ] Laptop plugged in. Windows **Focus Assist on**, so no notification pop-ups on the projector.
- [ ] Close every other app (8 GB RAM). Only the browser and the slides stay open.
- [ ] Browser: the prod URL in a fresh tab, zoom at 100% (or 110% if the projector is small), bookmarks bar hidden, full screen (F11).
- [ ] Sound: test the ringtone on the venue speakers. If there's no audio, the captions carry the story.
- [ ] Run mission 1 once to warm up the API and the cache, then press "Reset" so the demo starts clean.
- [ ] QR slide ready. Video backup on the Desktop. Hotspot ready.
- [ ] Each teammate knows their 60 seconds and one Q&A answer.

## 6. Smoothness budget ("ultra smooth" on an i3 and a mid-range phone)

- **Animate only `transform` and `opacity`.** Never animate width, height, top or left (layout thrash).
- **No `backdrop-filter` blur** on large surfaces, and no huge blurred box-shadows. They're the most expensive things to paint on weak GPUs.
- **Springs from `motion`** for UI responses. One orchestrated sequence for the takeover, and nothing else running at the same time.
- **Respect `prefers-reduced-motion`**: replace motion with crossfades.
- **Fonts:** at most 3 families, variable font files via @fontsource, `font-display: swap`.
- **Check:** run the production build in Chrome DevTools → Performance with **4× CPU throttling**. Takeover frames should stay smooth.
