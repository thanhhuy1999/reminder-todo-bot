# 🤖 Telegram Todo Chatbot

A feature-rich Telegram chatbot built with Node.js that helps users manage their daily tasks with automated reminders, todo management, and request tracking.

## ✨ Features

### 1. **User Identification & Profile Management**
- Automatically captures and stores Telegram user ID
- Maintains user profiles with: userId, username, firstName, lastName
- Tracks user activity and last interaction timestamps

### 2. **Request Source Tracking**
- Logs request origin and metadata
- Captures IP addresses from webhook headers
- Records timestamps for all user interactions
- Maintains interaction history per user

### 3. **Scheduled Reminders**
- **7:00 AM Daily**: Morning reminder with pending task count
- **7:00 PM Daily**: Evening reminder with task list
- **8:00 PM Daily**: Smart cleanup - automatically postpones incomplete tasks

### 4. **Todo Management System**
Users can:
- ✅ Add new todos with priority levels (#high, #medium, #low)
- 📋 List all todos (completed and pending)
- ✔️ Mark todos as completed
- 🗑️ Delete todos
- 🧹 Clean up completed todos

### 5. **Smart Reminder Logic**
- At 8 PM, incomplete todos are automatically rescheduled for tomorrow
- Users are notified about postponed tasks
- Prevents task loss and enables better task management

## 🏗️ Project Structure

```
telegram-chatbot/
├── src/
│   ├── models/
│   │   ├── User.js          # User database schema
│   │   └── Todo.js          # Todo database schema
│   ├── services/
│   │   ├── UserService.js       # User operations
│   │   ├── TodoService.js       # Todo operations
│   │   ├── SchedulerService.js  # Automated reminders
│   │   ├── BotService.js        # Bot initialization
│   │   └── DatabaseService.js   # Database connection
│   ├── handlers/
│   │   └── BotHandlers.js   # Command handlers
│   ├── utils/
│   │   ├── logger.js        # Logging setup
│   │   ├── helpers.js       # Utility functions
│   │   └── WebhookServer.js # Express server
│   └── index.js             # Main entry point
├── config/
│   └── config.js            # Configuration manager
├── .env                     # Environment variables (local)
├── .env.example             # Environment template
├── package.json             # Dependencies
└── README.md               # This file
```

## 🚀 Getting Started

## 🚀 Getting Started

### Prerequisites
- **Node.js** v14 or higher
- **Telegram Bot Token** (from @BotFather)

### Step 1: Clone and Setup

```bash
# Clone the repository
git clone <repo-url>
cd telegram-chatbot

# Install dependencies
npm install
```

### Step 2: Configure Environment

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your settings
# Windows: notepad .env
# Mac/Linux: nano .env
```

### Step 3: Get Your Bot Token

1. Open Telegram and search for `@BotFather`
2. Send `/start` then `/newbot`
3. Choose a name and unique username for your bot
4. Copy the HTTP API token
5. Paste it in `.env` as `BOT_TOKEN`

### Step 4: Run the Bot

#### Development (Polling Mode)
```bash
npm run dev
```

Or with standard Node:
```bash
npm start
```

The bot will run in **polling mode**, continuously checking for new messages. Data will be stored in JSON files in the `data/` directory.

#### Production (Webhook Mode)

##### Option 1: Using ngrok (for testing)
```bash
# Install ngrok from https://ngrok.com/
# Run ngrok to expose your local server
ngrok http 3000

# Copy the HTTPS URL (e.g., https://abc123.ngrok.io)
# Update .env:
BOT_WEBHOOK_URL=https://abc123.ngrok.io/bot

# Start the bot
npm start
```

##### Option 2: Deploy to Cloud (Heroku, AWS, DigitalOcean, etc.)
```bash
# Set environment variables on your hosting platform
# Update BOT_WEBHOOK_URL to your production domain

# Deploy and start
npm start
```

The bot will run in **webhook mode**, receiving updates directly from Telegram.

## 📋 Available Commands

| Command | Description | Example |
|---------|-------------|---------|
| `/start` | Show welcome message | `/start` |
| `/help` | Display all commands | `/help` |
| `/add <task>` | Add a new todo | `/add Buy groceries #high` |
| `/list` | Show all todos | `/list` |
| `/done <number>` | Mark todo as completed | `/done 1` |
| `/delete <number>` | Delete a todo | `/delete 1` |
| `/clean` | Delete all completed todos | `/clean` |

### Priority Levels
```
/add Buy groceries #high    # High priority (red)
/add Read a book #medium    # Medium priority (yellow)
/add Take a walk #low       # Low priority (green)
```

## 🔧 Configuration

Edit `.env` to customize:

```env
# Reminder times (24-hour format)
REMINDER_MORNING_TIME=07:00
REMINDER_EVENING_TIME=19:00
REMINDER_CLEANUP_TIME=20:00

# Custom reminder messages
REMINDER_MESSAGE=Don't forget your tasks!
REMINDER_POSTPONE_MESSAGE=Tasks postponed to tomorrow.

# Server settings
PORT=3000
NODE_ENV=development
LOG_LEVEL=info
```

## 📊 File-Based Data Storage

Data is stored as JSON files in the `data/` directory:

```
data/
├── users/
│   ├── 123456789.json      # User data (one file per user)
│   └── 987654321.json
└── todos/
    ├── 123456789.json      # User's todos (one file per user)
    └── 987654321.json
```

### User Data Structure (JSON)
```json
{
  "userId": 123456789,
  "username": "john_doe",
  "firstName": "John",
  "lastName": "Doe",
  "lastInteractionIp": "192.168.1.1",
  "lastInteractionTime": "2024-03-21T10:30:00.000Z",
  "isActive": true,
  "createdAt": "2024-03-21T09:00:00.000Z",
  "updatedAt": "2024-03-21T10:30:00.000Z"
}
```

### Todo Data Structure (JSON)
```json
[
  {
    "_id": "1710998400000",
    "userId": 123456789,
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "isCompleted": false,
    "priority": "high",
    "dueDate": null,
    "completedAt": null,
    "postponedDate": null,
    "createdAt": "2024-03-21T09:15:00.000Z",
    "updatedAt": "2024-03-21T09:15:00.000Z"
  }
]
```

### Data Backup
**Important**: Back up the `data/` directory regularly!
```bash
# Backup
cp -r data/ data_backup_$(date +%Y%m%d)/

# Or use archiving
tar -czf data_backup_$(date +%Y%m%d).tar.gz data/
```

## 📝 Logging

Logs are stored in `logs/bot.log` with the following information:
- User interactions (commands, messages)
- Task operations (add, complete, delete)
- Reminder executions
- Errors and exceptions
- IP addresses and timestamps

### Log Levels
```
error   - Errors and failures
warn    - Warning messages
info    - General information (default)
debug   - Detailed debugging info
```

## 🐛 Troubleshooting

### Bot not receiving messages
- **Check 1**: Verify `BOT_TOKEN` is correct in `.env`
- **Check 2**: Make sure bot is running (`npm start`)
- **Check 3**: In polling mode, bot checks for updates every 30 seconds
- **Check 4**: Check logs in `logs/bot.log`

### Reminders not sending
- **Check 1**: Ensure file database is initialized (check `data/` directory)
- **Check 2**: Ensure scheduler is running (check logs for "scheduler initialized")
- **Check 3**: Check your system time - reminders use server time
- **Check 4**: Verify user is in database (send `/start` first)

### Data not persisting
- **Check 1**: Verify `data/users/` and `data/todos/` directories exist
- **Check 2**: Check file permissions on `data/` directory
- **Check 3**: Ensure disk space is available
- **Check 4**: Check logs for file I/O errors

### Webhook mode not working
- **Check 1**: Ensure `BOT_WEBHOOK_URL` is valid HTTPS
- **Check 2**: Verify server is accessible from internet
- **Check 3**: Check Express error handler logs
- **Check 4**: Test with: `curl https://your-domain.com/health`

## 📈 Performance Tips

1. **File Storage**: JSON files are fast for small to medium user counts
2. **Reminder Efficiency**: Scheduler runs in background, doesn't block requests
3. **Logging**: Set `LOG_LEVEL=warn` for production to reduce I/O
4. **Polling vs Webhook**: Use webhook for production (faster, more efficient)
5. **Data Backup**: Regularly backup the `data/` directory

## 🔐 Security Considerations

1. **Never commit `.env`**: Keep sensitive data in environment variables
2. **Use HTTPS**: Always use HTTPS for webhook URLs
3. **Validate input**: Bot validates all user inputs before processing
4. **IP logging**: Be aware of privacy implications when logging IPs
5. **Webhook secret**: Set `BOT_WEBHOOK_SECRET` for additional security

## 📚 Dependencies

- **telegraf** - Telegram bot framework
- **node-cron** - Task scheduling
- **express** - Web server for webhooks
- **winston** - Logging library
- **dotenv** - Environment variable management
- **axios** - HTTP client (for future API calls)

## 🚀 Deployment

### Heroku
```bash
# Create Heroku app
heroku create your-bot-name

# Set environment variables
heroku config:set BOT_TOKEN=your_token
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set BOT_WEBHOOK_URL=https://your-bot-name.herokuapp.com/bot

# Deploy
git push heroku main
```

### AWS Lambda + API Gateway
```javascript
// Can be adapted to run on Lambda with API Gateway webhook
// See AWS documentation for Telegraf Lambda integration
```

### DigitalOcean / VPS
```bash
# SSH into server
ssh root@your_server

# Clone repo and setup
git clone <repo>
cd telegram-chatbot
npm install

# Use PM2 to keep bot running
npm install -g pm2
pm2 start src/index.js --name telegram-bot
pm2 startup
pm2 save
```

## 📞 Support

For issues, questions, or suggestions:
1. Check logs in `logs/bot.log`
2. Review `.env` configuration
3. Verify `data/` directory permissions and contents
4. Verify bot token with @BotFather

## 📄 License

MIT License - Feel free to use this project for personal or commercial purposes.

---

**Happy task managing! 🎯**
