const { getDb, runTransaction } = require('../config/db');
const { checkVenueDateAvailability } = require('../services/availabilityService');

function enrichVenueRow(db, row, selectedDate = null) {
  if (!row) return null;
  const images = db
    .prepare(
      `SELECT id, image_url, category, caption, sort_order
       FROM venue_images
       WHERE venue_id = ?
       ORDER BY sort_order ASC, id ASC`
    )
    .all(row.id);

  const amenities = db
    .prepare(
      `SELECT a.id, a.code, a.name, a.icon_class, a.category, va.is_included
       FROM venue_amenities va
       JOIN amenities a ON a.id = va.amenity_id
       WHERE va.venue_id = ?
       ORDER BY a.id ASC`
    )
    .all(row.id);

  let eventTypes = [];
  let highlights = [];
  try {
    eventTypes = JSON.parse(row.event_types_json || '[]');
  } catch (_) {
    eventTypes = [];
  }
  try {
    highlights = JSON.parse(row.highlights_json || '[]');
  } catch (_) {
    highlights = [];
  }

  let dateAvailability = {
    available: true,
    status: 'disponible',
    reason: 'Fecha disponible'
  };
  if (selectedDate) {
    dateAvailability = checkVenueDateAvailability(row.id, selectedDate, 'completo');
  }

  const coverImg =
    images.find((i) => i.category === 'portada')?.image_url ||
    images[0]?.image_url ||
    'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=80';

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    architecturalStyle: row.architectural_style,
    rentalModality: row.rental_modality,
    basePriceBs: Number(row.base_price_bs),
    hourlyPriceBs: Number(row.hourly_price_bs),
    minHours: Number(row.min_hours),
    minCapacity: Number(row.min_capacity),
    maxCapacity: Number(row.max_capacity),
    areaM2: Number(row.area_m2),
    eventTypes,
    highlights,
    rules: row.rules,
    paymentConditions: row.payment_conditions,
    isFeatured: Boolean(row.is_featured),
    isPopular: Boolean(row.is_popular),
    isDemo: Boolean(row.is_demo),
    status: row.status,
    viewsCount: Number(row.views_count),
    createdAt: row.created_at,
    city: row.city,
    zoneId: row.zone_id,
    zoneName: row.zone_name,
    macrodistrict: row.macrodistrict,
    altitudeMasl: row.altitude_masl,
    address: row.address,
    referencePoint: row.reference_point,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    owner: {
      id: row.owner_id,
      userId: row.owner_user_id,
      fullName: row.owner_full_name,
      businessName: row.business_name,
      whatsappPhone: row.whatsapp_phone,
      contactEmail: row.contact_email,
      bio: row.owner_bio,
      officeAddress: row.office_address,
      responseRate: row.response_rate,
      responseTimeLabel: row.response_time_label,
      verifiedBadge: Boolean(row.verified_badge),
      avatarUrl: row.owner_avatar_url
    },
    rating: Number(Number(row.avg_rating || 4.8).toFixed(2)),
    reviewsCount: Number(row.reviews_count || 0),
    confirmedBookingsCount: Number(row.confirmed_bookings_count || 0),
    coverImage: coverImg,
    images,
    amenities,
    dateAvailability
  };
}

const BASE_VENUE_SELECT = `
  SELECT
    v.*,
    z.id AS zone_id,
    z.city,
    z.name AS zone_name,
    z.macrodistrict,
    z.altitude_masl,
    l.address,
    l.reference_point,
    l.latitude,
    l.longitude,
    o.user_id AS owner_user_id,
    o.business_name,
    o.whatsapp_phone,
    o.contact_email,
    o.bio AS owner_bio,
    o.office_address,
    o.response_rate,
    o.response_time_label,
    o.verified_badge,
    u.full_name AS owner_full_name,
    u.avatar_url AS owner_avatar_url,
    COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.venue_id = v.id), 4.8) AS avg_rating,
    (SELECT COUNT(*) FROM reviews r WHERE r.venue_id = v.id) AS reviews_count,
    (SELECT COUNT(*) FROM bookings b WHERE b.venue_id = v.id AND b.status IN ('confirmada', 'finalizada')) AS confirmed_bookings_count
  FROM venues v
  JOIN locations l ON l.id = v.location_id
  JOIN zones z ON z.id = l.zone_id
  JOIN owners o ON o.id = v.owner_id
  JOIN users u ON u.id = o.user_id
`;

