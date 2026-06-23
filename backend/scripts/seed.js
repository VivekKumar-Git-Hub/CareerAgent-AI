const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Job = require('../models/Job');
const User = require('../models/User');

// Load environment variables if running manually from terminal
if (require.main === module) {
  dotenv.config({ path: path.join(__dirname, '../.env') });
}

/**
 * Seeds a default demo user for presentation purposes.
 */
const seedDemoUser = async () => {
  try {
    const demoEmail = 'demo@example.com';
    const demoExists = await User.findOne({ email: demoEmail });

    if (demoExists) {
      console.log('ℹ️ Demo user (demo@example.com) already exists.');
      return;
    }

    console.log('🌱 Creating default demo user...');
    await User.create({
      name: 'Demo Candidate',
      email: demoEmail,
      password: 'password123', // Automatically hashed by the pre-save hook
      skills: ['JavaScript', 'React', 'HTML', 'CSS'] // Predefined initial skills
    });
    console.log('✅ Demo user seeded successfully!');
  } catch (error) {
    console.error('⚠️ Failed to seed demo user:', error.message);
  }
};

/**
 * Seeds a default admin user for administrative purposes.
 */
const seedAdminUser = async () => {
  try {
    const adminEmail = 'admin@example.com';
    const adminExists = await User.findOne({ email: adminEmail });

    if (adminExists) {
      console.log('ℹ️ Admin user (admin@example.com) already exists.');
      return;
    }

    console.log('🌱 Creating default admin user...');
    await User.create({
      name: 'Impact Admin',
      email: adminEmail,
      password: 'admin123', // Automatically hashed by the pre-save hook
      role: 'admin',
      skills: ['Management', 'Recruiting', 'Administration']
    });
    console.log('✅ Admin user seeded successfully!');
  } catch (error) {
    console.error('⚠️ Failed to seed admin user:', error.message);
  }
};

// Sample Job Dataset covering various developer niches and skill combinations
const sampleJobs = [
  {
    title: 'React Developer',
    company: 'ImpactJobs AI Lab',
    location: 'Bangalore',
    country: 'India',
    regionPriority: 1,
    requiredSkills: ['React', 'JavaScript', 'HTML', 'CSS', 'TypeScript', 'Git'],
    description: 'Join our core engineering hub in Bangalore to craft beautiful, responsive SaaS interfaces. You will work extensively with React, Tailwind CSS, and modern state management to build smooth user experiences. Strong emphasis on responsive layout and UI animations.',
    salary: '₹8,00,000 - ₹12,00,000',
    applyLink: 'https://www.naukri.com/job-listings-react-developer-impactjobs-ai-lab-bangalore'
  },
  {
    title: 'Full Stack Developer',
    company: 'Tata Consultancy Services',
    location: 'Pune',
    country: 'India',
    regionPriority: 1,
    requiredSkills: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'SQL', 'Git'],
    description: 'Looking for a well-rounded software engineer to handle both frontend UI components and backend server systems. You will bridge the gap between beautiful design mockups and robust server deployments. Full proficiency across the Node.js/MERN ecosystem is highly desired.',
    salary: '₹10,00,000 - ₹15,00,000',
    applyLink: 'https://www.naukri.com/job-listings-full-stack-developer-tcs-pune'
  },
  {
    title: 'MERN Stack Engineer',
    company: 'Delta Stack Labs',
    location: 'Remote India',
    country: 'India',
    regionPriority: 1,
    requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'HTML', 'CSS'],
    description: 'Work from the comfort of your home anywhere in India! We are seeking a MERN Stack Engineer to develop high-quality web applications. You will be responsible for end-to-end features, clean code, and database schema optimization using MongoDB and Express.',
    salary: '₹12,00,000 - ₹18,00,000',
    applyLink: 'https://www.naukri.com/job-listings-mern-stack-delta-stack-remote-india'
  },
  {
    title: 'Junior Web Associate',
    company: 'Infosys',
    location: 'Hyderabad',
    country: 'India',
    regionPriority: 1,
    requiredSkills: ['HTML', 'CSS', 'JavaScript'],
    description: 'An entry-level role perfect for self-taught developers, bootcamp graduates, or college seniors. You will help maintain client websites, fix styling layouts in CSS, and add simple JavaScript interactions. Great learning opportunities under senior mentorship.',
    salary: '₹4,00,050 - ₹6,00,000',
    applyLink: 'https://www.naukri.com/job-listings-junior-web-associate-infosys-hyderabad'
  },
  {
    title: 'Cloud Architect & DevOps Engineer',
    company: 'Wipro Technologies',
    location: 'Delhi NCR',
    country: 'India',
    regionPriority: 1,
    requiredSkills: ['Docker', 'AWS', 'Git', 'SQL', 'Python'],
    description: 'Manage and optimize cloud deployment topologies, automate scaling, and support developers with container orchestration. You will manage AWS deployments, automate scripting using Python, and maintain secure SQL data replicas.',
    salary: '₹15,00,000 - ₹22,00,000',
    applyLink: 'https://www.naukri.com/job-listings-devops-engineer-wipro-delhi'
  },
  {
    title: 'Senior Frontend Engineer',
    company: 'Grab',
    location: 'Singapore',
    country: 'Singapore',
    regionPriority: 2,
    requiredSkills: ['React', 'JavaScript', 'HTML', 'CSS', 'TypeScript', 'Git'],
    description: 'Craft the next generation of ride-hailing and delivery interfaces for Southeast Asia. Grabs frontend team is seeking a senior react specialist to lead our mobile-responsive web development, focusing on performance, caching, and clean typescript APIs.',
    salary: '$90,000 - $120,000 SGD',
    applyLink: 'https://www.naukri.com/job-listings-frontend-engineer-grab-singapore'
  },
  {
    title: 'Backend Node Developer',
    company: 'Emirates Group',
    location: 'Dubai',
    country: 'United Arab Emirates',
    regionPriority: 2,
    requiredSkills: ['Node.js', 'Express', 'MongoDB', 'SQL', 'Git', 'Docker'],
    description: 'We are seeking a talented Backend Engineer to develop scalable microservices in Dubai, design schemas in MongoDB/SQL, and manage secure RESTful APIs for airlines. Experience with Express, token auth, and Docker containers is a major plus.',
    salary: 'AED 15,000 - 20,000 / mo',
    applyLink: 'https://www.naukri.com/job-listings-backend-node-developer-emirates-dubai'
  },
  {
    title: 'Frontend UI Specialist',
    company: 'Revolut',
    location: 'London',
    country: 'United Kingdom',
    regionPriority: 2,
    requiredSkills: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS'],
    description: 'Join Europe\'s leading neobank. Create pixel-perfect, accessible, and ultra-fast web templates for millions of global financial users. You will collaborate closely with creative design leads to turn static Figma layouts into highly interactive React interfaces.',
    salary: '£70,000 - £90,000',
    applyLink: 'https://www.naukri.com/job-listings-frontend-specialist-revolut-london'
  },
  {
    title: 'UI/UX Engineer',
    company: 'Shopify',
    location: 'Toronto',
    country: 'Canada',
    regionPriority: 2,
    requiredSkills: ['HTML', 'CSS', 'JavaScript', 'Git'],
    description: 'Shape the future of commerce. Help build Shopify\'s merchant onboarding flows and customize storefront layout engines. Must be highly skilled in semantic HTML, CSS layout techniques, and vanilla JavaScript interactions.',
    salary: '$80,000 - $105,000 CAD',
    applyLink: 'https://www.naukri.com/job-listings-ui-ux-engineer-shopify-canada'
  },
  {
    title: 'Full Stack Engineer',
    company: 'Stripe',
    location: 'San Francisco',
    country: 'USA',
    regionPriority: 2,
    requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'HTML', 'CSS'],
    description: 'Stripe is seeking full-stack engineers to build premium financial portals. You will deploy Node/Express endpoints, maintain MongoDB databases, and build sleek interactive dashboard features in React. Excellent understanding of web security and APIs is required.',
    salary: '$120,000 - $155,000',
    applyLink: 'https://www.naukri.com/job-listings-full-stack-stripe-usa'
  }
];

