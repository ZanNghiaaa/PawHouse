const mongoose = require('mongoose');

const stockLevelSchema = new mongoose.Schema({
  variationId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductVariation', required: true },
  warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
  quantity: { type: Number, default: 0, min: 0 }
}, { timestamps: true });

stockLevelSchema.index({ variationId: 1, warehouseId: 1 }, { unique: true });
stockLevelSchema.index({ warehouseId: 1 });

module.exports = mongoose.model('StockLevel', stockLevelSchema);
