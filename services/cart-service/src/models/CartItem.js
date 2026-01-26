/**
 * CartItem Model
 * Lưu trữ chi tiết các sản phẩm trong giỏ hàng
 * Author: Cart Service Team
 */
const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  cart_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cart',
    required: true,
    index: true
  },
  variation_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    validate: {
      validator: Number.isInteger,
      message: 'Quantity must be an integer'
    }
  },
  added_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Compound index để tìm kiếm nhanh
cartItemSchema.index({ cart_id: 1, variation_id: 1 });

// Pre-hook để validate quantity
cartItemSchema.pre('save', function(next) {
  if (this.quantity < 1) {
    this.quantity = 1;
  }
  next();
});

const CartItem = mongoose.model('CartItem', cartItemSchema);

module.exports = CartItem;
