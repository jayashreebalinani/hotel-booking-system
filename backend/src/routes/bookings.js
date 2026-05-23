const express = require('express');
const router = express.Router();
const {
  getBookings,
  createBooking,
  cancelBooking,
  getBookedUsers,
} = require('../controllers/bookingController');

// GET /api/bookings/getBookings  — must come before /:bookingId routes
router.get('/getBookings', getBookings);

// GET /api/bookings/getBookedUsers — users with at least one booking (for filter dropdown)
router.get('/getBookedUsers', getBookedUsers);

// POST /api/bookings/createBooking
router.post('/createBooking', createBooking);

// POST /api/bookings/:bookingId/cancel
router.post('/:bookingId/cancel', cancelBooking);

module.exports = router;
