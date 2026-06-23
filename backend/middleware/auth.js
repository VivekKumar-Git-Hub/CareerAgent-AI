const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication Middleware
 * Protects routes by verifying the JSON Web Token (JWT) sent in the request header.
 * 
 * Flow:
 * 1. Read token from the 'Authorization' header (looks like: "Bearer <token>").
 * 2. Verify token using JWT_SECRET.
 * 3. Fetch corresponding user from MongoDB (without password field).
 * 4. Attach user object to the request (req.user) and call next().
 */
const protect = async (req, res, next) => {
  let token;

  // Check if authorization header exists and starts with 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token from header (split "Bearer <token>")
      token = req.headers.authorization.split(' ')[1];

      // Decode and verify the token using our secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user from database using decoded ID, exclude password
      req.user = await User.findById(decoded.id);

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User associated with this token no longer exists.'
        });
      }

      // Proceed to the next middleware or controller
      next();
    } catch (error) {
      console.error('JWT Verification Error:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token validation failed.'
      });
    }
  }

  // If no token was found
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided. Please log in.'
    });
  }
};

/**
 * Admin Authorization Middleware
 * Restricts access to administrative resources to users with role === 'admin'.
 * Assumes 'protect' middleware has run successfully and set 'req.user'.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. Admin privileges are required to access this resource.'
    });
  }
};

module.exports = { protect, adminOnly };