function listVenues(filters = {}) {
  const db = getDb();
  const whereClauses = ["v.status = 'activo'"];
  const params = [];

  if (filters.city && ['La Paz', 'El Alto'].includes(filters.city)) {
    whereClauses.push('z.city = ?');
    params.push(filters.city);
  }

  if (filters.zone && filters.zone !== 'todas') {
    whereClauses.push('lower(z.name) = lower(?)');
    params.push(filters.zone.trim());
  }

  if (filters.minPrice !== undefined && filters.minPrice !== '' && !Number.isNaN(Number(filters.minPrice))) {
    whereClauses.push('v.base_price_bs >= ?');
    params.push(Number(filters.minPrice));
  }

  if (filters.maxPrice !== undefined && filters.maxPrice !== '' && !Number.isNaN(Number(filters.maxPrice))) {
    whereClauses.push('v.base_price_bs <= ?');
    params.push(Number(filters.maxPrice));
  }

  if (filters.guests !== undefined && filters.guests !== '' && Number(filters.guests) > 0) {
    whereClauses.push('v.max_capacity >= ?');
    params.push(Number(filters.guests));
  }

  if (filters.eventType && filters.eventType !== 'todos') {
    whereClauses.push('lower(v.event_types_json) LIKE ?');
    params.push(`%${filters.eventType.toLowerCase().trim()}%`);
  }

  if (filters.search && filters.search.trim()) {
    const q = `%${filters.search.trim().toLowerCase()}%`;
    whereClauses.push(
      '(lower(v.name) LIKE ? OR lower(v.tagline) LIKE ? OR lower(v.description) LIKE ? OR lower(z.name) LIKE ? OR lower(z.city) LIKE ? OR lower(v.architectural_style) LIKE ?)'
    );
    params.push(q, q, q, q, q, q);
  }

  if (filters.featuredOnly === 'true' || filters.featuredOnly === true) {
    whereClauses.push('v.is_featured = 1');
  }

  if (filters.popularOnly === 'true' || filters.popularOnly === true) {
    whereClauses.push('v.is_popular = 1');
  }

  let orderBy = 'v.is_featured DESC, avg_rating DESC, v.id ASC';
  switch (filters.sortBy) {
    case 'price_asc':
      orderBy = 'v.base_price_bs ASC, avg_rating DESC';
      break;
    case 'price_desc':
      orderBy = 'v.base_price_bs DESC, avg_rating DESC';
      break;
    case 'rating_desc':
      orderBy = 'avg_rating DESC, reviews_count DESC, v.base_price_bs ASC';
      break;
    case 'popular':
      orderBy = 'v.is_popular DESC, confirmed_bookings_count DESC, v.views_count DESC';
      break;
    case 'recent':
      orderBy = 'v.created_at DESC, v.id DESC';
      break;
    default:
      break;
  }

  const sql = `${BASE_VENUE_SELECT} WHERE ${whereClauses.join(' AND ')} ORDER BY ${orderBy}`;
  const rows = db.prepare(sql).all(...params);

  let results = rows.map((r) => enrichVenueRow(db, r, filters.date || null));

  if (filters.minRating !== undefined && filters.minRating !== '' && Number(filters.minRating) > 0) {
    const minR = Number(filters.minRating);
    results = results.filter((v) => v.rating >= minR);
  }

  if (
    (filters.onlyAvailable === 'true' || filters.onlyAvailable === true || filters.availability === 'disponible') &&
    filters.date
  ) {
    results = results.filter((v) => v.dateAvailability.available);
  } else if (filters.availability === 'pendiente' && filters.date) {
    results = results.filter((v) => v.dateAvailability.status === 'pendiente');
  }

  return results;
}

