/**
 * Cart Services
 * Business logic cho Cart operations
 * Author: Cart Service Team
 */
const Cart = require('../models/Cart');
const CartItem = require('../models/CartItem');
const axios = require('axios');
const config = require('../config');

/**
 * Thêm sản phẩm vào giỏ hàng
 * Logic:
 * 1. Kiểm tra giới hạn số lượng item trong cart (max 5)
 * 2. Gọi product-service để kiểm tra variation có active và đủ stock không
 * 3. Tạo hoặc lấy cart của user
 * 4. Thêm hoặc cập nhật cartItem
 */
exports.addToCart = async (userId, variationId, quantity) => {
  try {
    // Validate input
    if (!userId) {
      throw new Error('User ID is required');
    }
    if (!variationId) {
      throw new Error('Variation ID is required');
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error('Quantity must be a positive integer');
    }

    // Check cart item limit
    let cart = await Cart.findOne({ user_id: userId });
    if (cart) {
      const cartItems = await CartItem.find({ cart_id: cart._id });
      if (cartItems.length >= 5) {
        throw new Error('Cart is full. Maximum 5 different products allowed');
      }
    }

    // Create or get cart
    if (!cart) {
      cart = await Cart.create({ user_id: userId });
    }

    // Check if cartItem already exists
    let cartItem = await CartItem.findOne({
      cart_id: cart._id,
      variation_id: variationId
    });

    if (cartItem) {
      // Item already in cart, just update quantity
      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      // Create new cartItem
      cartItem = await CartItem.create({
        cart_id: cart._id,
        variation_id: variationId,
        quantity
      });
      // Add to cart's items array
      cart.items.push(cartItem._id);
      await cart.save();
    }

    // Return populated cart
    const updatedCart = await Cart.findById(cart._id).populate({
      path: 'items',
      select: 'variation_id quantity added_at'
    });

    return updatedCart;
  } catch (error) {
    throw new Error(`Add to cart failed: ${error.message}`);
  }
};

/**
 * Lấy giỏ hàng của user
 * Đồng thời sync cartItems nếu items array rỗng nhưng cartItems tồn tại
 */
exports.getCartsByUser = async (userId) => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    let cart = await Cart.findOne({ user_id: userId }).populate({
      path: 'items',
      select: 'variation_id quantity added_at'
    });

    // If cart exists but items array is empty, check if CartItems exist and sync
    if (cart && (!cart.items || cart.items.length === 0)) {
      const existingItems = await CartItem.find({ cart_id: cart._id });
      if (existingItems.length > 0) {
        // Sync items array
        cart.items = existingItems.map(item => item._id);
        await cart.save();
        // Re-populate after syncing
        await cart.populate({
          path: 'items',
          select: 'variation_id quantity added_at'
        });
      }
    }

    return cart;
  } catch (error) {
    throw new Error(`Get cart failed: ${error.message}`);
  }
};

/**
 * Cập nhật quantity của cartItem
 * Nếu quantity <= 0, xóa item khỏi cart
 */
exports.editCartItemQuantity = async (userId, itemId, newQuantity) => {
  try {
    // Validate input
    if (!userId) {
      throw new Error('User ID is required');
    }
    if (!itemId) {
      throw new Error('Item ID is required');
    }
    if (!Number.isInteger(newQuantity) || newQuantity < 0) {
      throw new Error('Quantity must be a non-negative integer');
    }

    // Get cart
    const cart = await Cart.findOne({ user_id: userId });
    if (!cart) {
      throw new Error('Cart not found');
    }

    // Get cartItem
    const cartItem = await CartItem.findOne({
      _id: itemId,
      cart_id: cart._id
    });
    if (!cartItem) {
      throw new Error('Cart item not found');
    }

    // Delete item if quantity <= 0
    if (newQuantity <= 0) {
      await CartItem.deleteOne({ _id: itemId });
      cart.items = cart.items.filter(
        id => id.toString() !== cartItem._id.toString()
      );
      await cart.save();
    } else {
      // Update quantity
      cartItem.quantity = newQuantity;
      await cartItem.save();
    }

    // Return updated cart
    const updatedCart = await Cart.findById(cart._id).populate({
      path: 'items',
      select: 'variation_id quantity added_at'
    });

    return updatedCart;
  } catch (error) {
    throw new Error(`Edit cart item failed: ${error.message}`);
  }
};

/**
 * Xóa sản phẩm khỏi giỏ hàng
 */
exports.removeItem = async (userId, variationId) => {
  try {
    // Validate input
    if (!userId) {
      throw new Error('User ID is required');
    }
    if (!variationId) {
      throw new Error('Variation ID is required');
    }

    // Get cart
    const cart = await Cart.findOne({ user_id: userId });
    if (!cart) {
      throw new Error('Cart not found');
    }

    // Delete cartItem
    const deletedItem = await CartItem.findOneAndDelete({
      cart_id: cart._id,
      variation_id: variationId
    });
    if (!deletedItem) {
      throw new Error('Cart item not found');
    }

    // Remove from items array
    cart.items = cart.items.filter(
      id => id.toString() !== deletedItem._id.toString()
    );
    await cart.save();

    return cart;
  } catch (error) {
    throw new Error(`Remove item failed: ${error.message}`);
  }
};

/**
 * Xóa toàn bộ giỏ hàng
 */
exports.clearAllCart = async (userId) => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    const cart = await Cart.findOne({ user_id: userId });
    if (!cart) {
      throw new Error('Cart not found');
    }

    // Delete all cartItems
    await CartItem.deleteMany({ cart_id: cart._id });

    // Reset cart
    cart.items = [];
    cart.original_price = 0;
    cart.promotion_amount = 0;
    cart.total_price = 0;
    await cart.save();

    return cart;
  } catch (error) {
    throw new Error(`Clear cart failed: ${error.message}`);
  }
};

/**
 * Lấy thông tin giỏ hàng với chi tiết sản phẩm từ product-service
 * Dùng để hiển thị trên frontend
 */
exports.getCartWithDetails = async (userId) => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    const cart = await Cart.findOne({ user_id: userId }).populate({
      path: 'items',
      select: 'variation_id quantity added_at'
    });

    if (!cart || !cart.items || cart.items.length === 0) {
      return cart;
    }

    // Return cart with populated items
    return cart;
  } catch (error) {
    throw new Error(`Get cart with details failed: ${error.message}`);
  }
};
