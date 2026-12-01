const { getDb, runTransaction } = require('../config/db');
const { checkVenueDateAvailability, slotsConflict } = require('../services/availabilityService');

function createBookingRequest(payload) {
  return runTransaction((db) => {
    const venue = db
      .prepare(
        `SELECT v.*, z.city, z.name AS zone_name, o.user_id AS owner_user_id, o.whatsapp_phone, o.business_name
         FROM venues v
         JOIN locations l ON l.id = v.location_id
         JOIN zones z ON z.id = l.zone_id
         JOIN owners o ON o.id = v.owner_id
         WHERE v.id = ? AND v.status = 'activo'`
      )
      .get(Number(payload.venueId));

    if (!venue) {
      throw new Error('El salón seleccionado no existe o no se encuentra activo.');
    }

    const guestCount = Number(payload.guestCount);
    if (guestCount < 10 || guestCount > venue.max_capacity) {
      throw new Error(
        `La cantidad de invitados (${guestCount}) debe estar entre 10 y la capacidad máxima del salón (${venue.max_capacity} personas).`
      );
    }

    const slot = ['completo', 'manana', 'tarde', 'noche'].includes(payload.scheduleSlot)
      ? payload.scheduleSlot
      : 'completo';

    // Verificar disponibilidad y prevenir reservas duplicadas para el mismo salón y horario
    const availabilityCheck = checkVenueDateAvailability(venue.id, payload.eventDate, slot);
    if (!availabilityCheck.available) {
      throw new Error(availabilityCheck.reason);
    }

    const rentalType = payload.rentalType === 'por_horas' ? 'por_horas' : 'jornada_completa';
    const hoursBooked = Math.max(venue.min_hours || 4, Number(payload.hoursBooked || 8));
    const totalPriceBs =
      rentalType === 'por_horas' && venue.hourly_price_bs > 0
        ? Number(venue.hourly_price_bs) * hoursBooked
        : Number(venue.base_price_bs);

    const cityPrefix = venue.city === 'El Alto' ? 'ALT' : 'LPZ';
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const bookingCode = `RES-${cityPrefix}-2026-${randomSuffix}`;

    const res = db
      .prepare(
        `INSERT INTO bookings (
           booking_code, venue_id, client_id, event_date, schedule_slot, start_time, end_time,
           rental_type, hours_Booked, guest_count, event_type, total_price_bs,
           client_name, client_phone, client_email, payment_coordination,
           special_requests, status
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendiente')`
      )
      .run(
        bookingCode,
        venue.id,
        Number(payload.clientId),
        payload.eventDate,
        slot,
        payload.startTime || '18:00',
        payload.endTime || '02:00',
        rentalType,
        hoursBooked,
        guestCount,
        payload.eventType || 'Matrimonios',
        totalPriceBs,
        payload.clientName,
        payload.clientPhone,
        payload.clientEmail,
        payload.paymentCoordination ||
          'Coordinación directa con el propietario (efectivo en oficina o transferencia QR sin recargo online)',
        payload.specialRequests || ''
      );

    const bookingId = res.lastInsertRowid;

    // Reflejar inmediatamente el estado 'pendiente' en el calendario de disponibilidad
    db.prepare(
      `INSERT INTO availability (venue_id, date, slot, status, booking_id, reason, updated_at)
       VALUES (?, ?, ?, 'pendiente', ?, ?, datetime('now'))
       ON CONFLICT(venue_id, date, slot) DO UPDATE SET
         status = 'pendiente',
         booking_id = excluded.booking_id,
         reason = excluded.reason,
         updated_at = datetime('now')`
    ).run(venue.id, payload.eventDate, slot, bookingId, `Solicitud pendiente (${bookingCode})`);

    // Crear notificación automática para el propietario
    db.prepare(
      `INSERT INTO notifications (user_id, type, title, message, related_id)
       VALUES (?, 'reserva_nueva', ?, ?, ?)`
    ).run(
      venue.owner_user_id,
      `Nueva solicitud ${bookingCode} — ${venue.name}`,
      `${payload.clientName} solicitó reservar el ${payload.eventDate} para ${payload.eventType} (${guestCount} invitados).`,
      bookingId
    );

    return getBookingById(bookingId);
  });
}

function getBookingById(bookingId) {
  const db = getDb();
  return db
    .prepare(
      `SELECT b.*,
              v.name AS venue_name, v.slug AS venue_slug, v.base_price_bs,
              z.city AS venue_city, z.name AS venue_zone, l.address AS venue_address,
              o.id AS owner_id, o.user_id AS owner_user_id, o.business_name, o.whatsapp_phone, o.contact_email
       FROM bookings b
       JOIN venues v ON v.id = b.venue_id
       JOIN locations l ON l.id = v.location_id
       JOIN zones z ON z.id = l.zone_id
       JOIN owners o ON o.id = v.owner_id
       WHERE b.id = ?`
    )
    .get(Number(bookingId));
}

