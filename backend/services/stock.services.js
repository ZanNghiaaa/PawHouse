const { StockLevel, StockMovement, ProductVariation, Warehouse } = require('../models');

/**
 * Create a stock entry (import stock)
 * @param {Object} data - Stock entry data
 * @returns {Promise<Object>} Created stock movement
 */
async function createStockEntry(data) {
  const { variationId, warehouseId, quantity, note, createdBy } = data;

  // Validate inputs
  if (!variationId || !warehouseId || !quantity) {
    throw new Error('variationId, warehouseId, and quantity are required');
  }

  if (quantity <= 0) {
    throw new Error('Quantity must be greater than 0');
  }

  // Check if variation exists
  const variation = await ProductVariation.findById(variationId);
  if (!variation) {
    throw new Error('Product variation not found');
  }

  // Check if warehouse exists
  const warehouse = await Warehouse.findById(warehouseId);
  if (!warehouse) {
    throw new Error('Warehouse not found');
  }

  if (!warehouse.isActive) {
    throw new Error('Warehouse is not active');
  }

  // Create stock movement record
  const stockMovement = await StockMovement.create({
    variationId,
    warehouseId,
    type: 'in',
    quantity,
    reference: {
      type: 'import',
      id: null
    },
    note,
    createdBy
  });

  // Update or create stock level
  let stockLevel = await StockLevel.findOne({ variationId, warehouseId });
  
  if (stockLevel) {
    stockLevel.quantity += quantity;
    await stockLevel.save();
  } else {
    stockLevel = await StockLevel.create({
      variationId,
      warehouseId,
      quantity
    });
  }

  // Update total stock in product variation
  const totalStock = await StockLevel.aggregate([
    { $match: { variationId: variation._id } },
    { $group: { _id: null, total: { $sum: '$quantity' } } }
  ]);

  variation.stock = totalStock.length > 0 ? totalStock[0].total : 0;
  await variation.save();

  // Populate and return
  await stockMovement.populate([
    { path: 'variationId', populate: { path: 'productId', select: 'name' } },
    { path: 'warehouseId', select: 'name' },
    { path: 'createdBy', select: 'email profile' }
  ]);

  return stockMovement;
}

/**
 * Get stock movements history
 * @param {Object} filters - Filter options
 * @returns {Promise<Array>} List of stock movements
 */
async function getStockMovements(filters = {}) {
  const { variationId, warehouseId, type, page = 1, limit = 20 } = filters;
  
  const query = {};
  if (variationId) query.variationId = variationId;
  if (warehouseId) query.warehouseId = warehouseId;
  if (type) query.type = type;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [movements, total] = await Promise.all([
    StockMovement.find(query)
      .populate('variationId', 'sku')
      .populate('warehouseId', 'name')
      .populate('createdBy', 'email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    StockMovement.countDocuments(query)
  ]);

  return {
    movements,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  };
}

/**
 * Get current stock levels
 * @param {Object} filters - Filter options
 * @returns {Promise<Array>} List of stock levels
 */
async function getStockLevels(filters = {}) {
  const { variationId, warehouseId } = filters;
  
  const query = {};
  if (variationId) query.variationId = variationId;
  if (warehouseId) query.warehouseId = warehouseId;

  const stockLevels = await StockLevel.find(query)
    .populate({
      path: 'variationId',
      populate: { path: 'productId', select: 'name images' }
    })
    .populate('warehouseId', 'name address')
    .sort({ updatedAt: -1 });

  return stockLevels;
}

module.exports = {
  createStockEntry,
  getStockMovements,
  getStockLevels
};
