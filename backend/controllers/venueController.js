const {
  listVenues,
  getVenueByIdOrSlug,
  getMetadataCatalog
} = require('../models/venueModel');
const {
  getVenueCalendar,
  checkVenueDateAvailability
} = require('../services/availabilityService');

function getCatalogMetadata(_req, res) {
  try {
    const catalog = getMetadataCatalog();
    return res.json({ ok: true, ...catalog });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}

function getVenues(req, res) {
  try {
    const venues = listVenues({
      city: req.query.city,
      zone: req.query.zone,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice,
      guests: req.query.guests,
      eventType: req.query.eventType,
      date: req.query.date,
      minRating: req.query.minRating,
      onlyAvailable: req.query.onlyAvailable,
      availability: req.query.availability,
      search: req.query.search,
      sortBy: req.query.sortBy,
      featuredOnly: req.query.featuredOnly,
      popularOnly: req.query.popularOnly
    });
    return res.json({
      ok: true,
      count: venues.length,
      venues
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}

function getVenueDetail(req, res) {
  try {
    const venue = getVenueByIdOrSlug(req.params.idOrSlug, req.query.date || null);
    if (!venue) {
      return res.status(404).json({ ok: false, error: 'Salón de eventos no encontrado.' });
    }
    return res.json({ ok: true, venue });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}

function getCalendar(req, res) {
  try {
    const venue = getVenueByIdOrSlug(req.params.idOrSlug);
    if (!venue) {
      return res.status(404).json({ ok: false, error: 'Salón no encontrado.' });
    }
    const calendar = getVenueCalendar(venue.id, req.query.month);
    return res.json({ ok: true, calendar });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}

function checkAvailability(req, res) {
  try {
    const venue = getVenueByIdOrSlug(req.params.idOrSlug);
    if (!venue) {
      return res.status(404).json({ ok: false, error: 'Salón no encontrado.' });
    }
    const date = req.query.date;
    const slot = req.query.slot || 'completo';
    if (!date) {
      return res.status(400).json({ ok: false, error: 'Debes indicar la fecha a consultar.' });
    }
    const check = checkVenueDateAvailability(venue.id, date, slot);
    return res.json({ ok: true, ...check });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}

module.exports = {
  getCatalogMetadata,
  getVenues,
  getVenueDetail,
  getCalendar,
  checkAvailability
};
