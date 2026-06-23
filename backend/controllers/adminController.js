const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const ContactMessage = require('../models/ContactMessage');
const sendEmail = require('../utils/sendEmail');
const { runAutoApplyAutomation } = require('../utils/autoApplyScheduler');

// ==========================================
// 📊 Dashboard Overview Stats
// ==========================================

/**
 * @desc    Get dashboard metrics, recent submissions, and recent uploads
 * @route   GET /api/admin/stats
 * @access  Private (Admin Only)
 */
const getOverviewStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    // Calculate total saved jobs by summing up length of savedJobs arrays across all users
    const usersWithSaved = await User.find({ savedJobs: { $exists: true } }, 'savedJobs');
    const totalSavedJobs = usersWithSaved.reduce((acc, user) => acc + (user.savedJobs ? user.savedJobs.length : 0), 0);

    // Fetch 5 most recent job applications
    const recentApplicants = await Application.find()
      .sort({ appliedAt: -1 })
      .limit(5)
      .populate('userId', 'name email skills')
      .populate('jobId', 'title company location');

    // Fetch 5 most recently updated resumes (users who uploaded PDF text, sorted by newest first)
    const recentResumes = await User.find({ resumeText: { $ne: '' } })
      .sort({ updatedAt: -1 })
      .limit(5)
      .select('name email skills updatedAt');

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalJobs,
        totalApplications,
        totalSavedJobs,
        recentApplicants,
        recentResumes
      }
    });
  } catch (error) {
    console.error('Admin Overview Stats Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve administrative statistics.',
      error: error.message
    });
  }
};

// ==========================================
// 👥 Candidate Management
// ==========================================

/**
 * @desc    Get all candidates (exclude admin accounts)
 * @route   GET /api/admin/candidates
 * @access  Private (Admin Only)
 */
const getAllCandidates = async (req, res) => {
  try {
    const candidates = await User.find({ role: 'user' })
      .sort({ createdAt: -1 })
      .select('-password');

    return res.status(200).json({
      success: true,
      count: candidates.length,
      data: candidates
    });
  } catch (error) {
    console.error('Admin Get Candidates Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve candidate pool.',
      error: error.message
    });
  }
};

/**
 * @desc    Delete a candidate account
 * @route   DELETE /api/admin/candidates/:id
 * @access  Private (Admin Only)
 */
const deleteCandidate = async (req, res) => {
  try {
    const candidateId = req.params.id;

    // Check if user exists and is not an admin
    const user = await User.findById(candidateId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Candidate account not found.'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Security constraint: Cannot delete an administrator account.'
      });
    }

    // Delete associated job applications
    await Application.deleteMany({ userId: candidateId });

    // Delete the user
    await User.findByIdAndDelete(candidateId);

    return res.status(200).json({
      success: true,
      message: 'Candidate account and their application history successfully deleted.'
    });
  } catch (error) {
    console.error('Admin Delete Candidate Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete candidate account.',
      error: error.message
    });
  }
};

// ==========================================
// 💼 Job Management
// ==========================================

/**
 * @desc    Create a new job posting
 * @route   POST /api/admin/jobs
 * @access  Private (Admin Only)
 */
const addJob = async (req, res) => {
  try {
    const { title, company, location, requiredSkills, description, salary, applyLink, country, regionPriority, deadline } = req.body;

    if (!title || !company || !location || !requiredSkills || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, company, location, requiredSkills, description.'
      });
    }

    // Convert comma-separated string to array if necessary
    const skillsArray = Array.isArray(requiredSkills)
      ? requiredSkills
      : requiredSkills.split(',').map(s => s.trim()).filter(Boolean);

    const newJob = await Job.create({
      title,
      company,
      location,
      requiredSkills: skillsArray,
      description,
      salary: salary || 'Not Specified',
      applyLink: applyLink || '',
      country: country || 'India',
      regionPriority: regionPriority || 1,
      deadline: deadline ? new Date(deadline) : null,
      isActive: true
    });

    return res.status(201).json({
      success: true,
      message: 'Job posting published successfully!',
      data: newJob
    });
  } catch (error) {
    console.error('Admin Add Job Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create new job posting.',
      error: error.message
    });
  }
};

/**
 * @desc    Edit a job posting details
 * @route   PUT /api/admin/jobs/:id
 * @access  Private (Admin Only)
 */
const editJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    const { title, company, location, requiredSkills, description, salary, applyLink, country, regionPriority, deadline, isActive } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.'
      });
    }

    // Handle skill array transformation
    let skillsArray = job.requiredSkills;
    if (requiredSkills) {
      skillsArray = Array.isArray(requiredSkills)
        ? requiredSkills
        : requiredSkills.split(',').map(s => s.trim()).filter(Boolean);
    }

    const updatedJob = await Job.findByIdAndUpdate(
      jobId,
      {
        title: title || job.title,
        company: company || job.company,
        location: location || job.location,
        requiredSkills: skillsArray,
        description: description || job.description,
        salary: salary !== undefined ? salary : job.salary,
        applyLink: applyLink !== undefined ? applyLink : job.applyLink,
        country: country || job.country,
        regionPriority: regionPriority !== undefined ? regionPriority : job.regionPriority,
        deadline: deadline !== undefined ? (deadline ? new Date(deadline) : null) : job.deadline,
        isActive: isActive !== undefined ? isActive : job.isActive
      },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Job details updated successfully.',
      data: updatedJob
    });
  } catch (error) {
    console.error('Admin Edit Job Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update job posting.',
      error: error.message
    });
  }
};

/**
 * @desc    Delete a job posting and its applications
 * @route   DELETE /api/admin/jobs/:id
 * @access  Private (Admin Only)
 */
const deleteJob = async (req, res) => {
  try {
    const jobId = req.params.id;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.'
      });
    }

    // Delete associated applications
    await Application.deleteMany({ jobId });

    // Remove reference from users' autoApplyJobs and savedJobs lists
    await User.updateMany(
      { savedJobs: jobId },
      { $pull: { savedJobs: jobId } }
    );
    await User.updateMany(
      { autoApplyJobs: jobId },
      { $pull: { autoApplyJobs: jobId } }
    );

    // Delete the job
    await Job.findByIdAndDelete(jobId);

    return res.status(200).json({
      success: true,
      message: 'Job posting and related applications deleted successfully.'
    });
  } catch (error) {
    console.error('Admin Delete Job Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to remove job posting.',
      error: error.message
    });
  }
};

/**
 * @desc    Toggle a job's active/inactive status
 * @route   PUT /api/admin/jobs/:id/status
 * @access  Private (Admin Only)
 */
const toggleJobStatus = async (req, res) => {
  try {
    const jobId = req.params.id;
    const { isActive } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.'
      });
    }

    job.isActive = isActive !== undefined ? isActive : !job.isActive;
    await job.save();

    return res.status(200).json({
      success: true,
      message: `Job status toggled to ${job.isActive ? 'Active' : 'Inactive'}.`,
      data: job
    });
  } catch (error) {
    console.error('Admin Toggle Job Status Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to toggle job status.',
      error: error.message
    });
  }
};

// ==========================================
// 📝 Application Management
// ==========================================

/**
 * @desc    View all internal applications
 * @route   GET /api/admin/applications
 * @access  Private (Admin Only)
 */
const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .sort({ appliedAt: -1 })
      .populate('userId', 'name email skills')
      .populate('jobId', 'title company location salary requiredSkills');

    return res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    console.error('Admin Get Applications Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve applications log.',
      error: error.message
    });
  }
};

/**
 * @desc    Update application status & send email notification
 * @route   PUT /api/admin/applications/:id/status
 * @access  Private (Admin Only)
 */
const updateApplicationStatus = async (req, res) => {
  try {
    const appId = req.params.id;
    const { status } = req.body;

    const validStatuses = ['Applied', 'Under Review', 'Reviewing', 'Shortlisted', 'Rejected', 'Hired'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid application status.'
      });
    }

    const application = await Application.findById(appId)
      .populate('userId', 'name email')
      .populate('jobId', 'title company');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application tracker record not found.'
      });
    }

    // Update status
    application.status = status;
    await application.save();

    // Trigger Email Notification (Feature 3 Event)
    const user = application.userId;
    const job = application.jobId;

    if (user && user.email) {
      const subject = `Application Status Update: ${status}`;
      const emailBody = `Hello ${user.name},\n\n` +
        `We are writing to inform you that your application for the following position has been updated by the recruitment team:\n\n` +
        `=========================================\n` +
        `💼 Role         : ${job.title}\n` +
        `🏢 Company      : ${job.company}\n` +
        `📊 Match Score  : ${application.matchScore}%\n` +
        `📈 New Status   : ${status}\n` +
        `=========================================\n\n` +
        `You can log in to your profile to review detailed AI feedback and keep track of your submission journey under '/my-applications'.\n\n` +
        `Thank you for using ImpactJobs AI!\n\n` +
        `Best Regards,\n` +
        `ImpactJobs HR & Recruiter Desk`;

      await sendEmail({
        to: user.email,
        subject,
        text: emailBody
      });
    }

    return res.status(200).json({
      success: true,
      message: `Application status updated to '${status}' and candidate notified.`,
      data: application
    });
  } catch (error) {
    console.error('Admin Update Application Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update application status.',
      error: error.message
    });
  }
};

// ==========================================
// 📨 Support Tickets (Contact Messages)
// ==========================================

/**
 * @desc    Get all support ticketing messages
 * @route   GET /api/admin/messages
 * @access  Private (Admin Only)
 */
const getAllMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    console.error('Admin Get Messages Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve support messages.',
      error: error.message
    });
  }
};

/**
 * @desc    Toggle resolved status on a support contact message
 * @route   PUT /api/admin/messages/:id/resolve
 * @access  Private (Admin Only)
 */
const resolveMessage = async (req, res) => {
  try {
    const msgId = req.params.id;
    const { isResolved } = req.body;

    const message = await ContactMessage.findById(msgId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Support ticket not found.'
      });
    }

    message.isResolved = isResolved !== undefined ? isResolved : !message.isResolved;
    await message.save();

    return res.status(200).json({
      success: true,
      message: `Ticket successfully marked as ${message.isResolved ? 'Resolved' : 'Pending'}.`,
      data: message
    });
  } catch (error) {
    console.error('Admin Resolve Message Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update support ticket.',
      error: error.message
    });
  }
};

// ==========================================
// 📈 Administrative Analytics Dashboard
// ==========================================

/**
 * @desc    Calculate aggregate platform statistics for advanced graphs and insights
 * @route   GET /api/admin/analytics
 * @access  Private (Admin Only)
 */
const getAnalytics = async (req, res) => {
  try {
    // 1. Most Applied Jobs (Aggregated applications count by Job)
    const mostApplied = await Application.aggregate([
      { $group: { _id: '$jobId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'jobs', // Collection name in MongoDB
          localField: '_id',
          foreignField: '_id',
          as: 'jobDetails'
        }
      },
      { $unwind: '$jobDetails' },
      {
        $project: {
          count: 1,
          title: '$jobDetails.title',
          company: '$jobDetails.company'
        }
      }
    ]);

    // 2. Most Common Candidate Pool Skills (Aggregated count across all user skills arrays)
    const poolUsers = await User.find({ role: 'user' }, 'skills');
    const skillCounts = {};
    poolUsers.forEach(u => {
      if (u.skills) {
        u.skills.forEach(skill => {
          const sNormalized = skill.trim();
          if (sNormalized) {
            skillCounts[sNormalized] = (skillCounts[sNormalized] || 0) + 1;
          }
        });
      }
    });

    const sortedSkills = Object.entries(skillCounts)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // 3. Top Candidates (Candidates sorted by highest average match score across their applications)
    const topCandidates = await Application.aggregate([
      { 
        $group: { 
          _id: '$userId', 
          avgMatchScore: { $avg: '$matchScore' },
          applicationsCount: { $sum: 1 }
        } 
      },
      { $sort: { avgMatchScore: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'candidateDetails'
        }
      },
      { $unwind: '$candidateDetails' },
      {
        $project: {
          avgMatchScore: { $round: ['$avgMatchScore', 1] },
          applicationsCount: 1,
          name: '$candidateDetails.name',
          email: '$candidateDetails.email'
        }
      }
    ]);

    // 4. India vs International (Aggregated applications split based on priority level)
    const indiaApps = await Application.aggregate([
      {
        $lookup: {
          from: 'jobs',
          localField: 'jobId',
          foreignField: '_id',
          as: 'jobDetails'
        }
      },
      { $unwind: '$jobDetails' },
      {
        $group: {
          _id: '$jobDetails.regionPriority',
          count: { $sum: 1 }
        }
      }
    ]);

    let indiaCount = 0;
    let internationalCount = 0;

    indiaApps.forEach(item => {
      if (item._id === 1) indiaCount = item.count;
      else if (item._id === 2) internationalCount = item.count;
    });

    return res.status(200).json({
      success: true,
      data: {
        mostAppliedJobs: mostApplied,
        mostCommonSkills: sortedSkills,
        topCandidates,
        geographics: {
          indiaCount,
          internationalCount,
          total: indiaCount + internationalCount
        }
      }
    });

  } catch (error) {
    console.error('Admin Analytics Calculation Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to calculate platform database analytics.',
      error: error.message
    });
  }
};

// ==========================================
// 🚀 On-Demand Scheduler Automation Trigger
// ==========================================

/**
 * @desc    Manually triggers the Auto-Apply background cron evaluator immediately
 * @route   POST /api/admin/run-auto-apply
 * @access  Private (Admin Only)
 */
const triggerAutoApply = async (req, res) => {
  try {
    const result = await runAutoApplyAutomation();
    
    if (result.success) {
      return res.status(200).json({
        success: true,
        message: `Auto-Apply script successfully executed. Processed ${result.processedCount} auto-application submissions.`,
        data: result
      });
    } else {
      return res.status(500).json({
        success: false,
        message: 'Auto-Apply run encountered execution errors.',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Admin Trigger Auto-Apply Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Fatal error triggering automation scheduler.',
      error: error.message
    });
  }
};

module.exports = {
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
};
