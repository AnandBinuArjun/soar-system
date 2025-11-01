@echo off
cls
echo ========================================
echo    SOAR SECURITY SYSTEM STARTUP
echo ========================================
echo.
echo ✅ Threat Detection:     [ACTIVE]
echo ✅ Phishing Defense:    [ACTIVE]
echo ✅ SOC Automation:      [ACTIVE]
echo.
echo Starting Discord Bot and SOAR System...
echo.
node start-combined.js
pause