import { formatBs, formatDateSpanish } from './formatters.js';

/**
 * Generador dinámico de enlaces de WhatsApp usando encodeURIComponent
 * (Aplicación del patrón visto en MATERIAL/js/peliculas.js líneas 375-378)
 */
export function buildWhatsAppVenueUrl({
  venue,
  date = '',
  slot = 'completo',
  guests = '',
  eventType = '',
  totalPriceBs = null,
  bookingCode = '',
  clientName = ''
}) {
  const rawPhone = venue?.owner?.whatsappPhone || venue?.whatsapp_phone || '59170020010';
  const cleanPhone = String(rawPhone).replace(/\D/g, '') || '59170020010';

  const venueName = venue?.name || venue?.venue_name || 'Salón de Eventos';
  const zoneInfo = `${venue?.zoneName || venue?.venue_zone || ''}, ${venue?.city || venue?.venue_city || 'La Paz'}`;
  const priceText = formatBs(totalPriceBs || venue?.basePriceBs || venue?.base_price_bs || 0);

  const lines = [
    `¡Hola! Me comunico desde la plataforma *ALTUS EVENTOS (La Paz & El Alto)*.`,
    `Estoy interesado(a) en el establecimiento: *${venueName}* (${zoneInfo}).`
  ];

  if (bookingCode) {
    lines.push(`• Código de Solicitud: *${bookingCode}*`);
  }
  if (clientName) {
    lines.push(`• Solicitante: ${clientName}`);
  }
  if (date) {
    lines.push(`• Fecha del evento: *${formatDateSpanish(date)}* (${date})`);
  }
  if (slot) {
    const slotLabels = {
      completo: 'Jornada Completa',
      manana: 'Turno Mañana (09:00 - 14:00)',
      tarde: 'Turno Tarde (14:30 - 19:30)',
      noche: 'Turno Noche (19:00 - 02:00)'
    };
    lines.push(`• Horario / Turno: ${slotLabels[slot] || slot}`);
  }
  if (eventType) {
    lines.push(`• Tipo de evento: *${eventType}*`);
  }
  if (guests) {
    lines.push(`• Cantidad estimada de invitados: *${guests} personas*`);
  }
  lines.push(`• Precio de referencia: *${priceText}*`);
  lines.push(`¿Podríamos coordinar una visita al salón y los detalles de reserva?`);

  const textParam = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${cleanPhone}?text=${textParam}`;
}
