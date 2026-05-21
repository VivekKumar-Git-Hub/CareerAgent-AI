const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadResume, getRecommendations, resetResume } = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');

/**
 * Configure Multer File Upload
 * We use memoryStorage() because we don't need to persist the PDF files on our disk.
 * Instead, we parse the file buffer directly in RAM and then garbage-collect it.
 * This is clean, safe, and avoids complex temporary file management.
 */
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // Limit file size to 5MB (plenty for resume PDFs)
  },
  fileFilter: (req, file, cb) => {
    // Only accept PDF files
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF resume files are allowed!'), false);
    }
  }
});

/**
 * Resume & Recommendation Routes
 * All endpoints are prefixed with /api/resume
 */

// Route to handle PDF Resume Upload & Skill Extraction (Protected)
// Multer parses the 'resume' field in form-data
router.post(
  '/upload',
  protect,
  (req, res, next) => {
    // Custom error handling wrapper for multer errors
    upload.single('resume')(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      next();
    });
  },
  uploadResume
);

// Route to fetch matching Job Recommendations (Protected)
router.get('/recommendations', protect, getRecommendations);

// Route to reset parsed resume profile (skills & text) (Protected)
router.post('/reset', protect, resetResume);

module.exports = router;
