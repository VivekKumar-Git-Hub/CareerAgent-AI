const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Schema
 * Defines the structure for storing user data in MongoDB.
 * Includes user credentials, parsed resume data, extracted skills, and bookmarked jobs.
 */
const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false // Excludes password by default when querying users for security
    },
    resumeText: {
      type: String,
      default: '' // Stores parsed text from uploaded PDF
    },
    skills: {
      type: [String],
      default: [] // Stores extracted skills (e.g. ['React', 'Node.js'])
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    savedJobs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job' // References the Job model for saving/bookmarking
      }
    ],
    autoApplyJobs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job' // References the Job model for auto-apply preference
      }
    ]
  },
  {
    timestamps: true // Automatically creates 'createdAt' and 'updatedAt' fields
  }
);

/**
 * Pre-save middleware to hash password before saving to the database.
 * This runs automatically whenever a user is registered or changes their password.
 */
UserSchema.pre('save', async function (next) {
  // Only hash the password if it was modified (or is new)
  if (!this.isModified('password')) {
    return next();
  }

  try {
    // Generate salt with 10 rounds
    const salt = await bcrypt.genSalt(10);
    // Hash password with salt
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Instance method to compare entered password with hashed password in database.
 * Easy and clean helper used during the login controller.
 */
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
