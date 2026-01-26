const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/pawcare',

  jwt: {
    secret: process.env.JWT_SECRET || 'pawhouse_dev_secret_change_in_production',
    expiresIn: process.env.JWT_EXPIRES || '7d'
  },

  resend: {
    apiKey: process.env.RESEND_API_KEY,
    fromEmail: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev'
  },

  smtp: {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM
  },

  otp: {
    expiresMinutes: 5,
    maxAttempts: 5
  },

  bcrypt: {
    saltRounds: 10
  },

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID
  }
}