function getVenueByIdOrSlug(idOrSlug, selectedDate = null) {
  const db = getDb();
  const isNumeric = /^\d+$/.test(String(idOrSlug));
  const row = db
    .prepare(`${BASE_VENUE_SELECT} WHERE v.status != 'eliminado' AND ${isNumeric ? 'v.id = ?' : 'v.slug = ?'}`)
    .get(isNumeric ? Number(idOrSlug) : String(idOrSlug));

  if (!row) return null;

  // Incrementar contador de vistas
  db.prepare('UPDATE venues SET views_count = views_count + 1 WHERE id = ?').run(row.id);

  const venue = enrichVenueRow(db, row, selectedDate);

  // Obtener reseñas detalladas y distribución de estrellas
  const reviews = db
    .prepare(
      `SELECT r.*, u.full_name AS author_name, u.city AS author_city, u.avatar_url AS author_avatar
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.venue_id = ?
       ORDER BY r.created_at DESC, r.id DESC`
    )
    .all(row.id);

  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sumCleanliness = 0;
  let sumService = 0;
  let sumAcoustics = 0;
  let sumValue = 0;

  for (const rev of reviews) {
    const star = Math.min(5, Math.max(1, Number(rev.rating)));
    distribution[star] = (distribution[star] || 0) + 1;
    sumCleanliness += Number(rev.cleanliness_rating || 5);
    sumService += Number(rev.service_rating || 5);
    sumAcoustics += Number(rev.acoustics_rating || 5);
    sumValue += Number(rev.value_rating || 5);
  }

  const count = reviews.length || 1;
  venue.reviews = reviews.map((r) => ({
    id: r.id,
    userId: r.user_id,
    bookingId: r.booking_id,
    authorName: r.author_name,
    authorCity: r.author_city,
    authorAvatar: r.author_avatar,
    rating: Number(r.rating),
    cleanlinessRating: Number(r.cleanliness_rating),
    serviceRating: Number(r.service_rating),
    acousticsRating: Number(r.acoustics_rating),
    valueRating: Number(r.value_rating),
    eventTypeAttended: r.event_type_attended,
    title: r.title,
    comment: r.comment,
    isDemo: Boolean(r.is_demo),
    verifiedBooking: Boolean(r.booking_id),
    createdAt: r.created_at
  }));

  venue.ratingBreakdown = {
    distribution,
    cleanliness: Number((sumCleanliness / count).toFixed(1)),
    service: Number((sumService / count).toFixed(1)),
    acoustics: Number((sumAcoustics / count).toFixed(1)),
    value: Number((sumValue / count).toFixed(1))
  };

  // Establecimientos cercanos en la misma ciudad
  const nearbyRows = db
    .prepare(`${BASE_VENUE_SELECT} WHERE v.status = 'activo' AND z.city = ? AND v.id != ? LIMIT 4`)
    .all(venue.city, venue.id);
  venue.nearbyVenues = nearbyRows.map((nr) => enrichVenueRow(db, nr));

  return venue;
}

