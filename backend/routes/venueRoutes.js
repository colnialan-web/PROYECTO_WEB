const express = require('express');
const { optionalAuth, requireAuth } = require('../middleware/authMiddleware');
const {
  getCatalogMetadata,
  getVenues,
  getVenueDetail,
  getCalendar,
  checkAvailability
} = require('../controllers/venueController');
const { postReview } = require('../controllers/reviewController');

const router = express.Router();

router.get('/catalog', getCatalogMetadata);
router.get('/', optionalAuth, getVenues);
router.get('/:idOrSlug', optionalAuth, getVenueDetail);
router.get('/:idOrSlug/calendar', getCalendar);
router.get('/:idOrSlug/check-availability', checkAvailability);
router.post('/:venueId/reviews', requireAuth, postReview);

module.exports = router;
