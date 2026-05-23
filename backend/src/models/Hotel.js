const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true }, // street address / area
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    country: { type: String, required: true, default: 'India', trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    amenities: [{ type: String }], // e.g. ['WiFi', 'Pool', 'Parking']
    pricePerNight: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true }, // optional
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Compound index for common filter queries (state + city + rating)
hotelSchema.index({ state: 1, city: 1, rating: 1, isActive: 1 });
hotelSchema.index({ name: 'text' });

module.exports = mongoose.model('Hotel', hotelSchema);
