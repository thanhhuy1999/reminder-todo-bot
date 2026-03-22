const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const DATA_DIR = path.join(__dirname, '../../data');
const USERS_DIR = path.join(DATA_DIR, 'users');
const TODOS_DIR = path.join(DATA_DIR, 'todos');

/**
 * Simple file-based database service
 * Stores data as JSON files instead of MongoDB
 */
class FileDatabase {
  /**
   * Initialize directories
   */
  static initialize() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (!fs.existsSync(USERS_DIR)) {
        fs.mkdirSync(USERS_DIR, { recursive: true });
      }
      if (!fs.existsSync(TODOS_DIR)) {
        fs.mkdirSync(TODOS_DIR, { recursive: true });
      }
      logger.info('File database initialized', { dataDir: DATA_DIR });
    } catch (error) {
      logger.error('Error initializing file database', { error: error.message });
      throw error;
    }
  }

  /**
   * Get user file path
   */
  static getUserFilePath(userId) {
    return path.join(USERS_DIR, `${userId}.json`);
  }

  /**
   * Get todos file path
   */
  static getTodosFilePath(userId) {
    return path.join(TODOS_DIR, `${userId}.json`);
  }

  /**
   * Read user data
   */
  static readUser(userId) {
    try {
      const filePath = this.getUserFilePath(userId);
      if (!fs.existsSync(filePath)) {
        return null;
      }
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      logger.error('Error reading user file', { userId, error: error.message });
      return null;
    }
  }

  /**
   * Write user data
   */
  static writeUser(userId, userData) {
    try {
      const filePath = this.getUserFilePath(userId);
      const data = {
        userId,
        username: userData.username || null,
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        lastInteractionIp: userData.lastInteractionIp || null,
        lastInteractionTime: userData.lastInteractionTime || new Date().toISOString(),
        createdAt: userData.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isActive: userData.isActive !== undefined ? userData.isActive : true,
      };
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
      return data;
    } catch (error) {
      logger.error('Error writing user file', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Get all users
   */
  static getAllUsers() {
    try {
      const files = fs.readdirSync(USERS_DIR);
      const users = [];
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          const filePath = path.join(USERS_DIR, file);
          const data = fs.readFileSync(filePath, 'utf8');
          users.push(JSON.parse(data));
        }
      }
      
      return users;
    } catch (error) {
      logger.error('Error reading all users', { error: error.message });
      return [];
    }
  }

  /**
   * Delete user
   */
  static deleteUser(userId) {
    try {
      const filePath = this.getUserFilePath(userId);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return true;
    } catch (error) {
      logger.error('Error deleting user file', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Read todos for user
   */
  static readTodos(userId) {
    try {
      const filePath = this.getTodosFilePath(userId);
      if (!fs.existsSync(filePath)) {
        return [];
      }
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data) || [];
    } catch (error) {
      logger.error('Error reading todos file', { userId, error: error.message });
      return [];
    }
  }

  /**
   * Write todos for user
   */
  static writeTodos(userId, todos) {
    try {
      const filePath = this.getTodosFilePath(userId);
      fs.writeFileSync(filePath, JSON.stringify(todos, null, 2));
      return todos;
    } catch (error) {
      logger.error('Error writing todos file', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Add a todo
   */
  static addTodo(userId, todo) {
    try {
      const todos = this.readTodos(userId);
      const newTodo = {
        _id: Date.now().toString(), // Simple ID generation
        userId,
        title: todo.title,
        description: todo.description || null,
        isCompleted: false,
        dueDate: todo.dueDate || null,
        priority: todo.priority || 'medium',
        completedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        postponedDate: null,
      };
      todos.push(newTodo);
      this.writeTodos(userId, todos);
      return newTodo;
    } catch (error) {
      logger.error('Error adding todo', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Update todo
   */
  static updateTodo(userId, todoId, updates) {
    try {
      const todos = this.readTodos(userId);
      const index = todos.findIndex(t => t._id === todoId);
      
      if (index === -1) {
        throw new Error('Todo not found');
      }
      
      todos[index] = {
        ...todos[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      
      this.writeTodos(userId, todos);
      return todos[index];
    } catch (error) {
      logger.error('Error updating todo', { userId, todoId, error: error.message });
      throw error;
    }
  }

  /**
   * Delete todo
   */
  static deleteTodo(userId, todoId) {
    try {
      const todos = this.readTodos(userId);
      const index = todos.findIndex(t => t._id === todoId);
      
      if (index === -1) {
        throw new Error('Todo not found');
      }
      
      const deleted = todos[index];
      todos.splice(index, 1);
      this.writeTodos(userId, todos);
      return deleted;
    } catch (error) {
      logger.error('Error deleting todo', { userId, todoId, error: error.message });
      throw error;
    }
  }

  /**
   * Get all incomplete todos for user
   */
  static getIncompleteTodos(userId) {
    try {
      const todos = this.readTodos(userId);
      return todos.filter(t => !t.isCompleted).sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );
    } catch (error) {
      logger.error('Error getting incomplete todos', { userId, error: error.message });
      return [];
    }
  }

  /**
   * Get all todos for user
   */
  static getAllTodos(userId, filterCompleted = null) {
    try {
      const todos = this.readTodos(userId);
      let filtered = todos;
      
      if (filterCompleted !== null) {
        filtered = todos.filter(t => t.isCompleted === filterCompleted);
      }
      
      return filtered.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );
    } catch (error) {
      logger.error('Error getting all todos', { userId, error: error.message });
      return [];
    }
  }
}

module.exports = FileDatabase;
