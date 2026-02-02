const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const config = require('./config');
const userRoutes = require('./routes/user.routes');
const { errorHandler } = require('./middlewares/error.middleware');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/users', userRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'user-management-service' });
});

// Error handler
app.use(errorHandler);

// Connect DB & Start server
async function start() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('[DB] Connected to MongoDB');

    app.listen(config.port, () => {
      console.log(`
========================================
  USER-MANAGEMENT-SERVICE running on port ${config.port}
========================================
  Endpoints:
  GET    /api/users              - List users
  GET    /api/users/search       - Search users
  GET    /api/users/:id          - Get user detail
  PUT    /api/users/:id/roles    - Assign roles
  POST   /api/users/:id/ban      - Ban user
  DELETE /api/users/:id/ban      - Unban user
  DELETE /api/users/:id          - Delete user
========================================
      `);
    });
  } catch (err) {
    console.error('[ERROR] Failed to start:', err.message);
    process.exit(1);
  }
}

start();
