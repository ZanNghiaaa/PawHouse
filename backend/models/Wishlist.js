const mongoose = require('mongoose');

const wishlistItemSchema = new mongoose.Schema({
  variationId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductVariation', required: true },
  addedAt: { type: Date, default: Date.now }
}, { _id: false });

const wishlistSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [wishlistItemSchema]
}, { timestamps: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
