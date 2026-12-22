require('dotenv').config();

const mongoose = require('mongoose');
const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB(process.env.MONGODB_URI);
  } catch (error) {
    console.error(`Could not connect to MongoDB: ${error.message}`);
    console.error('Check MONGODB_URI in server/.env and that MongoDB is running or reachable.');
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    console.log(`TaskMate API listening on http://localhost:${PORT}`);
  });

  // Log connection problems that happen after start-up; requireDb answers 503 meanwhile.
  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));

  // Close the HTTP server and the database connection cleanly on Ctrl+C.
  process.on('SIGINT', async () => {
    server.close();
    await mongoose.connection.close();
    process.exit(0);
  });
}

startServer();
