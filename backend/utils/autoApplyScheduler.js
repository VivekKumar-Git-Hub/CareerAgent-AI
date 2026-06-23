const cron = require('node-cron');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const sendEmail = async (...args) => {
  // Lazy loading to avoid circular dependencies
  const emailHelper = require('./sendEmail');
  return await emailHelper(...args);
};

/**
 * runAutoApplyAutomation
 * Core execution engine that scans the database and executes automatic applications
 * for candidates who have opted-in, if the match threshold is met and deadline is near.
 * 
 * @returns {Promise<{success: boolean, processedCount: number, details: Array<Object>}>}
 */
const runAutoApplyAutomation = async () => {
  console.log('⏰ [Scheduler] Executing Auto-Apply automation run...');
  let processedCount = 0;
  const details = [];

  try {
    // 1. Fetch all users who have enabled auto-apply for one or more jobs
    const candidates = await User.find({ 
      autoApplyJobs: { $exists: true, $not: { $size: 0 } } 
    });

    const now = new Date();
    // Definition of "near deadline": Job deadline is in the future but within the next 3 days
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    for (const user of candidates) {
      const userSkills = user.skills || [];
      
      for (const jobId of user.autoApplyJobs) {
        try {
          // Fetch job details
          const job = await Job.findById(jobId);
          if (!job) continue;

          // Condition: Job must be active
          if (job.isActive === false) {
            console.log(`ℹ️ [Scheduler] Skipping Job ${job.title}: Job is marked Inactive.`);
            continue;
          }

          // Condition: Job must have a deadline and must be close to the deadline (within 3 days)
          if (!job.deadline) {
            console.log(`ℹ️ [Scheduler] Skipping Job ${job.title}: No deadline specified.`);
            continue;
          }

          const deadlineDate = new Date(job.deadline);
          
          // Verify if deadline has already passed
          if (deadlineDate < now) {
            console.log(`ℹ️ [Scheduler] Skipping Job ${job.title}: Deadline has already passed.`);
            continue;
          }

          // Verify if deadline is within the 3-day window
          const isDeadlineNear = deadlineDate <= threeDaysFromNow;
          if (!isDeadlineNear) {
            console.log(`ℹ️ [Scheduler] Skipping Job ${job.title}: Deadline is still far (${deadlineDate.toLocaleDateString()}).`);
            continue;
          }

          // Condition: Prevent duplicate applications (Check if candidate already applied manually or auto-applied)
          const alreadyApplied = await Application.findOne({
            userId: user._id,
            jobId: job._id
          });

          if (alreadyApplied) {
            console.log(`ℹ️ [Scheduler] User ${user.name} already applied to ${job.title}. Skipping.`);
            continue;
          }

          // Condition: Compute Match Percentage Score
          const jobSkills = job.requiredSkills || [];
          const matchedSkills = jobSkills.filter((skill) =>
            userSkills.some((uSkill) => uSkill.toLowerCase() === skill.toLowerCase())
          );

          let matchScore = 0;
          if (jobSkills.length > 0) {
            matchScore = Math.round((matchedSkills.length / jobSkills.length) * 100);
          }

          // Condition: Match score must be above the 70% threshold
          const threshold = 70;
          if (matchScore < threshold) {
            console.log(`ℹ️ [Scheduler] User ${user.name} has score ${matchScore}% for ${job.title} which is below the ${threshold}% threshold. Skipping.`);
            continue;
          }

          // Criteria Met! Execute Auto-Application submission
          console.log(`🚀 [Scheduler] Auto-Applying user ${user.name} to ${job.title} (Match Score: ${matchScore}%)...`);

          // Generate AI explanation feedback
          const missingSkills = jobSkills.filter(
            (skill) => !userSkills.some((uSkill) => uSkill.toLowerCase() === skill.toLowerCase())
          );
          
          let aiReason = '';
          if (matchScore >= 80) {
            aiReason = `Excellent match! You were automatically applied to safeguard your timeline. Your expertise in ${matchedSkills.join(', ')} perfectly aligns with the core requirements of this role.`;
          } else {
            aiReason = `Auto-Applied! You possess excellent matching skills in ${matchedSkills.join(', ')}. Expanding your skill set to cover other requirements like ${missingSkills.slice(0, 2).join(', ')} will further boost your workplace profile.`;
          }

          // Save application in database
          const newApp = new Application({
            userId: user._id,
            jobId: job._id,
            matchScore,
            status: 'Applied',
            applicationType: 'Auto Applied',
            appliedAt: new Date(),
            aiReason
          });

          await newApp.save();
          processedCount++;
          details.push({
            candidate: user.name,
            email: user.email,
            job: job.title,
            company: job.company,
            score: matchScore
          });

          // Trigger transactional email notification
          const subject = 'Auto Application Submitted Successfully';
          const emailBody = `Hello ${user.name},\n\n` +
            `An automatic application has been submitted on your behalf because the deadline is near and you enabled Auto-Apply for this opportunity.\n\n` +
            `=========================================\n` +
            `💼 Job Title    : ${job.title}\n` +
            `🏢 Company      : ${job.company}\n` +
            `📊 Match Score  : ${matchScore}%\n` +
            `🤖 Submission   : Auto Applied\n` +
            `⏰ Deadline     : ${deadlineDate.toLocaleDateString()}\n` +
            `=========================================\n\n` +
            `🔮 AI Fit Analysis Feedback:\n` +
            `"${aiReason}"\n\n` +
            `Thank you for using ImpactJobs AI! Your profile is actively tracked by our recruitment network.\n\n` +
            `Best Regards,\n` +
            `ImpactJobs AI Automated Desk`;

          await sendEmail({
            to: user.email,
            subject,
            text: emailBody
          });

        } catch (jobErr) {
          console.error(`❌ [Scheduler] Error processing job ID ${jobId} for user ${user.name}:`, jobErr.message);
        }
      }
    }

    console.log(`✅ [Scheduler] Auto-Apply run complete. Successfully processed ${processedCount} application(s).`);
    return { success: true, processedCount, details };

  } catch (error) {
    console.error('❌ [Scheduler] Fatal error in Auto-Apply scheduler automation:', error.message);
    return { success: false, error: error.message, processedCount, details };
  }
};

/**
 * initAutoApplyScheduler
 * Registers the background cron task on Express server startup.
 * Scheduled to run every 6 hours by default (0 every-6-hours cron).
 */
const initAutoApplyScheduler = () => {
  // Cron schedule: Run every 6 hours (0 */6 * * *)
  // For safety and easy demonstration, can be updated.
  const scheduleString = '0 */6 * * *';
  
  console.log(`⏱️ [Scheduler] Initializing background Auto-Apply cron job (runs every 6 hours)...`);
  
  cron.schedule(scheduleString, async () => {
    try {
      await runAutoApplyAutomation();
    } catch (err) {
      console.error('💥 [Scheduler] Cron task execution failed:', err.message);
    }
  });
};

module.exports = {
  runAutoApplyAutomation,
  initAutoApplyScheduler
};