function listBookingsForClient(clientId) {
  const db = getDb();
  return db
    .prepare(
      `SELECT b.*,
              v.name AS venue_name, v.slug AS venue_slug,
              z.city AS venue_city, z.name AS venue_zone, l.address AS venue_address,
              o.business_name, o.whatsapp_phone, o.contact_email,
              (SELECT image_url FROM venue_images vi WHERE vi.venue_id = v.id ORDER BY sort_order ASC LIMIT 1) AS venue_cover,
              (SELECT COUNT(*) FROM reviews r WHERE r.booking_id = b.id) AS has_review
       FROM bookings b
       JOIN venues v ON v.id = b.venue_id
       JOIN locations l ON l.id = v.location_id
       JOIN zones z ON z.id = l.zone_id
       JOIN owners o ON o.id = v.owner_id
       WHERE b.client_id = ?
       ORDER BY b.created_at DESC, b.id DESC`
    )
    .all(Number(clientId));
}

function listBookingsForOwner(ownerId) {
  const db = getDb();
  return db
    .prepare(
      `SELECT b.*,
              v.name AS venue_name, v.slug AS venue_slug,
              z.city AS venue_city, z.name AS venue_zone,
              u.full_name AS user_account_name, u.avatar_url AS client_avatar
       FROM bookings b
       JOIN venues v ON v.id = b.venue_id
       JOIN locations l ON l.id = v.location_id
       JOIN zones z ON z.id = l.zone_id
       JOIN users u ON u.id = b.client_id
       WHERE v.owner_id = ?
       ORDER BY
         CASE b.status WHEN 'pendiente' THEN 0 WHEN 'confirmada' THEN 1 ELSE 2 END,
         b.event_date ASC, b.id DESC`
    )
    .all(Number(ownerId));
}

function updateBookingStatus({ bookingId, actorUser, newStatus, ownerResponseNote }) {
  return runTransaction((db) => {
    const booking = getBookingById(bookingId);
    if (!booking) throw new Error('Solicitud de reserva no encontrada.');

    const validStatuses = ['pendiente', 'confirmada', 'rechazada', 'cancelada', 'finalizada'];
    if (!validStatuses.includes(newStatus)) {
      throw new Error('Estado de reserva no válido.');
    }

    // Si se confirma, verificar que no exista otra reserva ya confirmada en el mismo salón/fecha/horario
    if (newStatus === 'confirmada') {
      const otherConfirmed = db
        .prepare(
          `SELECT id, booking_code, schedule_slot FROM bookings
           WHERE venue_id = ? AND event_date = ? AND status = 'confirmada' AND id != ?`
        )
        .all(booking.venue_id, booking.event_date, booking.id);

      for (const oc of otherConfirmed) {
        if (slotsConflict(oc.schedule_slot, booking.schedule_slot)) {
          throw new Error(
            `Conflicto de horario: Ya existe la reserva confirmada ${oc.booking_code} en esa fecha.`
          );
        }
      }
    }

    db.prepare(
      `UPDATE bookings
       SET status = ?,
           owner_response_note = COALESCE(?, owner_response_note),
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(newStatus, ownerResponseNote || null, booking.id);

    // Sincronizar automáticamente la tabla availability
    if (newStatus === 'confirmada' || newStatus === 'finalizada') {
      db.prepare(
        `INSERT INTO availability (venue_id, date, slot, status, booking_id, reason, updated_at)
         VALUES (?, ?, ?, 'reservado', ?, ?, datetime('now'))
         ON CONFLICT(venue_id, date, slot) DO UPDATE SET
           status = 'reservado',
           booking_id = excluded.booking_id,
           reason = excluded.reason,
           updated_at = datetime('now')`
      ).run(
        booking.venue_id,
        booking.event_date,
        booking.schedule_slot,
        booking.id,
        `Reserva ${newStatus} (${booking.booking_code})`
      );
    } else if (newStatus === 'rechazada' || newStatus === 'cancelada') {
      db.prepare(
        `DELETE FROM availability WHERE venue_id = ? AND date = ? AND booking_id = ?`
      ).run(booking.venue_id, booking.event_date, booking.id);
    }

    // Notificar al cliente
    const notifType =
      newStatus === 'confirmada'
        ? 'reserva_confirmada'
        : newStatus === 'rechazada'
        ? 'reserva_rechazada'
        : 'sistema';

    db.prepare(
      `INSERT INTO notifications (user_id, type, title, message, related_id)
       VALUES (?, ?, ?, ?, ?)`
    ).run(
      booking.client_id,
      notifType,
      `Actualización de reserva ${booking.booking_code}: ${newStatus.toUpperCase()}`,
      `El estado de tu solicitud en ${booking.venue_name} para el ${booking.event_date} cambió a "${newStatus}". ${
        ownerResponseNote ? `Nota del propietario: ${ownerResponseNote}` : ''
      }`,
      booking.id
    );

    return getBookingById(booking.id);
  });
}

module.exports = {
  createBookingRequest,
  getBookingById,
  listBookingsForClient,
  listBookingsForOwner,
  updateBookingStatus
};
