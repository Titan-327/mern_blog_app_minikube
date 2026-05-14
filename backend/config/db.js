const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // K8s internal DNS resolves 'mongodb-service' automatically
    const mongoURI = process.env.MONGO_URI || "mongodb://mongodb-service:27017/practice_db";

    const conn = await mongoose.connect(mongoURI);
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;