const mongoose = require('mongoose');

/**
 * Application Schema
 * Defines the structure for storing internal job applications in MongoDB.
 * References both User and Job models, and stores match statistics and AI-generated reasoning.
 */
const ApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please provide the applicant user ID']
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Please provide the target job ID']
    },
    matchScore: {
      type: Number,
      required: [true, 'Please provide the calculated match percentage score']
    },
    status: {
      type: String,
      enum: ['Applied', 'Under Review', 'Reviewing', 'Shortlisted', 'Rejected', 'Hired'],
      default: 'Applied',
      required: true
    },
    applicationType: {
      type: String,
      enum: ['Manual', 'Auto Applied'],
      default: 'Manual'
    },
    appliedAt: {
      type: Date,
      default: Date.now,
      required: true
    },
    aiReason: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Prevent the same user from applying to the same job multiple times
ApplicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });

module.exports = mongoose.model('Application', ApplicationSchema);
