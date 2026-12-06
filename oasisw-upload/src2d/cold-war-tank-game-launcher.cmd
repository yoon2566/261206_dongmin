@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0cold-war-tank-game-launcher.ps1"
if errorlevel 1 (
    echo.
    echo Game launcher failed. Please send a screenshot of this window.
    pause
)
