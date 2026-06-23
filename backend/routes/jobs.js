const express = require('express');
const router = express.Router();
const {
  getAllJobs,
  saveJob,
  getSavedJobs,
  toggleAutoApply
} = require('../controllers/jobController');
const { protect } = require('../middleware/auth');

/**
 * Job Board Routes
 * All endpoints are prefixed with /api/jobs
 */

// Route to get saved/bookmarked jobs (Protected)
// NOTE: This must be registered BEFORE /:id to prevent Express from treating "saved" as a job ID!
router.get('/saved', protect, getSavedJobs);

// Route to get all jobs (supports query parameters e.g., /api/jobs?search=react&location=remote) (Protected)
router.get('/', protect, getAllJobs);

// Route to toggle save/bookmark status on a job (Protected)
router.post('/:id/save', protect, saveJob);

// Route to toggle auto-apply status on a job (Protected)
router.post('/:id/auto-apply', protect, toggleAutoApply);

module.exports = router;
