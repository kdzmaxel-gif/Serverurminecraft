@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || (echo Installez Node.js 24 LTS depuis nodejs.org puis relancez. & pause & exit /b 1)
if not exist node_modules\mineflayer\package.json (
 call npm install --ignore-scripts --no-audit --no-fund
 if errorlevel 1 (pause & exit /b 1)
)
set "PANEL_HOST=127.0.0.1"
set "PORT=5080"
set "PANEL_KEY="
for /f %%K in ('node -p "require('node:crypto').randomBytes(24).toString('hex')"') do set "PANEL_KEY=%%K"
echo Ouvrez http://127.0.0.1:5080
echo Cle privee de cette session : %PANEL_KEY%
echo Gardez cette fenetre ouverte. Ctrl+C pour quitter.
node panneau.js
pause
