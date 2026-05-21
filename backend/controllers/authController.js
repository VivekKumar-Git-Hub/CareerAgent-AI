const User = require('../models/User');
const jwt = require('jsonwebtoken');

/**
 * Helper function to generate a JWT token
 * Signs the user's MongoDB ID and sets expiration to 30 days
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d' // Token remains valid for 30 days
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate inputs
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (name, email, password)'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if the email is already registered in our database
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email address already exists'
      });
    }

    // Create the user. The Mongoose pre-save hook will hash the password.
    const user = await User.create({
      name,
      email,
      password
    });

    if (user) {
      // Respond with user details and a freshly minted JWT token
      return res.status(201).json({
        success: true,
        message: 'User registered successfully!',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          skills: user.skills,
          token: generateToken(user._id) // Generate token for automatic login
        }
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid user data received'
      });
    }
  } catch (error) {
    console.error('Registration Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error during registration. Please try again.',
      error: error.message
    });
  }
};

/**
 * @desc    Authenticate user & get token (Login)
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter both email and password'
      });
    }

    // Fetch user by email and explicitly select the password field (excluded by default in schema)
    const user = await User.findOne({ email }).select('+password');

    // If user exists, compare passwords using our instance method
    if (user && (await user.matchPassword(password))) {
      return res.status(200).json({
        success: true,
        message: 'Login successful!',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          skills: user.skills,
          token: generateToken(user._id)
        }
      });
    } else {
      // Generic error message for security (don't reveal if it was wrong email or wrong password)
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
  } catch (error) {
    console.error('Login Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error during login. Please try again.',
      error: error.message
    });
  }
};

/**
 * @desc    Get current logged-in user profile
 * @route   GET /api/auth/profile
 * @access  Private (Protected by 'protect' middleware)
 */
const getUserProfile = async (req, res) => {
  try {
    // req.user was populated by our 'protect' middleware!
    const user = await User.findById(req.user._id);

    if (user) {
      return res.status(200).json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          skills: user.skills,
          resumeTextLength: user.resumeText ? user.resumeText.length : 0,
          savedJobsCount: user.savedJobs ? user.savedJobs.length : 0
        }
      });
    } else {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      });
    }
  } catch (error) {
    console.error('Profile Retrieval Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving profile data.',
      error: error.message
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile
};
