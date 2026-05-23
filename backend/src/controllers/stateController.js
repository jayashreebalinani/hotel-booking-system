const State = require('../models/State');

/**
 * GET /api/state
 * Returns all states (used for hotel filter dropdowns on frontend).
 */
exports.getStates = async (req, res, next) => {
  try {
    const states = await State.find().sort({ name: 1 }).lean();
    res.json({ success: true, data: states });
  } catch (err) {
    next(err);
  }
};
