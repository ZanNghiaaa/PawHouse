/**
 * Cart Service - Main Entry Point
 * Express server cho giỏ hàng
 * Author: Cart Service Team
 */
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const config = require('./config');
const cartRoutes = require('./routes/cart.routes');
const { errorHandler } = require('./middlewares');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/cart', cartRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'cart-service',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use(errorHandler);

// Connect DB & Start server
async function start() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.mongoUri);
    console.log('[DB] Connected to MongoDB');

    // Start server
    app.listen(config.port, () => {
      console.log(`
========================================
  CART-SERVICE running on port ${config.port}
========================================
  Database: ${config.mongoUri}
  
  Endpoints:
  POST   /api/cart                - Add product to cart
  GET    /api/cart                - Get user's cart
  GET    /api/cart/details        - Get cart with product details
  PUT    /api/cart/:itemId        - Update cart item quantity
  DELETE /api/cart/item/:varId    - Remove product from cart
  DELETE /api/cart                - Clear entire cart
  
  GET    /api/health              - Health check
========================================
      `);
    });
  } catch (err) {
    console.error('[ERROR] Failed to start:', err.message);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION]', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('[UNHANDLED REJECTION]', err);
  process.exit(1);
});

start();
