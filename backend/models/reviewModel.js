const { getDb, runTransaction } = require('../config/db');

function createReview({
  venueId,
  userId,
  bookingId = null,
  rating,
  cleanlinessRating = 5,
  serviceRating = 5,
  acousticsRating = 5,
  valueRating = 5,
  eventTypeAttended = 'Evento Social',
  title,
  comment
}) {
  return runTransaction((db) => {
    const venue = db
      .prepare(
        `SELECT v.id, v.name, o.user_id AS owner_user_id
         FROM venues v
         JOIN owners o ON o.id = v.owner_id
         WHERE v.id = ?`
      )
      .get(Number(venueId));

    if (!venue) throw new Error('Salón no encontrado.');

    // Comprobar si el usuario tiene una reserva finalizada o confirmada en este salón
    let verifiedBooking = null;
    if (bookingId) {
      verifiedBooking = db
        .prepare(
          `SELECT id, event_type, status FROM bookings
           WHERE id = ? AND venue_id = ? AND client_id = ?`
        )
        .get(Number(bookingId), Number(venueId), Number(userId));
    } else {
      verifiedBooking = db
        .prepare(
          `SELECT id, event_type, status FROM bookings
           WHERE venue_id = ? AND client_id = ? AND status IN ('finalizada', 'confirmada')
           ORDER BY id DESC LIMIT 1`
        )
        .get(Number(venueId), Number(userId));
    }

    const rId = db
      .prepare(
        `INSERT INTO reviews (
           venue_id, user_id, booking_id, rating, cleanliness_rating, service_rating,
           acoustics_rating, value_rating, event_type_attended, title, comment, is_demo
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
      )
      .run(
        Number(venueId),
        Number(userId),
        verifiedBooking ? verifiedBooking.id : null,
        Math.min(5, Math.max(1, Number(rating))),
        Math.min(5, Math.max(1, Number(cleanlinessRating || rating))),
        Math.min(5, Math.max(1, Number(serviceRating || rating))),
        Math.min(5, Math.max(1, Number(acousticsRating || rating))),
        Math.min(5, Math.max(1, Number(valueRating || rating))),
        verifiedBooking ? verifiedBooking.event_type : eventTypeAttended,
        title,
        comment
      ).lastInsertRowid;

    db.prepare(
      `INSERT INTO notifications (user_id, type, title, message, related_id)
       VALUES (?, 'resena', ?, ?, ?)`
    ).run(
      venue.owner_user_id,
      `Nueva reseña (${rating}★) en ${venue.name}`,
      `"${title}" — ${comment.slice(0, 120)}`,
      venue.id
    );

    return db
      .prepare(
        `SELECT r.*, u.full_name AS author_name, u.city AS author_city, u.avatar_url AS author_avatar
         FROM reviews r
         JOIN users u ON u.id = r.user_id
         WHERE r.id = ?`
      )
      .get(rId);
  });
}

module.exports = {
  createReview
};
