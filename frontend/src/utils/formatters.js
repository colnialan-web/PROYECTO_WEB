export function formatBs(amount) {
  const num = Number(amount || 0);
  return `Bs ${num.toLocaleString('es-BO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })}`;
}

export function formatDateSpanish(dateStr) {
  if (!dateStr) return 'Sin fecha seleccionada';
  const parts = String(dateStr).slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  return dateObj.toLocaleDateString('es-BO', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildFallbackImageSvg(title = 'Salón de Eventos — La Paz & El Alto') {
  const safeTitle = escapeHtml(title).slice(0, 42);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="60%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="#9a7414"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#bg)"/>
    <circle cx="400" cy="210" r="54" fill="rgba(255,255,255,0.12)" stroke="#d4af37" stroke-width="2"/>
    <path d="M376 226 L400 184 L424 226 Z" fill="#fde68a"/>
    <text x="400" y="310" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="22" font-weight="bold">${safeTitle}</text>
    <text x="400" y="345" text-anchor="middle" fill="#fde68a" font-family="sans-serif" font-size="15">ALTUS EVENTOS · La Paz &amp; El Alto, Bolivia</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function bookingStatusBadge(status) {
  const map = {
    pendiente: {
      cls: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
      icon: 'bi-hourglass-split',
      label: 'Pendiente de confirmación'
    },
    confirmada: {
      cls: 'bg-success-subtle text-success-emphasis border border-success-subtle',
      icon: 'bi-check-circle-fill',
      label: 'Reserva confirmada'
    },
    rechazada: {
      cls: 'bg-danger-subtle text-danger-emphasis border border-danger-subtle',
      icon: 'bi-x-circle-fill',
      label: 'Solicitud rechazada'
    },
    cancelada: {
      cls: 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle',
      icon: 'bi-slash-circle',
      label: 'Cancelada'
    },
    finalizada: {
      cls: 'bg-primary-subtle text-primary-emphasis border border-primary-subtle',
      icon: 'bi-award-fill',
      label: 'Evento finalizado'
    }
  };
  const info = map[status] || map.pendiente;
  return `<span class="badge rounded-pill px-3 py-2 fw-semibold ${info.cls}">
    <i class="bi ${info.icon} me-1"></i>${info.label}
  </span>`;
}
