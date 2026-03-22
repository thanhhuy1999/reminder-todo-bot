const FileDatabase = require('./FileDatabase');
const logger = require('../utils/logger');

class DatabaseService {
  static async connect() {
    try {
      FileDatabase.initialize();
      logger.info('File database initialized successfully');
      return true;
    } catch (error) {
      logger.error('File database initialization failed', {
        error: error.message,
      });
      throw error;
    }
  }

  static async disconnect() {
    try {
      // File-based storage doesn't need explicit disconnection
      logger.info('File database closed');
    } catch (error) {
      logger.error('Error closing file database', { error: error.message });
      throw error;
    }
  }

  static isConnected() {
    return true; // File-based storage is always "connected"
  }
}

module.exports = DatabaseService;
