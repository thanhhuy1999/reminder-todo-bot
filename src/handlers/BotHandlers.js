const UserService = require('../services/UserService');
const TodoService = require('../services/TodoService');
const { getOrCreateUser } = require('../utils/helpers');
const logger = require('../utils/logger');

class BotHandlers {
  /**
   * Handle /start command
   */
  static async handleStart(ctx) {
    try {
      const user = await getOrCreateUser(ctx);
      
      const message = `
🤖 *Welcome to Your Todo Bot!*

Hi ${user.firstName || 'there'}! I'm here to help you manage your tasks and send you reminders.

*Available Commands:*
/add <task> - Add a new todo
/list - Show all your todos
/done <number> - Mark a todo as completed
/help - Show this help message

*Features:*
✅ Manage your daily tasks
🔔 Get reminders at 7 AM and 7 PM
📊 Track your productivity
🚀 Smart task scheduling

Let's get started! Use /add to create your first task.
      `;

      await ctx.reply(message, { parse_mode: 'Markdown' });
      logger.info('User started bot', { userId: user.userId });
    } catch (error) {
      logger.error('Error in handleStart', { error: error.message });
      await ctx.reply('❌ An error occurred. Please try again.');
    }
  }

  /**
   * Handle /help command
   */
  static async handleHelp(ctx) {
    try {
      const helpMessage = `
*📚 Available Commands:*

/start - Show welcome message
/help - Show this help message
/add <task> - Add a new todo
  Example: /add Buy groceries
  
/list - Show all your todos
  Shows pending and completed tasks
  
/done <number> - Mark a todo as completed
  Example: /done 1
  
/delete <number> - Delete a todo
  Example: /delete 1
  
/clean - Clear all completed todos

*🔔 Reminders:*
You'll receive automatic reminders at:
- 7:00 AM - Morning reminder
- 7:00 PM - Evening reminder
- 8:00 PM - Incomplete tasks will be postponed to tomorrow

*💡 Tips:*
- Add tasks with priority using tags: #high, #medium, #low
- Be specific with your tasks
- Check your tasks regularly
      `;

      await ctx.reply(helpMessage, { parse_mode: 'Markdown' });
    } catch (error) {
      logger.error('Error in handleHelp', { error: error.message });
      await ctx.reply('❌ An error occurred. Please try again.');
    }
  }

  /**
   * Handle /add command
   */
  static async handleAdd(ctx) {
    try {
      const user = await getOrCreateUser(ctx);
      const messageText = ctx.message.text;
      
      // Extract task from /add command
      const parts = messageText.split(/\s+/);
      if (parts.length < 2) {
        await ctx.reply('❌ Please provide a task. Example: /add Buy groceries');
        return;
      }

      const taskText = messageText.replace(/^\/add\s+/, '');
      
      // Extract priority from tags
      let priority = 'medium';
      let title = taskText;
      
      if (taskText.includes('#high')) {
        priority = 'high';
        title = taskText.replace('#high', '').trim();
      } else if (taskText.includes('#low')) {
        priority = 'low';
        title = taskText.replace('#low', '').trim();
      }

      const todo = await TodoService.addTodo(user.userId, title, null, priority);

      const priorityEmojis = { high: '🔴', medium: '🟡', low: '🟢' };
      await ctx.reply(
        `✅ Task added!\n\n${priorityEmojis[priority]} *${title}* (${priority} priority)`,
        { parse_mode: 'Markdown' }
      );

      logger.info('Todo added via command', { userId: user.userId, title });
    } catch (error) {
      logger.error('Error in handleAdd', { error: error.message });
      await ctx.reply('❌ Error adding task. Please try again.');
    }
  }

  /**
   * Handle /list command
   */
  static async handleList(ctx) {
    try {
      const user = await getOrCreateUser(ctx);
      const todos = await TodoService.getTodosByUserId(user.userId);
      
      const message = TodoService.formatTodosForDisplay(todos);
      await ctx.reply(message, { parse_mode: 'Markdown' });
    } catch (error) {
      logger.error('Error in handleList', { error: error.message });
      await ctx.reply('❌ Error fetching tasks. Please try again.');
    }
  }

  /**
   * Handle /done command
   */
  static async handleDone(ctx) {
    try {
      const user = await getOrCreateUser(ctx);
      const messageText = ctx.message.text;
      
      const parts = messageText.split(/\s+/);
      if (parts.length < 2) {
        await ctx.reply('❌ Please provide a task number. Example: /done 1');
        return;
      }

      const todoNumber = parseInt(parts[1]);
      if (isNaN(todoNumber) || todoNumber < 1) {
        await ctx.reply('❌ Invalid task number.');
        return;
      }

      const todos = await TodoService.getTodosByUserId(user.userId, false); // Get incomplete todos
      
      if (todoNumber > todos.length) {
        await ctx.reply('❌ Task not found.');
        return;
      }

      const todo = todos[todoNumber - 1];
      await TodoService.completeTodo(user.userId, todo._id);

      await ctx.reply(`✅ Task completed: *${todo.title}*`, { parse_mode: 'Markdown' });
      logger.info('Todo marked done via command', { userId: user.userId, todoId: todo._id });
    } catch (error) {
      logger.error('Error in handleDone', { error: error.message });
      await ctx.reply('❌ Error completing task. Please try again.');
    }
  }

  /**
   * Handle /delete command
   */
  static async handleDelete(ctx) {
    try {
      const user = await getOrCreateUser(ctx);
      const messageText = ctx.message.text;
      
      const parts = messageText.split(/\s+/);
      if (parts.length < 2) {
        await ctx.reply('❌ Please provide a task number. Example: /delete 1');
        return;
      }

      const todoNumber = parseInt(parts[1]);
      if (isNaN(todoNumber) || todoNumber < 1) {
        await ctx.reply('❌ Invalid task number.');
        return;
      }

      const todos = await TodoService.getTodosByUserId(user.userId);
      
      if (todoNumber > todos.length) {
        await ctx.reply('❌ Task not found.');
        return;
      }

      const todo = todos[todoNumber - 1];
      await TodoService.deleteTodo(user.userId, todo._id);

      await ctx.reply(`🗑️ Task deleted: *${todo.title}*`, { parse_mode: 'Markdown' });
      logger.info('Todo deleted via command', { userId: user.userId, todoId: todo._id });
    } catch (error) {
      logger.error('Error in handleDelete', { error: error.message });
      await ctx.reply('❌ Error deleting task. Please try again.');
    }
  }

  /**
   * Handle /clean command - clear all completed todos
   */
  static async handleClean(ctx) {
    try {
      const user = await getOrCreateUser(ctx);
      const completedTodos = await TodoService.getTodosByUserId(user.userId, true);
      
      if (completedTodos.length === 0) {
        await ctx.reply('ℹ️ No completed tasks to clean.');
        return;
      }

      for (const todo of completedTodos) {
        await TodoService.deleteTodo(user.userId, todo._id);
      }

      await ctx.reply(`🧹 Cleaned up ${completedTodos.length} completed task(s)!`);
      logger.info('Completed todos cleaned', { userId: user.userId, count: completedTodos.length });
    } catch (error) {
      logger.error('Error in handleClean', { error: error.message });
      await ctx.reply('❌ Error cleaning tasks. Please try again.');
    }
  }
}

module.exports = BotHandlers;
