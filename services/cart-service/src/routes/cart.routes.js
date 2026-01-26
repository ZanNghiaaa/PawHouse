/**
 * Cart Routes
 * API endpoints cho giỏ hàng
 * Author: Cart Service Team
 */
const express = require('express');
const { body, param, validationResult } = require('express-validator');
const cartController = require('../controllers/cart.controller');
const { authenticate } = require('../middlewares');

const router = express.Router();

// Validation error handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Validation rules
const addToCartValidation = [
  // Accept variation_id or variationId from frontend
  body()
    .custom((body) => {
      const variationId = body.variationId || body.variation_id;
      if (!variationId) {
        throw new Error('Variation ID is required');
      }
      if (!/^[0-9a-fA-F]{24}$/.test(variationId)) {
        throw new Error('Invalid variation ID format');
      }
      return true;
    }),
  body('quantity')
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1')
];

const updateCartItemValidation = [
  param('itemId')
    .isMongoId().withMessage('Invalid item ID'),
  body('quantity')
    .isInt({ min: 0 }).withMessage('Quantity must be non-negative')
];

const removeItemValidation = [
  param('variationId')
    .trim()
    .notEmpty().withMessage('Variation ID is required')
    .isMongoId().withMessage('Invalid variation ID')
];

// Apply authentication middleware to all routes
router.use(authenticate);

/**
 * POST /api/cart
 * Thêm sản phẩm vào giỏ hàng
 */
router.post(
  '/',
  addToCartValidation,
  handleValidationErrors,
  cartController.addToCart
);

/**
 * GET /api/cart
 * Lấy giỏ hàng của user
 */
router.get('/', cartController.getCart);

/**
 * GET /api/cart/details
 * Lấy giỏ hàng với chi tiết sản phẩm
 * Route này phải trước /:itemId vì /:itemId sẽ match "details"
 */
router.get('/details', cartController.getCartWithDetails);

/**
 * PUT /api/cart/:itemId
 * Cập nhật quantity của cartItem
 */
router.put(
  '/:itemId',
  updateCartItemValidation,
  handleValidationErrors,
  cartController.updateCartItem
);

/**
 * DELETE /api/cart/item/:variationId
 * Xóa sản phẩm khỏi giỏ hàng
 * Route này phải trước DELETE / vì DELETE / sẽ match "item/:variationId"
 */
router.delete(
  '/item/:variationId',
  removeItemValidation,
  handleValidationErrors,
  cartController.removeItem
);

/**
 * DELETE /api/cart
 * Xóa toàn bộ giỏ hàng
 */
router.delete('/', cartController.clearCart);

module.exports = router;
