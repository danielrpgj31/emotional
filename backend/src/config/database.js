const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;

const connectDB = async () => {
  try {
    let mongoUri;
    
    if (process.env.NODE_ENV === 'development') {
      // Use in-memory MongoDB for development
      mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
      console.log('Using MongoDB Memory Server for development');
    } else {
      // Use provided MongoDB URI for production
      mongoUri = process.env.MONGODB_URI;
    }

    const conn = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    if (mongod) {
      await mongod.stop();
    }
  } catch (error) {
    console.error('Error disconnecting from database:', error);
  }
};

module.exports = {
  connectDB,
  disconnectDB
};