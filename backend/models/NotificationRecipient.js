const mongoose = require('mongoose');

const notificationRecipientSchema = new mongoose.Schema({
  notificationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Notification', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  readAt: { type: Date, default: null }
}, { timestamps: true });

notificationRecipientSchema.index({ notificationId: 1, userId: 1 }, { unique: true });
notificationRecipientSchema.index({ userId: 1, readAt: 1 });

module.exports = mongoose.model('NotificationRecipient', notificationRecipientSchema);
