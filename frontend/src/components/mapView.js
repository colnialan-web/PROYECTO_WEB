import { formatBs, escapeHtml } from '../utils/formatters.js';

let activeLeafletMap = null;
let activeMarkersById = new Map();

const MAP_STORAGE_KEY = 'altus_map_layer_mode';

// Capas estilo Google Maps (Híbrido Satélite + Calles por defecto)
const TILE_LAYERS = {
  hybrid: {
    id: 'hybrid',
    label: 'Híbrido',
    icon: 'bi-layers-half',
    url: 'https://mt{s}.google.com/vt/lyrs=y&hl=es&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    attribution: 'Datos del mapa &copy;2026 Google &middot; Imágenes satelitales CNES / Airbus, Maxar Technologies'
  },
  roadmap: {
    id: 'roadmap',
    label: 'Mapa',
    icon: 'bi-map',
    url: 'https://mt{s}.google.com/vt/lyrs=m&hl=es&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    attribution: 'Datos del mapa &copy;2026 Google Maps'
  },
  terrain: {
    id: 'terrain',
    label: 'Relieve',
    icon: 'bi-mountains',
    url: 'https://mt{s}.google.com/vt/lyrs=p&hl=es&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    attribution: 'Datos de relieve andino &copy;2026 Google Terrain'
  },
  satellite: {
    id: 'satellite',
    label: 'Satélite',
    icon: 'bi-globe-americas',
    url: 'https://mt{s}.google.com/vt/lyrs=s&hl=es&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    attribution: 'Imágenes satelitales &copy;2026 Google / Esri World Imagery'
  }
};

// Estaciones clave de Mi Teleférico (referencia real de transporte en La Paz y El Alto)
const TELEFERICO_STATIONS = [
  {
    name: 'Estación Jach’a Qhathu (16 de Julio)',
    line: 'Línea Roja / Azul',
    color: '#ef4444',
    city: 'El Alto',
    lat: -16.4991,
    lng: -68.1642
  },
  {
    name: 'Estación Faro Murillo / Mirador',
    line: 'Línea Morada / Amarilla',
    color: '#a855f7',
    city: 'El Alto',
    lat: -16.5125,
    lng: -68.1558
  },
  {
    name: 'Estación Mirador (Ciudad Satélite)',
    line: 'Línea Amarilla / Plateada',
    color: '#eab308',
    city: 'El Alto',
    lat: -16.5192,
    lng: -68.1541
  },
  {
    name: 'Estación Central (Taypi Uta)',
    line: 'Línea Roja / Naranja',
    color: '#f97316',
    city: 'La Paz',
    lat: -16.4918,
    lng: -68.1449
  },
  {
    name: 'Estación Prado / Obelisco',
    line: 'Línea Morada',
    color: '#9333ea',
    city: 'La Paz',
    lat: -16.4995,
    lng: -68.1342
  },
  {
    name: 'Estación Sopocachi (Plaza España)',
    line: 'Línea Amarilla',
    color: '#facc15',
    city: 'La Paz',
    lat: -16.5105,
    lng: -68.1282
  },
  {
    name: 'Estación Libertador (Obrajes / Curva de Holguín)',
    line: 'Línea Amarilla / Verde / Celeste',
    color: '#22c55e',
    city: 'La Paz',
    lat: -16.5208,
    lng: -68.1156
  },
  {
    name: 'Estación Irpavi / Calacoto (Megacenter)',
    line: 'Línea Verde',
    color: '#16a34a',
    city: 'La Paz',
    lat: -16.5359,
    lng: -68.0868
  }
];

const QUICK_SECTORS = [
  { id: 'all', label: 'La Paz + El Alto', lat: -16.516, lng: -68.132, zoom: 12 },
  { id: 'La Paz', label: 'La Paz Centro / Sopocachi', lat: -16.506, lng: -68.128, zoom: 14 },
  { id: 'Zona Sur', label: 'Zona Sur (Calacoto / Achumani)', lat: -16.538, lng: -68.084, zoom: 14 },
  { id: 'El Alto', label: 'El Alto (Satélite / Villa Adela / 16 de Julio)', lat: -16.508, lng: -68.169, zoom: 13 }
];

