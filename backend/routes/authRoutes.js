const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const {
  register,
  login,
  getMe,
  updateProfile,
  recoverPassword
} = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/recover-password', recoverPassword);
router.get('/me', requireAuth, getMe);
router.put('/profile', requireAuth, updateProfile);

module.exports = router;
