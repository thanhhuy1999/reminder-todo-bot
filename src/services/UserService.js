const FileDatabase = require('./FileDatabase');
const logger = require('../utils/logger');

class UserService {
  /**
   * Get user by ID
   */
  static async getUserById(userId) {
    try {
      const user = FileDatabase.readUser(userId);
      return user;
    } catch (error) {
      logger.error('Error fetching user by ID', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Create or update user
   */
  static async createOrUpdateUser(userId, userData) {
    try {
      const existingUser = FileDatabase.readUser(userId);
      
      const userToSave = {
        ...existingUser,
        userId,
        ...userData,
        lastInteractionTime: new Date().toISOString(),
      };
      
      const user = FileDatabase.writeUser(userId, userToSave);
      return user;
    } catch (error) {
      logger.error('Error creating/updating user', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Get user profile
   */
  static async getUserProfile(userId) {
    try {
      const user = FileDatabase.readUser(userId);
      if (!user) {
        return null;
      }
      
      return {
        userId: user.userId,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        lastIp: user.lastInteractionIp,
        lastInteraction: user.lastInteractionTime,
        createdAt: user.createdAt,
        isActive: user.isActive,
      };
    } catch (error) {
      logger.error('Error fetching user profile', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Update user's last interaction (IP, timestamp)
   */
  static async updateLastInteraction(userId, ipAddress) {
    try {
      const user = FileDatabase.readUser(userId);
      if (!user) {
        return FileDatabase.writeUser(userId, {
          userId,
          lastInteractionIp: ipAddress,
        });
      }
      
      return FileDatabase.writeUser(userId, {
        ...user,
        lastInteractionIp: ipAddress,
        lastInteractionTime: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error updating user interaction', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Get all active users
   */
  static async getAllActiveUsers() {
    try {
      const users = FileDatabase.getAllUsers();
      return users.filter(u => u.isActive !== false);
    } catch (error) {
      logger.error('Error fetching all active users', { error: error.message });
      throw error;
    }
  }

  /**
   * Deactivate user
   */
  static async deactivateUser(userId) {
    try {
      const user = FileDatabase.readUser(userId);
      if (!user) {
        throw new Error('User not found');
      }
      
      return FileDatabase.writeUser(userId, {
        ...user,
        isActive: false,
      });
    } catch (error) {
      logger.error('Error deactivating user', { userId, error: error.message });
      throw error;
    }
  }
}

module.exports = UserService;
