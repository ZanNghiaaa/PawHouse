const mongoose = require('mongoose');

const contactReplySchema = new mongoose.Schema({
  contactId: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
  repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  message: { type: String, required: true }
}, { timestamps: true });

contactReplySchema.index({ contactId: 1, createdAt: 1 });

module.exports = mongoose.model('ContactReply', contactReplySchema);
