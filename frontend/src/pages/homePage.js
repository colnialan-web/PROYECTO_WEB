import { store } from '../hooks/useStore.js';
import { renderVenueCard } from '../components/venueCard.js';
import { formatBs, escapeHtml } from '../utils/formatters.js';
import { calcularEstadisticasMercado } from '../utils/analytics.js';

const EVENT_CATEGORIES = [
  { name: 'Matrimonios', icon: 'bi-heart-fill', desc: 'Jardines, casonas y salones de gala' },
  { name: 'Quince años', icon: 'bi-stars', desc: 'Pistas LED, cholets y salones reales' },
  { name: 'Cumpleaños', icon: 'bi-cake2-fill', desc: 'Terrazas, quintas y espacios familiares' },
  { name: 'Graduaciones', icon: 'bi-mortarboard-fill', desc: 'Colaciones UMSA, colegios y cenas' },
  { name: 'Bautizos', icon: 'bi-sun-fill', desc: 'Jardines soleados en Zona Sur y El Alto' },
  { name: 'Eventos empresariales', icon: 'bi-briefcase-fill', desc: 'Congresos, conferencias y aniversarios' },
  { name: 'Fiestas familiares', icon: 'bi-people-fill', desc: 'Recepciones sociales de todo aforo' }
];

export function renderHomePage(allVenues = []) {
  const featuredVenues = allVenues.filter((v) => v.isFeatured).slice(0, 6);
  const popularVenues = allVenues.filter((v) => v.isPopular).slice(0, 6);

  const laPazVenues = allVenues.filter((v) => v.city === 'La Paz');
  const elAltoVenues = allVenues.filter((v) => v.city === 'El Alto');
  const statsLaPaz = calcularEstadisticasMercado(laPazVenues);
  const statsElAlto = calcularEstadisticasMercado(elAltoVenues);

  const tomorrowDate = new Date(Date.now() + 86400000 * 10).toISOString().slice(0, 10);

  // Los 5 pins exactos sobre el Cholet fotorrealista como en la imagen de referencia
  const v0 = elAltoVenues[0] || allVenues[0];
  const v1 = elAltoVenues[1] || allVenues[1] || v0;
  const v2 = elAltoVenues[2] || allVenues[2] || v0;
  const v3 = laPazVenues[0] || allVenues[3] || v0;
  const v4 = laPazVenues[1] || allVenues[4] || v0;

  const choletPins = [
    {
      title: 'CHOLET EL REY',
      subtitle: v0 ? `${formatBs(v0.basePriceBs)} · $2.4M` : 'Bs. 8.900 · $2.4M',
      top: '21%',
      left: '16%',
      showDroplet: false,
      venue: v0
    },
    {
      title: 'CHOLET EL REY',
      subtitle: v1 ? `${formatBs(v1.basePriceBs)} · $2.4M` : 'Bs. 9.500 · $2.4M',
      top: '44%',
      left: '41%',
      showDroplet: true,
      venue: v1
    },
    {
      title: 'CHOLET CÓNDOR',
      subtitle: v2 ? `${formatBs(v2.basePriceBs)} · $1.8M` : 'Bs. 7.800 · $1.8M',
      top: '62%',
      left: '26%',
      showDroplet: true,
      venue: v2
    },
    {
      title: 'CHOLET IMPERIAL',
      subtitle: v3 ? `${formatBs(v3.basePriceBs)} · $4.2M` : 'Bs. 11.200 · $4.2M',
      top: '66%',
      left: '74%',
      showDroplet: true,
      venue: v3
    },
    {
      title: 'TORRE DEL SOL',
      subtitle: v4 ? `${formatBs(v4.basePriceBs)} · $3.0M` : 'Bs. 6.800 · $3.0M',
      top: '80%',
      left: '46%',
      showDroplet: true,
      venue: v4
    }
  ];

  return `
    <div class="animate-view-enter">
      <!-- 6. HERO PANORÁMICO IDÉNTICO EN ESTILO A LA IMAGEN DE REFERENCIA -->
      <section class="ref-hero-master-stage">
        <div class="container-fluid px-3 px-xl-5 h-100">
          <div class="ref-hero-grid">
            <!-- PANEL VERTICAL IZQUIERDO DE CRISTAL ESMERILADO (DE ARRIBA A ABAJO) -->
            <div class="ref-left-glass-card">
              <div class="ref-brand-top-serif">
                CHOLETS PRECIOSOS
              </div>

              <div class="ref-editorial-middle">
                <div class="ref-step-header">
                  <span class="ref-step-num">01</span>
                  <span class="ref-step-slash">/</span>
                  <span class="ref-step-caption">DESCUBRE CHOLETS</span>
                </div>

                <!-- Titular Serif Monumental que sobresale sutilmente del borde derecho del cristal -->
                <h1 class="ref-monumental-heading">
                  EDIFICIOS<br />PRECIOSOS
                </h1>

                <p class="ref-editorial-paragraph">
                  La imponente arquitectura Neo-Andina en el corazón de Bolivia. Descubre los Cholets y salones más emblemáticos de La Paz y El Alto, con fachadas vibrantes y de lujo.
                </p>

                <div class="ref-price-block">
                  <span class="ref-price-caption">PRECIOS DESDE</span>
                  <div class="ref-price-amount">
                    Bs. 3.600 &ndash; Bs. 18.500 <span class="ref-price-usd">($1.2M &ndash; $18M USD)</span>
                  </div>
                </div>

                <div class="mt-3 pt-1">
                  <button
                    type="button"
                    class="ref-video-pill-btn"
                    id="btnPlayVirtualTour"
                  >
                    <span class="ref-video-play-circle">
                      <i class="bi bi-play-fill"></i>
                    </span>
                    <span>REPRODUCIR VIDEO</span>
                  </button>
                </div>
              </div>

              <!-- Métricas inferiores +120 / 18 / Valor -->
              <div class="ref-bottom-metrics">
                <div class="ref-metric-col">
                  <div class="ref-metric-serif">+120</div>
                  <div class="ref-metric-label">Cholets de lujo</div>
                </div>
                <div class="ref-metric-col">
                  <div class="ref-metric-serif">18</div>
                  <div class="ref-metric-label">Zonas</div>
                </div>
                <div class="ref-metric-col">
                  <div class="ref-metric-serif">Valor</div>
                  <div class="ref-metric-label">Inestimable</div>
                </div>
              </div>
            </div>

            <!-- COLUMNA DERECHA: BARRA "EXPLORA CHOLETS" + EDIFICIO CHOLET 3D CON PINS FLOTANTES -->
            <div class="ref-right-showcase-area">
              <div class="ref-cholet-composition-box">
                <!-- Barra traslúcida "EXPLORA CHOLETS" detrás de la cumbrera del Cholet -->
                <form id="heroSearchForm" class="ref-search-bar-wrapper">
                  <div class="ref-explore-input-pill">
                    <input
                      type="text"
                      id="heroQuickKeyword"
                      class="ref-explore-input"
                      placeholder="EXPLORA CHOLETS..."
                      value="${escapeHtml(store.filters.search || '')}"
                    />
                    <button type="submit" class="ref-explore-search-btn" aria-label="Buscar salones">
                      <i class="bi bi-search"></i>
                    </button>
                  </div>

                  <!-- Tarjeta esmerilada y recorte 3D fotorrealista del Cholet que sobresale por encima de EXPLORA CHOLETS -->
                  <div class="ref-cholet-glass-pedestal">
                    <div class="ref-cholet-3d-figure">
                      <img
                        src="/public/assets/cholet-cutout.png"
                        alt="Cholet Neo-Andino de Lujo en El Alto y La Paz"
                        class="ref-cholet-cutout-img"
                      />

                      <!-- 5 Pins de Precio Interactivos sobre la fachada del Cholet -->
                      ${choletPins
                        .map(
                          (pin, idx) => `
                          <button
                            type="button"
                            class="neo-building-hotspot ref-pin-hotspot ${idx === 1 ? 'active' : ''}"
                            style="top: ${pin.top}; left: ${pin.left};"
                            data-hotspot-slug="${escapeHtml(pin.venue?.slug || '')}"
                            data-hotspot-name="${escapeHtml(pin.venue?.name || pin.title)}"
                            data-hotspot-zone="${escapeHtml(pin.venue?.city || 'El Alto')} &middot; ${escapeHtml(
                            pin.venue?.zoneName || 'Villa Adela'
                          )}"
                            data-hotspot-price="${escapeHtml(
                              pin.venue ? formatBs(pin.venue.basePriceBs) : 'Bs. 9.500'
                            )}"
                            data-hotspot-cap="Hasta ${pin.venue?.maxCapacity || 650} invitados"
                          >
                            ${
                              pin.showDroplet
                                ? `
                              <span class="ref-pin-droplet">
                                <i class="bi bi-geo-alt-fill"></i>
                              </span>
                            `
                                : ''
                            }
                            <span class="ref-pin-label-box">
                              <span class="ref-pin-name">${escapeHtml(pin.title)}</span>
                              <span class="ref-pin-price numeric-font">${escapeHtml(pin.subtitle)}</span>
                            </span>
                          </button>
                        `
                        )
                        .join('')}
                    </div>

                    <!-- Barra flotante inferior para entrar en 1 clic al salón seleccionado + filtros compactos -->
                    <div class="ref-cholet-bottom-bar" id="heroHotspotPreviewBar">
                      <div class="text-truncate">
                        <span class="badge bg-warning text-dark me-2" id="hotspotPreviewCity">
                          ${escapeHtml(v1?.city || 'El Alto')} &middot; ${escapeHtml(v1?.zoneName || 'Ciudad Satélite')}
                        </span>
                        <strong class="text-white small" id="hotspotPreviewName">
                          ${escapeHtml(v1?.name || 'Palacio Real Cholet Alteño')}
                        </strong>
                        <span class="text-white-50 small ms-1 numeric-font d-none d-sm-inline" id="hotspotPreviewCap">
                          (Hasta ${v1?.maxCapacity || 650} inv.)
                        </span>
                      </div>
                      <div class="d-flex align-items-center gap-2">
                        <span class="fw-bold text-warning small numeric-font" id="hotspotPreviewPrice">
                          ${formatBs(v1?.basePriceBs || 9500)}
                        </span>
                        <button
                          type="button"
                          class="btn btn-sm btn-warning fw-bold rounded-pill px-3 py-1"
                          style="font-size: 0.74rem;"
                          id="btnOpenHotspotVenue"
                          data-open-venue="${escapeHtml(v1?.slug || '')}"
                        >
                          Reservar <i class="bi bi-arrow-right ms-1"></i>
                        </button>
                      </div>
                    </div>

                    <!-- Selectores compactos de Ciudad, Evento, Fecha e Invitados -->
                    <div class="ref-compact-filters-strip mt-2">
                      <select id="heroCity" class="ref-mini-select" aria-label="Ciudad">
                        <option value="">La Paz y El Alto</option>
                        <option value="La Paz" ${store.filters.city === 'La Paz' ? 'selected' : ''}>La Paz</option>
                        <option value="El Alto" ${store.filters.city === 'El Alto' ? 'selected' : ''}>El Alto</option>
                      </select>

                      <select id="heroEventType" class="ref-mini-select" aria-label="Tipo de Evento">
                        <option value="todos">Tipo de Evento</option>
                        ${EVENT_CATEGORIES.map(
                          (c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`
                        ).join('')}
                      </select>

                      <input
                        type="date"
                        id="heroDate"
                        class="ref-mini-select numeric-font"
                        aria-label="Fecha del Evento"
                        value="${escapeHtml(store.filters.date || tomorrowDate)}"
                      />

                      <input
                        type="number"
                        id="heroGuests"
                        class="ref-mini-select numeric-font"
                        min="10"
                        max="1000"
                        step="10"
                        placeholder="Invitados"
                        aria-label="Cantidad de invitados"
                        value="${escapeHtml(store.filters.guests || '')}"
                      />
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 12. CATEGORÍAS DE EVENTOS (ESTILO CRISTAL NOCTURNO) -->
      <section class="py-5">
        <div class="container">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
            <div>
              <span class="text-uppercase fw-bold text-warning small" style="letter-spacing: 0.14em;">
                02 / CELEBRACIONES DE GALA Y CULTURA
              </span>
              <h2 class="neo-section-serif-heading mb-0">Encuentra el Cholet o Salón según tu evento</h2>
            </div>
            <button type="button" class="btn btn-link text-warning fw-bold text-decoration-none p-0 mt-2 mt-md-0" data-nav="explore">
              Explorar catálogo completo (${allVenues.length} salones) <i class="bi bi-arrow-right"></i>
            </button>
          </div>

          <div class="row g-3">
            ${EVENT_CATEGORIES.map(
              (cat) => `
              <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                <div class="category-card-pill" data-filter-category="${escapeHtml(cat.name)}">
                  <span class="category-icon-circle">
                    <i class="bi ${cat.icon}"></i>
                  </span>
                  <div>
                    <div class="fw-bold text-white heading-font">${escapeHtml(cat.name)}</div>
                    <div class="text-white-50" style="font-size: 0.76rem;">${escapeHtml(cat.desc)}</div>
                  </div>
                </div>
              </div>
            `
            ).join('')}
            <div class="col-12 col-sm-6 col-md-4 col-lg-3">
              <div class="category-card-pill" data-nav="explore-map">
                <span class="category-icon-circle bg-warning text-dark">
                  <i class="bi bi-layers-half"></i>
                </span>
                <div>
                  <div class="fw-bold text-white heading-font">Mapa Híbrido de Precios</div>
                  <div class="text-white-50" style="font-size: 0.76rem;">Satélite + Calles + Mi Teleférico</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 11. SECCIÓN DE SALONES DESTACADOS -->
      <section class="py-4">
        <div class="container">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
            <div>
              <span class="badge bg-warning text-dark mb-2" style="letter-spacing: 0.08em;">03 / COLECCIÓN EXCLUSIVA</span>
              <h2 class="neo-section-serif-heading mb-1">Cholets y Salones Destacados en La Paz y El Alto</h2>
              <p class="text-white-50 mb-0">Arquitectura Neo-Andina de lujo, jardines climatizados y salones imperiales con disponibilidad en vivo.</p>
            </div>
            <div class="d-flex gap-2 mt-3 mt-md-0">
              <button type="button" class="btn btn-sm btn-outline-light rounded-pill px-3" data-quick-city="La Paz">
                <i class="bi bi-geo-alt text-warning me-1"></i>Ver La Paz
              </button>
              <button type="button" class="btn btn-sm btn-outline-light rounded-pill px-3" data-quick-city="El Alto">
                <i class="bi bi-geo-alt text-info me-1"></i>Ver El Alto
              </button>
            </div>
          </div>

          <div class="row g-4">
            ${featuredVenues.map((v) => `<div class="col-12 col-md-6 col-lg-4">${renderVenueCard(v)}</div>`).join('')}
          </div>
        </div>
      </section>

      <!-- PANEL DE ANÁLISIS ESTADÍSTICO DE MERCADO (Integración de algoritmos de progra1/vectores.py) -->
      <section class="py-5">
        <div class="container">
          <div class="p-4 p-lg-5 rounded-4 text-white shadow-lg neo-market-analytics-banner">
            <div class="row align-items-center g-4">
              <div class="col-lg-5">
                <span class="badge bg-warning text-dark mb-2">ALGORITMOS ESTADÍSTICOS EN TIEMPO REAL</span>
                <h3 class="neo-section-serif-heading text-white mb-2">Índice de Precios en La Paz y El Alto</h3>
                <p class="small text-white-50 mb-0">
                  Métricas calculadas en vivo mediante nuestros algoritmos de ordenamiento por selección, media aritmética, mediana y desviación estándar sobre los salones activos.
                </p>
              </div>
              <div class="col-lg-7">
                <div class="row g-3">
                  <div class="col-md-6">
                    <div class="p-3 rounded-4 h-100" style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.18); backdrop-filter: blur(12px);">
                      <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="fw-bold text-warning"><i class="bi bi-geo-alt-fill me-1"></i>Ciudad de La Paz</span>
                        <span class="badge bg-warning text-dark numeric-font">${statsLaPaz.totalSalones} salones</span>
                      </div>
                      <div class="d-flex justify-content-between small mb-1">
                        <span class="text-white-50">Precio Promedio:</span>
                        <strong class="numeric-font">${formatBs(statsLaPaz.precioPromedioBs)}</strong>
                      </div>
                      <div class="d-flex justify-content-between small mb-1">
                        <span class="text-white-50">Mediana de Mercado:</span>
                        <strong class="numeric-font">${formatBs(statsLaPaz.precioMedianaBs)}</strong>
                      </div>
                      <div class="d-flex justify-content-between small">
                        <span class="text-white-50">Capacidad Media:</span>
                        <strong class="numeric-font">${statsLaPaz.capacidadPromedio} invitados</strong>
                      </div>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <div class="p-3 rounded-4 h-100" style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.18); backdrop-filter: blur(12px);">
                      <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="fw-bold text-info"><i class="bi bi-gem me-1"></i>Ciudad de El Alto</span>
                        <span class="badge bg-info text-dark numeric-font">${statsElAlto.totalSalones} salones</span>
                      </div>
                      <div class="d-flex justify-content-between small mb-1">
                        <span class="text-white-50">Precio Promedio:</span>
                        <strong class="numeric-font">${formatBs(statsElAlto.precioPromedioBs)}</strong>
                      </div>
                      <div class="d-flex justify-content-between small mb-1">
                        <span class="text-white-50">Mediana de Mercado:</span>
                        <strong class="numeric-font">${formatBs(statsElAlto.precioMedianaBs)}</strong>
                      </div>
                      <div class="d-flex justify-content-between small">
                        <span class="text-white-50">Capacidad Media:</span>
                        <strong class="numeric-font">${statsElAlto.capacidadPromedio} invitados</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 13. SECCIÓN DE SALONES MÁS POPULARES -->
      <section class="py-4">
        <div class="container">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
            <div>
              <span class="text-uppercase fw-bold text-warning small" style="letter-spacing: 0.12em;">04 / ALTA DEMANDA</span>
              <h2 class="neo-section-serif-heading mb-1">Edificios y Salones Más Populares</h2>
              <p class="text-white-50 mb-0">Los espacios con mejor calificación para matrimonios, quince años y recepciones reales.</p>
            </div>
            <button type="button" class="btn btn-altus-gold btn-sm rounded-pill px-4 mt-2 mt-md-0" data-nav="explore">
              Explorar y filtrar todos <i class="bi bi-funnel ms-1"></i>
            </button>
          </div>

          <div class="row g-4">
            ${popularVenues.map((v) => `<div class="col-12 col-md-6 col-lg-4">${renderVenueCard(v)}</div>`).join('')}
          </div>
        </div>
      </section>

      <!-- 14. SECCIÓN DE BENEFICIOS DE LA PLATAFORMA -->
      <section class="py-5 my-4">
        <div class="container">
          <div class="text-center mb-5">
            <span class="text-uppercase fw-bold text-warning small" style="letter-spacing: 0.14em;">05 / EXPERIENCIA DE RESERVA</span>
            <h2 class="neo-section-serif-heading mt-1">Arquitectura de Lujo con Reserva Transparente</h2>
          </div>

          <div class="row g-4">
            <div class="col-md-6 col-lg-3">
              <div class="p-4 rounded-4 h-100 neo-glass-feature-card">
                <div class="brand-icon-box mb-3">
                  <i class="bi bi-calendar2-check-fill"></i>
                </div>
                <h5 class="fw-bold text-white">Calendario Verificado</h5>
                <p class="small text-white-50 mb-0">
                  Consulta al instante qué sábados o viernes están libres, pendientes o reservados sin tener que recorrer toda la ciudad.
                </p>
              </div>
            </div>
            <div class="col-md-6 col-lg-3">
              <div class="p-4 rounded-4 h-100 neo-glass-feature-card">
                <div class="brand-icon-box mb-3" style="background: linear-gradient(135deg, #16a34a, #0d9488);">
                  <i class="bi bi-whatsapp"></i>
                </div>
                <h5 class="fw-bold text-white">Trato Directo con el Dueño</h5>
                <p class="small text-white-50 mb-0">
                  Comunícate por WhatsApp o mensajería interna con el propietario para agendar visitas guiadas y coordinar el pago sin recargos.
                </p>
              </div>
            </div>
            <div class="col-md-6 col-lg-3">
              <div class="p-4 rounded-4 h-100 neo-glass-feature-card">
                <div class="brand-icon-box mb-3" style="background: linear-gradient(135deg, #c89d28, #e11d48);">
                  <i class="bi bi-cash-coin"></i>
                </div>
                <h5 class="fw-bold text-white">Sin Comisiones Ocultas</h5>
                <p class="small text-white-50 mb-0">
                  Envía tu solicitud gratis en la plataforma y acuerda el anticipo directamente con el salón mediante QR, transferencia o contrato en oficina.
                </p>
              </div>
            </div>
            <div class="col-md-6 col-lg-3">
              <div class="p-4 rounded-4 h-100 neo-glass-feature-card">
                <div class="brand-icon-box mb-3" style="background: linear-gradient(135deg, #2563eb, #1e293b);">
                  <i class="bi bi-pin-map-fill"></i>
                </div>
                <h5 class="fw-bold text-white">Mapa Híbrido Google Maps</h5>
                <p class="small text-white-50 mb-0">
                  Visualiza en vista satelital híbrida la ubicación exacta cerca de estaciones de Mi Teleférico, avenidas troncales y parqueos.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 16. LLAMADA A LA ACCIÓN PARA PROPIETARIOS -->
      <section class="py-5">
        <div class="container">
          <div class="p-4 p-md-5 rounded-4 shadow-lg position-relative overflow-hidden neo-glass-feature-card">
            <div class="row align-items-center g-4">
              <div class="col-lg-8">
                <span class="badge bg-warning text-dark mb-2">PARA DUEÑOS DE CHOLETS Y SALONES DE EVENTOS</span>
                <h2 class="neo-section-serif-heading text-white mb-2">¿Eres propietario de un Cholet o Salón en La Paz o El Alto?</h2>
                <p class="text-white-50 mb-0">
                  Publica tu edificio en nuestra vitrina interactiva, administra tu calendario de disponibilidad sin reservas duplicadas y recibe solicitudes directas de clientes.
                </p>
              </div>
              <div class="col-lg-4 text-lg-end">
                <button type="button" class="btn btn-altus-gold btn-lg px-4" id="btnCtaOwnerPublish">
                  <i class="bi bi-building-add me-2"></i>Publicar mi Cholet / Salón
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}
