import { store } from '../hooks/useStore.js';
import { escapeHtml } from '../utils/formatters.js';

export function renderNavbar() {
  const user = store.user;
  const unreadNotifs = (store.notifications || []).filter((n) => !n.is_read).length;
  const isOwnerOrAdmin = user && (user.role === 'propietario' || user.role === 'admin');
  const isHome = store.currentView === 'home';

  return `
    <header class="altus-navbar ${isHome ? 'navbar-overlay-home' : 'navbar-solid-glass sticky-top'}">
      <nav class="navbar navbar-expand-lg py-2">
        <div class="container-fluid px-3 px-xl-5">
          <!-- En vistas internas mostramos la marca a la izquierda; en Home el título vive dentro del panel de cristal izquierdo como en la foto -->
          <a
            class="brand-mark ${isHome ? 'd-lg-none' : ''}"
            href="#home"
            data-nav="home"
          >
            <span class="brand-title">CHOLETS PRECIOSOS</span>
          </a>

          <!-- Espaciador en escritorio cuando estamos en Home para alinear la cápsula a la derecha -->
          ${isHome ? '<div class="d-none d-lg-block"></div>' : ''}

          <!-- Botón menú móvil -->
          <button
            class="navbar-toggler border-0 shadow-none text-white ms-auto"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#altusMainNavbar"
            aria-controls="altusMainNavbar"
            aria-expanded="false"
            aria-label="Mostrar u ocultar menú de navegación"
          >
            <i class="bi bi-list fs-2 text-white"></i>
          </button>

          <!-- Cápsula Superior Derecha de Cristal (Idéntica a la imagen de referencia) -->
          <div class="collapse navbar-collapse justify-content-end" id="altusMainNavbar">
            <div class="ref-floating-pill-navbar d-flex flex-column flex-lg-row align-items-lg-center gap-2 mt-3 mt-lg-0">
              <ul class="navbar-nav align-items-lg-center gap-1 me-lg-2">
                <li class="nav-item">
                  <button
                    type="button"
                    class="nav-link nav-pill-link ${store.currentView === 'home' ? 'active' : ''}"
                    data-nav="home"
                  >
                    INICIO
                  </button>
                </li>
                <li class="nav-item">
                  <button
                    type="button"
                    class="nav-link nav-pill-link ${store.currentView === 'explore' ? 'active' : ''}"
                    data-nav="explore"
                  >
                    GALERÍA
                  </button>
                </li>
                <li class="nav-item">
                  <button
                    type="button"
                    class="nav-link nav-pill-link ${store.currentView === 'explore-map' ? 'active' : ''}"
                    data-nav="explore-map"
                  >
                    MAPA DE PRECIOS
                  </button>
                </li>
                <li class="nav-item">
                  <button
                    type="button"
                    class="nav-link nav-pill-link ${store.currentView === 'my-bookings' ? 'active' : ''}"
                    data-nav="${user ? 'my-bookings' : 'about-us'}"
                  >
                    ${user ? 'MIS RESERVAS' : 'SOBRE NOSOTROS'}
                    ${
                      unreadNotifs > 0
                        ? `<span class="badge rounded-pill bg-danger ms-1 numeric-font">${unreadNotifs}</span>`
                        : ''
                    }
                  </button>
                </li>
                ${
                  isOwnerOrAdmin
                    ? `
                  <li class="nav-item">
                    <button
                      type="button"
                      class="nav-link nav-pill-link ${store.currentView === 'owner-dashboard' ? 'active' : ''}"
                      data-nav="owner-dashboard"
                    >
                      PANEL ${user.role === 'admin' ? 'ADMIN' : 'DUEÑO'}
                    </button>
                  </li>
                `
                    : ''
                }
              </ul>

              <!-- Iconos sociales circulares + Acceso de usuario como en la esquina superior derecha de la foto -->
              <div class="d-flex flex-wrap align-items-center gap-2 ps-lg-2">
                ${
                  user
                    ? `
                  <button
                    type="button"
                    class="btn btn-sm neo-nav-publish-btn rounded-pill px-3 py-1"
                    id="btnPublishVenueNav"
                  >
                    <i class="bi bi-plus-lg me-1 text-warning"></i>Publicar
                  </button>
                  <div class="dropdown">
                    <button
                      class="btn btn-sm neo-nav-user-btn rounded-pill d-inline-flex align-items-center gap-2 px-3 py-1 dropdown-toggle"
                      type="button"
                      data-bs-toggle="dropdown"
                      aria-expanded="false"
                    >
                      <i class="bi bi-person-check-fill text-warning"></i>
                      <span class="text-truncate" style="max-width: 115px;">${escapeHtml(user.fullName)}</span>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-4 p-2 mt-2 neo-dropdown-glass">
                      <li class="px-3 py-2 border-bottom border-secondary border-opacity-25 mb-1">
                        <div class="fw-bold small text-white">${escapeHtml(user.fullName)}</div>
                        <div class="text-white-50" style="font-size: 0.74rem;">${escapeHtml(user.email)}</div>
                      </li>
                      <li>
                        <button class="dropdown-item rounded-3 py-2 small fw-semibold text-white" type="button" data-nav="my-bookings">
                          <i class="bi bi-calendar-event me-2 text-info"></i>Mis Solicitudes y Mensajes
                        </button>
                      </li>
                      ${
                        isOwnerOrAdmin
                          ? `
                        <li>
                          <button class="dropdown-item rounded-3 py-2 small fw-semibold text-white" type="button" data-nav="owner-dashboard">
                            <i class="bi bi-building-gear me-2 text-warning"></i>Panel de Establecimientos
                          </button>
                        </li>
                      `
                          : ''
                      }
                      <li>
                        <button class="dropdown-item rounded-3 py-2 small fw-semibold text-white" type="button" id="btnOpenProfileModal">
                          <i class="bi bi-person-gear me-2 text-light"></i>Editar Mi Perfil
                        </button>
                      </li>
                      <li><hr class="dropdown-divider border-secondary border-opacity-25 my-1"></li>
                      <li>
                        <button class="dropdown-item rounded-3 py-2 small fw-semibold text-danger" type="button" id="btnLogout">
                          <i class="bi bi-box-arrow-right me-2"></i>Cerrar Sesión
                        </button>
                      </li>
                    </ul>
                  </div>
                `
                    : `
                  <button
                    type="button"
                    class="btn btn-sm neo-nav-publish-btn rounded-pill px-3 py-1"
                    id="btnOpenAuthModal"
                  >
                    <i class="bi bi-person-fill me-1"></i>Ingresar
                  </button>
                `
                }

                <div class="d-inline-flex align-items-center gap-2 ms-1">
                  <a
                    href="https://www.facebook.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="neo-social-circle text-decoration-none"
                    title="Síguenos en Facebook"
                    aria-label="Facebook"
                  >
                    <i class="bi bi-facebook"></i>
                  </a>
                  <a
                    href="https://x.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="neo-social-circle text-decoration-none"
                    title="Síguenos en X / Twitter"
                    aria-label="X Twitter"
                  >
                    <i class="bi bi-twitter-x"></i>
                  </a>
                  <a
                    href="https://www.instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="neo-social-circle text-decoration-none"
                    title="Síguenos en Instagram"
                    aria-label="Instagram"
                  >
                    <i class="bi bi-instagram"></i>
                  </a>
                  <a
                    href="https://www.tiktok.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="neo-social-circle text-decoration-none"
                    title="Síguenos en TikTok"
                    aria-label="TikTok"
                  >
                    <i class="bi bi-tiktok"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  `;
}
