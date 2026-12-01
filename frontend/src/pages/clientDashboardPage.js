import { store } from '../hooks/useStore.js';
import {
  formatBs,
  formatDateSpanish,
  escapeHtml,
  bookingStatusBadge
} from '../utils/formatters.js';
import { buildWhatsAppVenueUrl } from '../utils/whatsapp.js';

export function renderClientDashboardPage({ bookings = [], messages = [], notifications = [] }) {
  const user = store.user;
  if (!user) return '';

  const pendingCount = bookings.filter((b) => b.status === 'pendiente').length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmada').length;
  const finalizedCount = bookings.filter((b) => b.status === 'finalizada').length;

  return `
    <div class="container py-4 animate-view-enter">
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <span class="badge bg-primary-subtle text-primary-emphasis mb-1">PANEL DEL CLIENTE</span>
          <h1 class="h3 fw-bold mb-0">Mis Reservas, Solicitudes y Mensajes</h1>
          <p class="small text-muted mb-0">
            Hola, <strong>${escapeHtml(user.fullName)}</strong>. Consulta el estado en tiempo real de tus solicitudes y comunícate con los propietarios.
          </p>
        </div>
        <button type="button" class="btn btn-altus-primary rounded-pill px-4" data-nav="explore">
          <i class="bi bi-compass me-1"></i>Explorar más salones
        </button>
      </div>

      <!-- Tarjetas resumen -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="stat-metric-card">
            <div class="small text-muted fw-semibold">Total Solicitudes</div>
            <div class="h3 fw-bold mb-0 numeric-font">${bookings.length}</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-metric-card">
            <div class="small text-warning-emphasis fw-semibold">Pendientes</div>
            <div class="h3 fw-bold mb-0 numeric-font text-warning">${pendingCount}</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-metric-card">
            <div class="small text-success-emphasis fw-semibold">Confirmadas</div>
            <div class="h3 fw-bold mb-0 numeric-font text-success">${confirmedCount}</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="stat-metric-card">
            <div class="small text-primary-emphasis fw-semibold">Eventos Finalizados</div>
            <div class="h3 fw-bold mb-0 numeric-font text-primary">${finalizedCount}</div>
          </div>
        </div>
      </div>

      <div class="row g-4">
        <!-- Listado de Reservas del Cliente -->
        <div class="col-lg-8">
          <div class="bg-white p-4 rounded-4 border shadow-xs">
            <h2 class="h5 fw-bold mb-3">
              <i class="bi bi-calendar2-week text-primary me-2"></i>Historial y Estado de Mis Solicitudes
            </h2>

            ${
              bookings.length === 0
                ? `
              <div class="text-center py-5">
                <i class="bi bi-calendar-x display-5 text-muted"></i>
                <h3 class="h6 fw-bold mt-3">Aún no has enviado solicitudes de reserva</h3>
                <p class="small text-muted">Explora los salones disponibles en La Paz y El Alto para solicitar tu fecha.</p>
                <button type="button" class="btn btn-altus-gold btn-sm px-4" data-nav="explore">Buscar Salones</button>
              </div>
            `
                : `
              <div class="d-grid gap-3">
                ${bookings
                  .map((b) => {
                    const waUrl = buildWhatsAppVenueUrl({
                      venue: b,
                      date: b.event_date,
                      slot: b.schedule_slot,
                      guests: b.guest_count,
                      eventType: b.event_type,
                      totalPriceBs: b.total_price_bs,
                      bookingCode: b.booking_code,
                      clientName: b.client_name
                    });

                    return `
                    <div class="p-3 rounded-4 border bg-light bg-opacity-50">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                        <div>
                          <span class="badge bg-dark text-warning numeric-font me-2">${escapeHtml(
                            b.booking_code
                          )}</span>
                          <span class="small text-muted">
                            <i class="bi bi-geo-alt-fill text-danger me-1"></i>${escapeHtml(
                              b.venue_city
                            )} &middot; ${escapeHtml(b.venue_zone)}
                          </span>
                        </div>
                        ${bookingStatusBadge(b.status)}
                      </div>

                      <div class="row align-items-center g-3">
                        <div class="col-md-7">
                          <h3 class="h6 fw-bold mb-1">
                            <a href="#venue/${escapeHtml(b.venue_slug)}" data-open-venue="${escapeHtml(
                      b.venue_slug
                    )}" class="text-dark text-decoration-none">
                              ${escapeHtml(b.venue_name)}
                            </a>
                          </h3>
                          <div class="small text-slate-700 mb-1">
                            <i class="bi bi-calendar-event me-1 text-primary"></i>
                            <strong>${formatDateSpanish(b.event_date)}</strong> (${escapeHtml(
                      b.start_time
                    )} a ${escapeHtml(b.end_time)}) &middot;
                            <strong>${b.guest_count} invitados</strong> &middot; ${escapeHtml(b.event_type)}
                          </div>
                          <div class="small text-muted">
                            Propietario: <strong>${escapeHtml(b.business_name)}</strong>
                          </div>
                          ${
                            b.owner_response_note
                              ? `<div class="mt-2 p-2 rounded-3 bg-white border small">
                                  <strong class="text-primary"><i class="bi bi-chat-quote-fill me-1"></i>Respuesta del propietario:</strong>
                                  ${escapeHtml(b.owner_response_note)}
                                </div>`
                              : ''
                          }
                        </div>

                        <div class="col-md-5 text-md-end">
                          <div class="h5 fw-bold text-dark numeric-font mb-2">${formatBs(
                            b.total_price_bs
                          )}</div>
                          <div class="d-flex flex-wrap justify-content-md-end gap-2">
                            <a
                              href="${waUrl}"
                              target="_blank"
                              rel="noopener noreferrer"
                              class="btn btn-sm btn-whatsapp-direct"
                            >
                              <i class="bi bi-whatsapp me-1"></i>Coordinar por WhatsApp
                            </a>
                            <button
                              type="button"
                              class="btn btn-sm btn-outline-dark"
                              data-open-venue="${escapeHtml(b.venue_slug)}"
                            >
                              Ver Salón
                            </button>
                            ${
                              b.status === 'pendiente'
                                ? `
                              <button
                                type="button"
                                class="btn btn-sm btn-outline-danger"
                                data-cancel-booking="${b.id}"
                              >
                                Cancelar
                              </button>
                            `
                                : ''
                            }
                          </div>
                        </div>
                      </div>
                    </div>
                  `;
                  })
                  .join('')}
              </div>
            `
            }
          </div>
        </div>

        <!-- Bandeja de Notificaciones y Mensajería Interna -->
        <div class="col-lg-4">
          <div class="bg-white p-4 rounded-4 border shadow-xs mb-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h2 class="h6 fw-bold mb-0">
                <i class="bi bi-bell-fill text-warning me-2"></i>Notificaciones Recientes
              </h2>
              <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" id="btnMarkNotifsRead">
                Marcar leídas
              </button>
            </div>
            <div class="d-grid gap-2">
              ${
                notifications.length === 0
                  ? `<p class="small text-muted mb-0">No tienes notificaciones pendientes.</p>`
                  : notifications
                      .slice(0, 6)
                      .map(
                        (n) => `
                  <div class="p-2 rounded-3 border ${n.is_read ? 'bg-light' : 'bg-warning-subtle border-warning'} small">
                    <div class="fw-bold text-dark">${escapeHtml(n.title)}</div>
                    <div class="text-muted" style="font-size: 0.78rem;">${escapeHtml(n.message)}</div>
                  </div>
                `
                      )
                      .join('')
              }
            </div>
          </div>

          <div class="bg-white p-4 rounded-4 border shadow-xs">
            <h2 class="h6 fw-bold mb-3">
              <i class="bi bi-envelope-paper-fill text-primary me-2"></i>Mensajes con Propietarios
            </h2>
            <div class="d-grid gap-2">
              ${
                messages.length === 0
                  ? `<p class="small text-muted mb-0">Tus consultas enviadas a propietarios aparecerán aquí.</p>`
                  : messages
                      .slice(0, 8)
                      .map(
                        (m) => `
                  <div class="p-3 rounded-3 bg-light border small">
                    <div class="d-flex justify-content-between mb-1">
                      <strong class="text-dark">${escapeHtml(m.venue_name)}</strong>
                      <span class="text-muted" style="font-size: 0.7rem;">${escapeHtml(
                        String(m.created_at).slice(0, 10)
                      )}</span>
                    </div>
                    <div class="text-muted mb-1" style="font-size: 0.75rem;">
                      De: ${escapeHtml(m.sender_name)} &rarr; Para: ${escapeHtml(m.receiver_name)}
                    </div>
                    <div class="text-dark">${escapeHtml(m.content)}</div>
                  </div>
                `
                      )
                      .join('')
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
