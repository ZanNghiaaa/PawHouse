//Vo Lam Thuy Vi
const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const {protectRoute} = require('../middlewares/auth');

//Router - Allow customer, admin, staff to use cart
router.post('/add', ...protectRoute(['customer', 'admin', 'staff']), cartController.addToCart);
router.get('/', ...protectRoute(['customer', 'admin', 'staff']), cartController.getCartsByUser);
router.put('/:itemId', ...protectRoute(['customer', 'admin', 'staff']), cartController.editCartItemQuantity);
router.delete('/', ...protectRoute(['customer', 'admin', 'staff']), cartController.removeItem);
router.delete('/clear', ...protectRoute(['customer', 'admin', 'staff']), cartController.clearAllCart)
module.exports = router;