const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema({
  variationId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductVariation', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  type: { type: String, enum: ['in', 'out', 'adjust'], required: true },
  quantity: { type: Number, required: true },
  reference: {
    type: { type: String, enum: ['order', 'manual', 'import'], default: 'manual' },
    id: { type: mongoose.Schema.Types.ObjectId }
  },
  note: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

stockMovementSchema.index({ variationId: 1, createdAt: -1 });
stockMovementSchema.index({ warehouseId: 1, createdAt: -1 });

module.exports = mongoose.model('StockMovement', stockMovementSchema);
