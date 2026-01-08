const mongoose = require('mongoose');

const productReviewSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, trim: true },
  content: { type: String },
  isVisible: { type: Boolean, default: true }
}, { timestamps: true });

productReviewSchema.index({ productId: 1, createdAt: -1 });
productReviewSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('ProductReview', productReviewSchema);
