const express = require('express');
const { requireRole } = require('../middleware/authMiddleware');
const {
  getOwnerDashboard,
  createVenue,
  updateVenue,
  deleteVenue,
  manageAvailabilityDate
} = require('../controllers/ownerController');

const router = express.Router();

router.use(requireRole(['propietario', 'admin']));

router.get('/dashboard', getOwnerDashboard);
router.post('/venues', createVenue);
router.put('/venues/:id', updateVenue);
router.delete('/venues/:id', deleteVenue);
router.post('/venues/:id/availability', manageAvailabilityDate);

module.exports = router;
