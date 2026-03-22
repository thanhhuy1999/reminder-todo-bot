const FileDatabase = require('./FileDatabase');
const logger = require('../utils/logger');

class TodoService {
  /**
   * Add a new todo
   */
  static async addTodo(userId, title, description = null, priority = 'medium') {
    try {
      const todo = FileDatabase.addTodo(userId, {
        title,
        description,
        priority,
      });
      logger.info('Todo added', { userId, todoId: todo._id, title });
      return todo;
    } catch (error) {
      logger.error('Error adding todo', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Get all todos for a user
   */
  static async getTodosByUserId(userId, filterCompleted = null) {
    try {
      const todos = FileDatabase.getAllTodos(userId, filterCompleted);
      return todos;
    } catch (error) {
      logger.error('Error fetching todos', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Get incomplete todos for a user
   */
  static async getIncompleteTodos(userId) {
    try {
      const todos = FileDatabase.getIncompleteTodos(userId);
      return todos;
    } catch (error) {
      logger.error('Error fetching incomplete todos', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Mark todo as completed
   */
  static async completeTodo(userId, todoId) {
    try {
      const todo = FileDatabase.updateTodo(userId, todoId, {
        isCompleted: true,
        completedAt: new Date().toISOString(),
      });
      
      logger.info('Todo completed', { userId, todoId });
      return todo;
    } catch (error) {
      logger.error('Error completing todo', { userId, todoId, error: error.message });
      throw error;
    }
  }

  /**
   * Delete a todo
   */
  static async deleteTodo(userId, todoId) {
    try {
      const todo = FileDatabase.deleteTodo(userId, todoId);
      logger.info('Todo deleted', { userId, todoId });
      return todo;
    } catch (error) {
      logger.error('Error deleting todo', { userId, todoId, error: error.message });
      throw error;
    }
  }

  /**
   * Postpone incomplete todos to the next day
   */
  static async postponeIncompleteTodos(userId) {
    try {
      const todos = FileDatabase.getIncompleteTodos(userId);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      let count = 0;
      for (const todo of todos) {
        FileDatabase.updateTodo(userId, todo._id, {
          postponedDate: tomorrow.toISOString(),
        });
        count++;
      }

      logger.info('Todos postponed', { userId, count });
      return { modifiedCount: count };
    } catch (error) {
      logger.error('Error postponing todos', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Get count of incomplete todos
   */
  static async getIncompleteCount(userId) {
    try {
      const todos = FileDatabase.getIncompleteTodos(userId);
      return todos.length;
    } catch (error) {
      logger.error('Error getting incomplete todo count', { userId, error: error.message });
      throw error;
    }
  }

  /**
   * Format todos for display
   */
  static formatTodosForDisplay(todos) {
    if (todos.length === 0) {
      return '📋 No todos yet. Add one with /add <task>';
    }

    let message = '📋 *Your Todos:*\n\n';
    todos.forEach((todo, index) => {
      const checkbox = todo.isCompleted ? '✅' : '⬜';
      const status = todo.isCompleted ? '(completed)' : '(pending)';
      message += `${checkbox} *${index + 1}. ${todo.title}*\n`;
      if (todo.description) {
        message += `   _${todo.description}_\n`;
      }
      message += `   Priority: ${todo.priority} ${status}\n\n`;
    });

    return message;
  }
}

module.exports = TodoService;
