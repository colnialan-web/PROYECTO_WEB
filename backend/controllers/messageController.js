const { sanitizeText } = require('../middleware/validationMiddleware');
const {
  createMessage,
  listMessagesForUser,
  listNotificationsForUser,
  markNotificationsRead
} = require('../models/messageModel');

function sendMessage(req, res) {
  try {
    const venueId = Number(req.body.venueId);
    const receiverId = req.body.receiverId ? Number(req.body.receiverId) : null;
    const bookingId = req.body.bookingId ? Number(req.body.bookingId) : null;
    const subject = sanitizeText(req.body.subject || 'Consulta sobre disponibilidad y servicios', 160);
    const content = sanitizeText(req.body.content, 1500);

    if (!venueId) {
      return res.status(400).json({ ok: false, error: 'Selecciona el salón sobre el cual deseas consultar.' });
    }
    if (!content || content.length < 3) {
      return res.status(400).json({ ok: false, error: 'Escribe tu mensaje o consulta.' });
    }

    const message = createMessage({
      venueId,
      bookingId,
      senderId: req.user.id,
      receiverId,
      subject,
      content
    });

    return res.status(201).json({ ok: true, message });
  } catch (err) {
    return res.status(400).json({ ok: false, error: err.message });
  }
}

function getMyMessages(req, res) {
  try {
    const messages = listMessagesForUser(req.user.id);
    const notifications = listNotificationsForUser(req.user.id);
    return res.json({ ok: true, messages, notifications });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}

function readNotifications(req, res) {
  try {
    markNotificationsRead(req.user.id);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}

module.exports = {
  sendMessage,
  getMyMessages,
  readNotifications
};
