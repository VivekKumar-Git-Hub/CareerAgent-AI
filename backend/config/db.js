const mongoose = require('mongoose');

/**
 * Connects the Express application to the MongoDB database.
 * We use an async/await function to handle the asynchronous connection.
 */
const connectDB = async () => {
  try {
    // Attempt to connect using the URI from environment variables
    const conn = await mongoose.connect(process.env.MONGO_URI);
    
    console.log(`=========================================`);
    console.log(`✅ MongoDB Connected Successfully!`);
    console.log(`📡 Host: ${conn.connection.host}`);
    console.log(`=========================================`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Failed!`);
    console.error(`Error details: ${error.message}`);
    // Exit the process with failure code (1) to alert the developer
    process.exit(1);
  }
};

module.exports = connectDB;
