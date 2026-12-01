const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const {
  sendMessage,
  getMyMessages,
  readNotifications
} = require('../controllers/messageController');

const router = express.Router();

router.get('/', requireAuth, getMyMessages);
router.post('/', requireAuth, sendMessage);
router.post('/notifications/read', requireAuth, readNotifications);

module.exports = router;
