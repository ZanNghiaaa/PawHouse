module.exports = {
  port: process.env.PORT || 5006,
  mongoUri: process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/pawcare',
  jwtSecret: process.env.JWT_SECRET || 'pawhouse_dev_secret',
  env: process.env.NODE_ENV || 'development',
};

