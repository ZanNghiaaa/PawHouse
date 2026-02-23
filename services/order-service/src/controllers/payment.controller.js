const paymentService = require('../services/payment.service');
const Payment = require('../models/Payment');

exports.createCashPayment = async (req, res, next) => {
  try {
    const { orderId, amount } = req.body;
    if (!orderId || !amount) {
      return res.status(400).json({ success: false, message: 'Missing orderId or amount' });
    }
    const payment = await paymentService.createCashPayment(orderId, amount);
    return res.status(201).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};

exports.getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    return res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};
