const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  variationId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductVariation', required: true },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  unitPrice: { type: Number, required: true, min: 0 }
}, { _id: false });

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['active', 'converted', 'abandoned'], default: 'active' },
  items: [cartItemSchema]
}, { timestamps: true });

cartSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Cart', cartSchema);
