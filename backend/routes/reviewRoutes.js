const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const { postReview } = require('../controllers/reviewController');

const router = express.Router();

router.post('/', requireAuth, postReview);

module.exports = router;
