const mongoose = require('mongoose');

const promotionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  type: { type: String, enum: ['percent', 'fixed', 'free_shipping'], required: true },
  value: { type: Number, required: true, min: 0 },
  maxDiscount: { type: Number, min: 0 },
  minOrderAmount: { type: Number, default: 0, min: 0 },
  startsAt: { type: Date },
  endsAt: { type: Date },
  isActive: { type: Boolean, default: true },
  isHidden: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

promotionSchema.index({ isActive: 1, startsAt: 1, endsAt: 1 });

module.exports = mongoose.model('Promotion', promotionSchema);
