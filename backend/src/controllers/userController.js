const User = require('../models/User');

/**
 * GET /api/users/getUserList
 * Returns paginated, sorted, and searchable user list.
 *
 * Query params:
 *   page       - page number (default 1)
 *   limit      - records per page (default 10)
 *   search     - searches name, email, phone via text index
 *   sortBy     - field to sort (default 'createdAt')
 *   sortOrder  - 'asc' or 'desc' (default 'desc')
 */
exports.getUserList = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // cap at 100 to prevent abuse
    const skip = (pageNum - 1) * limitNum;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    // Build filter: if search provided use regex across name/email/phone
    // Regex is used instead of MongoDB text search to support partial matches
    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { phone: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      User.find(filter).sort(sort).skip(skip).limit(limitNum).lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: users,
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
