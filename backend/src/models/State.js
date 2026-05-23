const mongoose = require('mongoose');

const stateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, trim: true }, // e.g. 'MH' for Maharashtra
});

module.exports = mongoose.model('State', stateSchema);
