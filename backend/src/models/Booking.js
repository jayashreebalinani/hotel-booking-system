const mongoose = require('mongoose');

// Status enum values as constants so they're shared across controllers
const BOOKING_STATUS = {
  CONFIRMED: 0,
  CANCELLED: 1,
  COMPLETED: 2,
};

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    // Store as Date with time zeroed out so same-day duplicate check is easy
    checkInDate: { type: Date, required: true },
    numberOfGuests: { type: Number, required: true, min: 1 },
    status: {
      type: Number,
      enum: [0, 1, 2],
      default: BOOKING_STATUS.CONFIRMED, // new bookings are always CONFIRMED
    },
    bookingDate: { type: Date, default: Date.now },
    specialRequests: { type: String, trim: true }, // optional
  },
  { timestamps: true }
);

// Compound index to quickly check duplicate bookings (same user + hotel + day)
bookingSchema.index({ userId: 1, hotelId: 1, checkInDate: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
module.exports.BOOKING_STATUS = BOOKING_STATUS;
