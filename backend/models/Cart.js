// Vo Lam Thuy Vi
const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CartItem'
  }],
  original_price: {
    type: Number,
    default: 0
  },
  promotion_amount: {
    type: Number,
    default: 0
  },
  total_price: {
    type: Number,
    default: 0
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// user_id already has unique: true in schema, so no need for separate index
// cartSchema.index({ user_id: 1 }); // Removed - unique constraint already creates index

module.exports = mongoose.model('Cart', cartSchema);
