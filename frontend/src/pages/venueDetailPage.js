import { store } from '../hooks/useStore.js';
import { renderCalendarWidget } from '../components/calendarWidget.js';
import { renderVenueCard } from '../components/venueCard.js';
import {
  formatBs,
  formatDateSpanish,
  escapeHtml,
  buildFallbackImageSvg
} from '../utils/formatters.js';
import { buildWhatsAppVenueUrl } from '../utils/whatsapp.js';

export function renderVenueDetailPage({
  venue,
  calendarData,
  selectedDate = '',
  galleryFilter = 'todas'
}) {
  if (!venue) return '';

  const user = store.user;
  const fallback = buildFallbackImageSvg(venue.name);

  const allImages = venue.images || [];
  const filteredImages =
    galleryFilter === 'todas'
      ? allImages
      : allImages.filter((img) => img.category === galleryFilter);
  const displayImages = filteredImages.length > 0 ? filteredImages : allImages;

  const mainImg = displayImages[0] || {
    image_url: venue.coverImage,
    caption: venue.name,
    category: 'portada'
  };
  const sideImages = displayImages.slice(1, 5);

  const dist = venue.ratingBreakdown?.distribution || { 5: 1, 4: 0, 3: 0, 2: 0, 1: 0 };
  const totalReviews = Math.max(1, venue.reviewsCount || 1);

  const gmapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${venue.latitude},${venue.longitude}`;
  const osmDirectionsUrl = `https://www.openstreetmap.org/directions?from=&to=${venue.latitude}%2C${venue.longitude}`;

  const waUrl = buildWhatsAppVenueUrl({
    venue,
    date: selectedDate,
    eventType: venue.eventTypes?.[0] || 'Matrimonios',
    guests: Math.min(200, venue.maxCapacity),
    totalPriceBs: venue.basePriceBs
  });

  return `
    <div class="container py-4 animate-view-enter" data-venue-detail-id="${venue.id}">
      <!-- Miga de pan y botón volver -->
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <nav aria-label="breadcrumb">
          <ol class="breadcrumb mb-0 small">
            <li class="breadcrumb-item"><a href="#home" data-nav="home" class="text-decoration-none">Inicio</a></li>
            <li class="breadcrumb-item"><a href="#explore" data-nav="explore" class="text-decoration-none">Salones en ${escapeHtml(
              venue.city
            )}</a></li>
            <li class="breadcrumb-item active" aria-current="page">${escapeHtml(venue.name)}</li>
          </ol>
        </nav>
        <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill px-3" data-nav="explore">
          <i class="bi bi-arrow-left me-1"></i>Volver al explorador
        </button>
      </div>

      <!-- Encabezado Principal del Establecimiento -->
      <div class="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-4">
        <div>
          <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
            <span class="badge bg-dark text-warning rounded-pill px-3 py-1">
              <i class="bi bi-geo-alt-fill me-1"></i>${escapeHtml(venue.city)} &middot; Zona ${escapeHtml(
    venue.zoneName
  )}
            </span>
            <span class="badge bg-secondary-subtle text-secondary-emphasis rounded-pill px-3 py-1">
              ${escapeHtml(venue.architecturalStyle)}
            </span>
            ${
              venue.isDemo
                ? `<span class="badge bg-info-subtle text-info-emphasis rounded-pill px-3 py-1">Establecimiento de Demostración Académica</span>`
                : ''
            }
          </div>
          <h1 class="h2 fw-bold mb-1">${escapeHtml(venue.name)}</h1>
          <p class="text-muted mb-0">
            <i class="bi bi-pin-map me-1 text-danger"></i>${escapeHtml(venue.address)}
            ${venue.referencePoint ? ` &middot; <span class="text-secondary">${escapeHtml(venue.referencePoint)}</span>` : ''}
          </p>
        </div>

        <div class="d-flex flex-wrap align-items-center gap-2">
          <div class="bg-white border rounded-pill px-3 py-2 shadow-xs d-inline-flex align-items-center gap-2">
            <i class="bi bi-star-fill text-warning fs-5"></i>
            <span class="fw-bold fs-5 numeric-font">${venue.rating.toFixed(2)}</span>
            <span class="text-muted small">(${venue.reviewsCount} reseñas)</span>
          </div>
          <button type="button" class="btn btn-altus-primary rounded-pill px-4" id="btnOpenLightboxAll">
            <i class="bi bi-images me-2"></i>Ampliar Galería (${allImages.length} fotos)
          </button>
        </div>
      </div>

      <!-- Filtro de categorías de fotografías (Todas, Interiores, Exteriores, Decoración) -->
      <div class="d-flex flex-wrap gap-2 mb-3" id="galleryCategoryTabs">
        <button type="button" class="btn btn-sm rounded-pill px-3 ${
          galleryFilter === 'todas' ? 'btn-dark' : 'btn-outline-secondary'
        }" data-gallery-cat="todas">
          Todas (${allImages.length})
        </button>
        <button type="button" class="btn btn-sm rounded-pill px-3 ${
          galleryFilter === 'interior' ? 'btn-dark' : 'btn-outline-secondary'
        }" data-gallery-cat="interior">
          <i class="bi bi-Stars me-1"></i>Interiores
        </button>
        <button type="button" class="btn btn-sm rounded-pill px-3 ${
          galleryFilter === 'exterior' ? 'btn-dark' : 'btn-outline-secondary'
        }" data-gallery-cat="exterior">
          <i class="bi bi-tree me-1"></i>Exteriores y Fachada
        </button>
        <button type="button" class="btn btn-sm rounded-pill px-3 ${
          galleryFilter === 'decoracion' ? 'btn-dark' : 'btn-outline-secondary'
        }" data-gallery-cat="decoracion">
          <i class="bi bi-gem me-1"></i>Montaje y Decoración
        </button>
      </div>

      <!-- GALERÍA DE IMÁGENES EN CSS GRID -->
      <div class="venue-gallery-grid mb-5 shadow-sm">
        <div class="venue-gallery-item gallery-main" data-lightbox-idx="0">
          <img
            src="${escapeHtml(mainImg.image_url)}"
            alt="${escapeHtml(mainImg.caption)}"
            onerror="this.onerror=null;this.src='${fallback}';"
          />
          <div class="position-absolute bottom-0 start-0 end-0 p-3 text-white" style="background: linear-gradient(transparent, rgba(0,0,0,0.75));">
            <span class="badge bg-warning text-dark mb-1 text-uppercase" style="font-size: 0.68rem;">${escapeHtml(
              mainImg.category
            )}</span>
            <div class="small fw-semibold">${escapeHtml(mainImg.caption)}</div>
          </div>
        </div>

        ${sideImages
          .map(
            (img, idx) => `
          <div class="venue-gallery-item" data-lightbox-idx="${idx + 1}">
            <img
              src="${escapeHtml(img.image_url)}"
              alt="${escapeHtml(img.caption)}"
              loading="lazy"
              onerror="this.onerror=null;this.src='${fallback}';"
            />
            <div class="position-absolute bottom-0 start-0 end-0 p-2 text-white" style="background: linear-gradient(transparent, rgba(0,0,0,0.7));">
              <span class="small" style="font-size: 0.74rem;">${escapeHtml(img.caption)}</span>
            </div>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="row g-4">
        <!-- COLUMNA IZQUIERDA (DETALLES, SERVICIOS, CALENDARIO, MAPA Y RESEÑAS) -->
        <div class="col-lg-7">
          <!-- Ficha Técnica Rápida -->
          <div class="row g-3 mb-4">
            <div class="col-6 col-sm-3">
              <div class="p-3 bg-white rounded-4 border text-center h-100">
                <i class="bi bi-people-fill text-primary fs-4"></i>
                <div class="fw-bold numeric-font mt-1">${venue.minCapacity} – ${venue.maxCapacity}</div>
                <div class="text-muted" style="font-size: 0.75rem;">Capacidad Invitados</div>
              </div>
            </div>
            <div class="col-6 col-sm-3">
              <div class="p-3 bg-white rounded-4 border text-center h-100">
                <i class="bi bi-aspect-ratio-fill text-warning fs-4"></i>
                <div class="fw-bold numeric-font mt-1">${venue.areaM2} m²</div>
                <div class="text-muted" style="font-size: 0.75rem;">Superficie Total</div>
              </div>
            </div>
            <div class="col-6 col-sm-3">
              <div class="p-3 bg-white rounded-4 border text-center h-100">
                <i class="bi bi-clock-history text-success fs-4"></i>
                <div class="fw-bold mt-1" style="font-size: 0.88rem;">${
                  venue.rentalModality === 'ambos' ? 'Jornada o Horas' : 'Jornada Completa'
                }</div>
                <div class="text-muted" style="font-size: 0.75rem;">Modalidad Alquiler</div>
              </div>
            </div>
            <div class="col-6 col-sm-3">
              <div class="p-3 bg-white rounded-4 border text-center h-100">
                <i class="bi bi-compass-fill text-danger fs-4"></i>
                <div class="fw-bold numeric-font mt-1">${venue.altitudeMasl} m</div>
                <div class="text-muted" style="font-size: 0.75rem;">Altitud (${escapeHtml(venue.city)})</div>
              </div>
            </div>
          </div>

          <!-- Descripción Detallada y Tipos de Evento -->
          <section class="bg-white p-4 rounded-4 border shadow-xs mb-4">
            <h2 class="h5 fw-bold mb-3">Sobre este establecimiento</h2>
            <p class="text-slate-700 mb-3">${escapeHtml(venue.description)}</p>

            <h3 class="h6 fw-bold mb-2">Eventos ideales en este salón:</h3>
            <div class="d-flex flex-wrap gap-2 mb-3">
              ${(venue.eventTypes || [])
                .map(
                  (ev) =>
                    `<span class="badge bg-warning-subtle text-dark border border-warning px-3 py-2"><i class="bi bi-check2-circle me-1"></i>${escapeHtml(
                      ev
                    )}</span>`
                )
                .join('')}
            </div>

            ${
              (venue.highlights || []).length
                ? `
              <h3 class="h6 fw-bold mb-2">Características destacadas:</h3>
              <div class="row g-2">
                ${venue.highlights
                  .map(
                    (h) => `
                  <div class="col-sm-6">
                    <div class="d-flex align-items-center gap-2 small fw-semibold text-dark">
                      <i class="bi bi-patch-check-fill text-success"></i>
                      <span>${escapeHtml(h)}</span>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
                : ''
            }
          </section>

          <!-- Servicios Incluidos y Equipamiento -->
          <section class="bg-white p-4 rounded-4 border shadow-xs mb-4">
            <h2 class="h5 fw-bold mb-3">
              <i class="bi bi-stars text-warning me-2"></i>Servicios e Instalaciones Incluidas
            </h2>
            <div class="row g-3">
              ${(venue.amenities || [])
                .map(
                  (a) => `
                <div class="col-sm-6">
                  <div class="d-flex align-items-center gap-3 p-2 rounded-3 bg-light border">
                    <span class="d-inline-flex align-items-center justify-content-center rounded-3 bg-white shadow-xs text-primary" style="width: 38px; height: 38px;">
                      <i class="bi ${escapeHtml(a.icon_class || 'bi-check2-circle')} fs-5"></i>
                    </span>
                    <div>
                      <div class="fw-semibold small text-dark">${escapeHtml(a.name)}</div>
                      <span class="text-success" style="font-size: 0.7rem;"><i class="bi bi-check-lg"></i> Incluido en tarifa</span>
                    </div>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>

            <div class="row g-3 mt-3 pt-3 border-top">
              <div class="col-md-6">
                <div class="small">
                  <strong class="d-block text-dark mb-1"><i class="bi bi-shield-exclamation text-warning me-1"></i>Reglas y Normativa del Salón:</strong>
                  <span class="text-muted">${escapeHtml(venue.rules)}</span>
                </div>
              </div>
              <div class="col-md-6">
                <div class="small">
                  <strong class="d-block text-dark mb-1"><i class="bi bi-cash-stack text-success me-1"></i>Condiciones de Alquiler y Pago:</strong>
                  <span class="text-muted">${escapeHtml(venue.paymentConditions)}</span>
                </div>
              </div>
            </div>
          </section>

          <!-- D. SISTEMA DE DISPONIBILIDAD Y CALENDARIO INTERACTIVO EN VIVO -->
          <section class="mb-4" id="detailCalendarSection">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h2 class="h5 fw-bold mb-0">
                <i class="bi bi-calendar3 text-primary me-2"></i>Calendario de Disponibilidad Actualizado
              </h2>
              <span class="small text-muted">Haz clic en un día <strong>Disponible</strong> para seleccionarlo</span>
            </div>
            <div id="venueDetailCalendarMount">
              ${renderCalendarWidget({
                calendarData,
                selectedDate,
                ownerMode: false
              })}
            </div>
          </section>

          <!-- UBICACIÓN EN MAPA HÍBRIDO GOOGLE MAPS + STREET VIEW -->
          <section class="bg-white p-4 rounded-4 border shadow-xs mb-4">
            <div class="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-2 mb-3">
              <div>
                <h2 class="h5 fw-bold mb-1">
                  <i class="bi bi-geo-alt-fill text-danger me-2"></i>Ubicación Satelital Híbrida (Google Maps)
                </h2>
                <p class="small text-muted mb-0">
                  ${escapeHtml(venue.address)} &middot; Zona ${escapeHtml(venue.zoneName)}, ${escapeHtml(venue.city)} (${venue.altitudeMasl} m.s.n.m.)
                </p>
              </div>
              <div class="d-flex flex-wrap gap-2">
                <a
                  href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${venue.latitude},${venue.longitude}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-sm btn-dark rounded-pill"
                >
                  <i class="bi bi-person-standing me-1 text-warning"></i>Street View 360°
                </a>
                <a href="${gmapsDirectionsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-primary rounded-pill">
                  <i class="bi bi-sign-turn-right-fill me-1"></i>Cómo llegar (Google Maps)
                </a>
                <a href="${osmDirectionsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-secondary rounded-pill">
                  Ruta OSM
                </a>
              </div>
            </div>
            <div id="venueDetailLeafletMap" class="leaflet-map-container" style="height: 410px;"></div>
          </section>

          <!-- G. SISTEMA DE RESEÑAS Y DISTRIBUCIÓN DE CALIFICACIONES -->
          <section class="bg-white p-4 rounded-4 border shadow-xs mb-4" id="venueReviewsSection">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
              <div>
                <h2 class="h5 fw-bold mb-1">
                  <i class="bi bi-chat-square-quote-fill text-warning me-2"></i>Calificaciones y Reseñas de Usuarios
                </h2>
                <p class="small text-muted mb-0">
                  Puntuación general y distribución de opiniones para este establecimiento.
                </p>
              </div>
              <div class="d-flex align-items-center gap-2">
                <span class="display-6 fw-bold text-dark numeric-font">${venue.rating.toFixed(2)}</span>
                <div>
                  <div class="text-warning">
                    <i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i>
                  </div>
                  <div class="small text-muted numeric-font">${venue.reviewsCount} reseñas registradas</div>
                </div>
              </div>
            </div>

            <!-- Barras de distribución de calificaciones (5 a 1 estrellas) + Sub-métricas -->
            <div class="row g-4 align-items-center mb-4 p-3 rounded-4 bg-light border">
              <div class="col-md-6">
                ${[5, 4, 3, 2, 1]
                  .map((star) => {
                    const count = dist[star] || 0;
                    const pct = Math.round((count / totalReviews) * 100);
                    return `
                    <div class="d-flex align-items-center gap-2 small mb-1 numeric-font">
                      <span class="fw-bold" style="width: 38px;">${star} ★</span>
                      <div class="progress flex-grow-1" style="height: 8px;">
                        <div class="progress-bar bg-warning" role="progressbar" style="width: ${pct}%"></div>
                      </div>
                      <span class="text-muted" style="width: 34px; text-align: right;">${count}</span>
                    </div>
                  `;
                  })
                  .join('')}
              </div>
              <div class="col-md-6">
                <div class="row g-2 text-center">
                  <div class="col-6">
                    <div class="p-2 bg-white rounded-3 border">
                      <div class="fw-bold numeric-font">${venue.ratingBreakdown?.cleanliness || '4.9'} / 5</div>
                      <div class="text-muted" style="font-size: 0.72rem;">Limpieza e Higiene</div>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="p-2 bg-white rounded-3 border">
                      <div class="fw-bold numeric-font">${venue.ratingBreakdown?.service || '4.9'} / 5</div>
                      <div class="text-muted" style="font-size: 0.72rem;">Atención del Propietario</div>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="p-2 bg-white rounded-3 border">
                      <div class="fw-bold numeric-font">${venue.ratingBreakdown?.acoustics || '4.8'} / 5</div>
                      <div class="text-muted" style="font-size: 0.72rem;">Acústica e Iluminación</div>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="p-2 bg-white rounded-3 border">
                      <div class="fw-bold numeric-font">${venue.ratingBreakdown?.value || '4.9'} / 5</div>
                      <div class="text-muted" style="font-size: 0.72rem;">Relación Calidad / Precio</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Lista de reseñas -->
            <div class="d-grid gap-3 mb-4" id="reviewsListContainer">
              ${(venue.reviews || [])
                .map(
                  (r) => `
                <div class="p-3 rounded-4 border bg-white">
                  <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div>
                      <span class="fw-bold text-dark">${escapeHtml(r.authorName)}</span>
                      <span class="text-muted small ms-1">(${escapeHtml(r.authorCity || 'La Paz')})</span>
                      <div class="d-flex flex-wrap gap-1 mt-1">
                        <span class="badge bg-light text-dark border" style="font-size: 0.68rem;">
                          Evento: ${escapeHtml(r.eventTypeAttended)}
                        </span>
                        ${
                          r.isDemo
                            ? `<span class="badge bg-secondary-subtle text-secondary-emphasis" style="font-size: 0.68rem;">Opinión de Demostración</span>`
                            : `<span class="badge bg-success-subtle text-success-emphasis" style="font-size: 0.68rem;"><i class="bi bi-patch-check-fill me-1"></i>Reseña de Usuario Registrado</span>`
                        }
                      </div>
                    </div>
                    <div class="text-warning numeric-font fw-bold">
                      ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
                    </div>
                  </div>
                  <h4 class="h6 fw-bold mb-1">${escapeHtml(r.title)}</h4>
                  <p class="small text-slate-700 mb-0">${escapeHtml(r.comment)}</p>
                </div>
              `
                )
                .join('')}
            </div>

            <!-- Formulario para publicar una reseña -->
            <div class="p-3 p-md-4 rounded-4 bg-light border">
              <h3 class="h6 fw-bold mb-2">
                <i class="bi bi-pencil-square me-1 text-primary"></i>Publicar una Reseña sobre este Salón
              </h3>
              ${
                user
                  ? `
                <form id="formCreateReview" novalidate>
                  <div class="row g-2 mb-2">
                    <div class="col-md-4">
                      <label class="form-label small fw-bold" for="revRating">Calificación *</label>
                      <select id="revRating" class="form-select form-select-sm numeric-font" required>
                        <option value="5" selected>5 ★★★★★ — Excelente</option>
                        <option value="4">4 ★★★★☆ — Muy bueno</option>
                        <option value="3">3 ★★★☆☆ — Bueno</option>
                        <option value="2">2 ★★☆☆☆ — Regular</option>
                        <option value="1">1 ★☆☆☆☆ — Deficiente</option>
                      </select>
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-bold" for="revEventType">Tipo de Evento Realizado</label>
                      <select id="revEventType" class="form-select form-select-sm">
                        ${(venue.eventTypes || ['Matrimonios', 'Cumpleaños', 'Quince años'])
                          .map((ev) => `<option value="${escapeHtml(ev)}">${escapeHtml(ev)}</option>`)
                          .join('')}
                      </select>
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-bold" for="revTitle">Título de tu opinión *</label>
                      <input type="text" id="revTitle" class="form-control form-control-sm" placeholder="Ej. Excelente atención y sonido" required />
                    </div>
                  </div>
                  <div class="mb-2">
                    <label class="form-label small fw-bold" for="revComment">Tu reseña detallada *</label>
                    <textarea id="revComment" class="form-control form-control-sm" rows="3" placeholder="Comparte tu experiencia con las instalaciones, limpieza y coordinación con el propietario..." required></textarea>
                  </div>
                  <button type="submit" class="btn btn-sm btn-altus-primary px-4">
                    <i class="bi bi-send-check me-1"></i>Publicar Reseña
                  </button>
                </form>
              `
                  : `
                <p class="small text-muted mb-2">
                  Inicia sesión con tu cuenta de cliente (o usa el botón de Cliente Demo en 1 clic) para calificar este establecimiento.
                </p>
                <button type="button" class="btn btn-sm btn-altus-primary" id="btnLoginForReview">
                  <i class="bi bi-person-check me-1"></i>Iniciar sesión para opinar
                </button>
              `
              }
            </div>
          </section>
        </div>

        <!-- COLUMNA DERECHA (SISTEMA DE RESERVAS + CONTACTO DIRECTO CON PROPIETARIO) -->
        <div class="col-lg-5">
          <div class="sticky-top" style="top: 86px; z-index: 10;">
            <!-- E. TARJETA INTERACTIVA DE SOLICITUD DE RESERVA -->
            <div class="bg-white p-4 rounded-4 border shadow-md mb-4">
              <div class="d-flex justify-content-between align-items-baseline pb-3 mb-3 border-bottom">
                <div>
                  <span class="text-muted small d-block">Tarifa Jornada Completa</span>
                  <span class="h3 fw-bold text-dark numeric-font mb-0" id="bookingDisplayPrice">${formatBs(
                    venue.basePriceBs
                  )}</span>
                  ${
                    venue.hourlyPriceBs > 0
                      ? `<span class="text-muted small d-block numeric-font">o ${formatBs(
                          venue.hourlyPriceBs
                        )} / hora (mín. ${venue.minHours}h)</span>`
                      : ''
                  }
                </div>
                <span class="badge bg-success-subtle text-success-emphasis px-3 py-2">
                  <i class="bi bi-shield-check me-1"></i>Reserva Sin Comisión
                </span>
              </div>

              <form id="formCreateBooking" novalidate>
                <div class="row g-2 mb-3">
                  <!-- Fecha seleccionada (vinculada con el calendario interactivo) -->
                  <div class="col-6">
                    <label class="form-label small fw-bold" for="bkEventDate">
                      <i class="bi bi-calendar-check text-primary me-1"></i>Fecha del Evento *
                    </label>
                    <input
                      type="date"
                      id="bkEventDate"
                      class="form-control form-control-sm numeric-font fw-bold"
                      value="${escapeHtml(selectedDate)}"
                      required
                    />
                  </div>

                  <!-- Modalidad de Alquiler -->
                  <div class="col-6">
                    <label class="form-label small fw-bold" for="bkRentalType">Modalidad *</label>
                    <select id="bkRentalType" class="form-select form-select-sm">
                      <option value="jornada_completa" selected>Jornada Completa (${formatBs(
                        venue.basePriceBs
                      )})</option>
                      ${
                        venue.hourlyPriceBs > 0
                          ? `<option value="por_horas">Por Horas (${formatBs(venue.hourlyPriceBs)}/h)</option>`
                          : ''
                      }
                    </select>
                  </div>

                  <!-- Cantidad de horas (solo si elige por horas) -->
                  <div class="col-12 d-none" id="bkHoursGroup">
                    <label class="form-label small fw-bold" for="bkHoursBooked">
                      Cantidad de horas a alquilar (mín. ${venue.minHours}h)
                    </label>
                    <input
                      type="number"
                      id="bkHoursBooked"
                      class="form-control form-control-sm numeric-font"
                      min="${venue.minHours}"
                      max="14"
                      value="${Math.max(5, venue.minHours)}"
                    />
                  </div>

                  <!-- Turno / Horario -->
                  <div class="col-6">
                    <label class="form-label small fw-bold" for="bkScheduleSlot">Turno *</label>
                    <select id="bkScheduleSlot" class="form-select form-select-sm">
                      <option value="completo" selected>Jornada Completa</option>
                      <option value="manana">Turno Mañana (09:00 - 14:00)</option>
                      <option value="tarde">Turno Tarde (14:30 - 19:30)</option>
                      <option value="noche">Turno Noche (19:00 - 02:00)</option>
                    </select>
                  </div>

                  <!-- Cantidad de Invitados -->
                  <div class="col-6">
                    <label class="form-label small fw-bold" for="bkGuestCount">
                      N° Invitados (máx. ${venue.maxCapacity}) *
                    </label>
                    <input
                      type="number"
                      id="bkGuestCount"
                      class="form-control form-control-sm numeric-font"
                      min="10"
                      max="${venue.maxCapacity}"
                      value="${Math.min(180, venue.maxCapacity)}"
                      required
                    />
                  </div>

                  <div class="col-6">
                    <label class="form-label small fw-bold" for="bkStartTime">Hora Inicio</label>
                    <input type="time" id="bkStartTime" class="form-control form-control-sm numeric-font" value="18:00" />
                  </div>

                  <div class="col-6">
                    <label class="form-label small fw-bold" for="bkEndTime">Hora Fin</label>
                    <input type="time" id="bkEndTime" class="form-control form-control-sm numeric-font" value="02:00" />
                  </div>

                  <!-- Tipo de Evento -->
                  <div class="col-12">
                    <label class="form-label small fw-bold" for="bkEventType">Tipo de Acontecimiento *</label>
                    <select id="bkEventType" class="form-select form-select-sm">
                      ${(venue.eventTypes || ['Matrimonios', 'Cumpleaños', 'Quince años'])
                        .map((ev) => `<option value="${escapeHtml(ev)}">${escapeHtml(ev)}</option>`)
                        .join('')}
                      <option value="Otro acontecimiento social">Otro acontecimiento social</option>
                    </select>
                  </div>

                  <!-- Datos de contacto del interesado -->
                  <div class="col-12 pt-2 border-top mt-2">
                    <div class="small fw-bold text-dark mb-1">Tus datos de contacto para el propietario:</div>
                  </div>

                  <div class="col-12">
                    <input
                      type="text"
                      id="bkClientName"
                      class="form-control form-control-sm"
                      placeholder="Nombre completo del solicitante *"
                      value="${escapeHtml(user?.fullName || '')}"
                      required
                    />
                  </div>
                  <div class="col-6">
                    <input
                      type="tel"
                      id="bkClientPhone"
                      class="form-control form-control-sm"
                      placeholder="Teléfono / WhatsApp *"
                      value="${escapeHtml(user?.phone || '+591 70040030')}"
                      required
                    />
                  </div>
                  <div class="col-6">
                    <input
                      type="email"
                      id="bkClientEmail"
                      class="form-control form-control-sm"
                      placeholder="Correo electrónico *"
                      value="${escapeHtml(user?.email || '')}"
                      required
                    />
                  </div>

                  <div class="col-12">
                    <textarea
                      id="bkSpecialRequests"
                      class="form-control form-control-sm"
                      rows="2"
                      placeholder="Requerimientos especiales, visita previa o dudas sobre el paquete..."
                    ></textarea>
                  </div>
                </div>

                <!-- Resumen de costo estimado -->
                <div class="p-3 rounded-3 bg-light border mb-3">
                  <div class="d-flex justify-content-between small mb-1">
                    <span class="text-muted">Fecha seleccionada:</span>
                    <strong id="bkSummaryDate" class="numeric-font">${
                      selectedDate ? formatDateSpanish(selectedDate) : 'Selecciona en el calendario'
                    }</strong>
                  </div>
                  <div class="d-flex justify-content-between small mb-1">
                    <span class="text-muted">Coordinación económica:</span>
                    <span class="text-success fw-semibold">Directa con propietario (Bs.)</span>
                  </div>
                  <div class="d-flex justify-content-between align-items-center pt-2 border-top mt-1">
                    <span class="fw-bold text-dark">Total Estimado:</span>
                    <span class="h5 fw-bold text-dark mb-0 numeric-font" id="bkSummaryTotal">${formatBs(
                      venue.basePriceBs
                    )}</span>
                  </div>
                </div>

                <div class="d-grid gap-2">
                  <button type="submit" class="btn btn-altus-gold py-2">
                    <i class="bi bi-calendar2-check-fill me-2"></i>Enviar Solicitud de Reserva
                  </button>
                  <a
                    href="${waUrl}"
                    target="_blank"
                    rel="noopener noreferrer"
                    id="btnDynamicWhatsAppDetail"
                    class="btn btn-whatsapp-direct py-2 text-center text-decoration-none"
                  >
                    <i class="bi bi-whatsapp me-2"></i>Coordinar por WhatsApp con el Propietario
                  </a>
                </div>
              </form>
            </div>

            <!-- F. TARJETA DE INFORMACIÓN Y CONTACTO DEL PROPIETARIO -->
            <div class="bg-white p-4 rounded-4 border shadow-xs">
              <div class="d-flex align-items-center gap-3 mb-3">
                <div class="brand-icon-box rounded-circle" style="width: 52px; height: 52px;">
                  <i class="bi bi-building-check"></i>
                </div>
                <div>
                  <span class="badge bg-success-subtle text-success-emphasis mb-1" style="font-size: 0.68rem;">
                    <i class="bi bi-patch-check-fill me-1"></i>Propietario Verificado
                  </span>
                  <h3 class="h6 fw-bold mb-0">${escapeHtml(venue.owner.businessName)}</h3>
                  <div class="small text-muted">Representante: ${escapeHtml(venue.owner.fullName)}</div>
                </div>
              </div>

              <p class="small text-muted mb-3">${escapeHtml(venue.owner.bio)}</p>

              <div class="p-3 rounded-3 bg-light border small mb-3">
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-muted"><i class="bi bi-telephone-fill text-primary me-1"></i>Teléfono Demo:</span>
                  <strong class="numeric-font">+${escapeHtml(venue.owner.whatsappPhone)}</strong>
                </div>
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-muted"><i class="bi bi-lightning-fill text-warning me-1"></i>Tasa de respuesta:</span>
                  <strong class="numeric-font">${venue.owner.responseRate}% (${escapeHtml(
    venue.owner.responseTimeLabel
  )})</strong>
                </div>
                <div class="text-muted mt-1">
                  <i class="bi bi-geo-alt-fill text-danger me-1"></i>Oficina: ${escapeHtml(venue.owner.officeAddress)}
                </div>
              </div>

              <!-- Sistema de Mensajería Interna Directa -->
              <form id="formDirectMessageOwner">
                <label class="form-label small fw-bold" for="msgDirectContent">
                  <i class="bi bi-chat-dots-fill text-primary me-1"></i>Enviar consulta interna al propietario
                </label>
                <div class="input-group input-group-sm">
                  <input
                    type="text"
                    id="msgDirectContent"
                    class="form-control"
                    placeholder="Escribe tu consulta sobre horarios, visitas o servicios..."
                    required
                  />
                  <button class="btn btn-altus-primary" type="submit">
                    <i class="bi bi-send-fill me-1"></i>Enviar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <!-- ESTABLECIMIENTOS CERCANOS EN LA MISMA CIUDAD -->
      ${
        (venue.nearbyVenues || []).length > 0
          ? `
        <section class="mt-5 pt-4 border-top">
          <h2 class="h4 fw-bold mb-3">Otros salones recomendados en ${escapeHtml(venue.city)}</h2>
          <div class="row g-4">
            ${venue.nearbyVenues
              .slice(0, 3)
              .map((nv) => `<div class="col-12 col-md-4">${renderVenueCard(nv, selectedDate)}</div>`)
              .join('')}
          </div>
        </section>
      `
          : ''
      }
    </div>
  `;
}
