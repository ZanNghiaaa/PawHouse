const mongoose = require('mongoose');

const productVariationSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, trim: true },
  attributes: { type: mongoose.Schema.Types.Mixed, default: {} },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, min: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

productVariationSchema.index({ productId: 1, isActive: 1 });

module.exports = mongoose.model('ProductVariation', productVariationSchema);
