const Hotel = require('../models/Hotel');

/**
 * GET /api/hotels/getHotelList
 * Returns paginated, sorted, and filtered hotel list.
 *
 * Query params:
 *   page       - page number (default 1)
 *   limit      - records per page (default 10)
 *   search     - hotel name search
 *   state      - filter by state
 *   city       - filter by city
 *   rating     - filter by exact rating (1-5)
 *   isActive   - 'true' or 'false'
 *   sortBy     - field to sort
 *   sortOrder  - 'asc' or 'desc'
 */
exports.getHotelList = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      state = '',
      city = '',
      rating = '',
      isActive = '',
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    // Build dynamic filter based on provided query params
    const filter = {};
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (state) filter.state = { $regex: `^${state}$`, $options: 'i' };
    if (city) filter.city = { $regex: `^${city}$`, $options: 'i' };
    if (rating) filter.rating = parseInt(rating);
    // Convert string 'true'/'false' to boolean for isActive filter
    if (isActive === 'true') filter.isActive = true;
    else if (isActive === 'false') filter.isActive = false;

    const [hotels, total] = await Promise.all([
      Hotel.find(filter).sort(sort).skip(skip).limit(limitNum).lean(),
      Hotel.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: hotels,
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
