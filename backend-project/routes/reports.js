const express = require('express');
const router = express.Router();
const SparePart = require('../models/SparePart');
const StockIn = require('../models/StockIn');
const StockOut = require('../models/StockOut');

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized.' });
  next();
}

// GET /api/reports/stock-status
router.get('/stock-status', requireAuth, async (req, res) => {
  try {
    const parts = await SparePart.find().sort({ name: 1 });

    const result = await Promise.all(parts.map(async (p) => {
      const totalIn = await StockIn.aggregate([
        { $match: { sparePart: p._id } },
        { $group: { _id: null, total: { $sum: '$stockInQuantity' } } },
      ]);
      const totalOut = await StockOut.aggregate([
        { $match: { sparePart: p._id } },
        { $group: { _id: null, total: { $sum: '$stockOutQuantity' } } },
      ]);
      return {
        _id: p._id,
        name: p.name,
        category: p.category,
        currentQuantity: p.quantity,
        unitPrice: p.unitPrice,
        totalPrice: p.totalPrice,
        totalStockIn: totalIn[0]?.total || 0,
        totalStockOut: totalOut[0]?.total || 0,
      };
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/reports/stock-in-summary
router.get('/stock-in-summary', requireAuth, async (req, res) => {
  try {
    const records = await StockIn.find()
      .populate('sparePart', 'name category unitPrice')
      .sort({ stockInDate: -1 });

    const result = records.map(r => ({
      _id: r._id,
      sparePartName: r.sparePart?.name,
      category: r.sparePart?.category,
      stockInQuantity: r.stockInQuantity,
      unitPrice: r.sparePart?.unitPrice,
      totalValue: parseFloat(((r.stockInQuantity || 0) * (r.sparePart?.unitPrice || 0)).toFixed(2)),
      stockInDate: r.stockInDate,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/reports/stock-out-summary
router.get('/stock-out-summary', requireAuth, async (req, res) => {
  try {
    const records = await StockOut.find()
      .populate('sparePart', 'name category')
      .sort({ stockOutDate: -1 });

    const result = records.map(r => ({
      _id: r._id,
      sparePartName: r.sparePart?.name,
      category: r.sparePart?.category,
      stockOutQuantity: r.stockOutQuantity,
      stockOutUnitPrice: r.stockOutUnitPrice,
      stockOutTotalPrice: r.stockOutTotalPrice,
      stockOutDate: r.stockOutDate,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
