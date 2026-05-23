const express = require('express');
const router = express.Router();
const { getStates } = require('../controllers/stateController');

// GET /api/state
router.get('/', getStates);

module.exports = router;
