const cron = require('node-cron');
const UserService = require('./UserService');
const TodoService = require('./TodoService');
const logger = require('../utils/logger');
const config = require('../../config/config');

class SchedulerService {
  static schedulerTasks = [];
  static bot = null;

  /**
   * Initialize scheduler with bot instance
   */
  static initialize(bot) {
    this.bot = bot;
    logger.info('Scheduler initialized');
  }

  /**
   * Parse time string (HH:MM) to cron expression
   */
  static timeToCron(timeStr) {
    // timeStr format: "07:00"
    const [hours, minutes] = timeStr.split(':');
    return `${minutes} ${hours} * * *`; // minute hour * * *
  }

  /**
   * Schedule morning reminder (7 AM) - TEST: runs every 1 minute
   */
  static scheduleMorningReminder() {
    // TEST: Change to '* * * * *' to run every 1 minute
    const cronExpression = '* * * * *'; // Every 1 minute for testing
    
    const task = cron.schedule(cronExpression, async () => {
      logger.info('Executing morning reminder task');
      await this.sendMorningReminders();
    });

    this.schedulerTasks.push(task);
    logger.info('Morning reminder scheduled (TEST: every 1 minute)');
  }

  /**
   * Schedule evening reminder (7 PM) - TEST: runs every 1 minute
   */
  static scheduleEveningReminder() {
    // TEST: Change to '* * * * *' to run every 1 minute
    const cronExpression = '* * * * *'; // Every 1 minute for testing
    
    const task = cron.schedule(cronExpression, async () => {
      logger.info('Executing evening reminder task');
      await this.sendEveningReminders();
    });

    this.schedulerTasks.push(task);
    logger.info('Evening reminder scheduled (TEST: every 1 minute)');
  }

  /**
   * Schedule cleanup task (8 PM) - postpone incomplete todos - TEST: runs every 1 minute
   */
  static scheduleCleanupReminder() {
    // TEST: Change to '* * * * *' to run every 1 minute
    const cronExpression = '* * * * *'; // Every 1 minute for testing
    
    const task = cron.schedule(cronExpression, async () => {
      logger.info('Executing cleanup task');
      await this.postponeIncompleteReminders();
    });

    this.schedulerTasks.push(task);
    logger.info('Cleanup task scheduled (TEST: every 1 minute)');
  }

  /**
   * Send morning reminders to all active users
   */
  static async sendMorningReminders() {
    try {
      const users = await UserService.getAllActiveUsers();
      
      for (const user of users) {
        try {
          const incompleteCount = await TodoService.getIncompleteCount(user.userId);
          
          let message = '☀️ *Good Morning!*\n\n';
          message += config.reminders.morningMessage + '\n\n';
          
          if (incompleteCount > 0) {
            message += `You have *${incompleteCount}* pending task(s). Use /list to see them!`;
          } else {
            message += '✅ All tasks completed! Have a great day!';
          }

          await this.bot.telegram.sendMessage(user.userId, message, {
            parse_mode: 'Markdown',
          });

          logger.info('Morning reminder sent', { userId: user.userId });
        } catch (error) {
          logger.error('Error sending morning reminder to user', {
            userId: user.userId,
            error: error.message,
          });
        }
      }
    } catch (error) {
      logger.error('Error in sendMorningReminders', { error: error.message });
    }
  }

  /**
   * Send evening reminders to all active users
   */
  static async sendEveningReminders() {
    try {
      const users = await UserService.getAllActiveUsers();
      
      for (const user of users) {
        try {
          const incompleteTodos = await TodoService.getIncompleteTodos(user.userId);
          
          let message = '🌙 *Good Evening!*\n\n';
          message += config.reminders.eveningMessage + '\n\n';
          
          if (incompleteTodos.length > 0) {
            message += `*Pending Tasks:*\n`;
            incompleteTodos.slice(0, 5).forEach((todo, i) => {
              message += `${i + 1}. ${todo.title}\n`;
            });
            
            if (incompleteTodos.length > 5) {
              message += `\n... and ${incompleteTodos.length - 5} more.`;
            }
            
            message += `\n\nUse /done <number> to mark a task as completed!`;
          } else {
            message += '✨ All tasks completed! Great job!';
          }

          await this.bot.telegram.sendMessage(user.userId, message, {
            parse_mode: 'Markdown',
          });

          logger.info('Evening reminder sent', { userId: user.userId });
        } catch (error) {
          logger.error('Error sending evening reminder to user', {
            userId: user.userId,
            error: error.message,
          });
        }
      }
    } catch (error) {
      logger.error('Error in sendEveningReminders', { error: error.message });
    }
  }

  /**
   * Postpone incomplete todos and notify users (8 PM)
   */
  static async postponeIncompleteReminders() {
    try {
      const users = await UserService.getAllActiveUsers();
      
      for (const user of users) {
        try {
          const incompleteTodos = await TodoService.getIncompleteTodos(user.userId);
          
          if (incompleteTodos.length > 0) {
            await TodoService.postponeIncompleteTodos(user.userId);
            
            const message = `📋 *Update*\n\n${config.reminders.postponeMessage}\n\nPostponed ${incompleteTodos.length} task(s) to tomorrow.`;
            
            await this.bot.telegram.sendMessage(user.userId, message, {
              parse_mode: 'Markdown',
            });

            logger.info('Todos postponed for user', {
              userId: user.userId,
              count: incompleteTodos.length,
            });
          }
        } catch (error) {
          logger.error('Error postponing todos for user', {
            userId: user.userId,
            error: error.message,
          });
        }
      }
    } catch (error) {
      logger.error('Error in postponeIncompleteReminders', { error: error.message });
    }
  }

  /**
   * Stop all scheduler tasks
   */
  static stopAll() {
    this.schedulerTasks.forEach(task => task.stop());
    logger.info('All scheduler tasks stopped');
  }

  /**
   * Start all scheduler tasks
   */
  static startAll() {
    this.scheduleMorningReminder();
    this.scheduleEveningReminder();
    this.scheduleCleanupReminder();
    logger.info('All scheduler tasks started');
  }
}

module.exports = SchedulerService;
