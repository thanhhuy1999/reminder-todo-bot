const DatabaseService = require('./services/DatabaseService');
const BotService = require('./services/BotService');
const WebhookServer = require('./utils/WebhookServer');
const logger = require('./utils/logger');
const config = require('../config/config');

/**
 * Main entry point for the Telegram bot
 */
async function main() {
  try {
    logger.info('Starting Telegram chatbot', { env: config.server.nodeEnv });

    // Connect to database
    await DatabaseService.connect();
    logger.info('Database connection established');

    // Initialize bot service
    const botService = new BotService();
    botService.setupHandlers();

    // Check if running in webhook or polling mode
    const isWebhookMode = config.bot.webhookUrl && config.bot.webhookUrl.startsWith('http');

    if (isWebhookMode) {
      logger.info('Starting in webhook mode');

      // Setup webhook
      botService.setupWebhook();

      // Create and start Express server
      const webhookServer = new WebhookServer(botService.getBot());
      webhookServer.setupWebhookMode();
      webhookServer.setupErrorHandler();
      webhookServer.start();

      logger.info('Bot is running in webhook mode', { webhookUrl: config.bot.webhookUrl });
    } else {
      logger.info('Starting in polling mode');

      // Setup polling
      await botService.launchPolling();

      logger.info('Bot is running in polling mode');
    }

    logger.info('Bot initialization complete');
  } catch (error) {
    logger.error('Fatal error during bot initialization', {
      error: error.message,
      stack: error.stack,
    });
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', {
    error: error.message,
    stack: error.stack,
  });
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection', {
    reason: reason.message || reason,
    promise,
  });
});

// Start the application
main();
