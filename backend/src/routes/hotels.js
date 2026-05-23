const express = require('express');
const router = express.Router();
const { getHotelList } = require('../controllers/hotelController');

// GET /api/hotels/getHotelList
router.get('/getHotelList', getHotelList);

module.exports = router;
