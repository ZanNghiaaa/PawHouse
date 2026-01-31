const express = require('express');
const { Warehouse } = require('../models');
const { authenticateToken, requireRole } = require('../middlewares/auth');

const router = express.Router();

/**
 * Get all warehouses
 * GET /api/warehouses
 */
router.get('/', async (req, res, next) => {
  try {
    const warehouses = await Warehouse.find({ isActive: true }).sort({ name: 1 });
    res.json({ warehouses });
  } catch (error) {
    next(error);
  }
});

/**
 * Create warehouse (admin only)
 * POST /api/warehouses
 */
router.post('/', authenticateToken, requireRole(['admin']), async (req, res, next) => {
  try {
    const { name, address } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Warehouse name is required' });
    }

    const warehouse = await Warehouse.create({ name, address });
    res.status(201).json({ warehouse });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