export function destroyActiveMap() {
  if (activeLeafletMap) {
    try {
      activeLeafletMap.remove();
    } catch (_) {
      // Ignorar si el contenedor ya fue removido
    }
    activeLeafletMap = null;
  }
  activeMarkersById.clear();
}

export function highlightVenueOnMap(venueId, { openPopup = false } = {}) {
  const entry = activeMarkersById.get(Number(venueId));
  if (!entry || !activeLeafletMap) return;

  const { marker, venue } = entry;
  const el = marker.getElement();
  if (el) {
    document.querySelectorAll('.altus-map-price-pin.pin-active').forEach((n) => n.classList.remove('pin-active'));
    const pin = el.querySelector('.altus-map-price-pin');
    pin?.classList.add('pin-active');
  }

  if (openPopup) {
    activeLeafletMap.flyTo([venue.latitude, venue.longitude], Math.max(activeLeafletMap.getZoom(), 15), {
      duration: 0.85
    });
    marker.openPopup();
  }
}

function getSavedLayerMode() {
  try {
    const saved = window.localStorage.getItem(MAP_STORAGE_KEY);
    return TILE_LAYERS[saved] ? saved : 'hybrid';
  } catch (_) {
    return 'hybrid';
  }
}

function saveLayerMode(mode) {
  try {
    window.localStorage.setItem(MAP_STORAGE_KEY, mode);
  } catch (_) {
    // Ignorar errores de almacenamiento
  }
}

