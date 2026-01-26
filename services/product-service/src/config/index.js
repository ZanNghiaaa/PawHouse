require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5002,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/pawcare',
  
  jwt: {
    secret: process.env.JWT_SECRET || 'pawhouse_jwt_secret_2026_change_in_production',
    expiresIn: process.env.JWT_EXPIRES || '7d'
  },
  
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET
  },
  
  authService: {
    url: process.env.AUTH_SERVICE_URL || 'http://localhost:5001'
  }
};
