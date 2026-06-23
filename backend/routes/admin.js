const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getOverviewStats,
  getAllCandidates,
  deleteCandidate,
  addJob,
  editJob,
  deleteJob,
  toggleJobStatus,
  getAllApplications,
  updateApplicationStatus,
  getAllMessages,
  resolveMessage,
  getAnalytics,
  triggerAutoApply
} = require('../controllers/adminController');

// All endpoints in this router require standard login (protect) and admin role verification (adminOnly)
router.use(protect);
router.use(adminOnly);

// Overview Metrics
router.get('/stats', getOverviewStats);

// Candidate Management
router.get('/candidates', getAllCandidates);
router.delete('/candidates/:id', deleteCandidate);

// Job Management
router.post('/jobs', addJob);
router.put('/jobs/:id', editJob);
router.delete('/jobs/:id', deleteJob);
router.put('/jobs/:id/status', toggleJobStatus);

// Application Tracking
router.get('/applications', getAllApplications);
router.put('/applications/:id/status', updateApplicationStatus);

// Contact / Support Tickets
router.get('/messages', getAllMessages);
router.put('/messages/:id/resolve', resolveMessage);

// Dashboard Pool Analytics
router.get('/analytics', getAnalytics);

// Automation Engine manual trigger
router.post('/run-auto-apply', triggerAutoApply);

module.exports = router;