function getMetadataCatalog() {
  const db = getDb();
  const zones = db.prepare('SELECT * FROM zones ORDER BY city ASC, name ASC').all();
  const amenities = db.prepare('SELECT * FROM amenities ORDER BY id ASC').all();
  const stats = db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM venues WHERE status = 'activo') AS total_venues,
         (SELECT COUNT(*) FROM venues v JOIN locations l ON l.id = v.location_id JOIN zones z ON z.id = l.zone_id WHERE v.status = 'activo' AND z.city = 'La Paz') AS lapaz_venues,
         (SELECT COUNT(*) FROM venues v JOIN locations l ON l.id = v.location_id JOIN zones z ON z.id = l.zone_id WHERE v.status = 'activo' AND z.city = 'El Alto') AS elalto_venues,
         (SELECT COUNT(*) FROM bookings WHERE status IN ('confirmada', 'finalizada')) AS total_confirmed_bookings,
         (SELECT ROUND(AVG(rating), 2) FROM reviews) AS global_avg_rating`
    )
    .get();

  return {
    cities: ['La Paz', 'El Alto'],
    eventTypes: [
      'Matrimonios',
      'Quince años',
      'Cumpleaños',
      'Graduaciones',
      'Bautizos',
      'Eventos empresariales',
      'Fiestas familiares'
    ],
    zones,
    amenities,
    stats
  };
}

function createVenueForOwner(ownerId, payload) {
  return runTransaction((db) => {
    let zone = db
      .prepare('SELECT * FROM zones WHERE city = ? AND lower(name) = lower(?)')
      .get(payload.city, payload.zoneName);

    if (!zone) {
      const defaultCoords =
        payload.city === 'El Alto'
          ? { lat: -16.5085, lng: -68.1652, alt: 4050, macro: 'Distrito Municipal Urbano' }
          : { lat: -16.5185, lng: -68.1125, alt: 3550, macro: 'Macrodistrito Urbano' };
      const zRes = db
        .prepare(
          `INSERT INTO zones (city, name, macrodistrict, altitude_masl, center_lat, center_lng, description)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          payload.city,
          payload.zoneName,
          defaultCoords.macro,
          defaultCoords.alt,
          Number(payload.latitude || defaultCoords.lat),
          Number(payload.longitude || defaultCoords.lng),
          `Zona ${payload.zoneName} en ${payload.city}`
        );
      zone = db.prepare('SELECT * FROM zones WHERE id = ?').get(zRes.lastInsertRowid);
    }

    const lat = Number(payload.latitude || zone.center_lat);
    const lng = Number(payload.longitude || zone.center_lng);

    const locId = db
      .prepare(
        `INSERT INTO locations (zone_id, address, reference_point, latitude, longitude, google_maps_Query)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        zone.id,
        payload.address,
        payload.referencePoint || `Zona ${zone.name}, ${zone.city}`,
        lat,
        lng,
        `${lat},${lng}`
      ).lastInsertRowid;

    const baseSlug = payload.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const venueId = db
      .prepare(
        `INSERT INTO venues (
           owner_id, location_id, slug, name, tagline, description, architectural_style,
           rental_modality, base_price_bs, hourly_price_bs, min_hours, min_capacity, max_capacity,
           area_m2, event_types_json, highlights_json, rules, payment_conditions,
           is_featured, is_popular, is_demo, status
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 'activo')`
      )
      .run(
        Number(ownerId),
        locId,
        slug,
        payload.name,
        payload.tagline || `Salón de eventos en ${zone.name}, ${zone.city}`,
        payload.description,
        payload.architecturalStyle || 'Contemporáneo Elegante',
        payload.rentalModality || 'ambos',
        Number(payload.basePriceBs),
        Number(payload.hourlyPriceBs || Math.round(Number(payload.basePriceBs) / 8)),
        Number(payload.minHours || 4),
        Number(payload.minCapacity || 30),
        Number(payload.maxCapacity),
        Number(payload.areaM2 || 380),
        JSON.stringify(Array.isArray(payload.eventTypes) && payload.eventTypes.length ? payload.eventTypes : ['Matrimonios', 'Cumpleaños', 'Quince años']),
        JSON.stringify(Array.isArray(payload.highlights) ? payload.highlights : ['Atención personalizada', 'Iluminación profesional']),
        payload.rules || 'Horario a coordinar con el propietario. Cuidado de las instalaciones.',
        payload.paymentConditions || 'Reserva con el 30% de anticipo coordinado directamente con el propietario.'
      ).lastInsertRowid;

    // Insertar imágenes
    const images = Array.isArray(payload.images) && payload.images.length
      ? payload.images
      : [
          {
            url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85',
            category: 'portada',
            caption: `Vista principal de ${payload.name}`
          },
          {
            url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
            category: 'interior',
            caption: 'Montaje interior para eventos'
          },
          {
            url: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=80',
            category: 'decoracion',
            caption: 'Detalles de iluminación y mesas'
          }
        ];

    const insImg = db.prepare(
      `INSERT INTO venue_images (venue_id, image_url, category, caption, sort_order) VALUES (?, ?, ?, ?, ?)`
    );
    images.forEach((img, idx) => {
      const url = typeof img === 'string' ? img : img.url || img.image_url;
      const cat = img.category || (idx === 0 ? 'portada' : 'interior');
      const cap = img.caption || `Fotografía ${idx + 1} - ${payload.name}`;
      if (url) insImg.run(venueId, url, cat, cap, idx + 1);
    });

    // Insertar amenidades
    const amenityCodes = Array.isArray(payload.amenities) && payload.amenities.length
      ? payload.amenities
      : ['sonido_pro', 'luces_roboticas', 'wifi_fibra', 'cocina_industrial', 'mobiliario_tiffany', 'calefaccion', 'seguridad_cctv'];

    const insAmen = db.prepare(
      `INSERT OR IGNORE INTO venue_amenities (venue_id, amenity_id, is_included)
       SELECT ?, id, 1 FROM amenities WHERE code = ?`
    );
    for (const code of amenityCodes) {
      insAmen.run(venueId, code);
    }

    return getVenueByIdOrSlug(venueId);
  });
}

function updateVenueByOwner(venueId, payload) {
  return runTransaction((db) => {
    const existing = db.prepare('SELECT * FROM venues WHERE id = ?').get(Number(venueId));
    if (!existing) throw new Error('Salón no encontrado.');

    if (payload.city && payload.zoneName) {
      let zone = db
        .prepare('SELECT * FROM zones WHERE city = ? AND lower(name) = lower(?)')
        .get(payload.city, payload.zoneName);
      if (!zone) {
        const zRes = db
          .prepare(
            `INSERT INTO zones (city, name, macrodistrict, altitude_masl, center_lat, center_lng, description)
             VALUES (?, ?, 'Distrito Urbano', 3640, -16.51, -68.13, ?)`
          )
          .run(payload.city, payload.zoneName, `Zona ${payload.zoneName}`);
        zone = db.prepare('SELECT * FROM zones WHERE id = ?').get(zRes.lastInsertRowid);
      }
      db.prepare(
        `UPDATE locations
         SET zone_id = ?, address = COALESCE(?, address), reference_point = COALESCE(?, reference_point),
             latitude = COALESCE(?, latitude), longitude = COALESCE(?, longitude)
         WHERE id = ?`
      ).run(
        zone.id,
        payload.address || null,
        payload.referencePoint || null,
        payload.latitude ? Number(payload.latitude) : null,
        payload.longitude ? Number(payload.longitude) : null,
        existing.location_id
      );
    } else if (payload.address || payload.latitude || payload.longitude) {
      db.prepare(
        `UPDATE locations
         SET address = COALESCE(?, address),
             reference_point = COALESCE(?, reference_point),
             latitude = COALESCE(?, latitude),
             longitude = COALESCE(?, longitude)
         WHERE id = ?`
      ).run(
        payload.address || null,
        payload.referencePoint || null,
        payload.latitude ? Number(payload.latitude) : null,
        payload.longitude ? Number(payload.longitude) : null,
        existing.location_id
      );
    }

    db.prepare(
      `UPDATE venues
       SET name = ?,
           tagline = ?,
           description = ?,
           architectural_style = ?,
           rental_modality = ?,
           base_price_bs = ?,
           hourly_price_bs = ?,
           min_capacity = ?,
           max_capacity = ?,
           area_m2 = ?,
           event_types_json = ?,
           rules = ?,
           payment_conditions = ?,
           status = ?,
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      payload.name || existing.name,
      payload.tagline || existing.tagline,
      payload.description || existing.description,
      payload.architecturalStyle || existing.architectural_style,
      payload.rentalModality || existing.rental_modality,
      payload.basePriceBs !== undefined ? Number(payload.basePriceBs) : existing.base_price_bs,
      payload.hourlyPriceBs !== undefined ? Number(payload.hourlyPriceBs) : existing.hourly_price_bs,
      payload.minCapacity !== undefined ? Number(payload.minCapacity) : existing.min_capacity,
      payload.maxCapacity !== undefined ? Number(payload.maxCapacity) : existing.max_capacity,
      payload.areaM2 !== undefined ? Number(payload.areaM2) : existing.area_m2,
      Array.isArray(payload.eventTypes) ? JSON.stringify(payload.eventTypes) : existing.event_types_json,
      payload.rules || existing.rules,
      payload.paymentConditions || existing.payment_conditions,
      payload.status || existing.status,
      Number(venueId)
    );

    if (Array.isArray(payload.images) && payload.images.length > 0) {
      db.prepare('DELETE FROM venue_images WHERE venue_id = ?').run(Number(venueId));
      const insImg = db.prepare(
        `INSERT INTO venue_images (venue_id, image_url, category, caption, sort_order) VALUES (?, ?, ?, ?, ?)`
      );
      payload.images.forEach((img, idx) => {
        const url = typeof img === 'string' ? img : img.url || img.image_url;
        const cat = img.category || (idx === 0 ? 'portada' : 'interior');
        const cap = img.caption || `Fotografía ${idx + 1}`;
        if (url) insImg.run(Number(venueId), url, cat, cap, idx + 1);
      });
    }

    if (Array.isArray(payload.amenities) && payload.amenities.length > 0) {
      db.prepare('DELETE FROM venue_amenities WHERE venue_id = ?').run(Number(venueId));
      const insAmen = db.prepare(
        `INSERT OR IGNORE INTO venue_amenities (venue_id, amenity_id, is_included)
         SELECT ?, id, 1 FROM amenities WHERE code = ?`
      );
      for (const code of payload.amenities) {
        insAmen.run(Number(venueId), code);
      }
    }

    return getVenueByIdOrSlug(venueId);
  });
}

function deleteVenueByOwner(venueId) {
  const db = getDb();
  db.prepare("UPDATE venues SET status = 'eliminado', updated_at = datetime('now') WHERE id = ?").run(
    Number(venueId)
  );
  return { deleted: true, venueId: Number(venueId) };
}

module.exports = {
  listVenues,
  getVenueByIdOrSlug,
  getMetadataCatalog,
  createVenueForOwner,
  updateVenueByOwner,
  deleteVenueByOwner
};
