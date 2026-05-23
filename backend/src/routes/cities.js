const express = require('express');
const router = express.Router();
const { getCities } = require('../controllers/cityController');

// GET /api/city?state=Maharashtra
router.get('/', getCities);

module.exports = router;
