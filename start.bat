@echo off
echo.
echo  =========================================
echo   VARDAAN - Sign Language Platform Setup
echo  =========================================
echo.

echo [1/3] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo  ERROR: Node.js not found!
    echo  Download from: https://nodejs.org
    pause
    exit /b 1
)
echo  Node.js found!

echo.
echo [2/3] Installing backend dependencies...
cd backend
npm install
if errorlevel 1 (
    echo  ERROR: npm install failed
    pause
    exit /b 1
)
echo  Dependencies installed!

echo.
echo [3/3] Starting VARDAAN server...
echo.
echo  Server starting on http://localhost:5000
echo  Open frontend/index.html in Chrome
echo.
echo  Press Ctrl+C to stop the server
echo.
npm start
