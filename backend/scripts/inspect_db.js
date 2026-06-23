const mongoose = require('mongoose');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/job-recommendation');
  console.log('Connected to MongoDB');

  const demoUser = await User.findOne({ email: 'demo@example.com' });
  if (!demoUser) {
    console.log('Demo user not found!');
  } else {
    console.log('Demo User in DB:', {
      id: demoUser._id,
      name: demoUser.name,
      skills: demoUser.skills,
      savedJobs: demoUser.savedJobs,
      autoApplyJobs: demoUser.autoApplyJobs
    });
  }

  const jobs = await Job.find({});
  console.log(`Jobs in DB: ${jobs.length}`);

  if (demoUser) {
    const populatedUser = await User.findOne({ email: 'demo@example.com' }).populate('savedJobs');
    console.log('Populated savedJobs:', populatedUser.savedJobs);
  }

  await mongoose.disconnect();
}

run().catch(console.error);
