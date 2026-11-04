# Teacher demo guide

Main option: open https://hackathon-app-silk.vercel.app on any phone or laptop. Live AI is already on there.

## Run it on your own laptop (live AI, phones on the same Wi-Fi)

1. Put your key in `.env.local`, one line: `GROQ_API_KEY=gsk_...` (see `.env.example`). No key is fine: the scammer falls back to scripted lines.
2. Run `npm run demo`. It builds the app and serves it with the AI endpoints on port 4173.
3. Open the "Network" URL Vite prints on any phone on the same Wi-Fi.
   - Windows Firewall: click Allow and tick Public.
   - Use the Wi-Fi IP, not 192.168.56.1 (that is a virtual adapter).
4. Click "Watch the demo", or open `/?demo=1`, to play the 90-second run automatically. "Stop demo" ends it.
5. If the Wi-Fi isolates devices (school networks often do), switch to a phone hotspot.

## Backup on any PC

1. **No Node, no internet:** copy `offline/ScamRange.html` to the PC (USB stick, or download it from GitHub), double-click it, and use Chrome or Edge. It runs in scripted mode, Live AI shows "offline", and "Watch the demo" works. Rebuild it with `npm run offline`.
2. **PC with Node:** double-click `Start Scam Range.bat`. It installs, builds and serves on http://localhost:4173 (phones on the same Wi-Fi use the "Network" URL). Put `GROQ_API_KEY` in `.env.local` for live AI.
3. **Live cloud link:** https://hackathon-app-silk.vercel.app
