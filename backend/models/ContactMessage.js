const mongoose = require('mongoose');

/**
 * ContactMessage Schema
 * Stores messages submitted via the Contact page support form.
 */
const ContactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please provide your email address'],
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address'
      ]
    },
    subject: {
      type: String,
      required: [true, 'Please provide a subject'],
      trim: true
    },
    message: {
      type: String,
      required: [true, 'Please provide your message'],
      trim: true
    },
    isResolved: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false } // Auto-logs 'createdAt' as requested
  }
);

module.exports = mongoose.model('ContactMessage', ContactMessageSchema);
