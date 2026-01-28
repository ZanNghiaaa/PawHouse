/**
 * Cart Controller
 * Xử lý các HTTP requests liên quan đến giỏ hàng
 * Author: Cart Service Team
 */
const { cartServices } = require('../services');

const cartController = {
  /**
   * POST /api/cart
   * Thêm sản phẩm vào giỏ hàng
   * Body: { variation_id, quantity } or { variationId, quantity }
   */
  async addToCart(req, res) {
    try {
      // Support both snake_case and camelCase
      const variationId = req.body.variationId || req.body.variation_id;
      const quantity = req.body.quantity;
      const userId = req.user.userId;

      // Validate input
      if (!variationId) {
        return res.status(400).json({ error: 'Variation ID is required' });
      }
      if (!quantity || quantity < 1) {
        return res.status(400).json({ error: 'Quantity must be at least 1' });
      }

      const cart = await cartServices.addToCart(userId, variationId, quantity);
      res.status(201).json({ message: 'Added to cart successfully', cart });
    } catch (error) {
      console.error('[CART CONTROLLER] addToCart error:', error.message);
      res.status(400).json({ error: error.message });
    }
  },

  /**
   * GET /api/cart
   * Lấy giỏ hàng của user hiện tại
   */
  async getCart(req, res) {
    try {
      const userId = req.user.userId;
      const cart = await cartServices.getCartsByUser(userId);

      if (!cart) {
        return res.json({
          message: 'Cart is empty',
          cart: null
        });
      }

      res.json({ cart });
    } catch (error) {
      console.error('[CART CONTROLLER] getCart error:', error.message);
      res.status(400).json({ error: error.message });
    }
  },

  /**
   * GET /api/cart/details
   * Lấy giỏ hàng với chi tiết sản phẩm từ product-service
   */
  async getCartWithDetails(req, res) {
    try {
      const userId = req.user.userId;
      const cart = await cartServices.getCartWithDetails(userId);

      if (!cart) {
        return res.json({
          message: 'Cart is empty',
          cart: null
        });
      }

      res.json({ cart });
    } catch (error) {
      console.error('[CART CONTROLLER] getCartWithDetails error:', error.message);
      res.status(400).json({ error: error.message });
    }
  },

  /**
   * PUT /api/cart/:itemId
   * Cập nhật quantity của cartItem
   * Body: { quantity }
   */
  async updateCartItem(req, res) {
    try {
      const { itemId } = req.params;
      const { quantity } = req.body;
      const userId = req.user.userId;

      // Validate input
      if (!itemId) {
        return res.status(400).json({ error: 'Item ID is required' });
      }
      if (quantity === undefined || quantity < 0) {
        return res.status(400).json({ error: 'Quantity must be provided and non-negative' });
      }

      const cart = await cartServices.editCartItemQuantity(userId, itemId, quantity);
      res.json({ message: 'Cart item updated successfully', cart });
    } catch (error) {
      console.error('[CART CONTROLLER] updateCartItem error:', error.message);
      res.status(400).json({ error: error.message });
    }
  },

  /**
   * DELETE /api/cart/item/:variationId
   * Xóa sản phẩm khỏi giỏ hàng
   */
  async removeItem(req, res) {
    try {
      const { variationId } = req.params;
      const userId = req.user.userId;

      // Validate input
      if (!variationId) {
        return res.status(400).json({ error: 'Variation ID is required' });
      }

      const cart = await cartServices.removeItem(userId, variationId);
      res.json({ message: 'Item removed from cart', cart });
    } catch (error) {
      console.error('[CART CONTROLLER] removeItem error:', error.message);
      res.status(400).json({ error: error.message });
    }
  },

  /**
   * DELETE /api/cart
   * Xóa toàn bộ giỏ hàng
   */
  async clearCart(req, res) {
    try {
      const userId = req.user.userId;
      const cart = await cartServices.clearAllCart(userId);
      res.json({ message: 'Cart cleared successfully', cart });
    } catch (error) {
      console.error('[CART CONTROLLER] clearCart error:', error.message);
      res.status(400).json({ error: error.message });
    }
  }
};

module.exports = cartController;
