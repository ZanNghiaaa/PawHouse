const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  user_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  product_variation_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'ProductVariation', 
    required: true 
  },
  note: { 
    type: String, 
    trim: true 
  },
  group_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'WishlistGroup' 
  },
  is_purchased: { 
    type: Boolean, 
    default: false 
  },
  purchased_at: { 
    type: Date 
  }
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Unique constraint: one user can only have one wishlist item per product variation
wishlistSchema.index({ user_id: 1, product_variation_id: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
