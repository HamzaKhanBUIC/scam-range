@echo off
cd /d "%~dp0"
echo ============================================
echo   Scam Range
echo   Open: http://localhost:4173
echo   Phones on the same Wi-Fi: use the "Network" URL below
echo   Press Ctrl+C to stop
echo ============================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Double-click offline\ScamRange.html instead.
  start "" "offline\ScamRange.html"
  pause
  exit /b
)
if not exist node_modules call npm install
call npm run build
start "" cmd /c "timeout /t 4 >nul & start http://localhost:4173"
npx vite preview --host 0.0.0.0 --port 4173 --strictPort
pause
