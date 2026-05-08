const express = require('express');
const router = express.Router();
const SparePart = require('../models/SparePart');

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized.' });
  next();
}

// GET /api/spare-parts
router.get('/', requireAuth, async (req, res) => {
  try {
    const parts = await SparePart.find().sort({ createdAt: -1 });
    res.json(parts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/spare-parts/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const part = await SparePart.findById(req.params.id);
    if (!part) return res.status(404).json({ message: 'Spare part not found.' });
    res.json(part);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/spare-parts
router.post('/', requireAuth, async (req, res) => {
  const { name, category, quantity, unitPrice } = req.body;
  if (!name || !category || quantity == null || unitPrice == null)
    return res.status(400).json({ message: 'All fields are required.' });
  try {
    const part = await SparePart.create({ name, category, quantity, unitPrice });
    res.status(201).json(part);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
