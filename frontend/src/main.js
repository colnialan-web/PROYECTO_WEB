import { api, getStoredToken, setStoredToken } from './services/api.js';
import { store, resetFilters } from './hooks/useStore.js';
import { renderNavbar } from './components/navbar.js';
import { renderGlobalModals } from './components/modals.js';
import { renderFooter } from './layouts/appShell.js';
import { renderHomePage } from './pages/homePage.js';
import { renderExplorerPage, renderPriceMapPage } from './pages/explorerPage.js';
import { renderVenueDetailPage } from './pages/venueDetailPage.js';
import { renderClientDashboardPage } from './pages/clientDashboardPage.js';
import { renderOwnerDashboardPage } from './pages/ownerDashboardPage.js';
import { renderCalendarWidget, getAdjacentMonth } from './components/calendarWidget.js';
import { mountVenuesMap, destroyActiveMap, highlightVenueOnMap } from './components/mapView.js';
import { openLightbox } from './components/lightboxGallery.js';
import { formatBs, formatDateSpanish } from './utils/formatters.js';
import { buildWhatsAppVenueUrl } from './utils/whatsapp.js';

let explorerShowMap = true;
let activeVenueDetail = null;
let activeCalendarData = null;
let activeGalleryCategory = 'todas';
let activeOwnerTab = 'overview';
let activeOwnerCalVenueId = null;
let uploadedVenueImageBase64 = '';

function notifyToast(icon, title, text = '') {
  if (typeof window.Swal !== 'undefined') {
    window.Swal.fire({
      icon,
      title,
      text,
      confirmButtonColor: '#0f172a',
      confirmButtonText: 'Entendido'
    });
  } else {
    alert(`${title}\n${text}`);
  }
}

function runGsapEntrance() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (typeof window.gsap !== 'undefined') {
    window.gsap.fromTo(
      '.venue-card, .stat-metric-card, .category-card-pill',
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.42, stagger: 0.04, ease: 'power2.out', clearProps: 'all' }
    );
  }
}

function renderShellHeaderAndModals() {
  const headerRoot = document.getElementById('appHeaderRoot');
  const modalsRoot = document.getElementById('appModalsRoot');
  const footerRoot = document.getElementById('appFooterRoot');

  if (headerRoot) headerRoot.innerHTML = renderNavbar();
  if (modalsRoot) modalsRoot.innerHTML = renderGlobalModals();
  if (footerRoot) footerRoot.innerHTML = renderFooter();

  bindGlobalEvents();
}

