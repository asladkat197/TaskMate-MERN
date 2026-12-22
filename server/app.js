const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');
const requireDb = require('./middleware/requireDb');
const { isDbConnected } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Allow only the configured frontend origin(s) to call the API from a browser.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header (curl, Postman, tests) are allowed.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
  })
);
app.use(express.json({ limit: '10kb' }));

// Simple health check that also reports the database state.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TaskMate API is running',
    database: isDbConnected() ? 'connected' : 'disconnected',
  });
});

app.use('/api/tasks', requireDb, taskRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
