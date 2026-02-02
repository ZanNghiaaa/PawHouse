module.exports = {
  port: process.env.PORT || 5004,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/pawcare',
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
  env: process.env.NODE_ENV || 'development'
};