export async function navigateTo(view, slug = null) {
  destroyActiveMap();
  store.currentView = view;
  if (slug) store.currentVenueSlug = slug;

  renderShellHeaderAndModals();

  const mainRoot = document.getElementById('appMainRoot');
  if (!mainRoot) return;

  // Skeleton de carga fluido
  mainRoot.innerHTML = `
    <div class="container py-5">
      <div class="skeleton-box mb-4" style="height: 220px;"></div>
      <div class="row g-4">
        <div class="col-md-4"><div class="skeleton-box" style="height: 320px;"></div></div>
        <div class="col-md-4"><div class="skeleton-box" style="height: 320px;"></div></div>
        <div class="col-md-4"><div class="skeleton-box" style="height: 320px;"></div></div>
      </div>
    </div>
  `;

  window.scrollTo({ top: 0, behavior: 'smooth' });

  try {
    if (view === 'home') {
      window.history.replaceState(null, '', '#home');
      const { venues } = await api.getVenues();
      mainRoot.innerHTML = renderHomePage(venues);
      bindHomePageEvents();
      runGsapEntrance();
    } else if (view === 'explore') {
      window.history.replaceState(null, '', '#explore');
      const { venues } = await api.getVenues(store.filters);
      mainRoot.innerHTML = renderExplorerPage(venues, { showMap: explorerShowMap });
      bindExplorerPageEvents(venues);
      runGsapEntrance();
    } else if (view === 'explore-map') {
      window.history.replaceState(null, '', '#mapa-precios');
      const { venues } = await api.getVenues(store.filters);
      mainRoot.innerHTML = renderPriceMapPage(venues);
      bindPriceMapPageEvents(venues);
      runGsapEntrance();
    } else if (view === 'about-us') {
      window.history.replaceState(null, '', '#home');
      store.currentView = 'home';
      renderShellHeaderAndModals();
      const { venues } = await api.getVenues();
      mainRoot.innerHTML = renderHomePage(venues);
      bindHomePageEvents();
      runGsapEntrance();
      setTimeout(() => {
        const benefitsSec = document.querySelector('.neo-glass-feature-card');
        benefitsSec?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 220);
    } else if (view === 'venue-detail') {
      const targetSlug = slug || store.currentVenueSlug;
      window.history.replaceState(null, '', `#venue/${targetSlug}`);
      const { venue } = await api.getVenueDetail(targetSlug, store.filters.date || '');
      const initialMonth = (store.filters.date || new Date().toISOString().slice(0, 10)).slice(0, 7);
      const { calendar } = await api.getVenueCalendar(venue.id, initialMonth);

      activeVenueDetail = venue;
      activeCalendarData = calendar;
      activeGalleryCategory = 'todas';

      // Seleccionar fecha inicial disponible
      const todayISO = new Date().toISOString().slice(0, 10);
      let selectedDate = store.filters.date || '';
      if (!selectedDate) {
        const firstFree = (calendar.days || []).find(
          (d) => d.date >= todayISO && d.status === 'disponible'
        );
        selectedDate = firstFree ? firstFree.date : todayISO;
      }

      mainRoot.innerHTML = renderVenueDetailPage({
        venue,
        calendarData: calendar,
        selectedDate,
        galleryFilter: activeGalleryCategory
      });
      bindVenueDetailEvents(venue, selectedDate);
      runGsapEntrance();
    } else if (view === 'my-bookings') {
      if (!store.user) {
        openAuthModal();
        return navigateTo('home');
      }
      window.history.replaceState(null, '', '#my-bookings');
      const [{ bookings }, { messages, notifications }] = await Promise.all([
        api.getMyBookings(),
        api.getMessages()
      ]);
      store.notifications = notifications || [];
      mainRoot.innerHTML = renderClientDashboardPage({ bookings, messages, notifications });
      bindClientDashboardEvents();
      runGsapEntrance();
    } else if (view === 'owner-dashboard') {
      if (!store.user || !['propietario', 'admin'].includes(store.user.role)) {
        notifyToast(
          'warning',
          'Acceso para Propietarios',
          'Inicia sesión con una cuenta de Propietario (puedes usar el acceso rápido de demostración en 1 clic) para administrar establecimientos.'
        );
        openAuthModal();
        return navigateTo('home');
      }
      window.history.replaceState(null, '', '#owner-dashboard');
      const scope = store.user.role === 'admin' ? 'all' : 'own';
      const dashboardData = await api.getOwnerDashboard(scope);
      const venuesList = dashboardData.venues || [];
      const targetVenue =
        venuesList.find((v) => v.id === Number(activeOwnerCalVenueId)) || venuesList[0] || null;

      let calData = null;
      if (targetVenue) {
        activeOwnerCalVenueId = targetVenue.id;
        const resCal = await api.getVenueCalendar(targetVenue.id);
        calData = resCal.calendar;
      }

      mainRoot.innerHTML = renderOwnerDashboardPage({
        dashboardData,
        selectedVenueForCal: targetVenue,
        calendarData: calData,
        activeTab: activeOwnerTab
      });
      bindOwnerDashboardEvents(dashboardData, calData);
      runGsapEntrance();
    }
  } catch (err) {
    mainRoot.innerHTML = `
      <div class="container py-5">
        <div class="p-4 bg-white rounded-4 border text-center shadow-xs">
          <i class="bi bi-exclamation-triangle-fill text-danger display-5"></i>
          <h3 class="h5 fw-bold mt-3">Ocurrió un inconveniente al cargar la vista</h3>
          <p class="small text-muted">${err.message}</p>
          <button type="button" class="btn btn-altus-primary btn-sm px-4" id="btnRetryHome">Volver al Inicio</button>
        </div>
      </div>
    `;
    document.getElementById('btnRetryHome')?.addEventListener('click', () => navigateTo('home'));
  }
}

function openAuthModal(defaultTab = 'login') {
  const modalEl = document.getElementById('altusAuthModal');
  if (!modalEl || typeof window.bootstrap === 'undefined') return;
  const modal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
  if (defaultTab === 'register') {
    document.getElementById('tab-register-btn')?.click();
  }
}

function closeAuthModal() {
  const modalEl = document.getElementById('altusAuthModal');
  if (!modalEl || typeof window.bootstrap === 'undefined') return;
  const modal = window.bootstrap.Modal.getInstance(modalEl);
  if (modal) modal.hide();
}

function bindGlobalEvents() {
  // Navegación declarativa en cabecera y pie de página
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.dataset.nav;
      navigateTo(target);
    });
  });

  // Enlaces rápidos de zona en el footer
  document.querySelectorAll('[data-quick-zone]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const [city, zone] = el.dataset.quickZone.split(':');
      resetFilters();
      store.filters.city = city;
      store.filters.zone = zone;
      navigateTo('explore');
    });
  });

  // Botón abrir modal de login
  document.getElementById('btnOpenAuthModal')?.addEventListener('click', () => openAuthModal('login'));

  // Botón publicar salón en navbar
  document.getElementById('btnPublishVenueNav')?.addEventListener('click', () => {
    if (store.user && ['propietario', 'admin'].includes(store.user.role)) {
      activeOwnerTab = 'venues';
      navigateTo('owner-dashboard');
    } else {
      openAuthModal('register');
      const roleSelect = document.getElementById('regRole');
      if (roleSelect) {
        roleSelect.value = 'propietario';
        roleSelect.dispatchEvent(new Event('change'));
      }
    }
  });

  // Botón perfil de usuario
  document.getElementById('btnOpenProfileModal')?.addEventListener('click', () => {
    const modalEl = document.getElementById('altusProfileModal');
    if (modalEl && window.bootstrap) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  });

  // Cerrar sesión
  document.getElementById('btnLogout')?.addEventListener('click', () => {
    setStoredToken('');
    store.user = null;
    store.notifications = [];
    notifyToast('success', 'Sesión cerrada', 'Has cerrado sesión correctamente.');
    navigateTo('home');
  });

  // Toggle de visibilidad de contraseña (patrón de Ejemplo9.html)
  document.querySelectorAll('.btn-toggle-pass').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      const icon = btn.querySelector('i');
      if (!input) return;
      if (input.type === 'password') {
        input.type = 'text';
        icon?.classList.replace('bi-eye', 'bi-eye-slash');
      } else {
        input.type = 'password';
        icon?.classList.replace('bi-eye-slash', 'bi-eye');
      }
    });
  });

  // Mostrar campos de empresa si elige rol propietario en registro
  document.getElementById('regRole')?.addEventListener('change', (e) => {
    const ownerFields = document.getElementById('regOwnerFields');
    if (ownerFields) {
      ownerFields.classList.toggle('d-none', e.target.value !== 'propietario');
    }
  });

  // Botones de acceso rápido de demostración (1 clic)
  document.querySelectorAll('[data-demo-login]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        const email = btn.dataset.demoLogin;
        const password = btn.dataset.demoPass;
        const res = await api.login({ email, password });
        setStoredToken(res.token);
        store.user = res.user;
        closeAuthModal();
        notifyToast(
          'success',
          `¡Bienvenido(a), ${res.user.fullName}!`,
          `Has ingresado con el rol: ${res.user.role.toUpperCase()}.`
        );
        if (['propietario', 'admin'].includes(res.user.role)) {
          navigateTo('owner-dashboard');
        } else {
          navigateTo(store.currentView);
        }
      } catch (err) {
        notifyToast('error', 'Error de acceso', err.message);
      }
    });
  });

  // Formulario de Login
  document.getElementById('formLogin')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const res = await api.login({ email, password });
      setStoredToken(res.token);
      store.user = res.user;
      closeAuthModal();
      notifyToast('success', `¡Hola, ${res.user.fullName}!`, 'Sesión iniciada correctamente.');
      if (['propietario', 'admin'].includes(res.user.role)) {
        navigateTo('owner-dashboard');
      } else {
        navigateTo(store.currentView);
      }
    } catch (err) {
      notifyToast('error', 'No se pudo iniciar sesión', err.message);
    }
  });

  // Formulario de Registro
  document.getElementById('formRegister')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const fullName = document.getElementById('regFullName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const phone = document.getElementById('regPhone').value.trim();
      const city = document.getElementById('regCity').value;
      const role = document.getElementById('regRole').value;
      const businessName = document.getElementById('regBusinessName')?.value.trim() || '';
      const password = document.getElementById('regPassword').value;
      const confirmPassword = document.getElementById('regConfirmPassword').value;

      if (password !== confirmPassword) {
        return notifyToast('error', 'Contraseñas no coinciden', 'Verifica que ambas contraseñas sean iguales.');
      }

      const res = await api.register({
        fullName,
        email,
        phone,
        city,
        role,
        businessName,
        password
      });

      setStoredToken(res.token);
      store.user = res.user;
      closeAuthModal();
      notifyToast('success', '¡Cuenta creada exitosamente!', `Bienvenido(a) a ALTUS EVENTOS, ${res.user.fullName}.`);
      if (role === 'propietario') {
        navigateTo('owner-dashboard');
      } else {
        navigateTo(store.currentView);
      }
    } catch (err) {
      notifyToast('error', 'Error en el registro', err.message);
    }
  });

  // Formulario de Recuperación de Contraseña
  document.getElementById('formRecoverPassword')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const email = document.getElementById('recoverEmail').value.trim();
      const newPassword = document.getElementById('recoverNewPass').value;
      const res = await api.recoverPassword({ email, newPassword });
      notifyToast('success', 'Contraseña restablecida', res.message);
      document.getElementById('tab-login-btn')?.click();
    } catch (err) {
      notifyToast('error', 'No se pudo recuperar', err.message);
    }
  });

  // Formulario de Actualizar Perfil
  document.getElementById('formUpdateProfile')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const payload = {
        fullName: document.getElementById('profFullName').value.trim(),
        phone: document.getElementById('profPhone').value.trim(),
        city: document.getElementById('profCity').value,
        businessName: document.getElementById('profBusinessName')?.value.trim(),
        officeAddress: document.getElementById('profOfficeAddress')?.value.trim()
      };
      const res = await api.updateProfile(payload);
      store.user = res.user;
      const modalEl = document.getElementById('altusProfileModal');
      if (modalEl && window.bootstrap) {
        window.bootstrap.Modal.getInstance(modalEl)?.hide();
      }
      renderShellHeaderAndModals();
      notifyToast('success', 'Perfil actualizado', 'Tus datos de contacto fueron guardados.');
    } catch (err) {
      notifyToast('error', 'Error al actualizar', err.message);
    }
  });
}

