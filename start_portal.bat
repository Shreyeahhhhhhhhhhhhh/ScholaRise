@echo off
TITLE Scholarship Portal Launcher

echo Setting Local Paths for Python and Node.js...
set "PATH=C:\Users\Shreya Kalal\tools\node-v22.16.0-win-x64;C:\Users\Shreya Kalal\tools\python;C:\Users\Shreya Kalal\tools\python\Scripts;%PATH%"

echo Starting Backend API (main:app)...
start "Scholarship Backend" cmd /k "cd /d "%~dp0backend" && python -m uvicorn main:app --reload --port 8000"

echo Starting Frontend Application...
start "Scholarship Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ===================================================
echo Scholarship Portal is starting in new windows!
echo.
echo Application Address: http://localhost:3000
echo Backend API Swagger: http://localhost:8000/docs
echo ===================================================
echo.
