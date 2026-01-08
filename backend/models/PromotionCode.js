const mongoose = require('mongoose');

const promotionCodeSchema = new mongoose.Schema({
  promotionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Promotion', required: true },
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  usageLimit: { type: Number },
  usedCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('PromotionCode', promotionCodeSchema);
