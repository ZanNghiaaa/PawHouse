const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const config = require('./config');
const productRoutes = require('./routes/product.routes');
const categoryRoutes = require('./routes/category.routes');
const reviewRoutes = require('./routes/review.routes');
const cartRoutes = require('./routes/cart.routes');
const stockRoutes = require('./routes/stock.routes');
const warehouseRoutes = require('./routes/warehouse.routes');
const { errorHandler } = require('./middlewares/error.middleware');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/warehouses', warehouseRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'product-service' });
});

// Test endpoint
app.get('/api/test', async (req, res) => {
  try {
    const Product = require('./models/Product');
    const count = await Product.countDocuments();
    res.json({ message: 'Test OK', productCount: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Internal service endpoint — called by order-service to deduct stock after order creation
app.post('/api/internal/deduct-stock', async (req, res) => {
  try {
    const Product = require('./models/Product');
    const { items } = req.body; // [{ productId, quantity }]
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'items array is required' });
    }
    for (const item of items) {
      if (item.productId && item.quantity > 0) {
        await Product.findByIdAndUpdate(
          item.productId,
          { $inc: { stock: -Math.abs(item.quantity) } }
        );
      }
    }
    res.json({ success: true, message: 'Stock deducted' });
  } catch (err) {
    console.error('[Internal] deduct-stock error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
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
  PRODUCT-SERVICE running on port ${config.port}
========================================
  Endpoints:
  GET    /api/products
  GET    /api/products/:id
  GET    /api/products/slug/:slug
  POST   /api/products
  PUT    /api/products/:id
  DELETE /api/products/:id
  GET    /api/products/search
  
  GET    /api/categories
  GET    /api/categories/:id
  POST   /api/categories
  PUT    /api/categories/:id
  DELETE /api/categories/:id

  GET    /api/reviews
  POST   /api/reviews

  POST   /api/cart/add
  GET    /api/cart
  PUT    /api/cart/:itemId
  DELETE /api/cart
  DELETE /api/cart/clear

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
});

process.on('unhandledRejection', (err) => {
  console.error('[UNHANDLED REJECTION]', err);
});

start();

