@echo off
REM Quick Start Script for Telegram Chatbot (Windows)

echo.
echo 🤖 Telegram Todo Chatbot - Quick Start Setup (Windows)
echo =====================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js v14 or higher.
    echo    Download from: https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js found: %NODE_VERSION%
echo.

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ npm is not installed.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo ✅ npm found: %NPM_VERSION%
echo.

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully
echo.

REM Create .env if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file from .env.example...
    copy .env.example .env
    echo ✅ .env created
    echo.
    echo ⚠️  IMPORTANT: Edit .env and update the following:
    echo    - BOT_TOKEN: Get from @BotFather on Telegram
    echo    - MONGODB_URI: Set up MongoDB or use MongoDB Atlas
    echo.
)

REM Create logs directory
if not exist logs (
    mkdir logs
    echo ✅ Created logs directory
)

echo.
echo ✨ Setup complete!
echo.
echo 📝 Next steps:
echo 1. Edit .env with your Telegram Bot Token and MongoDB URI
echo 2. Start the bot with: npm start ^(or npm run dev for development^)
echo.
echo 📚 For more information, see README.md
echo.
pause
