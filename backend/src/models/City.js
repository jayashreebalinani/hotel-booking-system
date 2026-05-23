const mongoose = require('mongoose');

const citySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true }, // parent state name
});

// Index for fast state-based city lookup (used heavily by hotel filters)
citySchema.index({ state: 1 });

module.exports = mongoose.model('City', citySchema);
