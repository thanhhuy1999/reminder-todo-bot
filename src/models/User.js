// DEPRECATED: File-based storage được sử dụng thay vì MongoDB
// Giữ lại để reference schema
// const mongoose = require('mongoose');

/*
const userSchema = new mongoose.Schema(
  {
    userId: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },
    username: {
      type: String,
      default: null,
    },
    firstName: {
      type: String,
      default: null,
    },
    lastName: {
      type: String,
      default: null,
    },
    lastInteractionIp: {
      type: String,
      default: null,
    },
    lastInteractionTime: {
      type: Date,
      default: Date.now,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = null; // Not used - using FileDatabase instead
*/
