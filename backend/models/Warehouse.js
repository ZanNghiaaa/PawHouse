const mongoose = require('mongoose');

const warehouseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    // Keep old fields for backward compatibility
    district: String,
    addressLine: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Check if model already exists to avoid OverwriteModelError
module.exports = mongoose.models.Warehouse || mongoose.model('Warehouse', warehouseSchema);
