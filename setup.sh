#!/usr/bin/env bash

# Quick Start Script for Telegram Chatbot

echo "🤖 Telegram Todo Chatbot - Quick Start Setup"
echo "=============================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v14 or higher."
    echo "   Download from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm found: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"
echo ""

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env created"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env and update the following:"
    echo "   - BOT_TOKEN: Get from @BotFather on Telegram"
    echo "   - MONGODB_URI: Set up MongoDB or use MongoDB Atlas"
    echo ""
fi

# Create logs directory
if [ ! -d logs ]; then
    mkdir logs
    echo "✅ Created logs directory"
fi

echo ""
echo "✨ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Edit .env with your Telegram Bot Token and MongoDB URI"
echo "2. Start the bot with: npm start (or npm run dev for development)"
echo ""
echo "📚 For more information, see README.md"
