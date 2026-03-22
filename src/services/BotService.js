const { Telegraf } = require('telegraf');
const logger = require('../utils/logger');
const config = require('../../config/config');
const BotHandlers = require('../handlers/BotHandlers');
const SchedulerService = require('../services/SchedulerService');

class BotService {
  constructor() {
    this.bot = new Telegraf(config.bot.token);
  }

  /**
   * Setup all bot commands and handlers
   */
  setupHandlers() {
    // Command handlers
    this.bot.command('start', BotHandlers.handleStart.bind(BotHandlers));
    this.bot.command('help', BotHandlers.handleHelp.bind(BotHandlers));
    this.bot.command('add', BotHandlers.handleAdd.bind(BotHandlers));
    this.bot.command('list', BotHandlers.handleList.bind(BotHandlers));
    this.bot.command('done', BotHandlers.handleDone.bind(BotHandlers));
    this.bot.command('delete', BotHandlers.handleDelete.bind(BotHandlers));
    this.bot.command('clean', BotHandlers.handleClean.bind(BotHandlers));

    // Middleware for logging all messages
    this.bot.use(async (ctx, next) => {
      try {
        const userId = ctx.from?.id;
        const username = ctx.from?.username;
        const messageType = ctx.update.message?.text ? 'text' : ctx.update.callback_query ? 'callback' : 'unknown';
        
        logger.info('Message received', {
          userId,
          username,
          messageType,
          message: ctx.update.message?.text?.slice(0, 100),
        });

        await next();
      } catch (error) {
        logger.error('Error in middleware', { error: error.message });
      }
    });

    // Handler for unknown commands
    this.bot.hears(/^\/.+/, async (ctx) => {
      try {
        await ctx.reply(
          '❌ Unknown command. Use /help to see available commands.',
          { parse_mode: 'Markdown' }
        );
      } catch (error) {
        logger.error('Error in unknown command handler', { error: error.message });
      }
    });

    // Handle any other text
    this.bot.on('text', async (ctx) => {
      try {
        await ctx.reply(
          'ℹ️ I only understand commands. Use /help to see what I can do!',
          { parse_mode: 'Markdown' }
        );
      } catch (error) {
        logger.error('Error in text handler', { error: error.message });
      }
    });

    logger.info('Bot handlers configured');
  }

  /**
   * Setup bot to use polling
   */
  async launchPolling() {
    try {
      // Initialize scheduler
      SchedulerService.initialize(this.bot);
      SchedulerService.startAll();

      await this.bot.launch();
      logger.info('Bot launched with polling');
      
      // Enable graceful shutdown on signals
      process.once('SIGINT', () => {
        this.bot.stop('SIGINT');
        SchedulerService.stopAll();
      });
      process.once('SIGTERM', () => {
        this.bot.stop('SIGTERM');
        SchedulerService.stopAll();
      });
    } catch (error) {
      logger.error('Error launching bot with polling', { error: error.message });
      throw error;
    }
  }

  /**
   * Setup webhook for bot
   */
  setupWebhook() {
    try {
      // Initialize scheduler
      SchedulerService.initialize(this.bot);
      SchedulerService.startAll();

      logger.info('Webhook setup complete');
      return this.bot;
    } catch (error) {
      logger.error('Error setting up webhook', { error: error.message });
      throw error;
    }
  }

  /**
   * Get bot instance
   */
  getBot() {
    return this.bot;
  }
}

module.exports = BotService;
