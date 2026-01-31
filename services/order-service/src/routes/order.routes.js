const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');

// Customer routes
router.post('/', authenticate, orderController.createOrder);
router.get('/my', authenticate, orderController.getMyOrders);
router.get('/:id', authenticate, orderController.getOrderById);
router.patch('/:id/cancel', authenticate, orderController.cancelOrder);

// Admin routes
router.get('/', authenticate, authorize(['admin', 'staff']), orderController.getAllOrders);
router.get('/search', authenticate, authorize(['admin', 'staff']), orderController.searchOrders);
router.patch('/:id/status', authenticate, authorize(['admin', 'staff']), orderController.updateOrderStatus);

module.exports = router;
