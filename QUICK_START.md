# ⚡ Quick Start Guide

Get your Telegram bot running in **5 minutes**!

## Step 1: Prerequisites (1 minute)

### What you need:
- ✅ Node.js v14+ ([Download](https://nodejs.org/))
- ✅ Telegram app installed
- ✅ A text editor

## Step 2: Get Your Bot Token (2 minutes)

1. Open Telegram and search for **`@BotFather`**
2. Send `/start`
3. Send `/newbot`
4. Choose a name (e.g., "My Todo Bot")
5. Choose a username (e.g., "mytodobot_123")
6. Copy the token that appears (looks like: `123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11`)

## Step 3: Setup Project (1 minute)

**Windows:**
```bash
cd telegram-chatbot
setup.bat
```

**Mac/Linux:**
```bash
cd telegram-chatbot
chmod +x setup.sh
./setup.sh
```

## Step 4: Configure Environment (30 seconds)

1. Open `.env` file in your editor
2. Paste your bot token:
   ```
   BOT_TOKEN=your_token_here
   ```
3. Save the file (no database configuration needed!)

## Step 5: Start the Bot (1 minute)

**Start the bot:**
```bash
npm start
```

You should see:
```
[info]: File database initialized
[info]: Bot launched with polling
```

Data will be stored in JSON files in the `data/` directory.

## Testing Your Bot

1. Open Telegram
2. Search for your bot username (e.g., `@mytodobot_123`)
3. Click Start or send `/start`
4. Try these commands:
   ```
   /add Buy milk
   /add Study #high
   /list
   /done 1
   ```

## 🎉 Success!

Your bot is now running! Try these:
- `/add <task>` - Add a task
- `/list` - See all tasks
- `/done <number>` - Complete a task
- `/help` - See all commands

## 📍 Common Issues

### "Bot not responding"
- Verify BOT_TOKEN in .env is correct
- Make sure npm start completed without errors
- Look for errors in terminal

### "Data not being saved"
- Check if `data/` directory was created
- Verify file permissions on `data/` folder
- Check disk space availability

### "Unknown command" when sending /start
- The bot needs a few seconds to connect
- Try sending the command again

## 📚 Next Steps

- Read [README.md](README.md) for full documentation
- Read [DEPLOYMENT.md](DEPLOYMENT.md) to deploy to production
- Customize reminders in `.env`
- Backup your `data/` directory regularly

## 🆘 Need Help?

1. Check logs in `logs/bot.log`
2. Verify MongoDB is running
3. Verify bot token is correct in .env
4. See [README.md](README.md) troubleshooting section

---

**Enjoy your new Telegram bot! 🤖**
