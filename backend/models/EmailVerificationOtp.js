const mongoose = require('mongoose');

const emailVerificationOtpSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true },
  otpHash: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
  usedAt: { type: Date, default: null }
}, { timestamps: true });

emailVerificationOtpSchema.index({ email: 1 });
emailVerificationOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('EmailVerificationOtp', emailVerificationOtpSchema);
