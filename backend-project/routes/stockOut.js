const express = require('express');
const router = express.Router();
const StockOut = require('../models/StockOut');
const SparePart = require('../models/SparePart');

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized.' });
  next();
}

// GET /api/stock-out
router.get('/', requireAuth, async (req, res) => {
  try {
    const records = await StockOut.find()
      .populate('sparePart', 'name category')
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/stock-out/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const record = await StockOut.findById(req.params.id)
      .populate('sparePart', 'name category');
    if (!record) return res.status(404).json({ message: 'Record not found.' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/stock-out
router.post('/', requireAuth, async (req, res) => {
  const { sparePartId, stockOutQuantity, stockOutUnitPrice, stockOutDate } = req.body;
  if (!sparePartId || !stockOutQuantity || !stockOutUnitPrice || !stockOutDate)
    return res.status(400).json({ message: 'All fields are required.' });
  try {
    const part = await SparePart.findById(sparePartId);
    if (!part) return res.status(404).json({ message: 'Spare part not found.' });
    if (part.quantity < stockOutQuantity)
      return res.status(400).json({ message: 'Insufficient stock quantity.' });

    const record = await StockOut.create({
      sparePart: sparePartId,
      stockOutQuantity,
      stockOutUnitPrice,
      stockOutDate,
    });

    part.quantity -= Number(stockOutQuantity);
    await part.save();

    const populated = await record.populate('sparePart', 'name category');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/stock-out/:id
router.put('/:id', requireAuth, async (req, res) => {
  const { sparePartId, stockOutQuantity, stockOutUnitPrice, stockOutDate } = req.body;
  if (!sparePartId || !stockOutQuantity || !stockOutUnitPrice || !stockOutDate)
    return res.status(400).json({ message: 'All fields are required.' });
  try {
    const old = await StockOut.findById(req.params.id);
    if (!old) return res.status(404).json({ message: 'Record not found.' });

    // Restore old quantity to old spare part
    const oldPart = await SparePart.findById(old.sparePart);
    if (oldPart) {
      oldPart.quantity += Number(old.stockOutQuantity);
      await oldPart.save();
    }

    // Check new spare part has enough stock
    const newPart = await SparePart.findById(sparePartId);
    if (!newPart) return res.status(404).json({ message: 'Spare part not found.' });
    if (newPart.quantity < stockOutQuantity)
      return res.status(400).json({ message: 'Insufficient stock quantity.' });

    // Update record
    old.sparePart = sparePartId;
    old.stockOutQuantity = stockOutQuantity;
    old.stockOutUnitPrice = stockOutUnitPrice;
    old.stockOutDate = stockOutDate;
    await old.save();

    // Deduct new quantity
    newPart.quantity -= Number(stockOutQuantity);
    await newPart.save();

    const populated = await old.populate('sparePart', 'name category');
    res.json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/stock-out/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const record = await StockOut.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found.' });

    // Restore quantity
    const part = await SparePart.findById(record.sparePart);
    if (part) {
      part.quantity += Number(record.stockOutQuantity);
      await part.save();
    }

    await record.deleteOne();
    res.json({ message: 'Stock out record deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
