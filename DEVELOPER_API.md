# 📖 Developer API Documentation

Comprehensive guide for extending and customizing the Telegram chatbot.

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────┐
│         Telegram User                        │
└──────────────────┬──────────────────────────┘
                   │
        ┌──────────▼──────────┐
        │   Telegram API      │
        └──────────┬──────────┘
                   │
    ┌──────────────▼──────────────┐
    │  Telegraf Bot Framework     │
    │  (Message Routing)          │
    └──────────────┬──────────────┘
                   │
    ┌──────────────▼──────────────────────────────┐
    │ BotHandlers & Command Middleware            │
    │  - /start, /add, /list, /done, etc          │
    └──────────────┬──────────────────────────────┘
                   │
    ┌──────────────────────────────────────────────┐
    │             Services Layer                   │
    │ ┌──────────┐ ┌─────────┐ ┌──────────────┐  │
    │ │  User    │ │  Todo   │ │  Scheduler   │  │
    │ │ Service  │ │ Service │ │  Service     │  │
    │ └──────────┘ └─────────┘ └──────────────┘  │
    └──────────────┬──────────────────────────────┘
                   │
    ┌──────────────▼──────────────┐
    │   Database (MongoDB)         │
    │  - User Collection           │
    │  - Todo Collection           │
    └─────────────────────────────┘
```

## 📁 Module Reference

### BotHandlers.js

Main handler for all Telegram commands.

```javascript
// Available methods
BotHandlers.handleStart(ctx)      // /start command
BotHandlers.handleHelp(ctx)       // /help command
BotHandlers.handleAdd(ctx)        // /add command
BotHandlers.handleList(ctx)       // /list command
BotHandlers.handleDone(ctx)       // /mark done
BotHandlers.handleDelete(ctx)     // /delete command
BotHandlers.handleClean(ctx)      // /clean command
```

#### Adding a New Command

```javascript
// In BotHandlers.js
static async handleNewCommand(ctx) {
  try {
    const user = await getOrCreateUser(ctx);
    // Your logic here
    await ctx.reply('✅ Command executed!');
  } catch (error) {
    logger.error('Error in handleNewCommand', { error: error.message });
    await ctx.reply('❌ An error occurred');
  }
}

// In BotService.js
this.bot.command('newcommand', BotHandlers.handleNewCommand.bind(BotHandlers));
```

### UserService.js

Service for user-related operations.

```javascript
// Available methods
UserService.getUserById(userId)              // Get user by ID
UserService.createOrUpdateUser(userId, data) // Create or update
UserService.getUserProfile(userId)           // Get user profile
UserService.updateLastInteraction(userId, ip) // Update interaction
UserService.getAllActiveUsers()              // Get all active users
UserService.deactivateUser(userId)           // Deactivate user
```

#### Example Usage

```javascript
const user = await UserService.getUserById(123456789);
console.log(user.firstName, user.lastInteractionIp);

// Update user
const updated = await UserService.createOrUpdateUser(123456789, {
  firstName: 'John',
  username: 'john_doe'
});
```

### TodoService.js

Service for todo/task management.

```javascript
// Available methods
TodoService.addTodo(userId, title, description, priority)
TodoService.getTodosByUserId(userId, filterCompleted)
TodoService.getIncompleteTodos(userId)
TodoService.completeTodo(userId, todoId)
TodoService.deleteTodo(userId, todoId)
TodoService.postponeIncompleteTodos(userId)
TodoService.getIncompleteCount(userId)
TodoService.formatTodosForDisplay(todos)
```

#### Example Usage

```javascript
// Add a todo
const todo = await TodoService.addTodo(
  userId,
  'Learn Node.js',
  'Complete tutorials',
  'high'
);

// Get all todos
const todos = await TodoService.getTodosByUserId(userId);

// Mark as done
const completed = await TodoService.completeTodo(userId, todo._id);

// Format for display
const message = TodoService.formatTodosForDisplay(todos);
```

### SchedulerService.js

Handles automated reminders and tasks.

```javascript
// Available methods
SchedulerService.initialize(bot)           // Initialize with bot
SchedulerService.scheduleMorningReminder() // Schedule 7 AM
SchedulerService.scheduleEveningReminder() // Schedule 7 PM
SchedulerService.scheduleCleanupReminder() // Schedule 8 PM
SchedulerService.sendMorningReminders()    // Send reminders now
SchedulerService.sendEveningReminders()    // Send reminders now
SchedulerService.postponeIncompleteReminders() // Postpone now
SchedulerService.startAll()                // Start all tasks
SchedulerService.stopAll()                 // Stop all tasks
```

#### Adding a Custom Reminder

```javascript
static scheduleCustomReminder(hour, minute) {
  const cronExpression = `${minute} ${hour} * * *`;
  
  const task = cron.schedule(cronExpression, async () => {
    logger.info('Custom reminder executing');
    // Your logic here
  });
  
  this.schedulerTasks.push(task);
}

