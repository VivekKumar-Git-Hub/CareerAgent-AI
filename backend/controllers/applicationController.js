const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');

/**
 * @desc    Apply internally to a job
 * @route   POST /api/applications/apply
 * @access  Private (Protected by JWT middleware)
 */
const applyInternally = async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid jobId'
      });
    }

    // 1. Check if the job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found in database'
      });
    }

    // 2. Check if the user has already applied internally
    const existingApplication = await Application.findOne({
      userId: req.user._id,
      jobId: jobId
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied internally to this job'
      });
    }

    // 3. Fetch user and user skills
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      });
    }

    const userSkills = user.skills || [];
    const jobSkills = job.requiredSkills || [];

    // 4. Calculate Match Score
    const matchedSkills = jobSkills.filter((skill) =>
      userSkills.some((uSkill) => uSkill.toLowerCase() === skill.toLowerCase())
    );

    let matchScore = 0;
    if (jobSkills.length > 0) {
      matchScore = Math.round((matchedSkills.length / jobSkills.length) * 100);
    }

    // 5. Generate AI rule-based explanation
    let aiReason = '';
    const missingSkills = jobSkills.filter(
      (skill) => !userSkills.some((uSkill) => uSkill.toLowerCase() === skill.toLowerCase())
    );

    if (matchScore >= 80) {
      aiReason = `Excellent match! You are a strong candidate because your skills in ${matchedSkills.join(', ')} directly align with the core requirements of this role.`;
    } else if (matchScore >= 55) {
      aiReason = `Good match. You possess key skills like ${matchedSkills.join(', ')} required for this role. We recommend strengthening your knowledge in ${missingSkills.slice(0, 2).join(', ')} to stand out.`;
    } else if (matchScore > 0) {
      aiReason = `Partial match. Your background includes ${matchedSkills.join(', ')}. Expanding your skill set to cover other requirements like ${missingSkills.slice(0, 3).join(', ')} will make you more competitive.`;
    } else {
      aiReason = `No overlapping skills found yet. The job requires ${jobSkills.join(', ')}. Uploading an updated resume containing these keywords will boost your score.`;
    }

    // 6. Save internal application in database
    const application = new Application({
      userId: req.user._id,
      jobId,
      matchScore,
      status: 'Applied',
      appliedAt: new Date(),
      aiReason
    });

    await application.save();

    // Populate job details for the return payload
    const populatedApp = await Application.findById(application._id).populate({
      path: 'jobId',
      select: 'title company location salary requiredSkills'
    });

    return res.status(201).json({
      success: true,
      message: `Application submitted successfully. You are an ${matchScore}% match for this role.`,
      data: populatedApp
    });

  } catch (error) {
    console.error('Internal Apply Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to process internal job application.',
      error: error.message
    });
  }
};

/**
 * @desc    Get all applications submitted by the logged-in user
 * @route   GET /api/applications/my-applications
 * @access  Private (Protected by JWT middleware)
 */
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user._id })
      .populate({
        path: 'jobId',
        select: 'title company location salary requiredSkills applyLink description'
      })
      .sort({ appliedAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    console.error('Fetch Applications Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve your job applications.',
      error: error.message
    });
  }
};

module.exports = {
  applyInternally,
  getMyApplications
};
