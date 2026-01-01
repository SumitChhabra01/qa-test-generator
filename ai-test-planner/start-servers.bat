@echo off
echo ========================================
echo Starting AI Test Planner Servers
echo ========================================
echo.

REM Change to the project directory
cd /d "%~dp0"

REM Step 1: Stop any existing backend server on port 3001
echo [1/3] Stopping existing backend server...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001 ^| findstr LISTENING') do (
    echo Killing process %%a on port 3001...
    taskkill /PID %%a /F >nul 2>&1
)
timeout /t 2 /nobreak >nul

REM Step 2: Start backend server
echo [2/3] Starting backend server...
start "Backend Server" cmd /k "cd /d %~dp0 && npm run dev"
timeout /t 5 /nobreak >nul

REM Step 3: Start frontend server
echo [3/3] Starting frontend server...
cd ai-test-planner-frontend
start "Frontend Server" cmd /k "cd /d %~dp0ai-test-planner-frontend && npm start"
cd ..

echo.
echo ========================================
echo Servers are starting!
echo ========================================
echo Backend: http://localhost:3001
echo Frontend: http://localhost:3000
echo.
echo Both servers are running in separate windows.
echo Close those windows to stop the servers.
echo.
pause

