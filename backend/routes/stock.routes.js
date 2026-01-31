const express = require('express');
const { body, param, query } = require('express-validator');
const stockController = require('../controllers/stock.controller');
const { authenticateToken, requireRole } = require('../middlewares/auth');

const router = express.Router();

// All stock routes require authentication and admin role
router.use(authenticateToken);
router.use(requireRole(['admin']));

/**
 * Create stock entry (import stock)
 * POST /api/stock/entry
 */
router.post(
  '/entry',
  [
    body('variationId').isMongoId().withMessage('Invalid variation ID'),
    body('warehouseId').isMongoId().withMessage('Invalid warehouse ID'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('note').optional().trim()
  ],
  stockController.createEntry
);

/**
 * Get stock movements history
 * GET /api/stock/movements
 */
router.get(
  '/movements',
  [
    query('variationId').optional().isMongoId().withMessage('Invalid variation ID'),
    query('warehouseId').optional().isMongoId().withMessage('Invalid warehouse ID'),
    query('type').optional().isIn(['in', 'out', 'adjust']).withMessage('Invalid type'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be at least 1'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
  ],
  stockController.getMovements
);

/**
 * Get current stock levels
 * GET /api/stock/levels
 */
router.get(
  '/levels',
  [
    query('variationId').optional().isMongoId().withMessage('Invalid variation ID'),
    query('warehouseId').optional().isMongoId().withMessage('Invalid warehouse ID')
  ],
  stockController.getLevels
);

module.exports = router;
