const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['system', 'order', 'promotion', 'message'], default: 'system' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  scheduledAt: { type: Date }
}, { timestamps: true });

notificationSchema.index({ type: 1, createdAt: -1 });
notificationSchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
