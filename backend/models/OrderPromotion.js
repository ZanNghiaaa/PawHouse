const mongoose = require('mongoose');

const orderPromotionSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  promotionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Promotion', required: true },
  code: { type: String },
  discountAmount: { type: Number, required: true, min: 0 }
}, { timestamps: true });

orderPromotionSchema.index({ orderId: 1, promotionId: 1 }, { unique: true });

module.exports = mongoose.model('OrderPromotion', orderPromotionSchema);
