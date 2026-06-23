const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { seedJobs } = require('./scripts/seed');

// Import Route Files
const authRoutes = require('./routes/auth');
const resumeRoutes = require('./routes/resume');
const jobRoutes = require('./routes/jobs');
const applicationRoutes = require('./routes/applications');
const contactRoutes = require('./routes/contact');
const adminRoutes = require('./routes/admin'); // Added Admin router

// Load environment variables from .env file
dotenv.config();

// Initialize the Express Application
const app = express();

// ==========================================
// ⚙️ Standard Middleware
// ==========================================

// Enable Cross-Origin Resource Sharing (CORS) so our React frontend on port 5173 can talk to backend on port 5000
app.use(cors({
  origin: '*', // For development, allow any origin. Can narrow down to frontend URL.
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Express built-in body parsers to read JSON payloads and URL encoded forms
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// 🔌 Database & Seeding Initialization
// ==========================================

// Establish Connection to MongoDB
connectDB().then(async () => {
  try {
    // Automatically seed jobs if the database collection is empty!
    // Passing false ensures it doesn't clear the database on every server restart.
    await seedJobs(false);
    
    // Initialize background Auto-Apply cron engine
    const { initAutoApplyScheduler } = require('./utils/autoApplyScheduler');
    initAutoApplyScheduler();
  } catch (err) {
    console.error('⚠️ Job seeding on startup failed:', err.message);
  }
});

// ==========================================
// 📡 Mount REST API Routes
// ==========================================

// Mount Authentication routes (Login, Register, Profile)
app.use('/api/auth', authRoutes);

// Mount Resume routes (PDF parsing, Skill Extraction, Recommendations)
app.use('/api/resume', resumeRoutes);

// Mount Job routes (Search, filter, toggle save bookmarks)
app.use('/api/jobs', jobRoutes);

// Mount Application routes (Internal job application status tracking)
app.use('/api/applications', applicationRoutes);

// Mount Contact routes (Support contact forms stored in DB)
app.use('/api/contact', contactRoutes);

// Mount Administrative routes
app.use('/api/admin', adminRoutes);

// ==========================================
// 🏠 Root Endpoint & Error Handling
// ==========================================

// Friendly root endpoint welcoming developers/examiners and listing available APIs
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the AI Job Recommendation System API!',
    documentation: {
      auth: '/api/auth [register, login, profile]',
      resume: '/api/resume [upload, recommendations]',
      jobs: '/api/jobs [list, saved, save/:id]'
    }
  });
});

// 404 Route handler for unregistered endpoints
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `The API endpoint '${req.originalUrl}' could not be found on this server.`
  });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('💥 Global Server Error Handler:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong on the server!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// ==========================================
// 🚀 Start Express Server
// ==========================================
const PORT = process.env.PORT || 5000;

app.listen(PORT,() => {
  console.log(`=========================================`);
  console.log(`🚀 Server running in Development mode`);
  console.log(`🌐 Port: http://localhost:${PORT}`);
  console.log(`=========================================`);
});
