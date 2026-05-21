const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

/**
 * Authentication Routes
 * All endpoints are prefixed with /api/auth
 */

// Public Route: User Registration
router.post('/register', registerUser);

// Public Route: User Login
router.post('/login', loginUser);

// Protected Route: Retrieve Current User Profile (requires JWT token)
router.get('/profile', protect, getUserProfile);

module.exports = router;
