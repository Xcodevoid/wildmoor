@echo off
cd /d "%~dp0"
where node >nul 2>nul || goto missing
where cloudflared >nul 2>nul || goto missing
node relay.cjs --open
if errorlevel 1 pause
exit /b
:missing
echo The optional bridge needs Node.js and cloudflared. See README.md for download links.
pause
