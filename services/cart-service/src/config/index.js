/**
 * Config File
 * Cấu hình cho Cart Service
 * Author: Cart Service Team
 */
require('dotenv').config();

module.exports = {
  // Server
  port: process.env.PORT || 5003,
  
  // MongoDB
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/pawcare',
  
  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'pawhouse_dev_secret',
    expiresIn: process.env.JWT_EXPIRES || '7d'
  },
  
  // Service URLs
  productService: {
    url: process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002'
  },
  
  authService: {
    url: process.env.AUTH_SERVICE_URL || 'http://localhost:5001'
  }
};
