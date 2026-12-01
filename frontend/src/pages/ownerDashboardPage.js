import { store } from '../hooks/useStore.js';
import { renderCalendarWidget } from '../components/calendarWidget.js';
import {
  formatBs,
  formatDateSpanish,
  escapeHtml,
  bookingStatusBadge
} from '../utils/formatters.js';
import { buildWhatsAppVenueUrl } from '../utils/whatsapp.js';

export function renderOwnerDashboardPage({
  dashboardData,
  selectedVenueForCal = null,
  calendarData = null,
  activeTab = 'overview'
}) {
  const user = store.user;
  const metrics = dashboardData?.metrics || {
    totalVenues: 0,
    totalBookingsReceived: 0,
    pendingBookingsCount: 0,
    confirmedBookingsCount: 0,
    upcomingEventsCount: 0,
    estimatedRevenueBs: 0
  };
  const venues = dashboardData?.venues || [];
  const bookings = dashboardData?.bookings || [];
  const clients = dashboardData?.clients || [];
  const adminSummary = dashboardData?.adminSummary || null;

  const calVenue = selectedVenueForCal || venues[0] || null;

  return `
    <div class="container py-4 animate-view-enter">
      <!-- Encabezado del Panel de Administración para Propietarios -->
      <div class="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4">
        <div>
          <span class="badge bg-warning text-dark mb-1">
            <i class="bi bi-building-gear me-1"></i>PANEL PRIVADO DE ADMINISTRACIÓN (${escapeHtml(
              user?.role?.toUpperCase() || 'PROPIETARIO'
            )})
          </span>
          <h1 class="h3 fw-bold mb-0">
            ${escapeHtml(user?.businessName || user?.fullName || 'Gestión de Salones y Reservas')}
          </h1>
          <p class="small text-muted mb-0">
            Administra tus establecimientos en La Paz y El Alto, bloquea fechas en el calendario y confirma solicitudes de clientes.
          </p>
        </div>

        <div class="d-flex flex-wrap gap-2">
          <button type="button" class="btn btn-altus-gold rounded-pill px-4" id="btnOpenNewVenueModal">
            <i class="bi bi-plus-circle-fill me-1"></i>Registrar Nuevo Salón
          </button>
        </div>
      </div>

      ${
        adminSummary
          ? `
        <div class="p-3 rounded-4 bg-dark text-white mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-danger me-2">VISTA SUPER-ADMINISTRADOR</span>
            <span class="small">Usuarios registrados: <strong>${adminSummary.totalUsers}</strong> &middot; Propietarios: <strong>${adminSummary.totalOwners}</strong> &middot; Salones activos: <strong>${adminSummary.totalActiveVenues}</strong> &middot; Reseñas: <strong>${adminSummary.totalSystemReviews}</strong></span>
          </div>
          <span class="small text-warning">Control total habilitado</span>
        </div>
      `
          : ''
      }

      <!-- DASHBOARD METRICS -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4 col-xl-2">
          <div class="stat-metric-card h-100">
            <div class="small text-muted fw-semibold">Mis Salones</div>
            <div class="h3 fw-bold mb-0 numeric-font">${metrics.totalVenues}</div>
            <span class="text-success" style="font-size: 0.72rem;"><i class="bi bi-building-check"></i> Registrados</span>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="stat-metric-card h-100">
            <div class="small text-muted fw-semibold">Reservas Recibidas</div>
            <div class="h3 fw-bold mb-0 numeric-font">${metrics.totalBookingsReceived}</div>
            <span class="text-muted" style="font-size: 0.72rem;">Solicitudes totales</span>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="stat-metric-card h-100 border-warning">
            <div class="small text-warning-emphasis fw-semibold">Por Confirmar</div>
            <div class="h3 fw-bold mb-0 numeric-font text-warning">${metrics.pendingBookingsCount}</div>
            <span class="text-warning-emphasis" style="font-size: 0.72rem;"><i class="bi bi-hourglass-split"></i> Pendientes</span>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="stat-metric-card h-100">
            <div class="small text-success-emphasis fw-semibold">Confirmadas</div>
            <div class="h3 fw-bold mb-0 numeric-font text-success">${metrics.confirmedBookingsCount}</div>
            <span class="text-success" style="font-size: 0.72rem;"><i class="bi bi-check2-all"></i> Fechas cerradas</span>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="stat-metric-card h-100">
            <div class="small text-primary-emphasis fw-semibold">Próximos Eventos</div>
            <div class="h3 fw-bold mb-0 numeric-font text-primary">${metrics.upcomingEventsCount}</div>
            <span class="text-muted" style="font-size: 0.72rem;">En agenda activa</span>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="stat-metric-card h-100 bg-dark text-white">
            <div class="small text-white-50 fw-semibold">Volumen Confirmado</div>
            <div class="h5 fw-bold mb-0 numeric-font text-warning mt-1">${formatBs(
              metrics.estimatedRevenueBs
            )}</div>
            <span class="text-white-50" style="font-size: 0.7rem;">Coordinación directa</span>
          </div>
        </div>
      </div>

      <!-- PESTAÑAS DEL PANEL DE PROPIETARIO -->
      <ul class="nav nav-pills gap-2 mb-4 bg-white p-2 rounded-4 border shadow-xs" id="ownerDashboardTabs">
        <li class="nav-item">
          <button type="button" class="nav-link rounded-pill fw-bold small ${
            activeTab === 'overview' ? 'active bg-dark text-white' : 'text-dark'
          }" data-owner-tab="overview">
            <i class="bi bi-inboxes-fill me-1"></i>Solicitudes de Reserva (${bookings.length})
          </button>
        </li>
        <li class="nav-item">
          <button type="button" class="nav-link rounded-pill fw-bold small ${
            activeTab === 'venues' ? 'active bg-dark text-white' : 'text-dark'
          }" data-owner-tab="venues">
            <i class="bi bi-buildings-fill me-1"></i>Gestión de Mis Salones (${venues.length})
          </button>
        </li>
        <li class="nav-item">
          <button type="button" class="nav-link rounded-pill fw-bold small ${
            activeTab === 'calendar' ? 'active bg-dark text-white' : 'text-dark'
          }" data-owner-tab="calendar">
            <i class="bi bi-calendar-range-fill me-1"></i>Gestión de Disponibilidad y Bloqueos
          </button>
        </li>
        <li class="nav-item">
          <button type="button" class="nav-link rounded-pill fw-bold small ${
            activeTab === 'clients' ? 'active bg-dark text-white' : 'text-dark'
          }" data-owner-tab="clients">
            <i class="bi bi-people-fill me-1"></i>Directorio de Clientes (${clients.length})
          </button>
        </li>
      </ul>

      <!-- CONTENIDO 1: GESTIÓN DE SOLICITUDES Y RESERVAS -->
      <div class="${activeTab === 'overview' ? '' : 'd-none'}" id="ownerSectionOverview">
        <div class="bg-white p-4 rounded-4 border shadow-xs">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h2 class="h5 fw-bold mb-0">Revisar Solicitudes y Confirmar Reservas</h2>
              <p class="small text-muted mb-0">
                Al confirmar una solicitud, el calendario del salón se actualiza automáticamente a estado <strong>Reservado</strong> e impide duplicados.
              </p>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table align-middle">
              <thead class="table-light small text-uppercase">
                <tr>
                  <th>Código / Fecha</th>
                  <th>Salón</th>
                  <th>Cliente / Contacto</th>
                  <th>Evento &amp; Aforo</th>
                  <th>Monto (Bs.)</th>
                  <th>Estado</th>
                  <th class="text-end">Acciones del Propietario</th>
                </tr>
              </thead>
              <tbody>
                ${bookings
                  .map((b) => {
                    const waClientUrl = `https://wa.me/${String(b.client_phone).replace(
                      /\D/g,
                      ''
                    )}?text=${encodeURIComponent(
                      `Hola ${b.client_name}, me comunico de ${b.venue_name} sobre tu solicitud ${b.booking_code} para el ${b.event_date}.`
                    )}`;

                    return `
                    <tr>
                      <td>
                        <div class="fw-bold numeric-font small">${escapeHtml(b.booking_code)}</div>
                        <div class="small text-primary fw-semibold numeric-font">${escapeHtml(
                          b.event_date
                        )}</div>
                        <span class="badge bg-light text-secondary border" style="font-size: 0.68rem;">
                          ${escapeHtml(b.schedule_slot)} (${escapeHtml(b.start_time)}-${escapeHtml(b.end_time)})
                        </span>
                      </td>
                      <td>
                        <div class="fw-bold small text-dark">${escapeHtml(b.venue_name)}</div>
                        <div class="text-muted" style="font-size: 0.72rem;">${escapeHtml(
                          b.venue_city
                        )} &middot; ${escapeHtml(b.venue_zone)}</div>
                      </td>
                      <td>
                        <div class="fw-bold small">${escapeHtml(b.client_name)}</div>
                        <div class="text-muted numeric-font" style="font-size: 0.75rem;">${escapeHtml(
                          b.client_phone
                        )}</div>
                        <div class="text-muted" style="font-size: 0.72rem;">${escapeHtml(
                          b.client_email
                        )}</div>
                        ${
                          b.special_requests
                            ? `<div class="mt-1 p-1 px-2 bg-warning-subtle rounded small text-dark" style="font-size:0.72rem;">"${escapeHtml(
                                b.special_requests
                              )}"</div>`
                            : ''
                        }
                      </td>
                      <td>
                        <div class="fw-semibold small">${escapeHtml(b.event_type)}</div>
                        <div class="text-muted small numeric-font">${b.guest_count} invitados</div>
                      </td>
                      <td class="fw-bold numeric-font">${formatBs(b.total_price_bs)}</td>
                      <td>${bookingStatusBadge(b.status)}</td>
                      <td class="text-end">
                        <div class="d-flex flex-wrap justify-content-end gap-1">
                          ${
                            b.status === 'pendiente'
                              ? `
                            <button
                              type="button"
                              class="btn btn-sm btn-success"
                              data-owner-booking-action="confirmada"
                              data-booking-id="${b.id}"
                              title="Confirmar reserva y bloquear fecha en calendario"
                            >
                              <i class="bi bi-check-lg me-1"></i>Confirmar
                            </button>
                            <button
                              type="button"
                              class="btn btn-sm btn-outline-danger"
                              data-owner-booking-action="rechazada"
                              data-booking-id="${b.id}"
                              title="Rechazar solicitud y liberar fecha"
                            >
                              <i class="bi bi-x-lg"></i>
                            </button>
                          `
                              : ''
                          }
                          ${
                            b.status === 'confirmada'
                              ? `
                            <button
                              type="button"
                              class="btn btn-sm btn-outline-primary"
                              data-owner-booking-action="finalizada"
                              data-booking-id="${b.id}"
                            >
                              <i class="bi bi-award me-1"></i>Marcar Finalizada
                            </button>
                          `
                              : ''
                          }
                          <a
                            href="${waClientUrl}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="btn btn-sm btn-whatsapp-direct"
                            title="Contactar cliente por WhatsApp"
                          >
                            <i class="bi bi-whatsapp"></i>
                          </a>
                        </div>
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

      <!-- CONTENIDO 2: GESTIÓN DE SALONES PROPIOS (CREAR, EDITAR, ELIMINAR) -->
      <div class="${activeTab === 'venues' ? '' : 'd-none'}" id="ownerSectionVenues">
        <div class="row g-4">
          ${venues
            .map(
              (v) => `
            <div class="col-md-6 col-lg-4">
              <div class="bg-white rounded-4 border shadow-xs overflow-hidden h-100 d-flex flex-column justify-content-between">
                <div>
                  <div class="position-relative" style="height: 185px;">
                    <img src="${escapeHtml(v.cover_image)}" alt="${escapeHtml(
                v.name
              )}" class="w-100 h-100" style="object-fit: cover;" />
                    <span class="badge bg-dark position-absolute top-0 start-0 m-2">
                      ${escapeHtml(v.city)} &middot; ${escapeHtml(v.zone_name)}
                    </span>
                    <span class="badge bg-success position-absolute top-0 end-0 m-2">
                      ${escapeHtml(v.status.toUpperCase())}
                    </span>
                  </div>
                  <div class="p-3">
                    <h3 class="h6 fw-bold mb-1">${escapeHtml(v.name)}</h3>
                    <p class="small text-muted mb-2">${escapeHtml(v.address)}</p>
                    <div class="d-flex justify-content-between small numeric-font fw-bold border-top pt-2">
                      <span>Precio: ${formatBs(v.base_price_bs)}</span>
                      <span>Capacidad: ${v.max_capacity} inv.</span>
                    </div>
                  </div>
                </div>
                <div class="p-3 bg-light border-top d-flex gap-2">
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-dark flex-grow-1"
                    data-edit-venue="${v.id}"
                  >
                    <i class="bi bi-pencil-square me-1"></i>Editar Salón
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-primary"
                    data-open-venue="${escapeHtml(v.slug)}"
                  >
                    <i class="bi bi-eye"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-danger"
                    data-delete-venue="${v.id}"
                    data-venue-name="${escapeHtml(v.name)}"
                  >
                    <i class="bi bi-trash3"></i>
                  </button>
                </div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <!-- CONTENIDO 3: GESTIÓN DE DISPONIBILIDAD Y BLOQUEO DE FECHAS EN CALENDARIO -->
      <div class="${activeTab === 'calendar' ? '' : 'd-none'}" id="ownerSectionCalendar">
        <div class="row g-4">
          <div class="col-lg-5">
            <div class="bg-white p-4 rounded-4 border shadow-xs">
              <h2 class="h5 fw-bold mb-3">Administrar Calendario de Disponibilidad</h2>
              <div class="mb-3">
                <label class="form-label small fw-bold" for="ownerCalVenueSelect">Selecciona tu establecimiento:</label>
                <select id="ownerCalVenueSelect" class="form-select">
                  ${venues
                    .map(
                      (v) =>
                        `<option value="${v.id}" ${
                          calVenue && calVenue.id === v.id ? 'selected' : ''
                        }>${escapeHtml(v.name)} (${escapeHtml(v.city)})</option>`
                    )
                    .join('')}
                </select>
              </div>

              <form id="formOwnerBlockDate" class="p-3 rounded-4 bg-light border">
                <h3 class="h6 fw-bold mb-2">Bloquear o Habilitar Fecha Manualmente</h3>
                <p class="small text-muted mb-3">
                  Haz clic en un día del calendario de la derecha o selecciona la fecha aquí:
                </p>
                <div class="mb-2">
                  <label class="form-label small fw-bold" for="ownerBlockDateInput">Fecha *</label>
                  <input type="date" id="ownerBlockDateInput" class="form-control form-control-sm numeric-font" required />
                </div>
                <div class="mb-2">
                  <label class="form-label small fw-bold" for="ownerBlockActionSelect">Acción *</label>
                  <select id="ownerBlockActionSelect" class="form-select form-select-sm">
                    <option value="bloqueado" selected>Bloquear fecha (No disponible para clientes)</option>
                    <option value="disponible">Habilitar fecha (Liberar como Disponible)</option>
                  </select>
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-bold" for="ownerBlockReason">Motivo / Nota interna</label>
                  <input
                    type="text"
                    id="ownerBlockReason"
                    class="form-control form-control-sm"
                    placeholder="Ej. Mantenimiento de iluminación o reserva presencial"
                    value="Mantenimiento y preparación interna del salón"
                  />
                </div>
                <button type="submit" class="btn btn-altus-primary btn-sm w-100 py-2">
                  <i class="bi bi-calendar2-range me-1"></i>Actualizar Disponibilidad en Calendario
                </button>
              </form>
            </div>
          </div>

          <div class="col-lg-7">
            <div id="ownerCalendarWidgetMount">
              ${
                calendarData
                  ? renderCalendarWidget({
                      calendarData,
                      selectedDate: '',
                      ownerMode: true
                    })
                  : ''
              }
            </div>
          </div>
        </div>
      </div>

      <!-- CONTENIDO 4: DIRECTORIO DE CLIENTES -->
      <div class="${activeTab === 'clients' ? '' : 'd-none'}" id="ownerSectionClients">
        <div class="bg-white p-4 rounded-4 border shadow-xs">
          <h2 class="h5 fw-bold mb-3">Directorio de Clientes y Coordinación</h2>
          <div class="table-responsive">
            <table class="table align-middle">
              <thead class="table-light small text-uppercase">
                <tr>
                  <th>Cliente</th>
                  <th>Teléfono / WhatsApp</th>
                  <th>Correo Electrónico</th>
                  <th>Solicitudes</th>
                  <th>Eventos Confirmados</th>
                  <th>Último Salón</th>
                  <th class="text-end">Contacto Directo</th>
                </tr>
              </thead>
              <tbody>
                ${clients
                  .map((c) => {
                    const waUrl = `https://wa.me/${String(c.phone).replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hola ${c.name}, te saludamos de ${
                        user?.businessName || 'ALTUS EVENTOS'
                      } respecto a tu evento en ${c.lastVenueName}.`
                    )}`;
                    return `
                    <tr>
                      <td class="fw-bold">${escapeHtml(c.name)}</td>
                      <td class="numeric-font">${escapeHtml(c.phone)}</td>
                      <td>${escapeHtml(c.email)}</td>
                      <td class="numeric-font">${c.totalRequests}</td>
                      <td class="numeric-font text-success fw-bold">${c.confirmedEvents}</td>
                      <td class="small">${escapeHtml(c.lastVenueName)} (${escapeHtml(c.lastEventDate)})</td>
                      <td class="text-end">
                        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-whatsapp-direct">
                          <i class="bi bi-whatsapp me-1"></i>WhatsApp
                        </a>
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

      <!-- MODAL PARA CREAR O EDITAR UN SALÓN DEL PROPIETARIO -->
      <div class="modal fade" id="ownerVenueFormModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
          <div class="modal-content border-0 rounded-4 shadow-lg">
            <div class="modal-header bg-dark text-white">
              <h5 class="modal-title fw-bold" id="ownerVenueModalTitle">Registrar Nuevo Salón de Eventos</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
            </div>
            <div class="modal-body p-4">
              <form id="formOwnerSaveVenue" novalidate>
                <input type="hidden" id="ovId" value="" />
                <div class="row g-3">
                  <div class="col-md-8">
                    <label class="form-label small fw-bold" for="ovName">Nombre del Salón *</label>
                    <input type="text" id="ovName" class="form-control" required placeholder="Ej. Gran Salón Real Illimani" />
                  </div>
                  <div class="col-md-4">
                    <label class="form-label small fw-bold" for="ovStyle">Estilo Arquitectónico</label>
                    <input type="text" id="ovStyle" class="form-control" value="Contemporáneo de Gala" />
                  </div>

                  <div class="col-12">
                    <label class="form-label small fw-bold" for="ovTagline">Resumen corto (Tagline) *</label>
                    <input type="text" id="ovTagline" class="form-control" required placeholder="Ej. Elegancia, jardines y pista LED en el corazón de la ciudad" />
                  </div>

                  <div class="col-md-4">
                    <label class="form-label small fw-bold" for="ovCity">Ciudad *</label>
                    <select id="ovCity" class="form-select">
                      <option value="La Paz" selected>La Paz</option>
                      <option value="El Alto">El Alto</option>
                    </select>
                  </div>
                  <div class="col-md-4">
                    <label class="form-label small fw-bold" for="ovZone">Zona *</label>
                    <input type="text" id="ovZone" class="form-control" required placeholder="Ej. Calacoto / Ciudad Satélite" />
                  </div>
                  <div class="col-md-4">
                    <label class="form-label small fw-bold" for="ovModality">Modalidad de Alquiler</label>
                    <select id="ovModality" class="form-select">
                      <option value="ambos" selected>Jornada Completa y Por Horas</option>
                      <option value="jornada_completa">Solo Jornada Completa</option>
                      <option value="por_horas">Solo Por Horas</option>
                    </select>
                  </div>

                  <div class="col-md-8">
                    <label class="form-label small fw-bold" for="ovAddress">Dirección exacta *</label>
                    <input type="text" id="ovAddress" class="form-control" required placeholder="Ej. Av. Ballivián N° 1450" />
                  </div>
                  <div class="col-md-4">
                    <label class="form-label small fw-bold" for="ovReference">Punto de referencia</label>
                    <input type="text" id="ovReference" class="form-control" placeholder="Ej. Cerca del Teleférico" />
                  </div>

                  <div class="col-md-3">
                    <label class="form-label small fw-bold" for="ovBasePrice">Precio Jornada (Bs.) *</label>
                    <input type="number" id="ovBasePrice" class="form-control numeric-font" required min="500" step="100" value="7500" />
                  </div>
                  <div class="col-md-3">
                    <label class="form-label small fw-bold" for="ovHourlyPrice">Precio/Hora (Bs.)</label>
                    <input type="number" id="ovHourlyPrice" class="form-control numeric-font" min="100" step="50" value="850" />
                  </div>
                  <div class="col-md-3">
                    <label class="form-label small fw-bold" for="ovMaxCap">Capacidad Máx. *</label>
                    <input type="number" id="ovMaxCap" class="form-control numeric-font" required min="20" step="10" value="300" />
                  </div>
                  <div class="col-md-3">
                    <label class="form-label small fw-bold" for="ovArea">Superficie (m²)</label>
                    <input type="number" id="ovArea" class="form-control numeric-font" min="50" value="480" />
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-bold" for="ovLat">Latitud (La Paz / El Alto)</label>
                    <input type="number" id="ovLat" class="form-control numeric-font" step="0.0001" value="-16.5250" />
                  </div>
                  <div class="col-md-6">
                    <label class="form-label small fw-bold" for="ovLng">Longitud (La Paz / El Alto)</label>
                    <input type="number" id="ovLng" class="form-control numeric-font" step="0.0001" value="-68.1150" />
                  </div>

                  <div class="col-12">
                    <label class="form-label small fw-bold" for="ovDescription">Descripción detallada *</label>
                    <textarea id="ovDescription" class="form-control" rows="3" required placeholder="Describe la arquitectura, equipamiento de sonido, luces, cocina y ventajas del salón..."></textarea>
                  </div>

                  <!-- Fotografías: URL o subida local validada -->
                  <div class="col-md-7">
                    <label class="form-label small fw-bold" for="ovImageUrl">URL de Fotografía Principal</label>
                    <input
                      type="url"
                      id="ovImageUrl"
                      class="form-control form-control-sm"
                      placeholder="https://images.unsplash.com/..."
                      value="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85"
                    />
                  </div>
                  <div class="col-md-5">
                    <label class="form-label small fw-bold" for="ovImageFile">O subir foto desde tu equipo (JPG/PNG/WebP)</label>
                    <input type="file" id="ovImageFile" class="form-control form-control-sm" accept="image/jpeg,image/png,image/webp" />
                  </div>
                </div>

                <div class="mt-4 d-flex justify-content-end gap-2">
                  <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancelar</button>
                  <button type="submit" class="btn btn-altus-gold px-4">
                    <i class="bi bi-check2-circle me-1"></i>Guardar Establecimiento
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
