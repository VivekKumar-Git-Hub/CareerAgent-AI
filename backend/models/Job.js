const mongoose = require('mongoose');

/**
 * Job Schema
 * Defines the structure for job opportunities in the database.
 * The 'requiredSkills' field is an array of strings that will be matched
 * against the user's extracted skills in our recommendation algorithm.
 */
const JobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a job title'],
      trim: true
    },
    company: {
      type: String,
      required: [true, 'Please provide the company name'],
      trim: true
    },
    location: {
      type: String,
      required: [true, 'Please provide a location'],
      trim: true
    },
    requiredSkills: {
      type: [String],
      required: [true, 'Please provide required skills for this job'],
      default: []
    },
    description: {
      type: String,
      required: [true, 'Please provide a job description']
    },
    salary: {
      type: String,
      default: 'Not Specified' // e.g. "$80,000 - $100,000" or "Competitive"
    },
    applyLink: {
      type: String,
      default: '' // External URL where users can apply (e.g. LinkedIn job posting)
    },
    country: {
      type: String,
      required: [true, 'Please provide the country for this job opportunity'],
      default: 'India',
      trim: true
    },
    regionPriority: {
      type: Number,
      required: [true, 'Please provide the region priority (1 = India first, 2 = International)'],
      default: 1 // default to India-first
    },
    deadline: {
      type: Date
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true // Automatically logs 'createdAt' and 'updatedAt' for jobs
  }
);

module.exports = mongoose.model('Job', JobSchema);