/**
 * Seeds sample jobs in MongoDB.
 * @param {boolean} force - If true, clears the database before seeding. If false, seeds ONLY if collection is empty.
 */
const seedJobs = async (force = false) => {
  try {
    const jobCount = await Job.countDocuments();

    // Always seed the demo user and admin user to guarantee they exist
    await seedDemoUser();
    await seedAdminUser();

    if (!force && jobCount > 0) {
      console.log(`ℹ️ Auto-seed bypassed: Database already has ${jobCount} jobs.`);
      return;
    }

    if (force) {
      console.log('🧹 Clearing existing job collections...');
      await Job.deleteMany({});
    }

    console.log(`🌱 Inserting ${sampleJobs.length} fresh sample jobs into database with deadlines...`);
    const jobsWithDeadlines = sampleJobs.map((job, index) => {
      // Near deadlines (1-3 days) for the first 3 jobs, longer deadlines (5-14 days) for the rest
      const daysToAdd = index < 3 ? (index + 1) : (index + 5);
      const deadlineDate = new Date();
      deadlineDate.setDate(deadlineDate.getDate() + daysToAdd);

      return {
        ...job,
        deadline: deadlineDate,
        isActive: true
      };
    });

    await Job.insertMany(jobsWithDeadlines);
    console.log('✅ Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Seeding Error:', error.message);
    throw error;
  }
};

// Executed when run directly from the CLI (e.g. npm run seed)
if (require.main === module) {
  const runManualSeed = async () => {
    try {
      console.log('🔗 Connecting to database for manual seeding...');
      await mongoose.connect(process.env.MONGO_URI);
      await seedJobs(true); // Force seeding (wipes and seeds)
      console.log('🔌 Disconnecting from database...');
      await mongoose.disconnect();
      process.exit(0);
    } catch (err) {
      console.error('❌ Manual Seeding Failed:', err);
      process.exit(1);
    }
  };

  runManualSeed();
}

module.exports = { seedJobs };
