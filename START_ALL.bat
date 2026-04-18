@echo off
REM ============================================
REM Voting System - One Click Startup Script
REM ============================================
REM This script starts MongoDB, Backend, and Frontend automatically

echo.
echo ============================================
echo    Voting System Startup
echo ============================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js found
echo.

REM Check if MongoDB is installed
mongod --version >nul 2>&1
if errorlevel 1 (
    echo WARNING: MongoDB is not installed or not in PATH
    echo Please install MongoDB from https://www.mongodb.com/try/download/community
    echo Or ensure mongod.exe is in your system PATH
    echo.
    pause
)

REM Start in background (requires 'start' command)
echo Starting services...
echo.

REM Start MongoDB in a new window
echo [1/3] Starting MongoDB...
start "MongoDB" cmd /k mongod

REM Wait for MongoDB to start
timeout /t 3 /nobreak

REM Start Backend in a new window
echo [2/3] Starting Backend Server (port 5000)...
cd /d %~dp0backend
start "Backend - Vote1" cmd /k npm start

REM Wait for backend to start
timeout /t 3 /nobreak

REM Start Frontend in a new window
echo [3/3] Starting Frontend (port 3000)...
cd /d %~dp0frontend
start "Frontend - Vote1" cmd /k npm start

REM Wait for frontend to compile
timeout /t 5 /nobreak
cd /d %~dp0

echo.
echo ============================================
echo    ✓ All Services Started!
echo ============================================
echo.
echo MongoDB  : mongodb://localhost:27017
echo Backend  : http://localhost:5000
echo Frontend : http://localhost:3000
echo.
echo Opening Frontend in Browser...
timeout /t 2 /nobreak
start http://localhost:3000
echo.
echo Login with any ID ending in @vote.com
echo Password: vote123
echo.
pause
