const mongoose = require('mongoose');

const oauthAccountSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  provider: { type: String, enum: ['google'], required: true },
  providerUserId: { type: String, required: true },
  accessToken: { type: String },
  refreshToken: { type: String },
  expiresAt: { type: Date }
}, { timestamps: true });

oauthAccountSchema.index({ provider: 1, providerUserId: 1 }, { unique: true });
oauthAccountSchema.index({ userId: 1 });

module.exports = mongoose.model('OAuthAccount', oauthAccountSchema);
