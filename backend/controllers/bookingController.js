const {
  sanitizeText,
  isValidEmail,
  isValidDateISO,
  isValidBoliviaPhone
} = require('../middleware/validationMiddleware');
const {
  createBookingRequest,
  getBookingById,
  listBookingsForClient,
  updateBookingStatus
} = require('../models/bookingModel');

function createBooking(req, res) {
  try {
    const venueId = Number(req.body.venueId);
    const eventDate = sanitizeText(req.body.eventDate, 20);
    const scheduleSlot = sanitizeText(req.body.scheduleSlot || 'completo', 20);
    const startTime = sanitizeText(req.body.startTime || '18:00', 10);
    const endTime = sanitizeText(req.body.endTime || '02:00', 10);
    const rentalType = req.body.rentalType === 'por_horas' ? 'por_horas' : 'jornada_completa';
    const hoursBooked = Number(req.body.hoursBooked || 8);
    const guestCount = Number(req.body.guestCount);
    const eventType = sanitizeText(req.body.eventType || 'Matrimonios', 80);
    const clientName = sanitizeText(req.body.clientName || req.user.full_name, 140);
    const clientPhone = sanitizeText(req.body.clientPhone || req.user.phone, 40);
    const clientEmail = sanitizeText(req.body.clientEmail || req.user.email, 160);
    const paymentCoordination = sanitizeText(req.body.paymentCoordination || '', 300);
    const specialRequests = sanitizeText(req.body.specialRequests || '', 1200);

    if (!venueId || Number.isNaN(venueId)) {
      return res.status(400).json({ ok: false, error: 'Selecciona un salón válido.' });
    }
    if (!isValidDateISO(eventDate)) {
      return res.status(400).json({ ok: false, error: 'Selecciona una fecha válida (YYYY-MM-DD).' });
    }
    if (!clientName || clientName.length < 3) {
      return res.status(400).json({ ok: false, error: 'Indica el nombre de contacto del solicitante.' });
    }
    if (!isValidBoliviaPhone(clientPhone)) {
      return res.status(400).json({ ok: false, error: 'Indica un teléfono o WhatsApp válido de contacto.' });
    }
    if (!isValidEmail(clientEmail)) {
      return res.status(400).json({ ok: false, error: 'Indica un correo electrónico válido.' });
    }

    const booking = createBookingRequest({
      venueId,
      clientId: req.user.id,
      eventDate,
      scheduleSlot,
      startTime,
      endTime,
      rentalType,
      hoursBooked,
      guestCount,
      eventType,
      clientName,
      clientPhone,
      clientEmail,
      paymentCoordination,
      specialRequests
    });

    return res.status(201).json({
      ok: true,
      booking
    });
  } catch (err) {
    return res.status(400).json({
      ok: false,
      error: err.message || 'No se pudo procesar la solicitud de reserva.'
    });
  }
}

function getMyBookings(req, res) {
  try {
    const bookings = listBookingsForClient(req.user.id);
    return res.json({ ok: true, bookings });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}

function changeBookingStatus(req, res) {
  try {
    const bookingId = Number(req.params.id);
    const newStatus = sanitizeText(req.body.status, 30);
    const ownerResponseNote = sanitizeText(req.body.ownerResponseNote || '', 600);

    const existing = getBookingById(bookingId);
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Reserva no encontrada.' });
    }

    // Validar permisos en el backend según el rol
    const isClientOwner = existing.client_id === req.user.id;
    const isVenueOwner = req.user.owner_id && existing.owner_id === req.user.owner_id;
    const isAdmin = req.user.role === 'admin';

    if (newStatus === 'cancelada') {
      if (!isClientOwner && !isVenueOwner && !isAdmin) {
        return res.status(403).json({ ok: false, error: 'No tienes permiso para cancelar esta reserva.' });
      }
    } else if (['confirmada', 'rechazada', 'finalizada'].includes(newStatus)) {
      if (!isVenueOwner && !isAdmin) {
        return res.status(403).json({
          ok: false,
          error: 'Solo el propietario del establecimiento o un administrador puede confirmar, rechazar o finalizar reservas.'
        });
      }
    } else {
      return res.status(400).json({ ok: false, error: 'Estado de reserva no permitido.' });
    }

    const updated = updateBookingStatus({
      bookingId,
      actorUser: req.user,
      newStatus,
      ownerResponseNote
    });

    return res.json({ ok: true, booking: updated });
  } catch (err) {
    return res.status(400).json({ ok: false, error: err.message });
  }
}

module.exports = {
  createBooking,
  getMyBookings,
  changeBookingStatus
};
