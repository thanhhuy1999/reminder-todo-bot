const express = require('express');
const { webhookCallback } = require('telegraf');
const logger = require('../utils/logger');
const config = require('../../config/config');

class WebhookServer {
  constructor(bot) {
    this.app = express();
    this.bot = bot;
    this.setupMiddleware();
  }

  setupMiddleware() {
    // Body parser middleware
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // Logging middleware
    this.app.use((req, res, next) => {
      logger.info('Incoming HTTP request', {
        method: req.method,
        path: req.path,
        ip: req.ip,
      });
      next();
    });
  }

  /**
   * Setup polling mode (for local development)
   */
  setupPollingMode() {
    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({ status: 'ok', mode: 'polling' });
    });

    // Status endpoint
    this.app.get('/status', (req, res) => {
      res.json({ status: 'Bot is running in polling mode' });
    });

    logger.info('Polling mode endpoints configured');
  }

  /**
   * Setup webhook mode (for production)
   */
  setupWebhookMode() {
    // Webhook endpoint
    this.app.post('/bot', webhookCallback(this.bot));

    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({ status: 'ok', mode: 'webhook' });
    });

    // Status endpoint
    this.app.get('/status', (req, res) => {
      res.json({
        status: 'Bot is running in webhook mode',
        webhookUrl: config.bot.webhookUrl,
      });
    });

    // Catch-all for non-existent routes
    this.app.use((req, res) => {
      res.status(404).json({ error: 'Not Found' });
    });

    logger.info('Webhook mode endpoints configured');
  }

  /**
   * Error handler middleware
   */
  setupErrorHandler() {
    this.app.use((error, req, res, next) => {
      logger.error('Express error', {
        error: error.message,
        stack: error.stack,
        path: req.path,
      });

      res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred',
      });
    });
  }

  /**
   * Start server
   */
  start() {
    const port = config.server.port;

    this.app.listen(port, () => {
      logger.info('Express server started', { port });
    });
  }

  /**
   * Get Express app
   */
  getApp() {
    return this.app;
  }
}

module.exports = WebhookServer;
