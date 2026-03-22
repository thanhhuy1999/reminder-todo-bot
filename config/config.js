require('dotenv').config();

module.exports = {
  bot: {
    token: process.env.BOT_TOKEN,
    webhookUrl: process.env.BOT_WEBHOOK_URL,
    webhookSecret: process.env.BOT_WEBHOOK_SECRET,
  },
  server: {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
  },
  reminders: {
    morningTime: process.env.REMINDER_MORNING_TIME || '07:00',
    eveningTime: process.env.REMINDER_EVENING_TIME || '19:00',
    cleanupTime: process.env.REMINDER_CLEANUP_TIME || '20:00',
    morningMessage: process.env.REMINDER_MORNING_MESSAGE || '⏰ Good morning! Time to plan your day.',
    eveningMessage: process.env.REMINDER_EVENING_MESSAGE || '⏰ Good evening! Time for your evening reminder.',
    postponeMessage: process.env.REMINDER_POSTPONE_MESSAGE || '📋 Your incomplete tasks have been postponed to tomorrow.',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/bot.log',
  },
};
