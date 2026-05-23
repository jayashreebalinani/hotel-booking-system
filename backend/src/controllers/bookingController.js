const Booking = require('../models/Booking');
const { BOOKING_STATUS } = require('../models/Booking');
const User = require('../models/User');
const Hotel = require('../models/Hotel');
const xlsx = require('xlsx');

/**
 * GET /api/bookings/getBookings
 * Returns paginated bookings with populated user and hotel details.
 * When download=true, returns all matching records as an Excel file.
 *
 * Query params:
 *   page        - page number
 *   limit       - records per page
 *   userId      - filter by user
 *   hotelId     - filter by hotel
 *   status      - filter by status (0, 1, 2)
 *   checkInFrom - date range start (ISO string)
 *   checkInTo   - date range end (ISO string)
 *   sortBy      - 'checkInDate' or 'status' etc
 *   sortOrder   - 'asc' or 'desc'
 *   download    - 'true' to export as Excel
 */
exports.getBookings = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      userId = '',
      hotelId = '',
      status = '',
      checkInFrom = '',
      checkInTo = '',
      sortBy = 'createdAt',
      sortOrder = 'desc',
      download = 'false',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    // Build filter object
    const filter = {};
    if (userId) filter.userId = userId;
    if (hotelId) filter.hotelId = hotelId;
    if (status !== '') filter.status = parseInt(status);

    // Date range filter: use $gte and $lte on checkInDate
    if (checkInFrom || checkInTo) {
      filter.checkInDate = {};
      if (checkInFrom) filter.checkInDate.$gte = new Date(checkInFrom);
      if (checkInTo) {
        // Set end of day so the 'to' date is inclusive
        const end = new Date(checkInTo);
        end.setHours(23, 59, 59, 999);
        filter.checkInDate.$lte = end;
      }
    }

    // When downloading, fetch ALL matching records (no pagination limit)
    if (download === 'true') {
      const allBookings = await Booking.find(filter)
        .sort(sort)
        .populate('userId', 'name email phone')
        .populate('hotelId', 'name city state location')
        .lean();

      // Map status codes to readable labels for the Excel export
      const statusLabels = { 0: 'Confirmed', 1: 'Cancelled', 2: 'Completed' };

      const rows = allBookings.map((b) => ({
        'Guest Name': b.userId?.name || 'N/A',
        Email: b.userId?.email || 'N/A',
        Phone: b.userId?.phone || 'N/A',
        'Hotel Name': b.hotelId?.name || 'N/A',
        Location: b.hotelId?.location || 'N/A',
        City: b.hotelId?.city || 'N/A',
        State: b.hotelId?.state || 'N/A',
        'Check-in Date': b.checkInDate ? new Date(b.checkInDate).toLocaleDateString() : 'N/A',
        Guests: b.numberOfGuests,
        Status: statusLabels[b.status] ?? 'Unknown',
        'Special Requests': b.specialRequests || '',
        'Booking Date': b.bookingDate ? new Date(b.bookingDate).toLocaleDateString() : 'N/A',
      }));

      const ws = xlsx.utils.json_to_sheet(rows);
      const wb = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(wb, ws, 'Bookings');
      const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

      res.setHeader('Content-Disposition', 'attachment; filename="bookings.xlsx"');
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      return res.send(buffer);
    }

    const skip = (pageNum - 1) * limitNum;
    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .populate('userId', 'name email phone')
        .populate('hotelId', 'name city state location rating')
        .lean(),
      Booking.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: bookings,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/bookings/createBooking
 *
 * Business rules enforced:
 * 1. If current server time is past 9 PM, bookings for the NEXT calendar day
 *    are rejected — cut-off to let hotel staff prepare.
 * 2. A user cannot have two bookings at the same hotel on the same check-in day.
 * 3. New bookings default to CONFIRMED status (0).
 */
exports.createBooking = async (req, res, next) => {
  try {
    const { userId, hotelId, checkinDate, guestCount, requirements } = req.body;

    // --- Basic required-field validation ---
    if (!userId || !hotelId || !checkinDate || !guestCount) {
      return res.status(400).json({ success: false, message: 'userId, hotelId, checkinDate, and guestCount are required' });
    }

    // --- Verify referenced user and hotel actually exist ---
    const [user, hotel] = await Promise.all([
      User.findById(userId),
      Hotel.findById(hotelId),
    ]);

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (!hotel) return res.status(404).json({ success: false, message: 'Hotel not found' });
    if (!hotel.isActive) return res.status(400).json({ success: false, message: 'Hotel is not active' });

    // --- Parse check-in date (strip time so comparisons are day-only) ---
    const checkIn = new Date(checkinDate);
    checkIn.setHours(0, 0, 0, 0); // normalize to midnight

    if (isNaN(checkIn.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid checkinDate format' });
    }

    // Past date check
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (checkIn < today) {
      return res.status(400).json({ success: false, message: 'Check-in date cannot be in the past' });
    }

    // --- Rule: no bookings for next day if current time > 9 PM ---
    // "next day" = tomorrow relative to server's current date
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const isPastNinePM = now.getHours() >= 21;
    const isCheckInTomorrow = checkIn.getTime() === tomorrow.getTime();

    if (isPastNinePM && isCheckInTomorrow) {
      return res.status(400).json({
        success: false,
        message: 'Bookings for the next day are not allowed after 9 PM. Please book earlier.',
      });
    }

    // --- Rule: no duplicate booking — same user + hotel + check-in day ---
    // We query with a date range covering the full day to avoid timezone edge cases
    const dayEnd = new Date(checkIn);
    dayEnd.setHours(23, 59, 59, 999);

    const duplicate = await Booking.findOne({
      userId,
      hotelId,
      checkInDate: { $gte: checkIn, $lte: dayEnd },
      status: { $ne: BOOKING_STATUS.CANCELLED }, // cancelled bookings don't block re-booking
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'You already have an active booking at this hotel for the selected date.',
      });
    }

    const booking = await Booking.create({
      userId,
      hotelId,
      checkInDate: checkIn,
      numberOfGuests: parseInt(guestCount),
      status: BOOKING_STATUS.CONFIRMED, // always CONFIRMED on creation per spec
      specialRequests: requirements || '',
    });

    // Return with populated user and hotel for immediate use on frontend
    const populated = await Booking.findById(booking._id)
      .populate('userId', 'name email phone')
      .populate('hotelId', 'name city state location')
      .lean();

    res.status(201).json({ success: true, data: populated, message: 'Booking created successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/bookings/:bookingId/cancel
 * Cancels an existing booking. Only CONFIRMED bookings can be cancelled.
 */
exports.cancelBooking = async (req, res, next) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.status === BOOKING_STATUS.CANCELLED) {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
    }

    if (booking.status === BOOKING_STATUS.COMPLETED) {
      return res.status(400).json({ success: false, message: 'Completed bookings cannot be cancelled' });
    }

    booking.status = BOOKING_STATUS.CANCELLED;
    await booking.save();

    res.json({ success: true, message: 'Booking cancelled successfully', data: booking });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/bookings/getBookedUsers
 * Returns distinct users who have at least one booking (used by frontend dropdown filter).
 */
exports.getBookedUsers = async (req, res, next) => {
  try {
    // Get unique userIds from bookings then populate user details
    const userIds = await Booking.distinct('userId');
    const users = await User.find({ _id: { $in: userIds } }).select('name email').lean();
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
};
