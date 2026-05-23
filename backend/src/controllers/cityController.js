const City = require('../models/City');

/**
 * GET /api/city
 * Returns cities, optionally filtered by state query param.
 * Frontend uses state param to cascade city dropdown when a state is selected.
 */
exports.getCities = async (req, res, next) => {
  try {
    const { state = '' } = req.query;
    const filter = state ? { state: { $regex: `^${state}$`, $options: 'i' } } : {};
    const cities = await City.find(filter).sort({ name: 1 }).lean();
    res.json({ success: true, data: cities });
  } catch (err) {
    next(err);
  }
};
