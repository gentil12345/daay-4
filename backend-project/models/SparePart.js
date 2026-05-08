const mongoose = require('mongoose');

const sparePartSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  category:  { type: String, required: true, trim: true },
  quantity:  { type: Number, required: true, default: 0, min: 0 },
  unitPrice: { type: Number, required: true, min: 0 },
}, { timestamps: true });

// Virtual: totalPrice
sparePartSchema.virtual('totalPrice').get(function () {
  return parseFloat((this.quantity * this.unitPrice).toFixed(2));
});

sparePartSchema.set('toJSON', { virtuals: true });
sparePartSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('SparePart', sparePartSchema);
