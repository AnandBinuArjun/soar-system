@echo off
cls
echo ========================================
echo    SOAR SECURITY SYSTEM - WEB DASHBOARD
echo ========================================
echo.
echo ✅ Threat Detection:     [ACTIVE]
echo ✅ Phishing Defense:    [ACTIVE]
echo ✅ SOC Automation:      [ACTIVE]
echo.
echo Starting SOAR Web Dashboard...
echo.
echo Dashboard will be available at http://localhost:3002
echo.
node src/main.js
pause