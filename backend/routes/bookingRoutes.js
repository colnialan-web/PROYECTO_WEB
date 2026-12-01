const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const {
  createBooking,
  getMyBookings,
  changeBookingStatus
} = require('../controllers/bookingController');

const router = express.Router();

router.post('/', requireAuth, createBooking);
router.get('/my', requireAuth, getMyBookings);
router.patch('/:id/status', requireAuth, changeBookingStatus);

module.exports = router;