function bindVenueCardLinks() {
  // Enlazar también cualquier botón [data-nav] renderizado dentro de #appMainRoot
  document.querySelectorAll('#appMainRoot [data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(el.dataset.nav);
    });
  });

  document.querySelectorAll('[data-open-venue]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo('venue-detail', el.dataset.openVenue);
    });
  });

  document.querySelectorAll('[data-locate-map]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const venueId = Number(btn.dataset.locateMap);
      const mapEl = document.getElementById('explorerLeafletMap') || document.getElementById('priceMapLeafletContainer');
      if (mapEl) {
        mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        highlightVenueOnMap(venueId, { openPopup: true });
      } else {
        navigateTo('explore-map').then(() => {
          setTimeout(() => {
            highlightVenueOnMap(venueId, { openPopup: true });
          }, 280);
        });
      }
    });
  });
}

function bindHomePageEvents() {
  bindVenueCardLinks();

  // Buscador principal del Hero (incluye búsqueda rápida de texto + filtros)
  document.getElementById('heroSearchForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    resetFilters();
    store.filters.search = document.getElementById('heroQuickKeyword')?.value.trim() || '';
    store.filters.city = document.getElementById('heroCity')?.value || '';
    store.filters.eventType = document.getElementById('heroEventType')?.value || 'todos';
    store.filters.date = document.getElementById('heroDate')?.value || '';
    store.filters.guests = document.getElementById('heroGuests')?.value || '';
    navigateTo('explore');
  });

  // Pins interactivos sobre la fachada Neo-Andina del Cholet (hover actualiza vista previa, clic abre ficha)
  const updateHotspotPreview = (btn) => {
    document.querySelectorAll('.neo-building-hotspot').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const cityEl = document.getElementById('hotspotPreviewCity');
    const nameEl = document.getElementById('hotspotPreviewName');
    const capEl = document.getElementById('hotspotPreviewCap');
    const priceEl = document.getElementById('hotspotPreviewPrice');
    const openBtn = document.getElementById('btnOpenHotspotVenue');

    if (cityEl) cityEl.innerHTML = btn.dataset.hotspotZone || '';
    if (nameEl) nameEl.textContent = btn.dataset.hotspotName || '';
    if (capEl) capEl.textContent = `(${btn.dataset.hotspotCap || ''})`;
    if (priceEl) priceEl.textContent = btn.dataset.hotspotPrice || '';
    if (openBtn) openBtn.dataset.openVenue = btn.dataset.hotspotSlug || '';
  };

  document.querySelectorAll('.neo-building-hotspot').forEach((btn) => {
    btn.addEventListener('mouseenter', () => updateHotspotPreview(btn));
    btn.addEventListener('click', () => {
      updateHotspotPreview(btn);
      const slug = btn.dataset.hotspotSlug;
      if (slug) navigateTo('venue-detail', slug);
    });
  });

  // Botón "REPRODUCIR RECORRIDO" estilo cápsula de cristal
  document.getElementById('btnPlayVirtualTour')?.addEventListener('click', () => {
    if (typeof window.Swal !== 'undefined') {
      window.Swal.fire({
        title: 'Arquitectura Neo-Andina & Salones de Gala',
        html: `
          <div class="text-start small">
            <div class="rounded-4 overflow-hidden mb-3 position-relative" style="height: 210px; background: #090d16;">
              <img
                src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=85"
                alt="Recorrido Salones y Cholets"
                style="width:100%;height:100%;object-fit:cover;opacity:0.88;"
              />
              <span class="badge bg-warning text-dark position-absolute top-0 start-0 m-2">
                LA PAZ &middot; EL ALTO &middot; BOLIVIA
              </span>
            </div>
            <p class="mb-2 text-light opacity-75">
              Desde los imponentes <strong>Cholets Imperiales</strong> de Villa Adela, Ciudad Satélite y 16 de Julio en <strong>El Alto</strong>,
              hasta los jardines climatizados y salones de cristal en Calacoto, Achumani y Sopocachi en <strong>La Paz</strong>.
            </p>
            <ul class="mb-0 ps-3 text-light opacity-75">
              <li>Precios transparentes desde <strong>Bs. 3.600</strong> hasta <strong>Bs. 14.500</strong> por jornada.</li>
              <li>Calendario de disponibilidad en tiempo real sin reservas duplicadas.</li>
              <li>Mapa Satelital Híbrido con estaciones de <strong>Mi Teleférico</strong> y <strong>Street View 360°</strong>.</li>
            </ul>
          </div>
        `,
        background: '#0f172a',
        color: '#ffffff',
        showCancelButton: true,
        confirmButtonColor: '#f59e0b',
        cancelButtonColor: '#334155',
        confirmButtonText: 'Explorar Mapa Híbrido de Precios',
        cancelButtonText: 'Cerrar'
      }).then((res) => {
        if (res.isConfirmed) {
          explorerShowMap = true;
          navigateTo('explore');
        }
      });
    }
  });

  // Categorías de eventos
  document.querySelectorAll('[data-filter-category]').forEach((el) => {
    el.addEventListener('click', () => {
      resetFilters();
      store.filters.eventType = el.dataset.filterCategory;
      navigateTo('explore');
    });
  });

  // Botones rápidos de ciudad (La Paz / El Alto)
  document.querySelectorAll('[data-quick-city]').forEach((btn) => {
    btn.addEventListener('click', () => {
      resetFilters();
      store.filters.city = btn.dataset.quickCity;
      navigateTo('explore');
    });
  });

  // CTA Propietarios
  document.getElementById('btnCtaOwnerPublish')?.addEventListener('click', () => {
    document.getElementById('btnPublishVenueNav')?.click();
  });
}

