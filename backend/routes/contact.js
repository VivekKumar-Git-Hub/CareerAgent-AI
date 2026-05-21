const express = require('express');
const router = express.Router();
const ContactMessage = require('../models/ContactMessage');

/**
 * @desc    Submit a support contact message
 * @route   POST /api/contact
 * @access  Public
 */
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, email, subject, and message.'
      });
    }

    // Email regex validation
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    // Create the message in MongoDB
    const newMessage = await ContactMessage.create({
      name,
      email,
      subject,
      message
    });

    return res.status(251).json({
      success: true,
      message: 'Support message received successfully! Our team will contact you soon.',
      data: newMessage
    });
  } catch (error) {
    console.error('Contact Form Submission Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit contact message. Please try again later.',
      error: error.message
    });
  }
});

module.exports = router;