export function mountVenuesMap(containerId, venues = [], { focusCity = '', onSelectVenue } = {}) {
  const container = document.getElementById(containerId);
  if (!container || typeof window.L === 'undefined') return null;

  destroyActiveMap();

  // Asegurar clase de envoltura relativa para controles estilo Google Maps
  container.classList.add('gmaps-hybrid-wrapper');

  let center = [-16.516, -68.132];
  let zoom = 12;

  if (focusCity === 'La Paz') {
    center = [-16.522, -68.105];
    zoom = 13;
  } else if (focusCity === 'El Alto') {
    center = [-16.508, -68.169];
    zoom = 13;
  } else if (venues.length === 1 && venues[0]?.latitude && venues[0]?.longitude) {
    center = [venues[0].latitude, venues[0].longitude];
    zoom = 16;
  }

  const map = window.L.map(containerId, {
    scrollWheelZoom: false,
    zoomControl: false
  }).setView(center, zoom);

  // Control de zoom en esquina inferior derecha (estilo Google Maps)
  window.L.control.zoom({ position: 'bottomright' }).addTo(map);

  // Escala métrica tipo Google Maps
  window.L.control.scale({ imperial: false, metric: true, position: 'bottomleft' }).addTo(map);

  let currentMode = getSavedLayerMode();
  let currentTileLayer = null;
  let telefericoLayerGroup = window.L.layerGroup();
  let showTeleferico = true;

  function applyBaseTileLayer(modeKey) {
    const cfg = TILE_LAYERS[modeKey] || TILE_LAYERS.hybrid;
    if (currentTileLayer) {
      map.removeLayer(currentTileLayer);
    }

    currentTileLayer = window.L.tileLayer(cfg.url, {
      subdomains: cfg.subdomains,
      maxZoom: cfg.maxZoom,
      attribution: cfg.attribution
    });

    // Fallback automático a Esri World Imagery si hubiera bloqueo de red hacia mt.google.com
    let fallbackApplied = false;
    currentTileLayer.on('tileerror', () => {
      if (fallbackApplied) return;
      fallbackApplied = true;
      const fallbackUrl =
        modeKey === 'roadmap'
          ? 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
          : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      window.L.tileLayer(fallbackUrl, { maxZoom: 19 }).addTo(map);
    });

    currentTileLayer.addTo(map);
    currentMode = cfg.id;
    saveLayerMode(currentMode);

    container.classList.toggle('map-is-dark-imagery', currentMode === 'hybrid' || currentMode === 'satellite');
  }

  applyBaseTileLayer(currentMode);

  // Renderizar líneas y estaciones de Mi Teleférico como referencia urbana
  function renderTelefericoOverlay() {
    telefericoLayerGroup.clearLayers();
    if (!showTeleferico) return;

    // Polilínea de conexión referencial El Alto <-> La Paz <-> Zona Sur
    const coords = TELEFERICO_STATIONS.map((s) => [s.lat, s.lng]);
    window.L.polyline(coords, {
      color: '#38bdf8',
      weight: 2.5,
      opacity: 0.75,
      dashArray: '6, 6'
    }).addTo(telefericoLayerGroup);

    TELEFERICO_STATIONS.forEach((st) => {
      const stIcon = window.L.divIcon({
        className: 'custom-teleferico-pin',
        html: `
          <span class="teleferico-badge" style="--tf-color: ${st.color};" title="${escapeHtml(st.name)}">
            <i class="bi bi-aerial-tramway-fill"></i>
          </span>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const m = window.L.marker([st.lat, st.lng], { icon: stIcon, zIndexOffset: -100 });
      m.bindPopup(`
        <div class="gmaps-teleferico-popup">
          <div class="badge mb-1" style="background:${st.color};color:#fff;">
            <i class="bi bi-aerial-tramway-fill me-1"></i>Mi Teleférico &middot; ${escapeHtml(st.line)}
          </div>
          <div class="fw-bold text-dark small">${escapeHtml(st.name)}</div>
          <div class="text-muted" style="font-size:0.72rem;">Referencia de transporte (${escapeHtml(st.city)})</div>
        </div>
      `);
      m.addTo(telefericoLayerGroup);
    });

    telefericoLayerGroup.addTo(map);
  }

  renderTelefericoOverlay();

  const bounds = [];

  venues.forEach((v) => {
    if (!v.latitude || !v.longitude) return;
    bounds.push([v.latitude, v.longitude]);

    const isElAlto = v.city === 'El Alto';
    const cityClass = isElAlto ? 'pin-city-elalto' : 'pin-city-lapaz';
    const ratingVal = Number(v.rating || 4.8).toFixed(1);

    const pricePinIcon = window.L.divIcon({
      className: 'custom-leaflet-pin',
      html: `
        <div class="altus-map-price-pin ${cityClass}" data-pin-venue-id="${v.id}">
          <span class="pin-city-dot" title="${escapeHtml(v.city)}"></span>
          <span class="pin-price-text">${formatBs(v.basePriceBs)}</span>
          <span class="pin-rating-pill"><i class="bi bi-star-fill"></i>${ratingVal}</span>
          <span class="pin-pointer-arrow"></span>
        </div>
      `,
      iconSize: [132, 38],
      iconAnchor: [66, 38],
      popupAnchor: [0, -36]
    });

    const marker = window.L.marker([v.latitude, v.longitude], {
      icon: pricePinIcon,
      riseOnHover: true
    }).addTo(map);

    const gmapsDirUrl = `https://www.google.com/maps/dir/?api=1&destination=${v.latitude},${v.longitude}`;
    const streetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${v.latitude},${v.longitude}`;
    const coverImg = v.coverImage || (v.images && v.images[0]?.url) || '';

    const popupHtml = `
      <div class="gmaps-venue-infowindow">
        <div class="gmaps-infowindow-media">
          <img
            src="${escapeHtml(coverImg)}"
            alt="${escapeHtml(v.name)}"
            loading="lazy"
            onerror="this.onerror=null;this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22160%22><rect width=%22100%25%22 height=%22100%25%22 fill=%22%231e293b%22/><text x=%2250%25%22 y=%2250%25%22 fill=%22%23f59e0b%22 font-family=%22sans-serif%22 font-size=%2214%22 text-anchor=%22middle%22>ALTUS EVENTOS</text></svg>';"
          />
          <span class="gmaps-infowindow-city-badge ${isElAlto ? 'badge-elalto' : 'badge-lapaz'}">
            <i class="bi bi-geo-alt-fill me-1"></i>${escapeHtml(v.city)} &middot; ${escapeHtml(v.zoneName)}
          </span>
          <span class="gmaps-infowindow-rating">
            <i class="bi bi-star-fill text-warning me-1"></i>${ratingVal}
          </span>
        </div>
        <div class="gmaps-infowindow-body">
          <div class="gmaps-infowindow-title">${escapeHtml(v.name)}</div>
          <div class="gmaps-infowindow-address">
            <i class="bi bi-pin-map-fill text-danger me-1"></i>${escapeHtml(v.address)}
          </div>
          <div class="gmaps-infowindow-meta">
            <div>
              <span class="text-muted d-block" style="font-size:0.68rem;">DESDE</span>
              <span class="fw-bold text-dark numeric-font" style="font-size:0.98rem;">${formatBs(v.basePriceBs)}</span>
            </div>
            <div class="text-end">
              <span class="text-muted d-block" style="font-size:0.68rem;">CAPACIDAD</span>
              <span class="fw-semibold text-dark numeric-font" style="font-size:0.82rem;">
                <i class="bi bi-people-fill text-primary me-1"></i>Hasta ${v.maxCapacity} inv.
              </span>
            </div>
          </div>
          <div class="d-grid gap-1 mt-2">
            <button
              type="button"
              class="btn btn-sm btn-dark w-100 fw-semibold map-popup-open-venue"
              data-slug="${escapeHtml(v.slug)}"
            >
              <i class="bi bi-calendar2-check me-1"></i>Ver Ficha y Calendario
            </button>
            <div class="d-flex gap-1 mt-1">
              <a
                href="${gmapsDirUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-sm btn-outline-primary flex-grow-1 fw-semibold"
                style="font-size:0.72rem;"
              >
                <i class="bi bi-sign-turn-right-fill me-1"></i>Ruta Google Maps
              </a>
              <a
                href="${streetViewUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-sm btn-outline-dark flex-grow-1 fw-semibold"
                style="font-size:0.72rem;"
                title="Abrir vista de calle 360° en Google Maps"
              >
                <i class="bi bi-person-standing me-1"></i>Street View
              </a>
            </div>
          </div>
        </div>
      </div>
    `;

    marker.bindPopup(popupHtml, {
      maxWidth: 295,
      minWidth: 265,
      className: 'gmaps-custom-popup'
    });

    activeMarkersById.set(Number(v.id), { marker, venue: v });
  });

  if (bounds.length > 1 && !focusCity) {
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
  } else if (venues.length === 1) {
    // En la página de detalle, abrir suavemente o centrar con precisión
    const singleEntry = activeMarkersById.get(Number(venues[0].id));
    setTimeout(() => {
      singleEntry?.marker?.openPopup();
    }, 350);
  }

  // Crear interfaz flotante estilo Google Maps (Capas Híbrido/Mapa/Relieve/Satélite + Vuelo Rápido + Teleférico + Pantalla Completa)
  const hudOverlay = document.createElement('div');
  hudOverlay.className = 'gmaps-hud-overlay';
  hudOverlay.innerHTML = `
    <!-- Barra superior izquierda: Sectores rápidos y Teleférico -->
    <div class="gmaps-hud-top-bar">
      <div class="gmaps-sector-pills" role="group" aria-label="Vuelo rápido por sector">
        ${QUICK_SECTORS.map(
          (sec) => `
          <button
            type="button"
            class="gmaps-sector-btn ${focusCity === sec.id || (!focusCity && sec.id === 'all') ? 'active' : ''}"
            data-fly-lat="${sec.lat}"
            data-fly-lng="${sec.lng}"
            data-fly-zoom="${sec.zoom}"
            data-sector-id="${sec.id}"
          >
            ${escapeHtml(sec.label)}
          </button>
        `
        ).join('')}
      </div>

      <div class="gmaps-action-pills">
        <button
          type="button"
          class="gmaps-tool-btn active"
          data-map-action="toggle-teleferico"
          title="Mostrar u ocultar estaciones de Mi Teleférico"
        >
          <i class="bi bi-aerial-tramway-fill text-info me-1"></i>
          <span>Mi Teleférico</span>
        </button>
        <button
          type="button"
          class="gmaps-tool-btn"
          data-map-action="fit-bounds"
          title="Encuadrar todos los salones en pantalla"
        >
          <i class="bi bi-bounding-box-circles"></i>
        </button>
        <button
          type="button"
          class="gmaps-tool-btn"
          data-map-action="fullscreen"
          title="Alternar vista ampliada del mapa"
        >
          <i class="bi bi-arrows-fullscreen"></i>
        </button>
      </div>
    </div>

    <!-- Selector inferior izquierdo estilo Capas de Google Maps -->
    <div class="gmaps-layer-switcher" role="group" aria-label="Modo de visualización del mapa">
      ${Object.values(TILE_LAYERS)
        .map(
          (layer) => `
        <button
          type="button"
          class="gmaps-layer-btn ${layer.id === currentMode ? 'active' : ''}"
          data-layer-mode="${layer.id}"
        >
          <i class="bi ${layer.icon}"></i>
          <span>${layer.label}</span>
        </button>
      `
        )
        .join('')}
    </div>
  `;

  // Evitar que los clics sobre los controles flotantes arrastren o hagan zoom en el mapa
  window.L.DomEvent.disableClickPropagation(hudOverlay);
  window.L.DomEvent.disableScrollPropagation(hudOverlay);
  container.appendChild(hudOverlay);

  // Activar zoom con rueda del ratón al hacer clic dentro del mapa (comportamiento amigable)
  map.on('focus', () => map.scrollWheelZoom.enable());
  map.on('click', () => map.scrollWheelZoom.enable());

  // Eventos del selector de capas (Híbrido / Mapa / Relieve / Satélite)
  hudOverlay.querySelectorAll('[data-layer-mode]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const mode = btn.dataset.layerMode;
      applyBaseTileLayer(mode);
      hudOverlay.querySelectorAll('[data-layer-mode]').forEach((b) => {
        b.classList.toggle('active', b.dataset.layerMode === mode);
      });
    });
  });

  // Eventos de vuelo rápido por zonas de La Paz y El Alto
  hudOverlay.querySelectorAll('[data-fly-lat]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const lat = Number(btn.dataset.flyLat);
      const lng = Number(btn.dataset.flyLng);
      const targetZoom = Number(btn.dataset.flyZoom || 13);

      hudOverlay.querySelectorAll('[data-fly-lat]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      if (btn.dataset.sectorId === 'all' && bounds.length > 1) {
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14, animate: true });
      } else {
        map.flyTo([lat, lng], targetZoom, { duration: 0.9 });
      }
    });
  });

  // Botón mostrar/ocultar estaciones de Mi Teleférico
  const tfBtn = hudOverlay.querySelector('[data-map-action="toggle-teleferico"]');
  tfBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    showTeleferico = !showTeleferico;
    tfBtn.classList.toggle('active', showTeleferico);
    renderTelefericoOverlay();
  });

  // Botón encuadrar todos los marcadores
  hudOverlay.querySelector('[data-map-action="fit-bounds"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14, animate: true });
    } else if (bounds.length === 1) {
      map.flyTo(bounds[0], 16, { duration: 0.7 });
    }
  });

  // Botón alternar pantalla ampliada
  const fsBtn = hudOverlay.querySelector('[data-map-action="fullscreen"]');
  fsBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    container.classList.toggle('gmaps-expanded-view');
    const isExpanded = container.classList.contains('gmaps-expanded-view');
    const iconEl = fsBtn.querySelector('i');
    if (iconEl) {
      iconEl.className = isExpanded ? 'bi bi-fullscreen-exit' : 'bi bi-arrows-fullscreen';
    }
    setTimeout(() => {
      map.invalidateSize();
    }, 220);
  });

  container.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.map-popup-open-venue');
    if (btn && onSelectVenue) {
      onSelectVenue(btn.dataset.slug);
    }
  });

  setTimeout(() => {
    map.invalidateSize();
  }, 180);

  activeLeafletMap = map;
  return map;
}
