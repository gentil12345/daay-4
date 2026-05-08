const express = require('express');
const router = express.Router();
const StockIn = require('../models/StockIn');
const SparePart = require('../models/SparePart');

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized.' });
  next();
}

// GET /api/stock-in
router.get('/', requireAuth, async (req, res) => {
  try {
    const records = await StockIn.find()
      .populate('sparePart', 'name category unitPrice')
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/stock-in
router.post('/', requireAuth, async (req, res) => {
  const { sparePartId, stockInQuantity, stockInDate } = req.body;
  if (!sparePartId || !stockInQuantity || !stockInDate)
    return res.status(400).json({ message: 'All fields are required.' });
  try {
    const part = await SparePart.findById(sparePartId);
    if (!part) return res.status(404).json({ message: 'Spare part not found.' });

    // Create stock-in record
    const record = await StockIn.create({
      sparePart: sparePartId,
      stockInQuantity,
      stockInDate,
    });

    // Update spare part quantity
    part.quantity += Number(stockInQuantity);
    await part.save();

    const populated = await record.populate('sparePart', 'name category unitPrice');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
