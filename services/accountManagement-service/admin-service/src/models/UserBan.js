const mongoose = require('mongoose');

const userBanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bannedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reason: { type: String },
  bannedAt: { type: Date, default: Date.now },
  unbannedAt: { type: Date, default: null }
}, { timestamps: true });

userBanSchema.index({ userId: 1, unbannedAt: 1 });

module.exports = mongoose.model('UserBan', userBanSchema);
