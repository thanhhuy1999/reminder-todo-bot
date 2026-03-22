// DEPRECATED: File-based storage được sử dụng thay vì MongoDB
// Giữ lại để reference schema
// const mongoose = require('mongoose');

/*
const todoSchema = new mongoose.Schema(
  {
    userId: {
      type: Number,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: null,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    completedAt: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    postponedDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for querying todos by userId and completion status
todoSchema.index({ userId: 1, isCompleted: 1 });

module.exports = null; // Not used - using FileDatabase instead
*/