function bindExplorerPageEvents(venues = []) {
  bindVenueCardLinks();

  if (explorerShowMap) {
    mountVenuesMap('explorerLeafletMap', venues, {
      focusCity: store.filters.city,
      onSelectVenue: (slug) => navigateTo('venue-detail', slug)
    });
  }

  // Sincronización interactiva entre tarjetas de salones y el Mapa Híbrido
  document.querySelectorAll('.explorer-layout .venue-card[data-venue-id]').forEach((card) => {
    const venueId = Number(card.dataset.venueId);
    card.addEventListener('mouseenter', () => {
      highlightVenueOnMap(venueId, { openPopup: false });
    });
  });

  document.querySelectorAll('[data-map-focus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mountVenuesMap('explorerLeafletMap', venues, {
        focusCity: btn.dataset.mapFocus,
        onSelectVenue: (slug) => navigateTo('venue-detail', slug)
      });
    });
  });

  document.getElementById('btnToggleExplorerMap')?.addEventListener('click', () => {
    explorerShowMap = !explorerShowMap;
    navigateTo('explore');
  });

  document.getElementById('explorerSortBy')?.addEventListener('change', (e) => {
    store.filters.sortBy = e.target.value;
    navigateTo('explore');
  });

  // Al cambiar la ciudad en el panel lateral, actualizar zonas disponibles
  document.getElementById('fltCity')?.addEventListener('change', (e) => {
    store.filters.city = e.target.value;
    store.filters.zone = 'todas';
    navigateTo('explore');
  });

  document.getElementById('explorerFiltersForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    store.filters.search = document.getElementById('fltSearch').value.trim();
    store.filters.city = document.getElementById('fltCity').value;
    store.filters.zone = document.getElementById('fltZone').value;
    store.filters.minPrice = document.getElementById('fltMinPrice').value;
    store.filters.maxPrice = document.getElementById('fltMaxPrice').value;
    store.filters.guests = document.getElementById('fltGuests').value;
    store.filters.eventType = document.getElementById('fltEventType').value;
    store.filters.date = document.getElementById('fltDate').value;
    store.filters.availability = document.getElementById('fltAvailability').value;
    store.filters.minRating = document.getElementById('fltMinRating').value;
    navigateTo('explore');
  });

  const handleReset = () => {
    resetFilters();
    navigateTo('explore');
  };

  document.getElementById('btnResetAllFilters')?.addEventListener('click', handleReset);
  document.getElementById('btnEmptyResetFilters')?.addEventListener('click', handleReset);
}

function bindPriceMapPageEvents(venues = []) {
  bindVenueCardLinks();

  mountVenuesMap('priceMapLeafletContainer', venues, {
    focusCity: store.filters.city,
    onSelectVenue: (slug) => navigateTo('venue-detail', slug)
  });

  // Botones de ciudad en la vista Mapa de Precios
  document.querySelectorAll('[data-pmap-city]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.filters.city = btn.dataset.pmapCity;
      navigateTo('explore-map');
    });
  });

  // Selector de rango de precios en Bolivianos (Bs.)
  document.getElementById('pmapPriceBand')?.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val === 'all') {
      store.filters.minPrice = '';
      store.filters.maxPrice = '';
    } else if (val === '0-6500') {
      store.filters.minPrice = '';
      store.filters.maxPrice = '6500';
    } else if (val === '6500-9500') {
      store.filters.minPrice = '6500';
      store.filters.maxPrice = '9500';
    } else if (val === '9500-99999') {
      store.filters.minPrice = '9500';
      store.filters.maxPrice = '';
    }
    navigateTo('explore-map');
  });

  // Sincronización de la lista lateral de precios con el mapa híbrido
  document.querySelectorAll('.price-map-side-item[data-pmap-venue-id]').forEach((item) => {
    const venueId = Number(item.dataset.pmapVenueId);
    item.addEventListener('mouseenter', () => {
      highlightVenueOnMap(venueId, { openPopup: false });
    });
    item.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-venue]')) return;
      highlightVenueOnMap(venueId, { openPopup: true });
    });
  });

  document.querySelectorAll('[data-pmap-fly]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const venueId = Number(btn.dataset.pmapFly);
      highlightVenueOnMap(venueId, { openPopup: true });
    });
  });
}

