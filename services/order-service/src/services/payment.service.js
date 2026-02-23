const Payment = require('../models/Payment');

/**
 * Create (or return existing) a cash/COD payment record for an order.
 */
exports.createCashPayment = async (orderId, amount) => {
  const existing = await Payment.findOne({ orderId, method: 'cash' });
  if (existing) return existing;
  return Payment.create({ orderId, method: 'cash', status: 'pending', amount });
};

/**
 * Update a payment record's status.
 */
exports.updatePaymentStatus = async (paymentId, status) => {
  return Payment.findByIdAndUpdate(
    paymentId,
    { status, ...(status === 'paid' ? { paidAt: new Date() } : {}) },
    { new: true }
  );
};
