import {
  formatBs,
  escapeHtml,
  buildFallbackImageSvg
} from '../utils/formatters.js';
import { buildWhatsAppVenueUrl } from '../utils/whatsapp.js';

export function renderVenueCard(venue, selectedDate = '') {
  const fallbackSrc = buildFallbackImageSvg(venue.name);
  const avail = venue.dateAvailability || { status: 'disponible', available: true };

  const statusLabels = {
    disponible: '<i class="bi bi-check-circle-fill me-1"></i>Disponible',
    reservado: '<i class="bi bi-lock-fill me-1"></i>Fecha reservada',
    pendiente: '<i class="bi bi-clock-history me-1"></i>Solicitud pendiente',
    bloqueado: '<i class="bi bi-slash-circle me-1"></i>No disponible'
  };

  const eventBadges = (venue.eventTypes || [])
    .slice(0, 3)
    .map(
      (ev) =>
        `<span class="badge bg-light text-secondary border fw-normal" style="font-size: 0.72rem;">${escapeHtml(
          ev
        )}</span>`
    )
    .join('');

  const waLink = buildWhatsAppVenueUrl({
    venue,
    date: selectedDate,
    eventType: venue.eventTypes?.[0] || 'Evento Social'
  });

  return `
    <article class="venue-card" data-venue-id="${venue.id}">
      <div class="venue-card-media">
        <img
          src="${escapeHtml(venue.coverImage)}"
          alt="${escapeHtml(venue.name)}"
          loading="lazy"
          onerror="this.onerror=null;this.src='${fallbackSrc}';"
        />
        <span class="venue-city-chip ${venue.city === 'El Alto' ? 'city-elalto' : ''}">
          <i class="bi bi-geo-alt-fill text-warning"></i>
          ${escapeHtml(venue.city)} &middot; ${escapeHtml(venue.zoneName)}
        </span>

        ${
          venue.isDemo
            ? `<span class="badge bg-dark bg-opacity-75 text-warning position-absolute top-0 end-0 m-2 rounded-pill" style="font-size: 0.68rem;">DEMO</span>`
            : ''
        }

        <span class="venue-avail-badge status-${escapeHtml(avail.status)}">
          ${statusLabels[avail.status] || statusLabels.disponible}
          ${selectedDate ? ` (${escapeHtml(selectedDate)})` : ''}
        </span>
      </div>

      <div class="p-3 p-xl-4 d-flex flex-column justify-content-between flex-grow-1">
        <div>
          <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
            <span class="text-uppercase fw-bold text-muted" style="font-size: 0.7rem; letter-spacing: 0.05em;">
              ${escapeHtml(venue.architecturalStyle)}
            </span>
            <span class="d-inline-flex align-items-center gap-1 fw-bold small text-dark numeric-font">
              <i class="bi bi-star-fill text-warning"></i>
              ${venue.rating.toFixed(2)}
              <span class="text-muted fw-normal">(${venue.reviewsCount})</span>
            </span>
          </div>

          <h3 class="h5 fw-bold mb-1">
            <a
              href="#venue/${escapeHtml(venue.slug)}"
              class="text-dark text-decoration-none stretched-link-custom"
              data-open-venue="${escapeHtml(venue.slug)}"
            >
              ${escapeHtml(venue.name)}
            </a>
          </h3>

          <p class="text-muted small mb-2" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
            ${escapeHtml(venue.tagline)}
          </p>

          <div class="d-flex flex-wrap gap-1 mb-3">
            ${eventBadges}
          </div>
        </div>

        <div class="pt-3 border-top">
          <div class="d-flex justify-content-between align-items-end mb-3">
            <div>
              <span class="d-block text-muted" style="font-size: 0.72rem;">Alquiler jornada completa</span>
              <span class="venue-price-tag">${formatBs(venue.basePriceBs)}</span>
              ${
                venue.hourlyPriceBs > 0
                  ? `<span class="text-muted d-block numeric-font" style="font-size: 0.74rem;">o ${formatBs(
                      venue.hourlyPriceBs
                    )} / hora</span>`
                  : ''
              }
            </div>
            <div class="text-end">
              <span class="badge bg-slate-100 text-dark border px-2 py-1 numeric-font">
                <i class="bi bi-people-fill me-1 text-primary"></i>Hasta ${venue.maxCapacity} inv.
              </span>
              <span class="d-block text-muted mt-1 numeric-font" style="font-size: 0.72rem;">
                ${venue.areaM2} m² &middot; ${venue.altitudeMasl} m.s.n.m.
              </span>
            </div>
          </div>

          <div class="d-flex gap-2">
            <button
              type="button"
              class="btn btn-sm btn-altus-primary flex-grow-1"
              data-open-venue="${escapeHtml(venue.slug)}"
            >
              <i class="bi bi-calendar2-week me-1"></i>Ver detalles y reservar
            </button>
            <button
              type="button"
              class="btn btn-sm btn-outline-dark px-2"
              data-locate-map="${venue.id}"
              title="Ubicar y abrir en el mapa híbrido"
            >
              <i class="bi bi-geo-alt-fill text-danger"></i>
            </button>
            <a
              href="${waLink}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-sm btn-whatsapp-direct px-3"
              title="Consultar directamente por WhatsApp con el propietario"
            >
              <i class="bi bi-whatsapp"></i>
            </a>
          </div>
        </div>
      </div>
    </article>
  `;
}
