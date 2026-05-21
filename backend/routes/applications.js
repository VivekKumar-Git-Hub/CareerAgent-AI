const express = require('express');
const router = express.Router();
const { applyInternally, getMyApplications } = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');

// Both endpoints are protected by JWT authentication
router.post('/apply', protect, applyInternally);
router.get('/my-applications', protect, getMyApplications);

module.exports = router;
