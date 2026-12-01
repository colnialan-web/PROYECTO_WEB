const { getDb } = require('../config/db');
const {
  sanitizeText,
  isValidDateISO,
  isValidImageSource
} = require('../middleware/validationMiddleware');
const {
  getVenueByIdOrSlug,
  createVenueForOwner,
  updateVenueByOwner,
  deleteVenueByOwner
} = require('../models/venueModel');
const { listBookingsForOwner } = require('../models/bookingModel');
const { setOwnerDateAvailability } = require('../services/availabilityService');

function resolveTargetOwnerId(req) {
  if (req.user.owner_id) return req.user.owner_id;
  if (req.user.role === 'admin') {
    const db = getDb();
    const firstOwner = db.prepare('SELECT id FROM owners ORDER BY id ASC LIMIT 1').get();
    return firstOwner ? firstOwner.id : null;
  }
  return null;
}

function getOwnerDashboard(req, res) {
  try {
    const db = getDb();
    const isAdmin = req.user.role === 'admin';
    const ownerId = resolveTargetOwnerId(req);

    if (!ownerId && !isAdmin) {
      return res.status(403).json({ ok: false, error: 'Cuenta sin perfil de propietario asociado.' });
    }

    const venueFilterSql = isAdmin && req.query.scope === 'all' ? '1=1' : 'v.owner_id = ?';
    const filterParams = isAdmin && req.query.scope === 'all' ? [] : [ownerId];

    const venuesRows = db
      .prepare(
        `SELECT v.*, z.city, z.name AS zone_name, l.address, l.latitude, l.longitude,
                COALESCE((SELECT ROUND(AVG(r.rating), 2) FROM reviews r WHERE r.venue_id = v.id), 4.8) AS avg_rating,
                (SELECT COUNT(*) FROM reviews r WHERE r.venue_id = v.id) AS reviews_count,
                (SELECT image_url FROM venue_images vi WHERE vi.venue_id = v.id ORDER BY sort_order ASC LIMIT 1) AS cover_image
         FROM venues v
         JOIN locations l ON l.id = v.location_id
         JOIN zones z ON z.id = l.zone_id
         WHERE v.status != 'eliminado' AND ${venueFilterSql}
         ORDER BY v.id DESC`
      )
      .all(...filterParams);

    const bookings =
      isAdmin && req.query.scope === 'all'
        ? db
            .prepare(
              `SELECT b.*, v.name AS venue_name, v.slug AS venue_slug, z.city AS venue_city, z.name AS venue_zone
               FROM bookings b
               JOIN venues v ON v.id = b.venue_id
               JOIN locations l ON l.id = v.location_id
               JOIN zones z ON z.id = l.zone_id
               ORDER BY b.created_at DESC`
            )
            .all()
        : listBookingsForOwner(ownerId);

    const todayStr = new Date().toISOString().slice(0, 10);
    const pendingBookings = bookings.filter((b) => b.status === 'pendiente');
    const confirmedBookings = bookings.filter((b) => b.status === 'confirmada');
    const finalizedBookings = bookings.filter((b) => b.status === 'finalizada');
    const upcomingEvents = bookings.filter(
      (b) => ['confirmada', 'pendiente'].includes(b.status) && b.event_date >= todayStr
    );

    const estimatedRevenueBs = [...confirmedBookings, ...finalizedBookings].reduce(
      (sum, b) => sum + Number(b.total_price_bs || 0),
      0
    );

    // Directorio único de clientes interesados
    const clientsMap = new Map();
    for (const b of bookings) {
      const key = b.client_email.toLowerCase();
      if (!clientsMap.has(key)) {
        clientsMap.set(key, {
          clientId: b.client_id,
          name: b.client_name,
          email: b.client_email,
          phone: b.client_phone,
          totalRequests: 0,
          confirmedEvents: 0,
          lastEventDate: b.event_date,
          lastVenueName: b.venue_name
        });
      }
      const entry = clientsMap.get(key);
      entry.totalRequests += 1;
      if (b.status === 'confirmada' || b.status === 'finalizada') {
        entry.confirmedEvents += 1;
      }
    }

    let adminSummary = null;
    if (isAdmin) {
      adminSummary = db
        .prepare(
          `SELECT
             (SELECT COUNT(*) FROM users) AS totalUsers,
             (SELECT COUNT(*) FROM owners) AS totalOwners,
             (SELECT COUNT(*) FROM venues WHERE status = 'activo') AS totalActiveVenues,
             (SELECT COUNT(*) FROM bookings) AS totalSystemBookings,
             (SELECT COUNT(*) FROM reviews) AS totalSystemReviews`
        )
        .get();
    }

    return res.json({
      ok: true,
      metrics: {
        totalVenues: venuesRows.length,
        totalBookingsReceived: bookings.length,
        pendingBookingsCount: pendingBookings.length,
        confirmedBookingsCount: confirmedBookings.length,
        finalizedBookingsCount: finalizedBookings.length,
        upcomingEventsCount: upcomingEvents.length,
        estimatedRevenueBs
      },
      venues: venuesRows,
      bookings,
      upcomingEvents: upcomingEvents.slice(0, 8),
      clients: Array.from(clientsMap.values()),
      adminSummary
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}

function createVenue(req, res) {
  try {
    const ownerId = resolveTargetOwnerId(req);
    if (!ownerId) {
      return res.status(403).json({ ok: false, error: 'Solo propietarios o administradores pueden registrar salones.' });
    }

    const name = sanitizeText(req.body.name, 140);
    const city = req.body.city === 'El Alto' ? 'El Alto' : 'La Paz';
    const zoneName = sanitizeText(req.body.zoneName, 80);
    const address = sanitizeText(req.body.address, 220);
    const basePriceBs = Number(req.body.basePriceBs);
    const maxCapacity = Number(req.body.maxCapacity);

    if (!name || name.length < 4) {
      return res.status(400).json({ ok: false, error: 'El nombre del salón debe tener al menos 4 caracteres.' });
    }
    if (!zoneName || !address) {
      return res.status(400).json({ ok: false, error: 'Indica la zona y la dirección del establecimiento.' });
    }
    if (!basePriceBs || basePriceBs <= 0) {
      return res.status(400).json({ ok: false, error: 'Indica un precio de alquiler válido en Bolivianos (Bs).' });
    }
    if (!maxCapacity || maxCapacity < 20) {
      return res.status(400).json({ ok: false, error: 'La capacidad máxima debe ser de al menos 20 invitados.' });
    }

    // Validar imágenes si se enviaron
    const rawImages = Array.isArray(req.body.images) ? req.body.images : [];
    const validImages = [];
    for (const img of rawImages) {
      const url = typeof img === 'string' ? img : img.url || img.image_url;
      if (url && isValidImageSource(url)) {
        validImages.push({
          url,
          category: ['portada', 'interior', 'exterior', 'decoracion'].includes(img.category)
            ? img.category
            : validImages.length === 0
            ? 'portada'
            : 'interior',
          caption: sanitizeText(img.caption || name, 140)
        });
      }
    }

    const created = createVenueForOwner(ownerId, {
      name,
      tagline: sanitizeText(req.body.tagline, 200),
      description: sanitizeText(req.body.description, 2500),
      architecturalStyle: sanitizeText(req.body.architecturalStyle || 'Moderno Elegante', 90),
      rentalModality: ['jornada_completa', 'por_horas', 'ambos'].includes(req.body.rentalModality)
        ? req.body.rentalModality
        : 'ambos',
      basePriceBs,
      hourlyPriceBs: Number(req.body.hourlyPriceBs || Math.round(basePriceBs / 8)),
      minHours: Number(req.body.minHours || 4),
      minCapacity: Number(req.body.minCapacity || 30),
      maxCapacity,
      areaM2: Number(req.body.areaM2 || 400),
      city,
      zoneName,
      address,
      referencePoint: sanitizeText(req.body.referencePoint, 180),
      latitude: req.body.latitude,
      longitude: req.body.longitude,
      eventTypes: req.body.eventTypes,
      highlights: req.body.highlights,
      rules: sanitizeText(req.body.rules, 800),
      paymentConditions: sanitizeText(req.body.paymentConditions, 800),
      images: validImages,
      amenities: req.body.amenities
    });

    return res.status(201).json({ ok: true, venue: created });
  } catch (err) {
    return res.status(400).json({ ok: false, error: err.message });
  }
}

function updateVenue(req, res) {
  try {
    const venueId = Number(req.params.id);
    const existing = getVenueByIdOrSlug(venueId);
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Salón no encontrado.' });
    }

    if (req.user.role !== 'admin' && existing.owner.id !== req.user.owner_id) {
      return res.status(403).json({
        ok: false,
        error: 'Seguridad: Solo puedes editar establecimientos que te pertenecen.'
      });
    }

    let validImages = undefined;
    if (Array.isArray(req.body.images) && req.body.images.length > 0) {
      validImages = [];
      for (const img of req.body.images) {
        const url = typeof img === 'string' ? img : img.url || img.image_url;
        if (url && isValidImageSource(url)) {
          validImages.push({
            url,
            category: ['portada', 'interior', 'exterior', 'decoracion'].includes(img.category)
              ? img.category
              : 'interior',
            caption: sanitizeText(img.caption || existing.name, 140)
          });
        }
      }
    }

    const updated = updateVenueByOwner(venueId, {
      name: req.body.name ? sanitizeText(req.body.name, 140) : undefined,
      tagline: req.body.tagline ? sanitizeText(req.body.tagline, 200) : undefined,
      description: req.body.description ? sanitizeText(req.body.description, 2500) : undefined,
      architecturalStyle: req.body.architecturalStyle ? sanitizeText(req.body.architecturalStyle, 90) : undefined,
      rentalModality: req.body.rentalModality,
      basePriceBs: req.body.basePriceBs,
      hourlyPriceBs: req.body.hourlyPriceBs,
      minCapacity: req.body.minCapacity,
      maxCapacity: req.body.maxCapacity,
      areaM2: req.body.areaM2,
      city: req.body.city,
      zoneName: req.body.zoneName ? sanitizeText(req.body.zoneName, 80) : undefined,
      address: req.body.address ? sanitizeText(req.body.address, 220) : undefined,
      referencePoint: req.body.referencePoint ? sanitizeText(req.body.referencePoint, 180) : undefined,
      latitude: req.body.latitude,
      longitude: req.body.longitude,
      eventTypes: req.body.eventTypes,
      rules: req.body.rules ? sanitizeText(req.body.rules, 800) : undefined,
      paymentConditions: req.body.paymentConditions ? sanitizeText(req.body.paymentConditions, 800) : undefined,
      status: req.body.status,
      images: validImages,
      amenities: req.body.amenities
    });

    return res.json({ ok: true, venue: updated });
  } catch (err) {
    return res.status(400).json({ ok: false, error: err.message });
  }
}

function deleteVenue(req, res) {
  try {
    const venueId = Number(req.params.id);
    const existing = getVenueByIdOrSlug(venueId);
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Salón no encontrado.' });
    }

    if (req.user.role !== 'admin' && existing.owner.id !== req.user.owner_id) {
      return res.status(403).json({
        ok: false,
        error: 'Seguridad: Solo puedes eliminar establecimientos propios.'
      });
    }

    const result = deleteVenueByOwner(venueId);
    return res.json({ ok: true, ...result });
  } catch (err) {
    return res.status(400).json({ ok: false, error: err.message });
  }
}

function manageAvailabilityDate(req, res) {
  try {
    const venueId = Number(req.params.id);
    const existing = getVenueByIdOrSlug(venueId);
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Salón no encontrado.' });
    }

    if (req.user.role !== 'admin' && existing.owner.id !== req.user.owner_id) {
      return res.status(403).json({
        ok: false,
        error: 'Solo puedes gestionar el calendario de tus propios establecimientos.'
      });
    }

    const date = sanitizeText(req.body.date, 20);
    const slot = ['completo', 'manana', 'tarde', 'noche'].includes(req.body.slot)
      ? req.body.slot
      : 'completo';
    const status = req.body.status === 'bloqueado' ? 'bloqueado' : 'disponible';
    const reason = sanitizeText(req.body.reason || 'Bloqueado por administración del salón', 240);

    if (!isValidDateISO(date)) {
      return res.status(400).json({ ok: false, error: 'Fecha inválida (formato esperado YYYY-MM-DD).' });
    }

    const updated = setOwnerDateAvailability({
      venueId,
      date,
      slot,
      status,
      reason
    });

    return res.json({ ok: true, availability: updated });
  } catch (err) {
    return res.status(400).json({ ok: false, error: err.message });
  }
}

module.exports = {
  getOwnerDashboard,
  createVenue,
  updateVenue,
  deleteVenue,
  manageAvailabilityDate
};
