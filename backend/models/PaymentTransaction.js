const mongoose = require('mongoose');

const paymentTransactionSchema = new mongoose.Schema({
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', required: true },
  provider: { type: String, enum: ['vnpay'], required: true },
  payload: { type: mongoose.Schema.Types.Mixed },
  response: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

paymentTransactionSchema.index({ paymentId: 1, createdAt: -1 });

module.exports = mongoose.model('PaymentTransaction', paymentTransactionSchema);
