const { sanitizeText } = require('../middleware/validationMiddleware');
const { createReview } = require('../models/reviewModel');

function postReview(req, res) {
  try {
    const venueId = Number(req.params.venueId || req.body.venueId);
    const rating = Number(req.body.rating);
    const title = sanitizeText(req.body.title, 140);
    const comment = sanitizeText(req.body.comment, 1500);
    const eventTypeAttended = sanitizeText(req.body.eventTypeAttended || 'Evento Social', 80);

    if (!venueId || Number.isNaN(venueId)) {
      return res.status(400).json({ ok: false, error: 'Salón inválido.' });
    }
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ ok: false, error: 'Selecciona una calificación entre 1 y 5 estrellas.' });
    }
    if (!title || title.length < 3) {
      return res.status(400).json({ ok: false, error: 'Agrega un título breve a tu reseña.' });
    }
    if (!comment || comment.length < 10) {
      return res.status(400).json({ ok: false, error: 'Escribe una opinión de al menos 10 caracteres.' });
    }

    const review = createReview({
      venueId,
      userId: req.user.id,
      bookingId: req.body.bookingId || null,
      rating,
      cleanlinessRating: req.body.cleanlinessRating || rating,
      serviceRating: req.body.serviceRating || rating,
      acousticsRating: req.body.acousticsRating || rating,
      valueRating: req.body.valueRating || rating,
      eventTypeAttended,
      title,
      comment
    });

    return res.status(201).json({ ok: true, review });
  } catch (err) {
    return res.status(400).json({ ok: false, error: err.message });
  }
}

module.exports = {
  postReview
};
