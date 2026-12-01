import { escapeHtml } from '../utils/formatters.js';

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre'
];

const WEEKDAYS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export function getAdjacentMonth(yearMonth, delta) {
  const [y, m] = yearMonth.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function renderCalendarWidget({
  calendarData,
  selectedDate = '',
  ownerMode = false
}) {
  const ym = calendarData?.yearMonth || new Date().toISOString().slice(0, 7);
  const [yearNum, monthNum] = ym.split('-').map(Number);
  const monthLabel = `${MONTH_NAMES_ES[monthNum - 1]} ${yearNum}`;

  // Día de la semana del día 1 (0 = Lunes ... 6 = Domingo)
  const firstDateObj = new Date(yearNum, monthNum - 1, 1);
  const jsDay = firstDateObj.getDay(); // 0=Dom, 1=Lun...
  const leadingEmptyDays = jsDay === 0 ? 6 : jsDay - 1;

  const todayISO = new Date().toISOString().slice(0, 10);
  const days = calendarData?.days || [];

  let cellsHtml = '';
  for (let i = 0; i < leadingEmptyDays; i++) {
    cellsHtml += `<div class="calendar-day-cell empty-cell" aria-hidden="true"></div>`;
  }

  for (const dayItem of days) {
    const dayNumber = Number(dayItem.date.slice(-2));
    const isPast = dayItem.date < todayISO && !ownerMode;
    const isSelected = selectedDate === dayItem.date;

    let stateClass = `day-${dayItem.status}`;
    if (isPast && dayItem.status === 'disponible') {
      stateClass = 'day-past';
    }
    if (isSelected) {
      stateClass += ' day-selected';
    }

    const canSelect = ownerMode
      ? dayItem.status !== 'reservado'
      : !isPast && dayItem.status === 'disponible';

    const dotColors = {
      disponible: '#10b981',
      reservado: '#f43f5e',
      pendiente: '#f59e0b',
      bloqueado: '#64748b'
    };

    const tooltip = dayItem.reason || dayItem.status;

    cellsHtml += `
      <button
        type="button"
        class="calendar-day-cell ${stateClass}"
        data-cal-date="${dayItem.date}"
        data-cal-status="${dayItem.status}"
        data-cal-selectable="${canSelect ? 'true' : 'false'}"
        title="${escapeHtml(dayItem.date)}: ${escapeHtml(tooltip)}"
        ${!canSelect ? 'aria-disabled="true"' : ''}
      >
        <span class="calendar-day-num">${dayNumber}</span>
        <span class="calendar-day-dot" style="background-color: ${
          dotColors[dayItem.status] || '#10b981'
        };"></span>
      </button>
    `;
  }

  return `
    <div class="calendar-widget-card" data-calendar-ym="${ym}">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <span class="text-uppercase fw-bold text-muted d-block" style="font-size: 0.7rem; letter-spacing: 0.06em;">
            ${ownerMode ? 'Gestión de Disponibilidad en Vivo' : 'Calendario en Tiempo Real'}
          </span>
          <h4 class="h5 fw-bold mb-0 heading-font">${monthLabel}</h4>
        </div>
        <div class="btn-group">
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary rounded-start-pill px-3"
            data-cal-nav="prev"
            aria-label="Mes anterior"
          >
            <i class="bi bi-chevron-left"></i>
          </button>
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary rounded-end-pill px-3"
            data-cal-nav="next"
            aria-label="Mes siguiente"
          >
            <i class="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>

      <div class="calendar-weekdays-grid mb-1">
        ${WEEKDAYS_ES.map((w) => `<div class="calendar-weekday-label">${w}</div>`).join('')}
      </div>

      <div class="calendar-days-grid mb-3">
        ${cellsHtml}
      </div>

      <!-- Leyenda diferenciada de estados -->
      <div class="d-flex flex-wrap gap-3 pt-3 border-top">
        <span class="calendar-legend-item">
          <span class="calendar-legend-swatch" style="background: var(--cal-available-bg); border-color: var(--cal-available-border);"></span>
          Disponible
        </span>
        <span class="calendar-legend-item">
          <span class="calendar-legend-swatch" style="background: var(--cal-reserved-bg); border-color: var(--cal-reserved-border);"></span>
          Reservado (Confirmado)
        </span>
        <span class="calendar-legend-item">
          <span class="calendar-legend-swatch" style="background: var(--cal-pending-bg); border-color: var(--cal-pending-border);"></span>
          Pendiente confirmación
        </span>
        <span class="calendar-legend-item">
          <span class="calendar-legend-swatch" style="background: var(--cal-blocked-bg); border-color: var(--cal-blocked-border);"></span>
          Bloqueado por propietario
        </span>
        <span class="calendar-legend-item">
          <span class="calendar-legend-swatch" style="background: var(--cal-selected-bg); border-color: var(--cal-selected-border);"></span>
          Fecha seleccionada
        </span>
      </div>
    </div>
  `;
}
