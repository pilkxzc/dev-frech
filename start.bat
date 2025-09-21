@echo off
echo Starting Dev Frech Server...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if MongoDB is running
net start | findstr "MongoDB" >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: MongoDB service is not running
    echo Please start MongoDB or use MongoDB Atlas
    echo.
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
    echo.
)

REM Create necessary directories
if not exist "uploads" mkdir uploads
if not exist "repositories" mkdir repositories

REM Start the server
echo Starting server on http://localhost:5000
echo Press Ctrl+C to stop the server
echo.
npm start
