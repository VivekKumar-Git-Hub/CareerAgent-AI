const pdfParse = require('pdf-parse');
const User = require('../models/User');
const Job = require('../models/Job');
const { extractSkills } = require('../utils/skillExtractor');

/**
 * @desc    Upload PDF Resume, parse it, extract skills, and save to User Profile
 * @route   POST /api/resume/upload
 * @access  Private (Protected by JWT middleware)
 */
const uploadResume = async (req, res) => {
  try {
    // Multer uploads the file and makes it available as req.file
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF resume file'
      });
    }

    // Verify it is actually a PDF file
    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({
        success: false,
        message: 'Only PDF files are supported. Please upload a valid PDF.'
      });
    }

    console.log(`📄 Received file: ${req.file.originalname} (${req.file.size} bytes)`);

    // Parse the PDF buffer using pdf-parse
    // pdf-parse reads the binary stream and returns a structured object containing text
    const parsedData = await pdfParse(req.file.buffer);
    const resumeText = parsedData.text;

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Could not extract text from the PDF. Please check if the file is scanned/image-only or corrupted.'
      });
    }

    // Extract skills from the parsed text using our boundary-aware regex utility
    const extractedSkills = extractSkills(resumeText);

    // Save the parsed text and extracted skills to the logged-in User's MongoDB document
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      });
    }

    user.resumeText = resumeText;
    user.skills = extractedSkills;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Resume parsed and skills extracted successfully!',
      data: {
        skills: user.skills,
        skillsCount: user.skills.length
      }
    });
  } catch (error) {
    console.error('Resume Parsing Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to process resume. Please ensure it is a valid PDF.',
      error: error.message
    });
  }
};

/**
 * @desc    Compare user skills with job required skills and get matching recommendations
 * @route   GET /api/resume/recommendations
 * @access  Private (Protected by JWT middleware)
 */
const getRecommendations = async (req, res) => {
  try {
    // req.user has been loaded by protect middleware
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userSkills = user.skills || [];

    // Fetch all jobs in our MongoDB database
    const jobs = await Job.find({});

    if (jobs.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No jobs are currently available in the database.',
        data: []
      });
    }

    // Process each job and compute match details
    const recommendations = jobs.map((job) => {
      const jobSkills = job.requiredSkills || [];

      // Find the intersection (skills the user has that the job requires)
      const matchedSkills = jobSkills.filter((skill) =>
        userSkills.some((uSkill) => uSkill.toLowerCase() === skill.toLowerCase())
      );

      // Find missing skills (skills the job requires but user does not have)
      const missingSkills = jobSkills.filter(
        (skill) => !userSkills.some((uSkill) => uSkill.toLowerCase() === skill.toLowerCase())
      );

      // Calculate Match Percentage
      // Formula: (matched skills count / job required skills count) * 100
      let matchPercentage = 0;
      if (jobSkills.length > 0) {
        matchPercentage = Math.round((matchedSkills.length / jobSkills.length) * 100);
      }

      return {
        _id: job._id,
        title: job.title,
        company: job.company,
        location: job.location,
        country: job.country || 'India',
        regionPriority: job.regionPriority !== undefined ? job.regionPriority : 1,
        description: job.description,
        salary: job.salary,
        applyLink: job.applyLink || '',
        requiredSkills: jobSkills,
        matchedSkills,
        missingSkills,
        matchPercentage,
        createdAt: job.createdAt
      };
    });

    // Sort recommended jobs:
    // 1. Region Priority first (India = 1, International = 2)
    // 2. Match percentage descending (highest match first)
    // 3. Newest jobs first (createdAt descending)
    recommendations.sort((a, b) => {
      const pA = a.regionPriority !== undefined ? a.regionPriority : 1;
      const pB = b.regionPriority !== undefined ? b.regionPriority : 1;
      if (pA !== pB) {
        return pA - pB; // 1 (India) comes before 2 (International)
      }
      if (b.matchPercentage !== a.matchPercentage) {
        return b.matchPercentage - a.matchPercentage; // Highest match first
      }
      const dateA = new Date(a.createdAt || 0);
      const dateB = new Date(b.createdAt || 0);
      return dateB - dateA; // Newest first
    });

    return res.status(200).json({
      success: true,
      message: 'Job recommendations calculated successfully',
      data: {
        userSkills,
        recommendations
      }
    });
  } catch (error) {
    console.error('Recommendation Engine Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate job recommendations.',
      error: error.message
    });
  }
};

/**
 * @desc    Clear user's uploaded resume text and skills (Reset)
 * @route   POST /api/resume/reset
 * @access  Private (Protected by JWT middleware)
 */
const resetResume = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      });
    }

    user.resumeText = '';
    user.skills = [];
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Resume profile has been reset successfully! You can now upload a fresh PDF.'
    });
  } catch (error) {
    console.error('Reset Profile Error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to reset resume profile.',
      error: error.message
    });
  }
};

module.exports = {
  uploadResume,
  getRecommendations,
  resetResume
};
