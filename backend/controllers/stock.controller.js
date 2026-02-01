const stockServices = require('../services/stock.services');

const stockController = {
  /**
   * Create stock entry
   * POST /api/stock/entry
   */
  async createEntry(req, res, next) {
    try {
      const { variationId, warehouseId, quantity, note } = req.body;

      // Validate required fields
      if (!variationId || !warehouseId || !quantity) {
        return res.status(400).json({ 
          error: 'variationId, warehouseId, and quantity are required' 
        });
      }

      const stockMovement = await stockServices.createStockEntry({
        variationId,
        warehouseId,
        quantity: parseInt(quantity),
        note,
        createdBy: req.user.userId
      });

      res.status(201).json({ 
        message: 'Stock entry created successfully',
        stockMovement 
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get stock movements history
   * GET /api/stock/movements
   */
  async getMovements(req, res, next) {
    try {
      const { variationId, warehouseId, type, page, limit } = req.query;

      const result = await stockServices.getStockMovements({
        variationId,
        warehouseId,
        type,
        page,
        limit
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get current stock levels
   * GET /api/stock/levels
   */
  async getLevels(req, res, next) {
    try {
      const { variationId, warehouseId } = req.query;

      const stockLevels = await stockServices.getStockLevels({
        variationId,
        warehouseId
      });

      res.json({ stockLevels });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = stockController;
