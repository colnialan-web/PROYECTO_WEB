const { getDb, runTransaction } = require('../config/db');

function createMessage({ venueId, bookingId = null, senderId, receiverId, subject, content }) {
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

    const targetReceiverId = Number(receiverId || venue.owner_user_id);

    const msgId = db
      .prepare(
        `INSERT INTO messages (venue_id, booking_id, sender_id, receiver_id, subject, content, is_read)
         VALUES (?, ?, ?, ?, ?, ?, 0)`
      )
      .run(
        venue.id,
        bookingId ? Number(bookingId) : null,
        Number(senderId),
        targetReceiverId,
        subject || `Consulta sobre ${venue.name}`,
        content
      ).lastInsertRowid;

    db.prepare(
      `INSERT INTO notifications (user_id, type, title, message, related_id)
       VALUES (?, 'mensaje', ?, ?, ?)`
    ).run(
      targetReceiverId,
      `Nuevo mensaje sobre ${venue.name}`,
      content.slice(0, 140),
      msgId
    );

    return db
      .prepare(
        `SELECT m.*,
                v.name AS venue_name,
                su.full_name AS sender_name, su.email AS sender_email, su.phone AS sender_phone,
                ru.full_name AS receiver_name
         FROM messages m
         JOIN venues v ON v.id = m.venue_id
         JOIN users su ON su.id = m.sender_id
         JOIN users ru ON ru.id = m.receiver_id
         WHERE m.id = ?`
      )
      .get(msgId);
  });
}

function listMessagesForUser(userId) {
  const db = getDb();
  return db
    .prepare(
      `SELECT m.*,
              v.name AS venue_name, v.slug AS venue_slug,
              su.full_name AS sender_name, su.email AS sender_email, su.phone AS sender_phone, su.role AS sender_role,
              ru.full_name AS receiver_name, ru.email AS receiver_email, ru.phone AS receiver_phone
       FROM messages m
       JOIN venues v ON v.id = m.venue_id
       JOIN users su ON su.id = m.sender_id
       JOIN users ru ON ru.id = m.receiver_id
       WHERE m.sender_id = ? OR m.receiver_id = ?
       ORDER BY m.created_at DESC, m.id DESC`
    )
    .all(Number(userId), Number(userId));
}

function listNotificationsForUser(userId) {
  const db = getDb();
  return db
    .prepare(
      `SELECT * FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT 30`
    )
    .all(Number(userId));
}

function markNotificationsRead(userId) {
  const db = getDb();
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(Number(userId));
  return { ok: true };
}

module.exports = {
  createMessage,
  listMessagesForUser,
  listNotificationsForUser,
  markNotificationsRead
};
