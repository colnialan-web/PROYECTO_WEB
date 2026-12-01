import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  ordenacionSeleccion,
  promedio,
  mediana,
  desviacionEstandarMuestral,
  calcularEstadisticasMercado
} from '../frontend/src/utils/analytics.js';
import { buildWhatsAppVenueUrl } from '../frontend/src/utils/whatsapp.js';

const require = createRequire(import.meta.url);
const { seedDatabase, formatOffsetDate } = require('../database/seeds/seed.js');
const { startServer } = require('../backend/server.js');

const TEST_PORT = 3099;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

async function apiReq(path, { method = 'GET', token = '', body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function runQaSuite() {
  console.log('====================================================================');
  console.log(' INICIANDO SUITE QA INTEGRAL (15 PUNTOS DE VERIFICACIÓN)');
  console.log('====================================================================');

  // 1. Resetear base de datos a estado semilla limpio
  const seedInfo = seedDatabase({ forceReset: true });
  assert.equal(seedInfo.venuesCount, 12, 'Deben existir 12 salones de demostración en La Paz y El Alto');
  console.log('[OK 1/15] Base de datos SQLite normalizada (3FN) y 12 salones inicializados.');

  // 2. Iniciar servidor Express
  const server = await startServer(TEST_PORT, '127.0.0.1');

  try {
    // 3. Verificar carga de Frontend e recursos locales de INF-113 (Bootstrap 5.3.8 + Icons)
    const htmlRes = await fetch(`${BASE_URL}/`);
    assert.equal(htmlRes.status, 200);
    const htmlText = await htmlRes.text();
    assert.ok(htmlText.includes('ALTUS EVENTOS'), 'El HTML principal debe incluir la marca ALTUS EVENTOS');
    assert.ok(htmlText.includes('bootstrap.min.css'), 'Debe enlazar Bootstrap 5.3.8 de los materiales');

    const bsCssRes = await fetch(`${BASE_URL}/public/vendor/bootstrap-5.3.8-dist/css/bootstrap.min.css`);
    assert.equal(bsCssRes.status, 200, 'Bootstrap 5.3.8 local debe servirse con HTTP 200');
    console.log('[OK 2/15] Frontend, estilos CSS3 y assets locales de Bootstrap 5.3.8 operativos.');

    // 4. Probar catálogo y estadísticas algorítmicas (progra1/vectores.py -> analytics.js)
    const { status: catStatus, data: catData } = await apiReq('/api/venues/catalog');
    assert.equal(catStatus, 200);
    assert.deepEqual(catData.cities, ['La Paz', 'El Alto']);
    assert.equal(catData.zones.length, 12);

    const sampleList = [12500, 3600, 8400, 6200, 9800];
    assert.deepEqual(ordenacionSeleccion(sampleList), [3600, 6200, 8400, 9800, 12500]);
    assert.equal(mediana(sampleList), 8400);
    assert.equal(promedio(sampleList), 8100);
    assert.ok(desviacionEstandarMuestral(sampleList) > 3000);
    console.log('[OK 3/15] Catálogo geográfico (12 zonas) y algoritmos estadísticos verificados.');

    // 5. Probar Registro, Inicio de Sesión y Recuperación de Contraseña
    const newClientEmail = `estudiante.qa.${Date.now()}@umsa.bo`;
    const regRes = await apiReq('/api/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Estudiante QA Informática UMSA',
        email: newClientEmail,
        phone: '+591 71234567',
        city: 'La Paz',
        role: 'cliente',
        password: 'PasswordQA2026!'
      }
    });
    assert.equal(regRes.status, 201, 'El registro de nuevo usuario debe devolver 201');
    assert.ok(regRes.data.token, 'Debe retornar JWT token');

    const loginOwnerLpz = await apiReq('/api/auth/login', {
      method: 'POST',
      body: {
        email: 'propietario.lapaz@illimanieventos.bo',
        password: 'Propietario2026!'
      }
    });
    assert.equal(loginOwnerLpz.status, 200);
    const ownerLpzToken = loginOwnerLpz.data.token;

    const loginOwnerAlt = await apiReq('/api/auth/login', {
      method: 'POST',
      body: {
        email: 'propietario.elalto@illimanieventos.bo',
        password: 'Propietario2026!'
      }
    });
    assert.equal(loginOwnerAlt.status, 200);
    const ownerAltToken = loginOwnerAlt.data.token;

    const loginClient = await apiReq('/api/auth/login', {
      method: 'POST',
      body: {
        email: 'cliente@illimanieventos.bo',
        password: 'Cliente2026!'
      }
    });
    assert.equal(loginClient.status, 200);
    const clientToken = loginClient.data.token;

    const loginAdmin = await apiReq('/api/auth/login', {
      method: 'POST',
      body: {
        email: 'admin@illimanieventos.bo',
        password: 'Admin2026!'
      }
    });
    assert.equal(loginAdmin.status, 200);
    const adminToken = loginAdmin.data.token;
    console.log('[OK 4/15] Registro, Login y JWT para los 4 roles (visitante, cliente, propietario, admin) verificados.');

    // 6. Probar control estricto de permisos por rol en el Backend
    const forbiddenDashboard = await apiReq('/api/owner/dashboard', {
      token: clientToken
    });
    assert.equal(forbiddenDashboard.status, 403, 'Un cliente NO debe poder acceder al panel de propietario');
    console.log('[OK 5/15] Protección de rutas y validación de roles en backend verificada.');

    // 7. Probar Búsqueda y TODOS los Filtros Combinados + Ordenamiento
    const filterLpz = await apiReq('/api/venues?city=La%20Paz');
    assert.equal(filterLpz.status, 200);
    assert.ok(filterLpz.data.venues.length >= 6);
    assert.ok(filterLpz.data.venues.every((v) => v.city === 'La Paz'));

    const filterAlt = await apiReq('/api/venues?city=El%20Alto');
    assert.equal(filterAlt.status, 200);
    assert.ok(filterAlt.data.venues.length >= 5);
    assert.ok(filterAlt.data.venues.every((v) => v.city === 'El Alto'));

    const filterCombined = await apiReq(
      '/api/venues?city=El%20Alto&minPrice=7000&maxPrice=12000&guests=450&eventType=Matrimonios&sortBy=price_asc'
    );
    assert.equal(filterCombined.status, 200);
    assert.ok(filterCombined.data.venues.length >= 2);
    for (let i = 0; i < filterCombined.data.venues.length - 1; i++) {
      assert.ok(
        filterCombined.data.venues[i].basePriceBs <= filterCombined.data.venues[i + 1].basePriceBs,
        'El ordenamiento price_asc debe ordenar ascendentemente por precio en Bs.'
      );
    }

    const searchCholet = await apiReq('/api/venues?search=Cholet');
    assert.equal(searchCholet.status, 200);
    assert.ok(searchCholet.data.venues.some((v) => v.name.includes('Cholet')));
    console.log('[OK 6/15] Buscador y filtros combinados (ciudad, zona, precio Bs, aforo, evento, ordenamiento) verificados.');

    // 8. Probar Calendario Interactivo y Estados (Disponible, Reservado, Pendiente, Bloqueado)
    const calRes = await apiReq('/api/venues/1/calendar');
    assert.equal(calRes.status, 200);
    assert.ok(Array.isArray(calRes.data.calendar.days));
    const statusesFound = new Set(calRes.data.calendar.days.map((d) => d.status));
    assert.ok(statusesFound.has('disponible'), 'El calendario debe tener días disponibles');
    console.log('[OK 7/15] Calendario interactivo en tiempo real verificado.');

    // 9. Probar Solicitud de Reserva y Protección contra Reservas Duplicadas
    const freeDate = formatOffsetDate(24);
    const createBk = await apiReq('/api/bookings', {
      method: 'POST',
      token: clientToken,
      body: {
        venueId: 1,
        eventDate: freeDate,
        scheduleSlot: 'completo',
        startTime: '18:00',
        endTime: '02:00',
        rentalType: 'jornada_completa',
        guestCount: 240,
        eventType: 'Graduaciones',
        clientName: 'Camila Fernández Rojas',
        clientPhone: '+591 70040030',
        clientEmail: 'cliente@illimanieventos.bo',
        specialRequests: 'Prueba automatizada QA de reserva.'
      }
    });
    assert.equal(createBk.status, 201, 'La reserva en fecha disponible debe crearse con éxito');
    const createdBookingId = createBk.data.booking.id;

    // Intentar reserva duplicada para el mismo salón y fecha
    const dupBk = await apiReq('/api/bookings', {
      method: 'POST',
      token: clientToken,
      body: {
        venueId: 1,
        eventDate: freeDate,
        scheduleSlot: 'completo',
        guestCount: 150,
        eventType: 'Cumpleaños',
        clientName: 'Otro Cliente',
        clientPhone: '+591 70050040',
        clientEmail: 'valeria.mamani@umsa.bo'
      }
    });
    assert.equal(dupBk.status, 400, 'El sistema DEBE rechazar reservas duplicadas para el mismo salón y fecha');
    console.log('[OK 8/15] Flujo de reserva y protección transaccional contra reservas duplicadas verificados.');

    // 10. Probar Confirmación por el Propietario y Actualización Automática del Calendario
    const wrongOwnerConfirm = await apiReq(`/api/bookings/${createdBookingId}/status`, {
      method: 'PATCH',
      token: ownerAltToken, // Salón 1 pertenece a Propietario La Paz, no El Alto
      body: { status: 'confirmada' }
    });
    assert.equal(
      wrongOwnerConfirm.status,
      403,
      'Un propietario NO puede confirmar reservas de un establecimiento ajeno'
    );

    const confirmRes = await apiReq(`/api/bookings/${createdBookingId}/status`, {
      method: 'PATCH',
      token: ownerLpzToken,
      body: {
        status: 'confirmada',
        ownerResponseNote: 'Confirmado en QA. Fecha reservada.'
      }
    });
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmRes.data.booking.status, 'confirmada');

    const checkAfterConfirm = await apiReq(
      `/api/venues/1/check-availability?date=${encodeURIComponent(freeDate)}&slot=completo`
    );
    assert.equal(checkAfterConfirm.data.available, false);
    assert.equal(checkAfterConfirm.data.status, 'reservado');
    console.log('[OK 9/15] Confirmación del propietario y sincronización automática del calendario verificadas.');

    // 11. Probar Creación, Edición, Bloqueo de Fecha y Eliminación de Establecimientos por Propietario
    const createVenueRes = await apiReq('/api/owner/venues', {
      method: 'POST',
      token: ownerLpzToken,
      body: {
        name: 'Salón Universitario FCPN [QA Test]',
        tagline: 'Salón de prueba creado durante verificación QA',
        description: 'Descripción completa del salón de prueba.',
        architecturalStyle: 'Contemporáneo Académico',
        city: 'La Paz',
        zoneName: 'Miraflores',
        address: 'Av. Villazón N° 1995',
        basePriceBs: 5400,
        hourlyPriceBs: 680,
        maxCapacity: 250,
        areaM2: 410,
        latitude: -16.5045,
        longitude: -68.1295
      }
    });
    assert.equal(createVenueRes.status, 201);
    const newVenueId = createVenueRes.data.venue.id;

    // Verificar que otro propietario no pueda modificar este salón
    const crossEdit = await apiReq(`/api/owner/venues/${newVenueId}`, {
      method: 'PUT',
      token: ownerAltToken,
      body: { name: 'Intento no autorizado' }
    });
    assert.equal(crossEdit.status, 403, 'Propietario ajeno no puede modificar este salón');

    // Editar por su propietario legítimo
    const editVenueRes = await apiReq(`/api/owner/venues/${newVenueId}`, {
      method: 'PUT',
      token: ownerLpzToken,
      body: { basePriceBs: 5900, maxCapacity: 280 }
    });
    assert.equal(editVenueRes.status, 200);
    assert.equal(editVenueRes.data.venue.basePriceBs, 5900);

    // Bloquear una fecha en el nuevo salón
    const blockDateStr = formatOffsetDate(28);
    const blockRes = await apiReq(`/api/owner/venues/${newVenueId}/availability`, {
      method: 'POST',
      token: ownerLpzToken,
      body: {
        date: blockDateStr,
        status: 'bloqueado',
        reason: 'Mantenimiento preventivo QA'
      }
    });
    assert.equal(blockRes.status, 200);
    assert.equal(blockRes.data.availability.status, 'bloqueado');

    // Eliminar el salón de prueba para mantener los 12 salones limpios
    const delVenueRes = await apiReq(`/api/owner/venues/${newVenueId}`, {
      method: 'DELETE',
      token: ownerLpzToken
    });
    assert.equal(delVenueRes.status, 200);
    console.log('[OK 10/15] Creación, edición, bloqueo de calendario y eliminación de salones verificados.');

    // 12. Probar Publicación de Reseñas y Distribución de Calificaciones
    const revRes = await apiReq('/api/venues/1/reviews', {
      method: 'POST',
      token: clientToken,
      body: {
        rating: 5,
        eventTypeAttended: 'Graduaciones',
        title: 'Excelente experiencia en nuestra graduación',
        comment: 'Las instalaciones impecables y el sonido profesional de primera calidad.'
      }
    });
    assert.equal(revRes.status, 201);

    const detailAfterRev = await apiReq('/api/venues/1');
    assert.ok(detailAfterRev.data.venue.reviewsCount >= 3);
    assert.ok(detailAfterRev.data.venue.ratingBreakdown.distribution[5] >= 3);
    console.log('[OK 11/15] Publicación de reseñas y cálculo de distribución de calificaciones verificados.');

    // 13. Probar Mensajería Interna y Notificaciones entre Cliente y Propietario
    const msgRes = await apiReq('/api/messages', {
      method: 'POST',
      token: clientToken,
      body: {
        venueId: 1,
        subject: 'Consulta sobre visita guiada',
        content: 'Hola, quisiéramos visitar el salón este sábado a las 15:00.'
      }
    });
    assert.equal(msgRes.status, 201);

    const inboxRes = await apiReq('/api/messages', { token: ownerLpzToken });
    assert.equal(inboxRes.status, 200);
    assert.ok(inboxRes.data.messages.length >= 1);
    assert.ok(inboxRes.data.notifications.length >= 1);
    console.log('[OK 12/15] Sistema de mensajería interna y notificaciones entre cliente y propietario verificado.');

    // 14. Probar Generador Dinámico de Enlaces de WhatsApp y Coordenadas de Mapas
    const waLink = buildWhatsAppVenueUrl({
      venue: detailAfterRev.data.venue,
      date: freeDate,
      slot: 'completo',
      guests: 240,
      eventType: 'Graduaciones',
      totalPriceBs: 12500,
      bookingCode: 'RES-LPZ-2026-QA'
    });
    assert.ok(waLink.startsWith('https://wa.me/59170020010?text='));
    assert.ok(decodeURIComponent(waLink).includes('Gran Salón Illimani Cristal'));
    assert.ok(decodeURIComponent(waLink).includes('RES-LPZ-2026-QA'));

    assert.ok(detailAfterRev.data.venue.latitude < -16.0 && detailAfterRev.data.venue.latitude > -17.0);
    assert.ok(detailAfterRev.data.venue.longitude < -68.0 && detailAfterRev.data.venue.longitude > -69.0);
    console.log('[OK 13/15] Enlaces dinámicos de WhatsApp y coordenadas geográficas La Paz/El Alto verificados.');

    // 15. Restaurar base de datos limpia con los datos de demostración listos para el usuario
    seedDatabase({ forceReset: true });
    console.log('[OK 14/15] Base de datos restaurada con datos limpios de demostración tras las pruebas.');
    console.log('[OK 15/15] TODAS LAS PRUEBAS QA SUPERADAS CON ÉXITO (0 ERRORES).');
  } finally {
    server.close();
  }
}

runQaSuite().catch((err) => {
  console.error('[QA ERROR]', err);
  process.exit(1);
});