function bindVenueDetailEvents(venue, initialSelectedDate) {
  bindVenueCardLinks();

  // Montar mapa individual del establecimiento
  mountVenuesMap('venueDetailLeafletMap', [venue], {
    onSelectVenue: (slug) => navigateTo('venue-detail', slug)
  });

  // Galería Lightbox y pestañas por categoría
  const currentImages =
    activeGalleryCategory === 'todas'
      ? venue.images
      : venue.images.filter((i) => i.category === activeGalleryCategory);

  document.getElementById('btnOpenLightboxAll')?.addEventListener('click', () => {
    openLightbox(venue.images, 0);
  });

  document.querySelectorAll('[data-lightbox-idx]').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = Number(el.dataset.lightboxIdx || 0);
      openLightbox(currentImages.length ? currentImages : venue.images, idx);
    });
  });

  document.querySelectorAll('[data-gallery-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGalleryCategory = btn.dataset.galleryCat;
      const currentDateVal = document.getElementById('bkEventDate')?.value || initialSelectedDate;
      const mainRoot = document.getElementById('appMainRoot');
      if (mainRoot) {
        mainRoot.innerHTML = renderVenueDetailPage({
          venue: activeVenueDetail,
          calendarData: activeCalendarData,
          selectedDate: currentDateVal,
          galleryFilter: activeGalleryCategory
        });
        bindVenueDetailEvents(activeVenueDetail, currentDateVal);
      }
    });
  });

  // Función auxiliar para actualizar el cálculo de precio y el enlace dinámico de WhatsApp
  const syncBookingSummaryAndWhatsApp = () => {
    const dateVal = document.getElementById('bkEventDate')?.value || '';
    const rentalType = document.getElementById('bkRentalType')?.value || 'jornada_completa';
    const hoursGroup = document.getElementById('bkHoursGroup');
    const hoursBooked = Math.max(
      venue.minHours || 4,
      Number(document.getElementById('bkHoursBooked')?.value || 8)
    );
    const slotVal = document.getElementById('bkScheduleSlot')?.value || 'completo';
    const guestsVal = document.getElementById('bkGuestCount')?.value || '';
    const evTypeVal = document.getElementById('bkEventType')?.value || 'Matrimonios';

    if (hoursGroup) {
      hoursGroup.classList.toggle('d-none', rentalType !== 'por_horas');
    }

    const totalBs =
      rentalType === 'por_horas' && venue.hourlyPriceBs > 0
        ? venue.hourlyPriceBs * hoursBooked
        : venue.basePriceBs;

    const summaryDateEl = document.getElementById('bkSummaryDate');
    const summaryTotalEl = document.getElementById('bkSummaryTotal');
    const waBtn = document.getElementById('btnDynamicWhatsAppDetail');

    if (summaryDateEl) summaryDateEl.textContent = formatDateSpanish(dateVal);
    if (summaryTotalEl) summaryTotalEl.textContent = formatBs(totalBs);
    if (waBtn) {
      waBtn.href = buildWhatsAppVenueUrl({
        venue,
        date: dateVal,
        slot: slotVal,
        guests: guestsVal,
        eventType: evTypeVal,
        totalPriceBs: totalBs,
        clientName: document.getElementById('bkClientName')?.value || ''
      });
    }
  };

  // Enlazar eventos del calendario interactivo
  const bindDetailCalendarClicks = () => {
    const calMount = document.getElementById('venueDetailCalendarMount');
    if (!calMount) return;

    calMount.querySelectorAll('[data-cal-nav]').forEach((navBtn) => {
      navBtn.addEventListener('click', async () => {
        const delta = navBtn.dataset.calNav === 'next' ? 1 : -1;
        const nextYm = getAdjacentMonth(activeCalendarData.yearMonth, delta);
        const { calendar } = await api.getVenueCalendar(venue.id, nextYm);
        activeCalendarData = calendar;
        const currentDateVal = document.getElementById('bkEventDate')?.value || '';
        calMount.innerHTML = renderCalendarWidget({
          calendarData: activeCalendarData,
          selectedDate: currentDateVal,
          ownerMode: false
        });
        bindDetailCalendarClicks();
      });
    });

    calMount.querySelectorAll('[data-cal-date]').forEach((dayBtn) => {
      dayBtn.addEventListener('click', () => {
        const clickedDate = dayBtn.dataset.calDate;
        const status = dayBtn.dataset.calStatus;
        const selectable = dayBtn.dataset.calSelectable === 'true';

        if (!selectable) {
          const reasonMap = {
            reservado: 'Esta fecha ya se encuentra reservada y confirmada para otro evento.',
            pendiente: 'Esta fecha tiene una solicitud pendiente de confirmación por el propietario.',
            bloqueado: 'Esta fecha fue bloqueada por el propietario para mantenimiento o uso interno.'
          };
          return notifyToast(
            'info',
            `Fecha no disponible (${clickedDate})`,
            reasonMap[status] || 'Por favor selecciona un día marcado en verde (Disponible).'
          );
        }

        const dateInput = document.getElementById('bkEventDate');
        if (dateInput) {
          dateInput.value = clickedDate;
        }
        calMount.innerHTML = renderCalendarWidget({
          calendarData: activeCalendarData,
          selectedDate: clickedDate,
          ownerMode: false
        });
        bindDetailCalendarClicks();
        syncBookingSummaryAndWhatsApp();
      });
    });
  };

  bindDetailCalendarClicks();

  ['bkEventDate', 'bkRentalType', 'bkHoursBooked', 'bkScheduleSlot', 'bkGuestCount', 'bkEventType', 'bkClientName'].forEach(
    (id) => {
      document.getElementById(id)?.addEventListener('change', syncBookingSummaryAndWhatsApp);
      document.getElementById(id)?.addEventListener('input', syncBookingSummaryAndWhatsApp);
    }
  );

  // Envío de Solicitud de Reserva
  document.getElementById('formCreateBooking')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!store.user) {
      notifyToast(
        'info',
        'Inicia sesión para reservar',
        'Puedes ingresar con 1 clic usando la cuenta de Cliente Demo o registrarte gratis.'
      );
      return openAuthModal('login');
    }

    try {
      const payload = {
        venueId: venue.id,
        eventDate: document.getElementById('bkEventDate').value,
        rentalType: document.getElementById('bkRentalType').value,
        hoursBooked: Number(document.getElementById('bkHoursBooked')?.value || 8),
        scheduleSlot: document.getElementById('bkScheduleSlot').value,
        startTime: document.getElementById('bkStartTime').value,
        endTime: document.getElementById('bkEndTime').value,
        guestCount: Number(document.getElementById('bkGuestCount').value),
        eventType: document.getElementById('bkEventType').value,
        clientName: document.getElementById('bkClientName').value.trim(),
        clientPhone: document.getElementById('bkClientPhone').value.trim(),
        clientEmail: document.getElementById('bkClientEmail').value.trim(),
        specialRequests: document.getElementById('bkSpecialRequests').value.trim()
      };

      const { booking } = await api.createBooking(payload);

      // Actualizar el calendario en tiempo real tras crear la solicitud
      const { calendar } = await api.getVenueCalendar(venue.id, payload.eventDate.slice(0, 7));
      activeCalendarData = calendar;
      const calMount = document.getElementById('venueDetailCalendarMount');
      if (calMount) {
        calMount.innerHTML = renderCalendarWidget({
          calendarData: activeCalendarData,
          selectedDate: payload.eventDate,
          ownerMode: false
        });
        bindDetailCalendarClicks();
      }

      const waConfirmUrl = buildWhatsAppVenueUrl({
        venue,
        date: booking.event_date,
        slot: booking.schedule_slot,
        guests: booking.guest_count,
        eventType: booking.event_type,
        totalPriceBs: booking.total_price_bs,
        bookingCode: booking.booking_code,
        clientName: booking.client_name
      });

      if (typeof window.Swal !== 'undefined') {
        window.Swal.fire({
          icon: 'success',
          title: `¡Solicitud Enviada! (${booking.booking_code})`,
          html: `
            <div class="text-start small">
              <p class="mb-2">Tu solicitud para <strong>${venue.name}</strong> fue registrada y la fecha <strong>${booking.event_date}</strong> quedó en estado <strong>Pendiente de Confirmación</strong>.</p>
              <ul class="mb-3">
                <li><strong>Invitados:</strong> ${booking.guest_count} personas</li>
                <li><strong>Total estimado:</strong> ${formatBs(booking.total_price_bs)}</li>
                <li><strong>Pago:</strong> Coordinación directa con el propietario</li>
              </ul>
              <a href="${waConfirmUrl}" target="_blank" rel="noopener" class="btn btn-success w-100 fw-bold">
                <i class="bi bi-whatsapp me-1"></i>Enviar Comprobante de Solicitud por WhatsApp
              </a>
            </div>
          `,
          confirmButtonText: 'Ver Mis Reservas',
          showCancelButton: true,
          cancelButtonText: 'Seguir aquí'
        }).then((result) => {
          if (result.isConfirmed) {
            navigateTo('my-bookings');
          }
        });
      }
    } catch (err) {
      notifyToast('error', 'No se pudo registrar la reserva', err.message);
    }
  });

  // Envío de Mensaje Interno Directo al Propietario
  document.getElementById('formDirectMessageOwner')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!store.user) {
      notifyToast('info', 'Inicia sesión', 'Inicia sesión para enviar un mensaje interno al propietario.');
      return openAuthModal('login');
    }
    try {
      const content = document.getElementById('msgDirectContent').value.trim();
      await api.sendMessage({
        venueId: venue.id,
        receiverId: venue.owner.userId,
        subject: `Consulta sobre ${venue.name}`,
        content
      });
      document.getElementById('msgDirectContent').value = '';
      notifyToast(
        'success',
        'Mensaje enviado al propietario',
        `${venue.owner.businessName} recibió tu consulta en su bandeja.`
      );
    } catch (err) {
      notifyToast('error', 'Error al enviar mensaje', err.message);
    }
  });

  // Botón login para publicar reseña
  document.getElementById('btnLoginForReview')?.addEventListener('click', () => openAuthModal('login'));

  // Formulario de Publicación de Reseña
  document.getElementById('formCreateReview')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const rating = Number(document.getElementById('revRating').value);
      const eventTypeAttended = document.getElementById('revEventType').value;
      const title = document.getElementById('revTitle').value.trim();
      const comment = document.getElementById('revComment').value.trim();

      await api.createReview(venue.id, {
        rating,
        eventTypeAttended,
        title,
        comment
      });

      notifyToast('success', '¡Gracias por tu reseña!', 'Tu calificación ya forma parte de la puntuación del salón.');
      navigateTo('venue-detail', venue.slug);
    } catch (err) {
      notifyToast('error', 'No se pudo publicar la reseña', err.message);
    }
  });
}

