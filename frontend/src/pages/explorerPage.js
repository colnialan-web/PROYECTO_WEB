import { store } from '../hooks/useStore.js';
import { renderVenueCard } from '../components/venueCard.js';
import { formatBs, escapeHtml } from '../utils/formatters.js';

export function renderExplorerPage(venues = [], { showMap = true } = {}) {
  const f = store.filters;
  const allZones = store.catalog.zones || [];
  const filteredZones = f.city ? allZones.filter((z) => z.city === f.city) : allZones;

  return `
    <div class="container py-4 animate-view-enter">
      <!-- Encabezado del Explorador -->
      <div class="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1 small">
              <li class="breadcrumb-item"><a href="#home" data-nav="home" class="text-warning text-decoration-none">Inicio</a></li>
              <li class="breadcrumb-item active text-white-50" aria-current="page">Galería y Explorador de Salones</li>
            </ol>
          </nav>
          <h1 class="neo-section-serif-heading mb-0">
            Galería de Salones en ${f.city ? escapeHtml(f.city) : 'La Paz y El Alto'}
            <span class="badge bg-warning text-dark ms-2 numeric-font" style="font-size: 0.85rem;">${
              venues.length
            } resultados</span>
          </h1>
        </div>

        <div class="d-flex flex-wrap align-items-center gap-2">
          <div class="d-flex align-items-center gap-2 bg-white border rounded-pill px-3 py-1 shadow-xs">
            <label for="explorerSortBy" class="small fw-bold text-muted text-nowrap mb-0">
              <i class="bi bi-sort-down me-1"></i>Ordenar por:
            </label>
            <select id="explorerSortBy" class="form-select form-select-sm border-0 fw-semibold shadow-none">
              <option value="popular" ${f.sortBy === 'popular' ? 'selected' : ''}>Más populares</option>
              <option value="price_asc" ${f.sortBy === 'price_asc' ? 'selected' : ''}>Precio más bajo (Bs.)</option>
              <option value="price_desc" ${f.sortBy === 'price_desc' ? 'selected' : ''}>Precio más alto (Bs.)</option>
              <option value="rating_desc" ${f.sortBy === 'rating_desc' ? 'selected' : ''}>Mejor calificados (★)</option>
              <option value="recent" ${f.sortBy === 'recent' ? 'selected' : ''}>Más recientes</option>
            </select>
          </div>

          <button
            type="button"
            class="btn btn-sm ${showMap ? 'btn-warning text-dark' : 'btn-outline-light'} rounded-pill px-3 py-2 fw-semibold"
            id="btnToggleExplorerMap"
          >
            <i class="bi bi-map me-1"></i>${showMap ? 'Ocultar Mapa' : 'Mostrar Mapa Híbrido'}
          </button>
        </div>
      </div>

      <div class="explorer-layout">
        <!-- BARRA LATERAL DE FILTROS COMBINADOS -->
        <aside class="filters-sidebar" aria-label="Filtros de búsqueda">
          <div class="d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom">
            <h2 class="h6 fw-bold mb-0">
              <i class="bi bi-Sliders2 me-2 text-warning"></i>Filtros Combinados
            </h2>
            <button type="button" class="btn btn-link btn-sm text-danger text-decoration-none p-0 fw-bold" id="btnResetAllFilters">
              <i class="bi bi-arrow-counterclockwise me-1"></i>Limpiar todo
            </button>
          </div>

          <form id="explorerFiltersForm">
            <!-- Búsqueda por palabra clave -->
            <div class="mb-3">
              <label class="form-label small fw-bold" for="fltSearch">Buscar por nombre o estilo</label>
              <div class="input-group input-group-sm">
                <span class="input-group-text bg-light"><i class="bi bi-search"></i></span>
                <input
                  type="text"
                  id="fltSearch"
                  class="form-control"
                  placeholder="Ej. Cholet, Jardín, Calacoto..."
                  value="${escapeHtml(f.search)}"
                />
              </div>
            </div>

            <!-- Ciudad -->
            <div class="mb-3">
              <label class="form-label small fw-bold" for="fltCity">Ciudad</label>
              <select id="fltCity" class="form-select form-select-sm">
                <option value="" ${!f.city ? 'selected' : ''}>La Paz y El Alto (Ambas)</option>
                <option value="La Paz" ${f.city === 'La Paz' ? 'selected' : ''}>La Paz</option>
                <option value="El Alto" ${f.city === 'El Alto' ? 'selected' : ''}>El Alto</option>
              </select>
            </div>

            <!-- Zona -->
            <div class="mb-3">
              <label class="form-label small fw-bold" for="fltZone">Zona / Sector</label>
              <select id="fltZone" class="form-select form-select-sm">
                <option value="todas">Todas las zonas</option>
                ${filteredZones
                  .map(
                    (z) =>
                      `<option value="${escapeHtml(z.name)}" ${
                        f.zone === z.name ? 'selected' : ''
                      }>${escapeHtml(z.city)} — ${escapeHtml(z.name)}</option>`
                  )
                  .join('')}
              </select>
            </div>

            <!-- Rango de Precio en Bolivianos (Bs.) -->
            <div class="mb-3">
              <label class="form-label small fw-bold">Rango de Precio (Bs.)</label>
              <div class="row g-2">
                <div class="col-6">
                  <input
                    type="number"
                    id="fltMinPrice"
                    class="form-control form-control-sm numeric-font"
                    placeholder="Mín. Bs"
                    min="0"
                    step="500"
                    value="${escapeHtml(f.minPrice)}"
                  />
                </div>
                <div class="col-6">
                  <input
                    type="number"
                    id="fltMaxPrice"
                    class="form-control form-control-sm numeric-font"
                    placeholder="Máx. Bs"
                    min="0"
                    step="500"
                    value="${escapeHtml(f.maxPrice)}"
                  />
                </div>
              </div>
            </div>

            <!-- Capacidad de invitados -->
            <div class="mb-3">
              <label class="form-label small fw-bold" for="fltGuests">Capacidad mínima (invitados)</label>
              <input
                type="number"
                id="fltGuests"
                class="form-control form-control-sm numeric-font"
                placeholder="Ej. 250 personas"
                min="10"
                step="20"
                value="${escapeHtml(f.guests)}"
              />
            </div>

            <!-- Tipo de Evento -->
            <div class="mb-3">
              <label class="form-label small fw-bold" for="fltEventType">Tipo de Evento</label>
              <select id="fltEventType" class="form-select form-select-sm">
                <option value="todos">Todos los tipos de evento</option>
                ${(store.catalog.eventTypes || [])
                  .map(
                    (ev) =>
                      `<option value="${escapeHtml(ev)}" ${
                        f.eventType === ev ? 'selected' : ''
                      }>${escapeHtml(ev)}</option>`
                  )
                  .join('')}
              </select>
            </div>

            <!-- Fecha del Evento + Disponibilidad -->
            <div class="mb-3">
              <label class="form-label small fw-bold" for="fltDate">Fecha del Evento</label>
              <input
                type="date"
                id="fltDate"
                class="form-control form-control-sm numeric-font"
                value="${escapeHtml(f.date)}"
              />
            </div>

            <div class="mb-3">
              <label class="form-label small fw-bold" for="fltAvailability">Disponibilidad en la fecha</label>
              <select id="fltAvailability" class="form-select form-select-sm">
                <option value="todos" ${f.availability === 'todos' ? 'selected' : ''}>Mostrar todos</option>
                <option value="disponible" ${f.availability === 'disponible' ? 'selected' : ''}>Solo disponibles para reservar</option>
                <option value="pendiente" ${f.availability === 'pendiente' ? 'selected' : ''}>Con solicitud pendiente</option>
              </select>
            </div>

            <!-- Calificación mínima -->
            <div class="mb-4">
              <label class="form-label small fw-bold" for="fltMinRating">Calificación mínima</label>
              <select id="fltMinRating" class="form-select form-select-sm numeric-font">
                <option value="" ${!f.minRating ? 'selected' : ''}>Cualquier calificación</option>
                <option value="4.5" ${f.minRating === '4.5' ? 'selected' : ''}>4.5 ★ o superior</option>
                <option value="4.8" ${f.minRating === '4.8' ? 'selected' : ''}>4.8 ★ o superior</option>
                <option value="5" ${f.minRating === '5' ? 'selected' : ''}>5.0 ★ Excelencia</option>
              </select>
            </div>

            <button type="submit" class="btn btn-altus-primary w-100 btn-sm py-2">
              <i class="bi bi-funnel-fill me-1"></i>Aplicar Filtros
            </button>
          </form>
        </aside>

        <!-- COLUMNA DE RESULTADOS + MAPA HÍBRIDO ESTILO GOOGLE MAPS -->
        <div>
          ${
            showMap
              ? `
            <div class="mb-4 bg-white p-3 rounded-4 border shadow-xs">
              <div class="d-flex flex-wrap justify-content-between align-items-center mb-2 gap-2">
                <div>
                  <span class="fw-bold small text-dark">
                    <i class="bi bi-layers-half text-primary me-1"></i>Mapa Híbrido Satelital (Google Maps) — Marcadores en Bs. y Red Mi Teleférico
                  </span>
                  <span class="badge bg-light text-secondary border ms-1" style="font-size: 0.68rem;">
                    Pasa el cursor sobre un salón para resaltarlo en el mapa
                  </span>
                </div>
                <div class="btn-group btn-group-sm">
                  <button type="button" class="btn btn-outline-secondary" data-map-focus="">Ambas Ciudades</button>
                  <button type="button" class="btn btn-outline-secondary" data-map-focus="La Paz">Centrar La Paz</button>
                  <button type="button" class="btn btn-outline-secondary" data-map-focus="El Alto">Centrar El Alto</button>
                </div>
              </div>
              <div id="explorerLeafletMap" class="leaflet-map-container" style="height: 430px;"></div>
            </div>
          `
              : ''
          }

          ${
            venues.length === 0
              ? `
            <div class="bg-white rounded-4 border p-5 text-center shadow-xs">
              <div class="display-5 text-muted mb-3"><i class="bi bi-search-heart"></i></div>
              <h3 class="h5 fw-bold">No encontramos salones con esa combinación exacta de filtros</h3>
              <p class="text-muted small mb-4">
                Prueba ampliando el rango de precio en Bolivianos (Bs.), cambiando la zona o limpiando los filtros activos.
              </p>
              <button type="button" class="btn btn-altus-gold px-4" id="btnEmptyResetFilters">
                <i class="bi bi-arrow-counterclockwise me-1"></i>Restablecer todos los filtros
              </button>
            </div>
          `
              : `
            <div class="row g-4">
              ${venues.map((v) => `<div class="col-12 col-md-6">${renderVenueCard(v, f.date)}</div>`).join('')}
            </div>
          `
          }
        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// VISTA DEDICADA: MAPA DE PRECIOS INTERACTIVO (LA PAZ Y EL ALTO)
// ==========================================================================
export function renderPriceMapPage(venues = []) {
  const f = store.filters;
  const sortedByPrice = [...venues].sort((a, b) => a.basePriceBs - b.basePriceBs);

  return `
    <div class="container-fluid px-3 px-xl-5 py-4 animate-view-enter" id="priceMapSectionRoot">
      <!-- Encabezado y Filtros Rápidos de Precio y Ciudad -->
      <div class="d-flex flex-column flex-xl-row justify-content-between align-items-xl-center gap-3 mb-4">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1 small">
              <li class="breadcrumb-item"><a href="#home" data-nav="home" class="text-warning text-decoration-none">Inicio</a></li>
              <li class="breadcrumb-item active text-white-50" aria-current="page">Mapa Interactivo de Precios</li>
            </ol>
          </nav>
          <h1 class="neo-section-serif-heading mb-1">
            Mapa Híbrido de Precios — La Paz y El Alto
            <span class="badge bg-warning text-dark ms-2 numeric-font" style="font-size: 0.85rem;">
              ${venues.length} establecimientos en mapa
            </span>
          </h1>
          <p class="small text-white-50 mb-0">
            Haz clic en cualquier marcador de precio en Bolivianos (Bs.) o selecciona un Cholet/Salón de la lista lateral para volar directamente a su ubicación satelital.
          </p>
        </div>

        <!-- Píldoras de filtrado rápido de Ciudad y Rango de Precio -->
        <div class="d-flex flex-wrap align-items-center gap-2">
          <div class="btn-group btn-group-sm" role="group" aria-label="Filtrar por ciudad">
            <button
              type="button"
              class="btn ${!f.city ? 'btn-warning text-dark fw-bold' : 'btn-outline-light'}"
              data-pmap-city=""
            >
              Ambas Ciudades
            </button>
            <button
              type="button"
              class="btn ${f.city === 'La Paz' ? 'btn-warning text-dark fw-bold' : 'btn-outline-light'}"
              data-pmap-city="La Paz"
            >
              <i class="bi bi-geo-alt-fill me-1"></i>La Paz
            </button>
            <button
              type="button"
              class="btn ${f.city === 'El Alto' ? 'btn-info text-dark fw-bold' : 'btn-outline-light'}"
              data-pmap-city="El Alto"
            >
              <i class="bi bi-gem me-1"></i>El Alto
            </button>
          </div>

          <select id="pmapPriceBand" class="form-select form-select-sm bg-dark text-white border-secondary rounded-pill px-3" style="width: auto;">
            <option value="all" ${!f.maxPrice && !f.minPrice ? 'selected' : ''}>Todos los rangos de precio (Bs.)</option>
            <option value="0-6500" ${f.maxPrice === '6500' ? 'selected' : ''}>Económicos: Hasta Bs. 6.500</option>
            <option value="6500-9500" ${f.minPrice === '6500' && f.maxPrice === '9500' ? 'selected' : ''}>Gama Media: Bs. 6.500 – Bs. 9.500</option>
            <option value="9500-99999" ${f.minPrice === '9500' ? 'selected' : ''}>Cholets &amp; Gala: Más de Bs. 9.500</option>
          </select>

          <button type="button" class="btn btn-sm btn-outline-warning rounded-pill px-3" data-nav="explore">
            <i class="bi bi-grid-3x3-gap me-1"></i>Ver en Cuadrícula
          </button>
        </div>
      </div>

      <!-- ESCENARIO PRINCIPAL: MAPA HÍBRIDO GIGANTE (70%) + LISTA INTERACTIVA DE PRECIOS (30%) -->
      <div class="row g-4 align-items-stretch mb-5">
        <div class="col-12 col-lg-8">
          <div class="neo-glass-feature-card p-2 rounded-4 h-100">
            <div id="priceMapLeafletContainer" class="leaflet-map-container" style="height: 600px;"></div>
          </div>
        </div>

        <div class="col-12 col-lg-4">
          <div class="neo-glass-feature-card p-3 rounded-4 d-flex flex-column" style="height: 616px;">
            <div class="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom border-secondary border-opacity-25">
              <span class="fw-bold text-white small text-uppercase" style="letter-spacing: 0.06em;">
                <i class="bi bi-tags-fill text-warning me-1"></i>Ranking de Precios (Menor a Mayor)
              </span>
              <span class="badge bg-dark border border-secondary text-warning numeric-font">${sortedByPrice.length} salones</span>
            </div>

            <div class="overflow-y-auto pe-1 d-grid gap-2" style="max-height: 535px;">
              ${
                sortedByPrice.length === 0
                  ? `<div class="text-center text-white-50 py-5 small">No hay salones en este rango.</div>`
                  : sortedByPrice
                      .map(
                        (v) => `
                  <div
                    class="p-3 rounded-3 d-flex align-items-center justify-content-between gap-2 price-map-side-item"
                    style="background: rgba(9, 15, 28, 0.72); border: 1px solid rgba(255,255,255,0.14); cursor: pointer; transition: all 0.2s ease;"
                    data-pmap-venue-id="${v.id}"
                  >
                    <div class="d-flex align-items-center gap-2 text-truncate">
                      <img
                        src="${escapeHtml(v.coverImage)}"
                        alt="${escapeHtml(v.name)}"
                        style="width: 54px; height: 54px; object-fit: cover; border-radius: 10px; flex-shrink: 0;"
                      />
                      <div class="text-truncate">
                        <span class="badge ${
                          v.city === 'El Alto' ? 'bg-info text-dark' : 'bg-warning text-dark'
                        } mb-1" style="font-size: 0.62rem;">
                          ${escapeHtml(v.city)} &middot; ${escapeHtml(v.zoneName)}
                        </span>
                        <div class="fw-bold text-white small text-truncate">${escapeHtml(v.name)}</div>
                        <div class="text-white-50 numeric-font" style="font-size: 0.72rem;">
                          <i class="bi bi-people-fill text-info me-1"></i>Hasta ${v.maxCapacity} inv. &middot; ★ ${v.rating.toFixed(1)}
                        </div>
                      </div>
                    </div>

                    <div class="text-end flex-shrink-0">
                      <div class="fw-bold text-warning numeric-font" style="font-size: 0.96rem;">
                        ${formatBs(v.basePriceBs)}
                      </div>
                      <div class="d-flex gap-1 mt-1 justify-content-end">
                        <button
                          type="button"
                          class="btn btn-sm btn-outline-light py-0 px-2"
                          style="font-size: 0.68rem;"
                          data-pmap-fly="${v.id}"
                          title="Centrar en el mapa híbrido"
                        >
                          <i class="bi bi-geo-alt-fill text-danger"></i> Mapa
                        </button>
                        <button
                          type="button"
                          class="btn btn-sm btn-warning text-dark fw-bold py-0 px-2"
                          style="font-size: 0.68rem;"
                          data-open-venue="${escapeHtml(v.slug)}"
                        >
                          Reservar
                        </button>
                      </div>
                    </div>
                  </div>
                `
                      )
                      .join('')
              }
            </div>
          </div>
        </div>
      </div>

      <!-- TABLA COMPARATIVA DE PRECIOS POR JORNADA, POR HORA Y POR INVITADO -->
      <div class="neo-glass-feature-card p-4 rounded-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
          <div>
            <h2 class="h5 fw-bold text-white mb-0">
              <i class="bi bi-table text-warning me-2"></i>Matriz Comparativa de Tarifas en Bolivianos (Bs.)
            </h2>
            <p class="small text-white-50 mb-0">
              Compara el costo por jornada completa, tarifa por hora adicional y costo estimado por invitado.
            </p>
          </div>
        </div>

        <div class="table-responsive">
          <table class="table table-dark table-hover align-middle mb-0 small" style="--bs-table-bg: transparent;">
            <thead>
              <tr class="text-warning border-bottom border-secondary">
                <th>Establecimiento</th>
                <th>Ciudad / Zona</th>
                <th>Estilo Arquitectónico</th>
                <th class="text-center">Capacidad</th>
                <th class="text-end">Tarifa / Hora</th>
                <th class="text-end">Jornada Completa</th>
                <th class="text-end">Costo Aprox. / Invitado</th>
                <th class="text-end">Acción</th>
              </tr>
            </thead>
            <tbody>
              ${sortedByPrice
                .map((v) => {
                  const perGuestBs = Math.round(v.basePriceBs / Math.max(1, v.maxCapacity));
                  return `
                  <tr>
                    <td class="fw-bold text-white">${escapeHtml(v.name)}</td>
                    <td>
                      <span class="badge ${v.city === 'El Alto' ? 'bg-info text-dark' : 'bg-warning text-dark'} me-1">
                        ${escapeHtml(v.city)}
                      </span>
                      <span class="text-white-50">${escapeHtml(v.zoneName)}</span>
                    </td>
                    <td class="text-white-50">${escapeHtml(v.architecturalStyle)}</td>
                    <td class="text-center numeric-font">${v.maxCapacity} inv.</td>
                    <td class="text-end numeric-font text-white-50">
                      ${v.hourlyPriceBs > 0 ? formatBs(v.hourlyPriceBs) : 'Sólo jornada'}
                    </td>
                    <td class="text-end numeric-font fw-bold text-warning">${formatBs(v.basePriceBs)}</td>
                    <td class="text-end numeric-font text-info">~${formatBs(perGuestBs)} / pers.</td>
                    <td class="text-end">
                      <button
                        type="button"
                        class="btn btn-sm btn-outline-warning rounded-pill px-3"
                        data-open-venue="${escapeHtml(v.slug)}"
                      >
                        Ver Calendario
                      </button>
                    </td>
                  </tr>
                `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}
