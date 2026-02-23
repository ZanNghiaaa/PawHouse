const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { authenticate } = require('../middlewares/auth.middleware');

router.post('/cash', authenticate, paymentController.createCashPayment);
router.get('/:id', authenticate, paymentController.getPaymentById);

module.exports = router;
