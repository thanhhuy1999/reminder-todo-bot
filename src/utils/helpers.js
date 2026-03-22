const logger = require('./logger');
const UserService = require('../services/UserService');

/**
 * Extract IP address from request headers
 * Supports both direct IP and proxied IPs (X-Forwarded-For, etc.)
 */
const getIpFromRequest = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.connection.remoteAddress || 'unknown';
};

/**
 * Log user request with metadata
 */
const logUserRequest = async (userId, username, firstName, lastName, ipAddress, requestDetails = {}) => {
  try {
    const timestamp = new Date();
    
    // Log to file
    logger.info('User Request', {
      userId,
      username,
      firstName,
      lastName,
      ipAddress,
      timestamp,
      requestDetails,
    });

    // Update user in database with latest interaction info
    const updatedUser = await UserService.createOrUpdateUser(userId, {
      lastInteractionIp: ipAddress,
      lastInteractionTime: timestamp,
      username: username || undefined,
      firstName: firstName || undefined,
      lastName: lastName || undefined,
    });

    return updatedUser;
  } catch (error) {
    logger.error('Error logging user request', {
      userId,
      error: error.message,
      stack: error.stack,
    });
  }
};

/**
 * Get user from database or create if doesn't exist
 */
const getOrCreateUser = async (ctx) => {
  try {
    const { id: userId, username, first_name: firstName, last_name: lastName } = ctx.from;
    
    let user = await UserService.getUserById(userId);
    
    if (!user) {
      user = await UserService.createOrUpdateUser(userId, {
        userId,
        username: username || null,
        firstName: firstName || null,
        lastName: lastName || null,
      });
      logger.info('New user created', { userId, username, firstName, lastName });
    } else {
      // Update user info if changed
      if (username !== user.username || firstName !== user.firstName || lastName !== user.lastName) {
        user = await UserService.createOrUpdateUser(userId, {
          username: username || user.username,
          firstName: firstName || user.firstName,
          lastName: lastName || user.lastName,
        });
      }
    }
    
    return user;
  } catch (error) {
    logger.error('Error in getOrCreateUser', {
      error: error.message,
      fromId: ctx.from?.id,
    });
    throw error;
  }
};

module.exports = {
  getIpFromRequest,
  logUserRequest,
  getOrCreateUser,
};
