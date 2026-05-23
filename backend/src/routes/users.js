const express = require('express');
const router = express.Router();
const { getUserList } = require('../controllers/userController');

// GET /api/users/getUserList
router.get('/getUserList', getUserList);

module.exports = router;
