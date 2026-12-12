@echo off
cd /d "%~dp0"
echo Ringer-Timer: http://localhost:8907   (Strg+C beendet den Server)
start "" http://localhost:8907/
python -m http.server 8907