// Usage
SchedulerService.scheduleCustomReminder(14, 30); // 2:30 PM daily
```

### DatabaseService.js

Handles MongoDB connections.

```javascript
// Available methods
DatabaseService.connect()      // Connect to database
DatabaseService.disconnect()   // Close connection
DatabaseService.isConnected()  // Check connection status
```

## 📊 Database Models

### User Model

```javascript
{
  userId: Number,           // Required, Unique
  username: String,
  firstName: String,
  lastName: String,
  lastInteractionIp: String,
  lastInteractionTime: Date,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Todo Model

```javascript
{
  userId: Number,          // Required
  title: String,           // Required
  description: String,
  isCompleted: Boolean,
  dueDate: Date,
  priority: String,        // 'low', 'medium', 'high'
  completedAt: Date,
  postponedDate: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔍 Querying Examples

### Find todos by user
```javascript
const Todo = require('./models/Todo');

const userTodos = await Todo.find({ userId: 123456789 });
const incompleteTodos = await Todo.find({ userId: 123456789, isCompleted: false });
const highPriorityTodos = await Todo.find({ 
  userId: 123456789, 
  priority: 'high' 
});
```

### Find users
```javascript
const User = require('./models/User');

const user = await User.findOne({ userId: 123456789 });
const activeUsers = await User.find({ isActive: true });
```

## 🔗 API Endpoints (Webhook Mode)

### GET /health
Check bot status
```bash
curl https://localhost/health
# Response: { "status": "ok", "mode": "polling" }
```

### GET /status
Get bot status details
```bash
curl https://localhost/status
# Response: { "status": "Bot is running in polling mode" }
```

### POST /bot
Webhook endpoint for Telegram updates (automatic)

## 🛠️ Extending the Bot

### Adding a New Command

1. **Create handler method in BotHandlers.js:**
```javascript
static async handleStats(ctx) {
  try {
    const user = await getOrCreateUser(ctx);
    const todos = await TodoService.getTodosByUserId(user.userId);
    const completed = todos.filter(t => t.isCompleted).length;
    const pending = todos.filter(t => !t.isCompleted).length;
    
    const message = `📊 Your Stats:\n\n✅ Completed: ${completed}\n⏳ Pending: ${pending}`;
    await ctx.reply(message);
  } catch (error) {
    logger.error('Error in handleStats', { error: error.message });
    await ctx.reply('❌ Error getting stats');
  }
}
```

2. **Register in BotService.js:**
```javascript
this.bot.command('stats', BotHandlers.handleStats.bind(BotHandlers));
```

### Adding a New Scheduled Task

```javascript
// In SchedulerService.js
static scheduleNoonReminder() {
  const cronExpression = '0 12 * * *'; // 12 PM daily
  
  const task = cron.schedule(cronExpression, async () => {
    logger.info('Noon reminder executing');
    
    const users = await UserService.getAllActiveUsers();
    for (const user of users) {
      try {
        await this.bot.telegram.sendMessage(
          user.userId,
          '☀️ Time for lunch! Don\'t forget your afternoon tasks.'
        );
      } catch (error) {
        logger.error('Error sending noon reminder', { userId: user.userId, error: error.message });
      }
    }
  });

  this.schedulerTasks.push(task);
}

// Start in SchedulerService.startAll()
static startAll() {
  this.scheduleMorningReminder();
  this.scheduleEveningReminder();
  this.scheduleCleanupReminder();
  this.scheduleNoonReminder(); // Add this
}
```

### Adding Database Persistence

```javascript
// In TodoService.js
static async saveTodoPreferences(userId, preferences) {
  try {
    // Create a new collection for preferences
    const Preference = require('../models/Preference');
    
    const pref = await Preference.findOneAndUpdate(
      { userId },
      { $set: preferences },
      { upsert: true, new: true }
    );
    return pref;
  } catch (error) {
    logger.error('Error saving preferences', { userId, error: error.message });
    throw error;
  }
}
```

## 🧪 Testing

### Unit Testing Example

```javascript
// test/todoService.test.js
const TodoService = require('../src/services/TodoService');

describe('TodoService', () => {
  it('should add a todo', async () => {
    const todo = await TodoService.addTodo(
      123456789,
      'Test task',
      'Description',
      'high'
    );
    
    expect(todo.title).toBe('Test task');
    expect(todo.priority).toBe('high');
  });
});
```

## 📝 Logging Usage

```javascript
const logger = require('./utils/logger');

// Different log levels
logger.error('Error occurred', { userId: 123, error: 'Details' });
logger.warn('Warning message', { metadata: 'value' });
logger.info('Info message', { context: 'data' });
logger.debug('Debug message', { details: 'info' });
```

## 🔒 Error Handling Best Practices

```javascript
// Always wrap in try-catch
try {
  const user = await getOrCreateUser(ctx);
  const todos = await TodoService.getTodosByUserId(user.userId);
  
  if (!todos || todos.length === 0) {
    await ctx.reply('ℹ️ No todos found');
    return;
  }
  
  const message = TodoService.formatTodosForDisplay(todos);
  await ctx.reply(message, { parse_mode: 'Markdown' });
} catch (error) {
  // Always log the error
  logger.error('Error in handleList', { 
    error: error.message,
    userId: ctx.from?.id 
  });
  
  // Always send user-friendly response
  await ctx.reply('❌ An error occurred. Please try again.');
}
```

## 🚀 Performance Optimization

### Database Indexes
```javascript
// Already implemented in models
userSchema.index({ userId: 1 });
todoSchema.index({ userId: 1, isCompleted: 1 });
```

### Caching (Optional)
```javascript
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 300 });

// Cache user data
const user = cache.get(`user_${userId}`) || 
             await UserService.getUserById(userId);
cache.set(`user_${userId}`, user);
```

## 📚 Useful Resources

- [Telegraf Documentation](https://telegraf.js.org/)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [Mongoose Documentation](https://mongoosejs.com/)
- [Node Cron](https://github.com/node-cron/node-cron)

---

**Happy coding! 🚀**
