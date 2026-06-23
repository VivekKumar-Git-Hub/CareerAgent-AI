const Job = require('../models/Job');
const User = require('../models/User');

/**
 * @desc    Get all jobs in the database (supports search queries and filters)
 * @route   GET /api/jobs
 * @access  Private (Protected by JWT middleware)
 */
const getAllJobs = async (req, res) => {
  try {
    const { search, location } = req.query;
    let query = {};

    // If search term is provided, filter by job title, company, or description (case-insensitive)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // If location is specified, filter by location
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Fetch matching jobs from MongoDB, sorted by newest first
    const jobs = await Job.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs
    });
  } catch (error) {
    console.error('Fetch Jobs Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve jobs from database.',
      error: error.message
    });
  }
};

/**
 * @desc    Toggle saving/bookmarking a job (Saves reference in User schema)
 * @route   POST /api/jobs/:id/save
 * @access  Private (Protected by JWT middleware)
 */
const saveJob = async (req, res) => {
  try {
    const jobId = req.params.id;

    // Check if the job exists in the collection first
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'The job you are trying to save does not exist.'
      });
    }

    // Get current logged-in user
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      });
    }

    // Initialize savedJobs array if not already present
    if (!user.savedJobs) {
      user.savedJobs = [];
    }

    // Check if the job is already bookmarked
    const isAlreadySaved = user.savedJobs.includes(jobId);
    let message = '';

    if (isAlreadySaved) {
      // If already saved, remove it (Toggle off)
      user.savedJobs = user.savedJobs.filter((id) => id.toString() !== jobId);
      message = 'Job removed from saved list.';
    } else {
      // If not saved, add it (Toggle on)
      user.savedJobs.push(jobId);
      message = 'Job saved successfully!';
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message,
      isSaved: !isAlreadySaved,
      savedJobs: user.savedJobs
    });
  } catch (error) {
    console.error('Toggle Save Job Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to bookmark job.',
      error: error.message
    });
  }
};

/**
 * @desc    Get all bookmarked/saved jobs for the logged-in user
 * @route   GET /api/jobs/saved
 * @access  Private (Protected by JWT middleware)
 */
const getSavedJobs = async (req, res) => {
  try {
    // Fetch the user and populate the 'savedJobs' references into actual job details
    const user = await User.findById(req.user._id).populate('savedJobs');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      });
    }

    return res.status(200).json({
      success: true,
      count: user.savedJobs.length,
      data: user.savedJobs
    });
  } catch (error) {
    console.error('Fetch Saved Jobs Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve saved jobs.',
      error: error.message
    });
  }
};

/**
 * @desc    Toggle auto-apply status on a job (Saves reference in User schema)
 * @route   POST /api/jobs/:id/auto-apply
 * @access  Private (Protected by JWT middleware)
 */
const toggleAutoApply = async (req, res) => {
  try {
    const jobId = req.params.id;

    // Check if the job exists in the collection first
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'The job you are trying to configure does not exist.'
      });
    }

    // Get current logged-in user
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      });
    }

    // Initialize autoApplyJobs array if not already present
    if (!user.autoApplyJobs) {
      user.autoApplyJobs = [];
    }

    // Check if the job is already opted for auto-apply
    const isAlreadyOpted = user.autoApplyJobs.includes(jobId);
    let message = '';

    if (isAlreadyOpted) {
      // If already opted, remove it (Toggle off)
      user.autoApplyJobs = user.autoApplyJobs.filter((id) => id.toString() !== jobId);
      message = 'Auto-apply disabled for this job.';
    } else {
      // If not opted, add it (Toggle on)
      user.autoApplyJobs.push(jobId);
      message = 'Auto-apply enabled for this job! It will automatically submit if your match score is >= 70% and the deadline is near.';
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message,
      isAutoApplyEnabled: !isAlreadyOpted,
      autoApplyJobs: user.autoApplyJobs
    });
  } catch (error) {
    console.error('Toggle Auto Apply Job Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to toggle auto-apply status.',
      error: error.message
    });
  }
};

module.exports = {
  getAllJobs,
  saveJob,
  getSavedJobs,
  toggleAutoApply
};
