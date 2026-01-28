/**
 * Cart Model
 * Lưu trữ thông tin giỏ hàng của người dùng
 * Author: Cart Service Team
 */
const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    unique: true
  },
  items: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CartItem'
  }],
  original_price: {
    type: Number,
    default: 0,
    min: 0
  },
  promotion_amount: {
    type: Number,
    default: 0,
    min: 0
  },
  total_price: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    enum: ['active', 'abandoned', 'checked_out'],
    default: 'active'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Pre-hook để validate prices
cartSchema.pre('save', function(next) {
  // Ensure total_price >= 0
  if (this.total_price < 0) {
    this.total_price = 0;
  }
  
  // Ensure promotion_amount doesn't exceed original_price
  if (this.promotion_amount > this.original_price) {
    this.promotion_amount = this.original_price;
  }
  
  next();
});

// Unique constraint on user_id already creates index
// No need for separate cartSchema.index({ user_id: 1 })
cartSchema.index({ status: 1 });

const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;
