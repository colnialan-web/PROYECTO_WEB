const { getDb, runTransaction } = require('../config/db');

/**
 * Comprueba si dos turnos (slots) en una misma fecha entran en conflicto.
 * 'completo' entra en conflicto con cualquier turno ('completo', 'manana', 'tarde', 'noche').
 */
function slotsConflict(slotA = 'completo', slotB = 'completo') {
  if (slotA === 'completo' || slotB === 'completo') return true;
  return slotA === slotB;
}

/**
 * Consulta la disponibilidad detallada de un salón para una fecha y turno específicos.
 */
function checkVenueDateAvailability(venueId, dateStr, requestedSlot = 'completo') {
  const db = getDb();

  // 1. Verificar registros explícitos en tabla availability
  const availRows = db
    .prepare(
      `SELECT id, date, slot, status, booking_id, reason
       FROM availability
       WHERE venue_id = ? AND date = ?`
    )
    .all(Number(venueId), dateStr);

  for (const row of availRows) {
    if (slotsConflict(row.slot, requestedSlot)) {
      if (row.status === 'reservado') {
        return {
          available: false,
          status: 'reservado',
          reason: row.reason || 'Fecha ya reservada y confirmada.'
        };
      }
      if (row.status === 'bloqueado') {
        return {
          available: false,
          status: 'bloqueado',
          reason: row.reason || 'Fecha bloqueada por el propietario.'
        };
      }
    }
  }

  // 2. Verificar reservas activas (confirmadas, finalizadas o pendientes en el mismo horario)
  const activeBookings = db
    .prepare(
      `SELECT id, booking_code, schedule_slot, status, start_time, end_time
       FROM bookings
       WHERE venue_id = ? AND event_date = ? AND status IN ('confirmada', 'finalizada', 'pendiente')`
    )
    .all(Number(venueId), dateStr);

  for (const b of activeBookings) {
    if (slotsConflict(b.schedule_slot, requestedSlot)) {
      if (b.status === 'confirmada' || b.status === 'finalizada') {
        return {
          available: false,
          status: 'reservado',
          bookingCode: b.booking_code,
          reason: `Este salón ya cuenta con una reserva confirmada (${b.booking_code}) en esa fecha/horario.`
        };
      }
      if (b.status === 'pendiente') {
        return {
          available: false,
          status: 'pendiente',
          bookingCode: b.booking_code,
          reason: `Ya existe una solicitud pendiente de confirmación (${b.booking_code}) para ese salón y horario.`
        };
      }
    }
  }

  return {
    available: true,
    status: 'disponible',
    reason: 'Fecha y horario disponibles para solicitar reserva.'
  };
}

/**
 * Obtiene el calendario completo de un salón para un rango de fechas o mes (YYYY-MM).
 */
function getVenueCalendar(venueId, yearMonth) {
  const db = getDb();
  const ym = /^\d{4}-\d{2}$/.test(yearMonth || '')
    ? yearMonth
    : new Date().toISOString().slice(0, 7);

  const [yearNum, monthNum] = ym.split('-').map(Number);
  const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
  const startDate = `${ym}-01`;
  const endDate = `${ym}-${String(daysInMonth).padStart(2, '0')}`;

  const availRows = db
    .prepare(
      `SELECT id, date, slot, status, booking_id, reason
       FROM availability
       WHERE venue_id = ? AND date BETWEEN ? AND ?
       ORDER BY date ASC`
    )
    .all(Number(venueId), startDate, endDate);

  const bookingRows = db
    .prepare(
      `SELECT id, booking_code, event_date, schedule_slot, start_time, end_time,
              event_type, guest_count, status
       FROM bookings
       WHERE venue_id = ? AND event_date BETWEEN ? AND ?
         AND status IN ('pendiente', 'confirmada', 'finalizada')
       ORDER BY event_date ASC`
    )
    .all(Number(venueId), startDate, endDate);

  const dayMap = {};
  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = `${ym}-${String(d).padStart(2, '0')}`;
    dayMap[dateKey] = {
      date: dateKey,
      status: 'disponible',
      selectable: true,
      slot: 'completo',
      reason: 'Disponible para reserva',
      bookings: []
    };
  }

  for (const row of availRows) {
    if (!dayMap[row.date]) continue;
    dayMap[row.date].status = row.status;
    dayMap[row.date].slot = row.slot;
    dayMap[row.date].reason = row.reason || '';
    dayMap[row.date].selectable = row.status === 'disponible';
  }

  for (const b of bookingRows) {
    const item = dayMap[b.event_date];
    if (!item) continue;
    item.bookings.push({
      id: b.id,
      code: b.booking_code,
      slot: b.schedule_slot,
      startTime: b.start_time,
      endTime: b.end_time,
      eventType: b.event_type,
      guestCount: b.guest_count,
      status: b.status
    });
    if (b.status === 'confirmada' || b.status === 'finalizada') {
      item.status = 'reservado';
      item.selectable = false;
      item.reason = `Reservado (${b.event_type})`;
    } else if (b.status === 'pendiente' && item.status !== 'reservado' && item.status !== 'bloqueado') {
      item.status = 'pendiente';
      item.selectable = false;
      item.reason = `Solicitud en revisión (${b.event_type})`;
    }
  }

  return {
    venueId: Number(venueId),
    yearMonth: ym,
    daysInMonth,
    days: Object.values(dayMap)
  };
}

/**
 * Permite al propietario bloquear o habilitar una fecha específica en su salón.
 */
function setOwnerDateAvailability({ venueId, date, slot = 'completo', status, reason }) {
  return runTransaction((db) => {
    if (status === 'disponible') {
      // Verificar que no tenga una reserva confirmada activa antes de liberar
      const confirmed = db
        .prepare(
          `SELECT id, booking_code FROM bookings
           WHERE venue_id = ? AND event_date = ? AND status = 'confirmada'`
        )
        .get(Number(venueId), date);
      if (confirmed) {
        throw new Error(
          `No puedes liberar el día ${date} porque tiene una reserva confirmada (${confirmed.booking_code}). Cancela o finaliza primero la reserva.`
        );
      }
      db.prepare(`DELETE FROM availability WHERE venue_id = ? AND date = ? AND slot = ?`).run(
        Number(venueId),
        date,
        slot
      );
      return { venueId: Number(venueId), date, slot, status: 'disponible' };
    }

    if (status === 'bloqueado') {
      const confirmed = db
        .prepare(
          `SELECT id, booking_code FROM bookings
           WHERE venue_id = ? AND event_date = ? AND status = 'confirmada'`
        )
        .get(Number(venueId), date);
      if (confirmed) {
        throw new Error(
          `La fecha ${date} ya tiene una reserva confirmada (${confirmed.booking_code}).`
        );
      }

      db.prepare(
        `INSERT INTO availability (venue_id, date, slot, status, booking_id, reason, updated_at)
         VALUES (?, ?, ?, 'bloqueado', NULL, ?, datetime('now'))
         ON CONFLICT(venue_id, date, slot) DO UPDATE SET
           status = 'bloqueado',
           reason = excluded.reason,
           updated_at = datetime('now')`
      ).run(Number(venueId), date, slot, reason || 'Bloqueado manualmente por el propietario');

      return { venueId: Number(venueId), date, slot, status: 'bloqueado', reason };
    }

    throw new Error('Estado de disponibilidad no válido. Usa "disponible" o "bloqueado".');
  });
}

module.exports = {
  slotsConflict,
  checkVenueDateAvailability,
  getVenueCalendar,
  setOwnerDateAvailability
};
