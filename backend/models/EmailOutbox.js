const mongoose = require('mongoose');

const emailOutboxSchema = new mongoose.Schema({
  toEmail: { type: String, required: true, lowercase: true, trim: true },
  subject: { type: String, required: true },
  bodyHtml: { type: String, required: true },
  status: { type: String, enum: ['queued', 'sent', 'failed'], default: 'queued' },
  related: {
    type: { type: String, enum: ['order', 'reset_password', 'notification', 'marketing'] },
    id: { type: mongoose.Schema.Types.ObjectId }
  },
  sentAt: { type: Date }
}, { timestamps: true });

emailOutboxSchema.index({ status: 1, createdAt: 1 });

module.exports = mongoose.model('EmailOutbox', emailOutboxSchema);
