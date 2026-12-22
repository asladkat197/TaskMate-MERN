const mongoose = require('mongoose');

/**
 * Connects Mongoose to MongoDB using the given connection string.
 * Throws if the URI is missing or the connection fails, so the caller
 * can decide what to do (server.js stops the process with a clear message).
 */
async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not defined. Copy server/.env.example to server/.env and set it.');
  }

  // Fail fast (10 s) instead of waiting for the 30 s default when MongoDB is unreachable.
  const connection = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
  return connection;
}

/** True when Mongoose currently has an open connection (readyState 1). */
function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

async function disconnectDB() {
  await mongoose.connection.close();
}

module.exports = { connectDB, disconnectDB, isDbConnected };