function bindClientDashboardEvents() {
  bindVenueCardLinks();

  document.querySelectorAll('[data-cancel-booking]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const bookingId = Number(btn.dataset.cancelBooking);
      const confirmed =
        typeof window.Swal !== 'undefined'
          ? (
              await window.Swal.fire({
                title: '¿Cancelar esta solicitud de reserva?',
                text: 'La fecha volverá a estar disponible en el calendario del salón.',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#e11d48',
                confirmButtonText: 'Sí, cancelar solicitud',
                cancelButtonText: 'No'
              })
            ).isConfirmed
          : confirm('¿Cancelar esta solicitud?');

      if (!confirmed) return;

      try {
        await api.updateBookingStatus(bookingId, 'cancelada', 'Cancelada por el cliente.');
        notifyToast('success', 'Solicitud cancelada', 'La fecha ha sido liberada correctamente.');
        navigateTo('my-bookings');
      } catch (err) {
        notifyToast('error', 'Error al cancelar', err.message);
      }
    });
  });

  document.getElementById('btnMarkNotifsRead')?.addEventListener('click', async () => {
    await api.markNotificationsRead();
    store.notifications = [];
    navigateTo('my-bookings');
  });
}

function bindOwnerDashboardEvents(dashboardData, initialCalData) {
  bindVenueCardLinks();

  let currentOwnerCal = initialCalData;
  const venues = dashboardData.venues || [];

  // Cambiar de pestaña en el panel de propietario
  document.querySelectorAll('[data-owner-tab]').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      activeOwnerTab = tabBtn.dataset.ownerTab;
      navigateTo('owner-dashboard');
    });
  });

  // Confirmar, rechazar o finalizar reservas recibidas
  document.querySelectorAll('[data-owner-booking-action]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const bookingId = Number(btn.dataset.bookingId);
      const newStatus = btn.dataset.ownerBookingAction;

      let note = '';
      if (typeof window.Swal !== 'undefined') {
        const { isConfirmed, value } = await window.Swal.fire({
          title: `Cambiar estado a: ${newStatus.toUpperCase()}`,
          input: 'text',
          inputLabel: 'Nota o instrucciones para el cliente (opcional):',
          inputValue:
            newStatus === 'confirmada'
              ? 'Reserva confirmada. Te esperamos en nuestra oficina para coordinar los detalles finales.'
              : newStatus === 'rechazada'
              ? 'Lo sentimos, la fecha ya fue comprometida en otro evento.'
              : 'Evento concluido exitosamente. ¡Gracias por elegirnos!',
          showCancelButton: true,
          confirmButtonText: 'Confirmar cambio',
          cancelButtonText: 'Cancelar'
        });
        if (!isConfirmed) return;
        note = value || '';
      }

      try {
        await api.updateBookingStatus(bookingId, newStatus, note);
        notifyToast(
          'success',
          `Reserva ${newStatus}`,
          'El estado de la reserva y el calendario de disponibilidad se actualizaron automáticamente.'
        );
        navigateTo('owner-dashboard');
      } catch (err) {
        notifyToast('error', 'No se pudo actualizar la reserva', err.message);
      }
    });
  });

  // Abrir modal para registrar nuevo salón
  document.getElementById('btnOpenNewVenueModal')?.addEventListener('click', () => {
    uploadedVenueImageBase64 = '';
    document.getElementById('ownerVenueModalTitle').textContent = 'Registrar Nuevo Salón de Eventos';
    document.getElementById('ovId').value = '';
    document.getElementById('formOwnerSaveVenue')?.reset();
    const modalEl = document.getElementById('ownerVenueFormModal');
    if (modalEl && window.bootstrap) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  });

  // Abrir modal para editar salón existente
  document.querySelectorAll('[data-edit-venue]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const venueId = Number(btn.dataset.editVenue);
      try {
        const { venue } = await api.getVenueDetail(venueId);
        uploadedVenueImageBase64 = '';
        document.getElementById('ownerVenueModalTitle').textContent = `Editar Establecimiento: ${venue.name}`;
        document.getElementById('ovId').value = venue.id;
        document.getElementById('ovName').value = venue.name;
        document.getElementById('ovStyle').value = venue.architecturalStyle;
        document.getElementById('ovTagline').value = venue.tagline;
        document.getElementById('ovCity').value = venue.city;
        document.getElementById('ovZone').value = venue.zoneName;
        document.getElementById('ovModality').value = venue.rentalModality;
        document.getElementById('ovAddress').value = venue.address;
        document.getElementById('ovReference').value = venue.referencePoint || '';
        document.getElementById('ovBasePrice').value = venue.basePriceBs;
        document.getElementById('ovHourlyPrice').value = venue.hourlyPriceBs;
        document.getElementById('ovMaxCap').value = venue.maxCapacity;
        document.getElementById('ovArea').value = venue.areaM2;
        document.getElementById('ovLat').value = venue.latitude;
        document.getElementById('ovLng').value = venue.longitude;
        document.getElementById('ovDescription').value = venue.description;
        document.getElementById('ovImageUrl').value = venue.coverImage;

        const modalEl = document.getElementById('ownerVenueFormModal');
        if (modalEl && window.bootstrap) {
          window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
      } catch (err) {
        notifyToast('error', 'Error al cargar salón', err.message);
      }
    });
  });

  // Subida de fotografía local a Base64 validado
  document.getElementById('ovImageFile')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return notifyToast('error', 'Formato no permitido', 'Sube una imagen JPG, PNG o WebP.');
    }
    if (file.size > 3 * 1024 * 1024) {
      return notifyToast('error', 'Archivo muy grande', 'El tamaño máximo por imagen es de 3 MB.');
    }
    const reader = new FileReader();
    reader.onload = () => {
      uploadedVenueImageBase64 = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });

  // Guardar (Crear o Actualizar) Salón
  document.getElementById('formOwnerSaveVenue')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const editId = document.getElementById('ovId').value;
      const primaryImg =
        uploadedVenueImageBase64 ||
        document.getElementById('ovImageUrl').value.trim() ||
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85';

      const payload = {
        name: document.getElementById('ovName').value.trim(),
        architecturalStyle: document.getElementById('ovStyle').value.trim(),
        tagline: document.getElementById('ovTagline').value.trim(),
        city: document.getElementById('ovCity').value,
        zoneName: document.getElementById('ovZone').value.trim(),
        rentalModality: document.getElementById('ovModality').value,
        address: document.getElementById('ovAddress').value.trim(),
        referencePoint: document.getElementById('ovReference').value.trim(),
        basePriceBs: Number(document.getElementById('ovBasePrice').value),
        hourlyPriceBs: Number(document.getElementById('ovHourlyPrice').value),
        maxCapacity: Number(document.getElementById('ovMaxCap').value),
        areaM2: Number(document.getElementById('ovArea').value),
        latitude: Number(document.getElementById('ovLat').value),
        longitude: Number(document.getElementById('ovLng').value),
        description: document.getElementById('ovDescription').value.trim(),
        images: [
          {
            url: primaryImg,
            category: 'portada',
            caption: `Vista principal - ${document.getElementById('ovName').value.trim()}`
          },
          {
            url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
            category: 'interior',
            caption: 'Montaje de salón interior'
          },
          {
            url: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=80',
            category: 'decoracion',
            caption: 'Detalles de iluminación y mesas'
          }
        ]
      };

      if (editId) {
        await api.updateOwnerVenue(editId, payload);
      } else {
        await api.createOwnerVenue(payload);
      }

      const modalEl = document.getElementById('ownerVenueFormModal');
      if (modalEl && window.bootstrap) {
        window.bootstrap.Modal.getInstance(modalEl)?.hide();
      }

      activeOwnerTab = 'venues';
      notifyToast(
        'success',
        editId ? 'Salón actualizado' : 'Nuevo salón registrado',
        'Los cambios ya están visibles en el explorador y mapas.'
      );
      navigateTo('owner-dashboard');
    } catch (err) {
      notifyToast('error', 'No se pudo guardar el salón', err.message);
    }
  });

  // Eliminar salón propio (con confirmación SweetAlert2 como en mensaje.js de INF-113)
  document.querySelectorAll('[data-delete-venue]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const venueId = Number(btn.dataset.deleteVenue);
      const venueName = btn.dataset.venueName;

      const confirmed =
        typeof window.Swal !== 'undefined'
          ? (
              await window.Swal.fire({
                title: `¿Eliminar "${venueName}"?`,
                text: 'El establecimiento dejará de mostrarse en el catálogo público.',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#e11d48',
                confirmButtonText: 'Sí, eliminar salón',
                cancelButtonText: 'Cancelar'
              })
            ).isConfirmed
          : confirm(`¿Eliminar ${venueName}?`);

      if (!confirmed) return;

      try {
        await api.deleteOwnerVenue(venueId);
        notifyToast('success', 'Establecimiento eliminado', 'El salón fue retirado de tu catálogo activo.');
        navigateTo('owner-dashboard');
      } catch (err) {
        notifyToast('error', 'Error al eliminar', err.message);
      }
    });
  });

  // Gestión de calendario del propietario (Bloquear / Habilitar fechas)
  const bindOwnerCalendarWidget = () => {
    const mount = document.getElementById('ownerCalendarWidgetMount');
    if (!mount || !currentOwnerCal) return;

    mount.querySelectorAll('[data-cal-nav]').forEach((navBtn) => {
      navBtn.addEventListener('click', async () => {
        const delta = navBtn.dataset.calNav === 'next' ? 1 : -1;
        const nextYm = getAdjacentMonth(currentOwnerCal.yearMonth, delta);
        const { calendar } = await api.getVenueCalendar(activeOwnerCalVenueId, nextYm);
        currentOwnerCal = calendar;
        mount.innerHTML = renderCalendarWidget({
          calendarData: currentOwnerCal,
          selectedDate: document.getElementById('ownerBlockDateInput')?.value || '',
          ownerMode: true
        });
        bindOwnerCalendarWidget();
      });
    });

    mount.querySelectorAll('[data-cal-date]').forEach((dayBtn) => {
      dayBtn.addEventListener('click', () => {
        const clickedDate = dayBtn.dataset.calDate;
        const status = dayBtn.dataset.calStatus;
        const dateInput = document.getElementById('ownerBlockDateInput');
        const actionSelect = document.getElementById('ownerBlockActionSelect');

        if (dateInput) dateInput.value = clickedDate;
        if (actionSelect) {
          actionSelect.value = status === 'bloqueado' ? 'disponible' : 'bloqueado';
        }

        mount.innerHTML = renderCalendarWidget({
          calendarData: currentOwnerCal,
          selectedDate: clickedDate,
          ownerMode: true
        });
        bindOwnerCalendarWidget();
      });
    });
  };

  bindOwnerCalendarWidget();

  document.getElementById('ownerCalVenueSelect')?.addEventListener('change', (e) => {
    activeOwnerCalVenueId = Number(e.target.value);
    activeOwnerTab = 'calendar';
    navigateTo('owner-dashboard');
  });

  document.getElementById('formOwnerBlockDate')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const venueId = Number(document.getElementById('ownerCalVenueSelect').value || venues[0]?.id);
      const date = document.getElementById('ownerBlockDateInput').value;
      const status = document.getElementById('ownerBlockActionSelect').value;
      const reason = document.getElementById('ownerBlockReason').value.trim();

      await api.setOwnerAvailability(venueId, {
        date,
        slot: 'completo',
        status,
        reason
      });

      notifyToast(
        'success',
        status === 'bloqueado' ? `Fecha ${date} bloqueada` : `Fecha ${date} habilitada`,
        'El calendario del salón ha sido actualizado en tiempo real.'
      );
      activeOwnerTab = 'calendar';
      navigateTo('owner-dashboard');
    } catch (err) {
      notifyToast('error', 'No se pudo modificar la fecha', err.message);
    }
  });
}

async function bootstrapApp() {
  try {
    const catalogData = await api.getCatalog();
    store.catalog = catalogData;
  } catch (_) {
    // Continuar con valores por defecto si aún carga
  }

  if (getStoredToken()) {
    try {
      const { user } = await api.getMe();
      store.user = user;
      const { notifications } = await api.getMessages();
      store.notifications = notifications || [];
    } catch (_) {
      setStoredToken('');
      store.user = null;
    }
  }

  const hash = window.location.hash || '#home';
  if (hash.startsWith('#venue/')) {
    const slug = hash.replace('#venue/', '').trim();
    await navigateTo('venue-detail', slug);
  } else if (hash === '#explore') {
    await navigateTo('explore');
  } else if (hash === '#mapa-precios' || hash === '#explore-map') {
    await navigateTo('explore-map');
  } else if (hash === '#my-bookings') {
    await navigateTo('my-bookings');
  } else if (hash === '#owner-dashboard') {
    await navigateTo('owner-dashboard');
  } else {
    await navigateTo('home');
  }
}

document.addEventListener('DOMContentLoaded', bootstrapApp);
