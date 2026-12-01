const { getDb, runTransaction } = require('../../backend/config/db');
const { hashPassword } = require('../../backend/middleware/authMiddleware');

function formatOffsetDate(daysOffset) {
  const base = new Date();
  base.setHours(12, 0, 0, 0);
  base.setDate(base.getDate() + daysOffset);
  const yyyy = base.getFullYear();
  const mm = String(base.getMonth() + 1).padStart(2, '0');
  const dd = String(base.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function seedDatabase({ forceReset = false } = {}) {
  const db = getDb();
  const existingCount = db.prepare('SELECT COUNT(*) AS total FROM venues').get().total;
  if (existingCount > 0 && !forceReset) {
    return { seeded: false, venuesCount: existingCount };
  }

  return runTransaction(() => {
    if (forceReset) {
      db.exec(`
        DELETE FROM notifications;
        DELETE FROM messages;
        DELETE FROM reviews;
        DELETE FROM availability;
        DELETE FROM bookings;
        DELETE FROM venue_amenities;
        DELETE FROM venue_images;
        DELETE FROM venues;
        DELETE FROM locations;
        DELETE FROM zones;
        DELETE FROM amenities;
        DELETE FROM owners;
        DELETE FROM users;
        DELETE FROM sqlite_sequence;
      `);
    }

    // 1. USUARIOS DE DEMOSTRACIÓN PARA CADA ROL
    const insertUser = db.prepare(`
      INSERT INTO users (full_name, email, password_hash, phone, role, city, avatar_url, is_verified)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);

    const adminId = insertUser.run(
      'Ing. Alan — Administrador General (Demo)',
      'admin@illimanieventos.bo',
      hashPassword('Admin2026!'),
      '+591 70010001',
      'admin',
      'La Paz',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80'
    ).lastInsertRowid;

    const ownerLaPazUserId = insertUser.run(
      'Rodrigo Mendoza Quispe (Propietario Demo La Paz)',
      'propietario.lapaz@illimanieventos.bo',
      hashPassword('Propietario2026!'),
      '+591 70020010',
      'propietario',
      'La Paz',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80'
    ).lastInsertRowid;

    const ownerElAltoUserId = insertUser.run(
      'Beatriz Choquehuanca Mamani (Propietaria Demo El Alto)',
      'propietario.elalto@illimanieventos.bo',
      hashPassword('Propietario2026!'),
      '+591 70030020',
      'propietario',
      'El Alto',
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=240&q=80'
    ).lastInsertRowid;

    const client1Id = insertUser.run(
      'Camila Fernández Rojas (Cliente Demo)',
      'cliente@illimanieventos.bo',
      hashPassword('Cliente2026!'),
      '+591 70040030',
      'cliente',
      'La Paz',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=240&q=80'
    ).lastInsertRowid;

    const client2Id = insertUser.run(
      'Valeria Mamani Condori (Cliente Demo UMSA)',
      'valeria.mamani@umsa.bo',
      hashPassword('Cliente2026!'),
      '+591 70050040',
      'cliente',
      'El Alto',
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=240&q=80'
    ).lastInsertRowid;

    const client3Id = insertUser.run(
      'Marco Antonio Zenteno (Cliente Corporativo Demo)',
      'marco.zenteno@demo.bo',
      hashPassword('Cliente2026!'),
      '+591 70060050',
      'cliente',
      'La Paz',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80'
    ).lastInsertRowid;

    // 2. PERFILES DE PROPIETARIOS
    const insertOwner = db.prepare(`
      INSERT INTO owners (user_id, business_name, nit_document, whatsapp_phone, contact_email, bio, office_address, response_rate, response_time_label, verified_badge)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    const ownerLaPazId = insertOwner.run(
      ownerLaPazUserId,
      'Grupo Illimani Eventos & Recepciones S.R.L. [DEMO]',
      'NIT-1029384019-DEMO',
      '59170020010',
      'propietario.lapaz@illimanieventos.bo',
      'Especialistas en la gestión de salones de eventos ejecutivos, casonas patrimoniales y jardines acristalados en la Zona Sur y el Centro de La Paz. Más de 12 años acompañando bodas, graduaciones y congresos.',
      'Av. Ballivián esq. Calle 18, Edif. Torre Sur Piso 3 (Datos de Demostración)',
      99,
      'Menos de 30 minutos'
    ).lastInsertRowid;

    const ownerElAltoId = insertOwner.run(
      ownerElAltoUserId,
      'Corporación Andina de Salones Reales [DEMO]',
      'NIT-4829103025-DEMO',
      '59170030020',
      'propietario.elalto@illimanieventos.bo',
      'Red líder de salones imperiales, cholets de lujo neo-andino y espacios familiares en Ciudad Satélite, 16 de Julio, Río Seco y Villa Adela en la ciudad de El Alto.',
      'Av. Cívica N° 1040, Ciudad Satélite, El Alto (Datos de Demostración)',
      98,
      'Menos de 45 minutos'
    ).lastInsertRowid;

    // 3. ZONAS DE LA PAZ Y EL ALTO
    const insertZone = db.prepare(`
      INSERT INTO zones (city, name, macrodistrict, altitude_masl, center_lat, center_lng, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const zonesData = [
      ['La Paz', 'Calacoto', 'Macrodistrito Sur', 3280, -16.5392, -68.0844, 'Zona comercial y residencial exclusiva del sur paceño con clima templado.'],
      ['La Paz', 'Achumani', 'Macrodistrito Sur', 3420, -16.5285, -68.0672, 'Sector residencial soleado ideal para jardines y casonas de eventos.'],
      ['La Paz', 'Irpavi', 'Macrodistrito Sur', 3350, -16.5268, -68.0819, 'Valle tranquilo con quintas y jardines para eventos diurnos y nocturnos.'],
      ['La Paz', 'Sopocachi', 'Macrodistrito Cotahuma', 3620, -16.5112, -68.1268, 'Barrio bohemio, gastronómico y diplomático con vistas panorámicas de la hoyada.'],
      ['La Paz', 'Miraflores', 'Macrodistrito Centro', 3590, -16.5048, -68.1185, 'Zona céntrica y accesible para graduaciones académicas y eventos sociales.'],
      ['La Paz', 'Obrajes', 'Macrodistrito Sur', 3410, -16.5276, -68.1052, 'Conexión estratégica entre el Centro y la Zona Sur.'],
      ['La Paz', 'Centro / El Prado', 'Macrodistrito Centro', 3640, -16.5015, -68.1325, 'Eje financiero, universitario y cultural de la sede de gobierno.'],
      ['El Alto', 'Ciudad Satélite', 'Distrito Municipal 1', 4050, -16.5188, -68.1492, 'Zona residencial tradicional de El Alto con miradores hacia La Paz.'],
      ['El Alto', '16 de Julio / La Ceja', 'Distrito Municipal 6', 4070, -16.4955, -68.1725, 'Epicentro comercial y de los icónicos salones imperiales neo-andinos.'],
      ['El Alto', 'Villa Adela', 'Distrito Municipal 3', 4020, -16.5254, -68.1862, 'Sector amplio y conectado, ideal para recepciones familiares y quinceaños.'],
      ['El Alto', 'Río Seco / Av. Juan Pablo II', 'Distrito Municipal 4', 4080, -16.4812, -68.2035, 'Eje metropolitano norte con salones de gran aforo y parqueo propio.'],
      ['El Alto', 'Senkata / Av. 6 de Marzo', 'Distrito Municipal 8', 4040, -16.5495, -68.1815, 'Corredor sur alteño con salones de alta capacidad para grandes celebraciones.']
    ];

    const zoneMap = {};
    for (const z of zonesData) {
      const id = insertZone.run(...z).lastInsertRowid;
      zoneMap[`${z[0]}:${z[1]}`] = id;
    }

    // 4. CATÁLOGO DE SERVICIOS / AMENIDADES
    const insertAmenity = db.prepare(`
      INSERT INTO amenities (code, name, icon_class, category)
      VALUES (?, ?, ?, ?)
    `);

    const amenitiesList = [
      ['sonido_pro', 'Sonido Line Array & Consola Digital', 'bi-speaker-fill', 'audiovisual'],
      ['luces_roboticas', 'Iluminación Robótica DMX & Pista LED', 'bi-lightbulb-fill', 'audiovisual'],
      ['pantalla_led', 'Pantalla Gigante LED P3 + Proyección', 'bi-tv-fill', 'audiovisual'],
      ['wifi_fibra', 'Wi-Fi Empresarial Fibra Óptica', 'bi-wifi', 'audiovisual'],
      ['cocina_industrial', 'Cocina Industrial Equipada para Catering', 'bi-cup-hot-fill', 'gastronomia'],
      ['barra_cocteleria', 'Barra de Coctelería Iluminada', 'bi-cup-straw', 'gastronomia'],
      ['vajilla_cristaleria', 'Vajilla de Porcelana y Cristalería Fina', 'bi-stars', 'gastronomia'],
      ['mobiliario_tiffany', 'Sillas Tiffany / Phoenix y Mesas Imperiales', 'bi-grid-3x3-gap-fill', 'espacio'],
      ['jardin_exterior', 'Jardín Exterior / Área de Ceremonia Civil', 'bi-tree-fill', 'espacio'],
      ['suite_novios', 'Suite Privada para Novios / Quinceañera', 'bi-heart-fill', 'espacio'],
      ['calefaccion', 'Sistema de Climatización y Calefacción Andina', 'bi-thermometer-sun', 'espacio'],
      ['parqueo_privado', 'Parqueo Privado Vigilado', 'bi-car-front-fill', 'logistica'],
      ['generador_electrico', 'Grupo Electrógeno de Respaldo', 'bi-lightning-charge-fill', 'logistica'],
      ['accesibilidad_pmr', 'Acceso con Rampa y Ascensor PMR', 'bi-universal-access', 'logistica'],
      ['seguridad_cctv', 'Seguridad Privada y Cámaras CCTV 24/7', 'bi-shield-check', 'seguridad'],
      ['guardarropa', 'Recepción, Guardarropa y Anfitriona', 'bi-person-badge-fill', 'logistica']
    ];

    const amenityMap = {};
    for (const a of amenitiesList) {
      amenityMap[a[0]] = insertAmenity.run(...a).lastInsertRowid;
    }

    // 5. SALONES DE DEMOSTRACIÓN (12 ESTABLECIMIENTOS EN LA PAZ Y EL ALTO)
    const venuesCatalog = [
      {
        owner_id: ownerLaPazId,
        zone_key: 'La Paz:Calacoto',
        address: 'Av. Ballivián entre Calles 18 y 19 N° 1240 (Ubicación de Demostración)',
        reference_point: 'A dos cuadras de la Iglesia de Calacoto, acera soleada',
        lat: -16.5389,
        lng: -68.0835,
        slug: 'gran-salon-illimani-cristal-calacoto',
        name: 'Gran Salón Illimani Cristal [DEMO]',
        tagline: 'Arquitectura acristalada de doble altura y jardines climatizados en el corazón de Calacoto.',
        description:
          'Establecimiento ficticio de demostración diseñado para eventos de gala en la Zona Sur de La Paz. Cuenta con un pabellón central de cristal templado con aislamiento acústico, lámparas de lágrimas europeas, jardín anexo para ceremonias civiles al atardecer y sistema de calefacción centralizada para noches paceñas.',
        architectural_style: 'Pabellón Contemporáneo Acristalado',
        rental_modality: 'ambos',
        base_price_bs: 12500,
        hourly_price_bs: 1450,
        min_hours: 5,
        min_capacity: 80,
        max_capacity: 380,
        area_m2: 680,
        event_types: ['Matrimonios', 'Quince años', 'Eventos empresariales', 'Graduaciones'],
        highlights: ['Vista panorámica Zona Sur', 'Pista de baile espejo', 'Calefacción central', 'Suite de novios VIP'],
        rules: 'Horario nocturno permitido hasta las 03:00 AM con aislamiento acústico cerrado. No se permite pirotecnia en interiores.',
        payment_conditions: 'Reserva con el 30% de anticipo (a coordinar por transferencia QR o depósito directo con el propietario) y saldo 7 días antes del evento.',
        is_featured: 1,
        is_popular: 1,
        amenities: ['sonido_pro', 'luces_roboticas', 'pantalla_led', 'wifi_fibra', 'cocina_industrial', 'barra_cocteleria', 'vajilla_cristaleria', 'mobiliario_tiffany', 'jardin_exterior', 'suite_novios', 'calefaccion', 'parqueo_privado', 'generador_electrico', 'accesibilidad_pmr', 'seguridad_cctv', 'guardarropa'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85', 'Salón principal iluminado para recepción de gala'],
          ['interior', 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80', 'Montaje de mesas imperiales con arreglos florales'],
          ['decoracion', 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=80', 'Detalle de iluminación cálida y cristalería fina'],
          ['exterior', 'https://images.unsplash.com/photo-1510076857177-7470076d4098?auto=format&fit=crop&w=1000&q=80', 'Área de jardín acristalado para ceremonia civil'],
          ['interior', 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1000&q=80', 'Escenario principal y pista LED para fiesta']
        ]
      },
      {
        owner_id: ownerElAltoId,
        zone_key: 'El Alto:Ciudad Satélite',
        address: 'Av. Cívica N° 1085 frente al Mirador (Ubicación de Demostración)',
        reference_point: 'A pasos del Teleférico Amarillo - Estación Mirador',
        lat: -16.5179,
        lng: -68.1481,
        slug: 'palacio-real-cholet-esmeralda-el-alto',
        name: 'Palacio Real Cholet Esmeralda [DEMO]',
        tagline: 'Icono de la arquitectura neo-andina alteña con balcones imperiales y pista LED interactiva.',
        description:
          'Salón de eventos de demostración inspirado en la majestuosa arquitectura neo-andina de El Alto. Destaca por sus vitrales geométricos andinos, columnas talladas con relieves policromados, doble balcón mezzzanine para orquestas en vivo y capacidad hasta 550 invitados con acústica envolvente.',
        architectural_style: 'Cholet Imperial Neo-Andino',
        rental_modality: 'ambos',
        base_price_bs: 9800,
        hourly_price_bs: 1150,
        min_hours: 5,
        min_capacity: 120,
        max_capacity: 550,
        area_m2: 850,
        event_types: ['Matrimonios', 'Quince años', 'Bautizos', 'Graduaciones', 'Fiestas familiares'],
        highlights: ['Doble balcón para orquestas', 'Ascensor panorámico', 'Iluminación robótica 360°', 'Camerino real privado'],
        rules: 'Incluye personal de seguridad y limpieza durante todo el evento. Capacidad para dos grupos musicales simultáneos en escenario.',
        payment_conditions: 'Coordinación directa con administración en oficina de Ciudad Satélite o vía WhatsApp. Sin cobros de comisión en línea.',
        is_featured: 1,
        is_popular: 1,
        amenities: ['sonido_pro', 'luces_roboticas', 'pantalla_led', 'wifi_fibra', 'cocina_industrial', 'barra_cocteleria', 'vajilla_cristaleria', 'mobiliario_tiffany', 'suite_novios', 'calefaccion', 'parqueo_privado', 'generador_electrico', 'accesibilidad_pmr', 'seguridad_cctv', 'guardarropa'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=85', 'Vista general del salón imperial iluminado'],
          ['interior', 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=80', 'Escenario principal con luces robóticas para orquesta'],
          ['decoracion', 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80', 'Mesa principal de honor con decoración dorada'],
          ['exterior', 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80', 'Ingreso de gala con alfombra roja e iluminación'],
          ['interior', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1000&q=80', 'Pista central y sonido profesional de alta potencia']
        ]
      },
      {
        owner_id: ownerLaPazId,
        zone_key: 'La Paz:Achumani',
        address: 'Av. García Lanza Calle 22 N° 410 (Ubicación de Demostración)',
        reference_point: 'Sector Santuario de Achumani, zona residencial',
        lat: -16.5278,
        lng: -68.0661,
        slug: 'jardines-y-casona-los-pinos-achumani',
        name: 'Jardines y Casona Los Pinos [DEMO]',
        tagline: 'Jardín soleado con pérgola de madera noble y salón invernadero para bodas y bautizos.',
        description:
          'Espacio de demostración que combina más de 400 m² de jardines cuidados en el clima benigno de Achumani con un salón cubierto de estilo rústico-elegante. Ideal para matrimonios civiles y religiosos al aire libre, bautizos familiares, cumpleaños infantiles o recepciones de día y noche.',
        architectural_style: 'Casona & Jardín Invernadero',
        rental_modality: 'ambos',
        base_price_bs: 8400,
        hourly_price_bs: 980,
        min_hours: 4,
        min_capacity: 50,
        max_capacity: 260,
        area_m2: 720,
        event_types: ['Matrimonios', 'Bautizos', 'Cumpleaños', 'Quince años', 'Fiestas familiares'],
        highlights: ['Jardín natural de 400 m²', 'Pérgola para ceremonia civil', 'Sector parrillero y lounge', 'Parqueo interno para 25 autos'],
        rules: 'Eventos en jardín abierto hasta las 21:00; posteriormente continúa en el salón invernadero acristalado hasta las 02:00 AM.',
        payment_conditions: 'Reserva con el 30% de seña previa visita guiada al jardín.',
        is_featured: 1,
        is_popular: 1,
        amenities: ['sonido_pro', 'wifi_fibra', 'cocina_industrial', 'barra_cocteleria', 'vajilla_cristaleria', 'mobiliario_tiffany', 'jardin_exterior', 'suite_novios', 'calefaccion', 'parqueo_privado', 'accesibilidad_pmr', 'seguridad_cctv'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1200&q=85', 'Jardín principal decorado para boda al aire libre'],
          ['exterior', 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80', 'Pérgola floral para ceremonia civil en Achumani'],
          ['interior', 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80', 'Salón invernadero con iluminación de guirnaldas cálidas'],
          ['decoracion', 'https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1000&q=80', 'Centros de mesa botánicos y vajilla de autor'],
          ['exterior', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80', 'Área social para recepción de bienvenida y brindis']
        ]
      },
      {
        owner_id: ownerLaPazId,
        zone_key: 'La Paz:Sopocachi',
        address: 'Av. Ecuador esq. Pedro Salazar N° 2150 Piso 9 (Ubicación de Demostración)',
        reference_point: 'A una cuadra de la Plaza Abaroa, Sopocachi',
        lat: -16.5108,
        lng: -68.1274,
        slug: 'skyline-mirador-sopocachi-terraza',
        name: 'Skyline Mirador Sopocachi [DEMO]',
        tagline: 'Terraza acristalada con vista nocturna al Illimani y la hoyada paceña.',
        description:
          'Salón boutique de demostración ubicado en el corazón bohemio de Sopocachi. Su diseño moderno tipo loft con ventanales de piso a techo permite disfrutar del espectáculo de luces de La Paz mientras se celebran cumpleaños exclusivos, cócteles empresariales, graduaciones o bodas íntimas.',
        architectural_style: 'Loft & Terraza Panorámica',
        rental_modality: 'ambos',
        base_price_bs: 6200,
        hourly_price_bs: 780,
        min_hours: 4,
        min_capacity: 30,
        max_capacity: 160,
        area_m2: 310,
        event_types: ['Cumpleaños', 'Eventos empresariales', 'Graduaciones', 'Matrimonios', 'Fiestas familiares'],
        highlights: ['Vista 270° a La Paz y el Illimani', 'Barra de autor iluminada', 'Climatización inteligente', 'Acceso directo por 2 ascensores'],
        rules: 'Terraza exterior techada y calefaccionada. Ideal para eventos tipo cóctel o cena formal.',
        payment_conditions: 'Alquiler por horas (mínimo 4h) o jornada completa. Coordinación directa con el administrador.',
        is_featured: 1,
        is_popular: 0,
        amenities: ['sonido_pro', 'luces_roboticas', 'pantalla_led', 'wifi_fibra', 'barra_cocteleria', 'vajilla_cristaleria', 'mobiliario_tiffany', 'calefaccion', 'accesibilidad_pmr', 'seguridad_cctv', 'guardarropa'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=85', 'Salón panorámico nocturno con iluminación ambiental'],
          ['interior', 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80', 'Disposición para evento corporativo y brindis de honor'],
          ['decoracion', 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=80', 'Estación gastronómica y barra de coctelería'],
          ['exterior', 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1000&q=80', 'Terraza lounge con vista urbana'],
          ['interior', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80', 'Ambiente festivo con iluminación LED cálida']
        ]
      },
      {
        owner_id: ownerElAltoId,
        zone_key: 'El Alto:16 de Julio / La Ceja',
        address: 'Av. Alfonso Ugarte N° 840 cerca de Plaza Libertad (Ubicación de Demostración)',
        reference_point: 'A tres cuadras de la Estación 16 de Julio del Teleférico Rojo',
        lat: -16.4948,
        lng: -68.1718,
        slug: 'majestuoso-salon-imperio-dorado-16-de-julio',
        name: 'Majestuoso Salón Imperio Dorado [DEMO]',
        tagline: 'Gran aforo hasta 650 personas con doble escenario, candelabros imperiales y suite real.',
        description:
          'Establecimiento ficticio de gran formato pensado para las celebraciones más imponentes de El Alto. Cuenta con piso de porcelanato de alto brillo, doble escenario para grupos internacionales y conjuntos autóctonos, ascensor privado para el ingreso triunfal de los novios o quinceañera y cocina industrial de gran capacidad.',
        architectural_style: 'Imperial Andino Contemporáneo',
        rental_modality: 'jornada_completa',
        base_price_bs: 11200,
        hourly_price_bs: 1300,
        min_hours: 6,
        min_capacity: 150,
        max_capacity: 650,
        area_m2: 980,
        event_types: ['Matrimonios', 'Quince años', 'Graduaciones', 'Bautizos', 'Fiestas familiares'],
        highlights: ['Aforo hasta 650 invitados', 'Doble escenario profesional', 'Pista de cristal iluminada', 'Generador eléctrico industrial'],
        rules: 'Incluye coordinador de protocolo, 6 guardias de seguridad y personal de mantenimiento permanente.',
        payment_conditions: 'Reserva con contrato físico en nuestras oficinas de la Zona 16 de Julio. Facilidades de pago en cuotas antes del evento.',
        is_featured: 1,
        is_popular: 1,
        amenities: ['sonido_pro', 'luces_roboticas', 'pantalla_led', 'wifi_fibra', 'cocina_industrial', 'barra_cocteleria', 'vajilla_cristaleria', 'mobiliario_tiffany', 'suite_novios', 'calefaccion', 'parqueo_privado', 'generador_electrico', 'accesibilidad_pmr', 'seguridad_cctv', 'guardarropa'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85', 'Gran salón de recepciones con iluminación de concierto'],
          ['interior', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=80', 'Salón principal preparado para 500 invitados'],
          ['decoracion', 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1000&q=80', 'Decoración imperial en tonos oro y marfil'],
          ['interior', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=80', 'Show de luces robóticas y pista central'],
          ['exterior', 'https://images.unsplash.com/photo-1478147427282-58a87a120781?auto=format&fit=crop&w=1000&q=80', 'Lobby de recepción para invitados']
        ]
      },
      {
        owner_id: ownerLaPazId,
        zone_key: 'La Paz:Miraflores',
        address: 'Av. Busch N° 1520 cerca del Monumento Busch (Ubicación de Demostración)',
        reference_point: 'Frente al paseo de la Av. Busch, Miraflores',
        lat: -16.5042,
        lng: -68.1179,
        slug: 'centro-convenciones-gala-miraflores',
        name: 'Centro de Convenciones & Gala Miraflores [DEMO]',
        tagline: 'Salón modular con acústica certificada para graduaciones, colaciones, bodas y congresos.',
        description:
          'Ubicado estratégicamente en la Av. Busch de Miraflores (establecimiento de demostración), este salón ofrece paneles acústicos móviles que se adaptan desde conferencias universitarias y defensas de grado hasta grandes cenas de graduación y matrimonios.',
        architectural_style: 'Moderno Ejecutivo Modular',
        rental_modality: 'ambos',
        base_price_bs: 7500,
        hourly_price_bs: 890,
        min_hours: 4,
        min_capacity: 60,
        max_capacity: 320,
        area_m2: 520,
        event_types: ['Graduaciones', 'Eventos empresariales', 'Matrimonios', 'Quince años', 'Cumpleaños'],
        highlights: ['Acústica arquitectónica certificada', 'Podio y pantalla gigante 4K', 'Ubicación céntrica en Miraflores', 'Cocina de ensamblaje rápido'],
        rules: 'Permite ingreso de proveedores de decoración desde 5 horas antes del inicio del evento.',
        payment_conditions: 'Tarifa especial para universidades, colegios profesionales y promociones estudiantiles.',
        is_featured: 0,
        is_popular: 1,
        amenities: ['sonido_pro', 'luces_roboticas', 'pantalla_led', 'wifi_fibra', 'cocina_industrial', 'vajilla_cristaleria', 'mobiliario_tiffany', 'calefaccion', 'parqueo_privado', 'generador_electrico', 'accesibilidad_pmr', 'seguridad_cctv', 'guardarropa'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=85', 'Configuración de auditorio y gala académica'],
          ['interior', 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80', 'Salón configurado para banquete de graduación'],
          ['decoracion', 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=80', 'Iluminación arquitectónica cálida'],
          ['interior', 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?auto=format&fit=crop&w=1000&q=80', 'Equipamiento audiovisual y proyección láser'],
          ['exterior', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80', 'Foyer de acreditación y brindis de recepción']
        ]
      },
      {
        owner_id: ownerLaPazId,
        zone_key: 'La Paz:Irpavi',
        address: 'Av. Ovando Candia esq. Calle 12 de Irpavi N° 390 (Ubicación de Demostración)',
        reference_point: 'A tres cuadras del Megacenter / Estación Irpavi Teleférico Verde',
        lat: -16.5261,
        lng: -68.0812,
        slug: 'quinta-campestre-valle-de-irpavi',
        name: 'Quinta Campestre Valle de Irpavi [DEMO]',
        tagline: 'Sol radiante, jardines abiertos y pérgola de cristal para bautizos, bodas civiles y cumpleaños.',
        description:
          'Quinta de eventos ficticia en Irpavi pensada para quienes buscan celebrar bajo el sol de la Zona Sur. Cuenta con jardines planos ideales para niños y adultos mayores, área de juegos opcional, salón techado con ventanales corredizos y estacionamiento privado.',
        architectural_style: 'Quinta Campestre Contemporánea',
        rental_modality: 'ambos',
        base_price_bs: 6900,
        hourly_price_bs: 820,
        min_hours: 4,
        min_capacity: 40,
        max_capacity: 220,
        area_m2: 610,
        event_types: ['Bautizos', 'Cumpleaños', 'Matrimonios', 'Fiestas familiares', 'Quince años'],
        highlights: ['Clima cálido en Irpavi', 'Jardín seguro para familias', 'Cocina y parrillero de acero inoxidable', 'Fácil llegada por Teleférico Verde'],
        rules: 'Ideal para eventos diurnos y vespertinos (09:00 a 23:30).',
        payment_conditions: 'Reserva flexible por horas o por día completo directamente con el propietario.',
        is_featured: 0,
        is_popular: 1,
        amenities: ['sonido_pro', 'wifi_fibra', 'cocina_industrial', 'barra_cocteleria', 'vajilla_cristaleria', 'mobiliario_tiffany', 'jardin_exterior', 'suite_novios', 'parqueo_privado', 'accesibilidad_pmr', 'seguridad_cctv'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85', 'Pérgola iluminada y jardín en el valle de Irpavi'],
          ['exterior', 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1000&q=80', 'Montaje al aire libre para bautizo y almuerzo familiar'],
          ['decoracion', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80', 'Decoración personalizada para cumpleaños y fiestas'],
          ['interior', 'https://images.unsplash.com/photo-1510076857177-7470076d4098?auto=format&fit=crop&w=1000&q=80', 'Salón cubierto conectado con los jardines'],
          ['decoracion', 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=80', 'Mesa dulce y servicio de catering']
        ]
      },
      {
        owner_id: ownerElAltoId,
        zone_key: 'El Alto:Río Seco / Av. Juan Pablo II',
        address: 'Av. Juan Pablo II N° 3210, sector Río Seco (Ubicación de Demostración)',
        reference_point: 'Diagonal a la parada del Teleférico Azul - Río Seco',
        lat: -16.4819,
        lng: -68.2028,
        slug: 'palacio-andino-huayna-potosi-rio-seco',
        name: 'Palacio Andino Huayna Potosí [DEMO]',
        tagline: 'Arquitectura neo-andina diamante con parqueo propio y capacidad para 500 invitados.',
        description:
          'Establecimiento de demostración sobre la Av. Juan Pablo II en El Alto, con fachada de cristal reflectivo e interiores inspirados en el nevado Huayna Potosí. Diseñado para grandes matrimonios, recepciones de fraternidades, quinceaños y aniversarios institucionales.',
        architectural_style: 'Neo-Andino Diamante',
        rental_modality: 'ambos',
        base_price_bs: 7800,
        hourly_price_bs: 920,
        min_hours: 5,
        min_capacity: 100,
        max_capacity: 500,
        area_m2: 790,
        event_types: ['Matrimonios', 'Quince años', 'Bautizos', 'Fiestas familiares', 'Graduaciones'],
        highlights: ['Parqueo interno para 35 vehículos', 'Sonido Line Array incluido', 'Pista LED de 48 m²', 'Suite de honor con baño privado'],
        rules: 'Incluye personal de recepción, seguridad privada y grupo electrógeno.',
        payment_conditions: 'Coordinación directa vía WhatsApp o visita presencial de lunes a domingo.',
        is_featured: 0,
        is_popular: 1,
        amenities: ['sonido_pro', 'luces_roboticas', 'pantalla_led', 'wifi_fibra', 'cocina_industrial', 'barra_cocteleria', 'vajilla_cristaleria', 'mobiliario_tiffany', 'suite_novios', 'calefaccion', 'parqueo_privado', 'generador_electrico', 'accesibilidad_pmr', 'seguridad_cctv'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85', 'Salón principal con arañas de cristal e iluminación azul y oro'],
          ['interior', 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=80', 'Escenario amplio para conjunto musical en vivo'],
          ['decoracion', 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80', 'Mesa de novios con arreglo floral de gala'],
          ['interior', 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1000&q=80', 'Vista desde el mezzanine hacia la pista central'],
          ['exterior', 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80', 'Hall de recepción para fotografías familiares']
        ]
      },
      {
        owner_id: ownerElAltoId,
        zone_key: 'El Alto:Villa Adela',
        address: 'Av. Bolivia N° 620, Plaza Principal de Villa Adela (Ubicación de Demostración)',
        reference_point: 'A media cuadra del Cruce Villa Adela',
        lat: -16.5249,
        lng: -68.1855,
        slug: 'salon-boutique-villa-adela-jardin',
        name: 'Salón Boutique Villa Adela Jardín [DEMO]',
        tagline: 'El espacio cálido y accesible en El Alto para cumpleaños, bautizos y quinceaños familiares.',
        description:
          'Salón de demostración pensado para celebraciones familiares en Villa Adela con un presupuesto accesible sin renunciar a la elegancia. Incluye patio techado con luz natural, área infantil segura, cocina equipada y paquete de sonido e iluminación inteligente.',
        architectural_style: 'Moderno Familiar & Patio Acristalado',
        rental_modality: 'ambos',
        base_price_bs: 3600,
        hourly_price_bs: 480,
        min_hours: 4,
        min_capacity: 30,
        max_capacity: 180,
        area_m2: 340,
        event_types: ['Cumpleaños', 'Bautizos', 'Quince años', 'Fiestas familiares', 'Graduaciones'],
        highlights: ['Precio accesible en Bs.', 'Patio techado luminoso', 'Cerca del Cruce Villa Adela', 'Alquiler por horas o jornada'],
        rules: 'Ambiente familiar libre de humo en interiores. Horario flexible de mañana, tarde o noche.',
        payment_conditions: 'Reserva desde Bs 1.000 de adelanto coordinando directamente con el propietario.',
        is_featured: 0,
        is_popular: 0,
        amenities: ['sonido_pro', 'luces_roboticas', 'wifi_fibra', 'cocina_industrial', 'vajilla_cristaleria', 'mobiliario_tiffany', 'calefaccion', 'parqueo_privado', 'accesibilidad_pmr', 'seguridad_cctv'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=85', 'Salón decorado para celebración de cumpleaños y bautizo'],
          ['interior', 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=80', 'Mesas vestidas para recepción familiar'],
          ['decoracion', 'https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1000&q=80', 'Mesa de torta y arreglos personalizados'],
          ['interior', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=80', 'Pista de baile familiar con luces LED'],
          ['exterior', 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80', 'Patio interno techado para fotografías']
        ]
      },
      {
        owner_id: ownerLaPazId,
        zone_key: 'La Paz:Obrajes',
        address: 'Av. 14 de Septiembre esq. Calle 10 de Obrajes N° 580 (Ubicación de Demostración)',
        reference_point: 'A dos cuadras de la Estación 17 de Obrajes',
        lat: -16.5271,
        lng: -68.1045,
        slug: 'atrium-obrajes-eventos-recepciones',
        name: 'Atrium Obrajes Eventos & Recepciones [DEMO]',
        tagline: 'Conectividad perfecta entre el Centro y la Zona Sur con patio colonial renovado.',
        description:
          'Establecimiento ficticio situado en el corazón de Obrajes, ideal cuando los invitados provienen tanto de El Alto y el Centro como de la Zona Sur. Combina un atrio techado de estilo republicano modernizado con un salón principal insonorizado.',
        architectural_style: 'Republicano Contemporáneo',
        rental_modality: 'ambos',
        base_price_bs: 5800,
        hourly_price_bs: 720,
        min_hours: 4,
        min_capacity: 40,
        max_capacity: 240,
        area_m2: 460,
        event_types: ['Matrimonios', 'Graduaciones', 'Cumpleaños', 'Bautizos', 'Eventos empresariales'],
        highlights: ['Ubicación intermedia estratégica', 'Atrio para cóctel de bienvenida', 'Mobiliario Tiffany dorado incluido', 'Tarifa competitiva'],
        rules: 'Acceso vehicular directo sobre la Av. 14 de Septiembre para descenso de invitados.',
        payment_conditions: 'Coordinación directa con propietario sin intermediarios.',
        is_featured: 0,
        is_popular: 0,
        amenities: ['sonido_pro', 'luces_roboticas', 'pantalla_led', 'wifi_fibra', 'cocina_industrial', 'barra_cocteleria', 'vajilla_cristaleria', 'mobiliario_tiffany', 'suite_novios', 'calefaccion', 'accesibilidad_pmr', 'seguridad_cctv'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1510076857177-7470076d4098?auto=format&fit=crop&w=1200&q=85', 'Atrio principal iluminado en Obrajes'],
          ['interior', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=80', 'Salón de recepciones con sillas Tiffany'],
          ['decoracion', 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1000&q=80', 'Detalles florales y mesa de brindis'],
          ['interior', 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1000&q=80', 'Área de baile e iluminación cálida'],
          ['exterior', 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1000&q=80', 'Patio interior para recepción social']
        ]
      },
      {
        owner_id: ownerLaPazId,
        zone_key: 'La Paz:Centro / El Prado',
        address: 'Av. 16 de Julio (El Prado) N° 1490 Edif. Altiplano Piso 2 (Ubicación de Demostración)',
        reference_point: 'Frente a la Plaza del Estudiante / UMSA',
        lat: -16.5028,
        lng: -68.1312,
        slug: 'gran-auditorio-salon-ejecutivo-el-prado',
        name: 'Gran Auditorio & Salón Ejecutivo El Prado [DEMO]',
        tagline: 'A pasos de la UMSA en pleno Prado paceño para colaciones, congresos y cenas de gala.',
        description:
          'Salón ejecutivo y social de demostración ubicado frente a la Plaza del Estudiante. Muy solicitado para actos de graduación universitaria, cenas de aniversario institucional, seminarios empresariales y recepciones sociales en el centro de La Paz.',
        architectural_style: 'Clásico Ejecutivo',
        rental_modality: 'ambos',
        base_price_bs: 6400,
        hourly_price_bs: 750,
        min_hours: 3,
        min_capacity: 50,
        max_capacity: 280,
        area_m2: 490,
        event_types: ['Eventos empresariales', 'Graduaciones', 'Matrimonios', 'Cumpleaños'],
        highlights: ['Frente a Plaza del Estudiante (UMSA)', 'Alquiler desde 3 horas', 'Sistema de conferencias y streaming', 'Servicio de cafetería y banquete'],
        rules: 'Disponibilidad de lunes a domingo en turnos mañana, tarde y noche.',
        payment_conditions: 'Emisión de factura institucional o recibo de reserva directo con administración.',
        is_featured: 0,
        is_popular: 1,
        amenities: ['sonido_pro', 'pantalla_led', 'wifi_fibra', 'cocina_industrial', 'barra_cocteleria', 'vajilla_cristaleria', 'mobiliario_tiffany', 'calefaccion', 'generador_electrico', 'accesibilidad_pmr', 'seguridad_cctv', 'guardarropa'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?auto=format&fit=crop&w=1200&q=85', 'Salón ejecutivo en El Prado preparado para evento académico'],
          ['interior', 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1000&q=80', 'Escenario para entrega de diplomas y brindis'],
          ['decoracion', 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=80', 'Servicio de catering ejecutivo y gala'],
          ['interior', 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=80', 'Montaje de mesas redondas para cena de gala'],
          ['exterior', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80', 'Lobby de recepción ejecutiva']
        ]
      },
      {
        owner_id: ownerElAltoId,
        zone_key: 'El Alto:Senkata / Av. 6 de Marzo',
        address: 'Av. 6 de Marzo N° 4500, sector Senkata (Ubicación de Demostración)',
        reference_point: 'Sobre la doble vía Av. 6 de Marzo, acera este',
        lat: -16.5488,
        lng: -68.1809,
        slug: 'salon-eventos-cruz-del-sur-el-alto',
        name: 'Salón de Eventos Cruz del Sur [DEMO]',
        tagline: 'Gran amplitud, parqueo de flota y excelente relación precio-capacidad en la Av. 6 de Marzo.',
        description:
          'Establecimiento ficticio de demostración en el corredor sur de El Alto. Ofrece un salón diáfano sin columnas intermedias para 420 personas, ideal para matrimonios comunitarios, promociones escolares, bautizos y fiestas familiares con una tarifa altamente competitiva.',
        architectural_style: 'Contemporáneo Comercial de Gran Luz',
        rental_modality: 'ambos',
        base_price_bs: 5200,
        hourly_price_bs: 640,
        min_hours: 4,
        min_capacity: 80,
        max_capacity: 420,
        area_m2: 640,
        event_types: ['Matrimonios', 'Quince años', 'Graduaciones', 'Bautizos', 'Fiestas familiares', 'Cumpleaños'],
        highlights: ['Sin columnas centrales', 'Aforo 420 personas por Bs 5.200', 'Parqueo cerrado amplio', 'Cocina amplia para preparación tradicional'],
        rules: 'Se permite ingreso de catering propio o contratado sin recargo de descorche.',
        payment_conditions: 'Reserva accesible y pagos flexibles coordinados directamente con la propietaria.',
        is_featured: 0,
        is_popular: 0,
        amenities: ['sonido_pro', 'luces_roboticas', 'wifi_fibra', 'cocina_industrial', 'vajilla_cristaleria', 'mobiliario_tiffany', 'suite_novios', 'calefaccion', 'parqueo_privado', 'generador_electrico', 'accesibilidad_pmr', 'seguridad_cctv'],
        images: [
          ['portada', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=85', 'Salón amplio iluminado para fiesta social en El Alto'],
          ['interior', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80', 'Vista panorámica sin columnas del salón principal'],
          ['decoracion', 'https://images.unsplash.com/photo-1478147427282-58a87a120781?auto=format&fit=crop&w=1000&q=80', 'Decoración con telas imperiales y luces cálidas'],
          ['interior', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1000&q=80', 'Escenario listo para amplificación y grupos en vivo'],
          ['decoracion', 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80', 'Ingreso decorado para quinceaños y bodas']
        ]
      }
    ];

    const insertLocation = db.prepare(`
      INSERT INTO locations (zone_id, address, reference_point, latitude, longitude, google_maps_Query)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const insertVenue = db.prepare(`
      INSERT INTO venues (
        owner_id, location_id, slug, name, tagline, description, architectural_style,
        rental_modality, base_price_bs, hourly_price_bs, min_hours, min_capacity, max_capacity,
        area_m2, event_types_json, highlights_json, rules, payment_conditions,
        is_featured, is_popular, is_demo, status, views_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'activo', ?)
    `);

    const insertImage = db.prepare(`
      INSERT INTO venue_images (venue_id, image_url, category, caption, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertVenueAmenity = db.prepare(`
      INSERT INTO venue_amenities (venue_id, amenity_id, is_included)
      VALUES (?, ?, 1)
    `);

    const venueIds = [];
    venuesCatalog.forEach((v, idx) => {
      const zoneId = zoneMap[v.zone_key];
      const locId = insertLocation.run(
        zoneId,
        v.address,
        v.reference_point,
        v.lat,
        v.lng,
        `${v.lat},${v.lng}`
      ).lastInsertRowid;

      const venueId = insertVenue.run(
        v.owner_id,
        locId,
        v.slug,
        v.name,
        v.tagline,
        v.description,
        v.architectural_style,
        v.rental_modality,
        v.base_price_bs,
        v.hourly_price_bs,
        v.min_hours,
        v.min_capacity,
        v.max_capacity,
        v.area_m2,
        JSON.stringify(v.event_types),
        JSON.stringify(v.highlights),
        v.rules,
        v.payment_conditions,
        v.is_featured,
        v.is_popular,
        240 + idx * 37
      ).lastInsertRowid;

      venueIds.push(venueId);

      v.images.forEach((img, orderIdx) => {
        insertImage.run(venueId, img[1], img[0], img[2], orderIdx + 1);
      });

      v.amenities.forEach((code) => {
        if (amenityMap[code]) {
          insertVenueAmenity.run(venueId, amenityMap[code]);
        }
      });
    });

    // 6. RESERVAS Y DISPONIBILIDAD SINCRONIZADA (FECHAS DINÁMICAS PARA DEMOSTRACIÓN REALISTA)
    const insertBooking = db.prepare(`
      INSERT INTO bookings (
        booking_code, venue_id, client_id, event_date, schedule_slot, start_time, end_time,
        rental_type, hours_Booked, guest_count, event_type, total_price_bs,
        client_name, client_phone, client_email, payment_coordination,
        special_requests, owner_response_note, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertAvailability = db.prepare(`
      INSERT OR REPLACE INTO availability (venue_id, date, slot, status, booking_id, reason)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    // Reservas pasadas (Finalizadas -> habilitan publicar reseñas reales)
    const bPast1 = insertBooking.run(
      'RES-LPZ-2026-001',
      venueIds[0], // Gran Salón Illimani Cristal
      client1Id,
      formatOffsetDate(-18),
      'completo',
      '17:00',
      '02:00',
      'jornada_completa',
      9,
      280,
      'Matrimonios',
      12500,
      'Camila Fernández Rojas',
      '+591 70040030',
      'cliente@illimanieventos.bo',
      'Pago coordinado directamente con el propietario vía transferencia QR Banco Unión',
      'Montaje de ceremonia civil en jardín anexo a las 17:30.',
      'Evento finalizado con éxito. ¡Felicidades a los recién casados!',
      'finalizada'
    ).lastInsertRowid;
    insertAvailability.run(venueIds[0], formatOffsetDate(-18), 'completo', 'reservado', bPast1, 'Matrimonio finalizado');

    const bPast2 = insertBooking.run(
      'RES-ALT-2026-002',
      venueIds[1], // Palacio Real Cholet Esmeralda
      client1Id,
      formatOffsetDate(-12),
      'completo',
      '18:00',
      '03:00',
      'jornada_completa',
      9,
      420,
      'Quince años',
      9800,
      'Camila Fernández Rojas',
      '+591 70040030',
      'cliente@illimanieventos.bo',
      'Coordinado directamente en oficina de Ciudad Satélite',
      'Ingreso con ascensor panorámico y vals con luces robóticas.',
      'Recepción impecable. Muchas gracias por confiar en nosotros.',
      'finalizada'
    ).lastInsertRowid;
    insertAvailability.run(venueIds[1], formatOffsetDate(-12), 'completo', 'reservado', bPast2, 'Quinceaños finalizado');

    const bPast3 = insertBooking.run(
      'RES-LPZ-2026-003',
      venueIds[2], // Jardines Los Pinos Achumani
      client2Id,
      formatOffsetDate(-9),
      'completo',
      '11:00',
      '19:00',
      'jornada_completa',
      8,
      150,
      'Bautizos',
      8400,
      'Valeria Mamani Condori',
      '+591 70050040',
      'valeria.mamani@umsa.bo',
      'Efectivo en oficina del propietario',
      'Bautizo familiar con almuerzo en pérgola.',
      'Evento familiar concluido satisfactoriamente.',
      'finalizada'
    ).lastInsertRowid;
    insertAvailability.run(venueIds[2], formatOffsetDate(-9), 'completo', 'reservado', bPast3, 'Bautizo finalizado');

    // Reservas futuras CONFIRMADAS (Días reservados en rojo en el calendario)
    const confirmedOffsets = [
      [venueIds[0], 3, client2Id, 'Matrimonios', 340, 12500, 'RES-LPZ-2026-101'],
      [venueIds[0], 7, client3Id, 'Eventos empresariales', 200, 12500, 'RES-LPZ-2026-102'],
      [venueIds[0], 14, client1Id, 'Quince años', 310, 12500, 'RES-LPZ-2026-103'],
      [venueIds[1], 4, client2Id, 'Matrimonios', 500, 9800, 'RES-ALT-2026-104'],
      [venueIds[1], 10, client3Id, 'Graduaciones', 450, 9800, 'RES-ALT-2026-105'],
      [venueIds[2], 5, client1Id, 'Matrimonios', 210, 8400, 'RES-LPZ-2026-106'],
      [venueIds[3], 6, client3Id, 'Cumpleaños', 110, 6200, 'RES-LPZ-2026-107'],
      [venueIds[4], 8, client2Id, 'Matrimonios', 600, 11200, 'RES-ALT-2026-108'],
      [venueIds[5], 9, client2Id, 'Graduaciones', 280, 7500, 'RES-LPZ-2026-109'],
      [venueIds[6], 11, client1Id, 'Bautizos', 140, 6900, 'RES-LPZ-2026-110'],
      [venueIds[7], 12, client2Id, 'Quince años', 430, 7800, 'RES-ALT-2026-111'],
      [venueIds[10], 5, client3Id, 'Graduaciones', 250, 6400, 'RES-LPZ-2026-112']
    ];

    for (const [vId, offset, cId, evType, guests, price, code] of confirmedOffsets) {
      const dateStr = formatOffsetDate(offset);
      const bId = insertBooking.run(
        code,
        vId,
        cId,
        dateStr,
        'completo',
        '18:00',
        '02:00',
        'jornada_completa',
        8,
        guests,
        evType,
        price,
        cId === client1Id ? 'Camila Fernández Rojas' : cId === client2Id ? 'Valeria Mamani Condori' : 'Marco Antonio Zenteno',
        '+591 70040030',
        cId === client1Id ? 'cliente@illimanieventos.bo' : 'valeria.mamani@umsa.bo',
        'Anticipo del 30% verificado con el propietario',
        'Se solicita prueba de sonido 2 días antes del evento.',
        'Reserva confirmada. Fecha bloqueada exclusivamente para su evento.',
        'confirmada'
      ).lastInsertRowid;

      insertAvailability.run(vId, dateStr, 'completo', 'reservado', bId, `Reserva confirmada (${code})`);
    }

    // Reservas futuras PENDIENTES DE CONFIRMACIÓN (Días en ámbar en el calendario, listas para probar en el Panel de Propietario)
    const pendingOffsets = [
      [venueIds[0], 5, client1Id, 'Graduaciones', 260, 12500, 'RES-LPZ-2026-201', 'Solicitamos cotización con sillas Tiffany doradas para colación de Informática.'],
      [venueIds[0], 11, client2Id, 'Matrimonios', 320, 12500, 'RES-LPZ-2026-202', 'Quisiéramos visitar el salón este sábado por la mañana para coordinar el adelanto.'],
      [venueIds[1], 6, client1Id, 'Matrimonios', 480, 9800, 'RES-ALT-2026-203', 'Necesitamos escenario doble para dos orquestas y horario hasta las 03:00.'],
      [venueIds[2], 9, client3Id, 'Cumpleaños', 120, 8400, 'RES-LPZ-2026-204', 'Celebración de 50 años en jardín de día.'],
      [venueIds[4], 13, client1Id, 'Quince años', 520, 11200, 'RES-ALT-2026-205', 'Requerimos pista LED y bajada en ascensor panorámico.']
    ];

    for (const [vId, offset, cId, evType, guests, price, code, note] of pendingOffsets) {
      const dateStr = formatOffsetDate(offset);
      const bId = insertBooking.run(
        code,
        vId,
        cId,
        dateStr,
        'completo',
        '18:00',
        '02:00',
        'jornada_completa',
        8,
        guests,
        evType,
        price,
        cId === client1Id ? 'Camila Fernández Rojas' : cId === client2Id ? 'Valeria Mamani Condori' : 'Marco Antonio Zenteno',
        '+591 70040030',
        cId === client1Id ? 'cliente@illimanieventos.bo' : 'valeria.mamani@umsa.bo',
        'A coordinar directamente con el propietario vía WhatsApp / presencial',
        note,
        null,
        'pendiente'
      ).lastInsertRowid;

      insertAvailability.run(vId, dateStr, 'completo', 'pendiente', bId, `Solicitud pendiente (${code})`);
    }

    // Días BLOQUEADOS POR EL PROPIETARIO en cada salón (Gris oscuro en el calendario)
    venueIds.forEach((vId, idx) => {
      insertAvailability.run(
        vId,
        formatOffsetDate(2 + (idx % 3)),
        'completo',
        'bloqueado',
        null,
        'Mantenimiento programado de iluminación, jardines y cristalería'
      );
      insertAvailability.run(
        vId,
        formatOffsetDate(16 + (idx % 4)),
        'completo',
        'bloqueado',
        null,
        'Fecha reservada para mantenimiento acústico semestral'
      );
    });

    // 7. RESEÑAS DE DEMOSTRACIÓN (Claramente identificadas como opiniones de demostración académica)
    const insertReview = db.prepare(`
      INSERT INTO reviews (
        venue_id, user_id, booking_id, rating, cleanliness_rating, service_rating,
        acoustics_rating, value_rating, event_type_attended, title, comment, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    const demoReviews = [
      [venueIds[0], client1Id, bPast1, 5, 5, 5, 5, 5, 'Matrimonios', 'Calefacción impecable y jardín soñado en Calacoto [Reseña de Demostración]', 'Reseña de demostración académica: Celebramos nuestro matrimonio civil y religioso en el Gran Salón Illimani Cristal. La vista al atardecer y la calefacción durante la noche paceña hicieron que todos los invitados estuvieran cómodos.'],
      [venueIds[0], client3Id, null, 5, 5, 5, 4, 5, 'Eventos empresariales', 'Excelente acústica y atención del propietario [Reseña de Demostración]', 'Reseña de demostración académica: Realizamos la cena anual de nuestra empresa. La pantalla LED y el sonido Line Array funcionaron sin ningún contratiempo.'],
      [venueIds[1], client1Id, bPast2, 5, 5, 5, 5, 5, 'Quince años', 'Un verdadero palacio neo-andino en Ciudad Satélite [Reseña de Demostración]', 'Reseña de demostración académica: El juego de luces robóticas con los vitrales del cholet dejó impresionada a toda la familia. El doble escenario permitió que las dos orquestas tocaran sin pausas.'],
      [venueIds[1], client2Id, null, 5, 5, 4, 5, 5, 'Matrimonios', 'Amplitud y elegancia en El Alto [Reseña de Demostración]', 'Reseña de demostración académica: Muy buena coordinación directa con la propietaria Sra. Beatriz. El parqueo vigilado y el ascensor para personas mayores fueron fundamentales.'],
      [venueIds[2], client2Id, bPast3, 5, 5, 5, 5, 5, 'Bautizos', 'El jardín más cálido de Achumani [Reseña de Demostración]', 'Reseña de demostración académica: Ideal para eventos familiares de día. Los niños disfrutaron del jardín y la transición al salón invernadero por la tarde fue comodísima.'],
      [venueIds[3], client3Id, null, 5, 5, 5, 5, 4, 'Cumpleaños', 'La vista nocturna de Sopocachi es insuperable [Reseña de Demostración]', 'Reseña de demostración académica: Ver las luces de toda la hoyada y el Illimani desde la terraza acristalada le dio un toque único al aniversario.'],
      [venueIds[4], client2Id, null, 5, 5, 5, 5, 5, 'Matrimonios', 'Capacidad real para 600 invitados cómodamente sentados [Reseña de Demostración]', 'Reseña de demostración académica: En la 16 de Julio es difícil encontrar un salón con parqueo y generador propio; aquí todo funcionó a la perfección.'],
      [venueIds[5], client2Id, null, 4, 5, 5, 5, 4, 'Graduaciones', 'Perfecto para nuestra colación universitaria en Miraflores [Reseña de Demostración]', 'Reseña de demostración académica: Muy céntrico sobre la Av. Busch, todos nuestros familiares llegaron fácilmente tanto de La Paz como de El Alto.'],
      [venueIds[6], client1Id, null, 5, 5, 5, 4, 5, 'Bautizos', 'Sol asegurado y ambiente familiar en Irpavi [Reseña de Demostración]', 'Reseña de demostración académica: La cercanía al Teleférico Verde facilitó la llegada de todos los invitados.'],
      [venueIds[7], client2Id, null, 5, 5, 5, 5, 5, 'Quince años', 'Iluminación moderna sobre la Av. Juan Pablo II [Reseña de Demostración]', 'Reseña de demostración académica: La pista LED y la atención personalizada superaron nuestras expectativas.'],
      [venueIds[8], client1Id, null, 5, 5, 4, 4, 5, 'Cumpleaños', 'Excelente precio en Villa Adela [Reseña de Demostración]', 'Reseña de demostración académica: Muy buena opción económica en El Alto sin perder elegancia ni limpieza.'],
      [venueIds[9], client3Id, null, 4, 5, 5, 4, 5, 'Graduaciones', 'Punto medio ideal en Obrajes [Reseña de Demostración]', 'Reseña de demostración académica: El atrio colonial para el brindis de honor le dio mucha distinción al evento.'],
      [venueIds[10], client2Id, null, 5, 5, 5, 5, 5, 'Graduaciones', 'A pasos de la UMSA en pleno Prado [Reseña de Demostración]', 'Reseña de demostración académica: Celebramos nuestra defensa de grado y cena de gala a pocos metros del Monoblock.'],
      [venueIds[11], client1Id, null, 4, 4, 5, 4, 5, 'Fiestas familiares', 'Amplio y sin columnas en la Av. 6 de Marzo [Reseña de Demostración]', 'Reseña de demostración académica: Excelente relación calidad-precio para eventos grandes en el sector sur de El Alto.']
    ];

    for (const r of demoReviews) {
      insertReview.run(...r);
    }

    // 8. MENSAJES INTERNOS Y NOTIFICACIONES DE DEMOSTRACIÓN
    const insertMessage = db.prepare(`
      INSERT INTO messages (venue_id, booking_id, sender_id, receiver_id, subject, content, is_read)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertMessage.run(
      venueIds[0],
      null,
      client1Id,
      ownerLaPazUserId,
      'Consulta sobre visita guiada en Calacoto',
      'Estimado Rodrigo, hemos enviado una solicitud para la graduación de Informática en el Gran Salón Illimani Cristal. ¿Podemos coordinar una visita este viernes a las 16:00 para definir el anticipo?',
      0
    );

    insertMessage.run(
      venueIds[1],
      null,
      client1Id,
      ownerElAltoUserId,
      'Consulta sobre doble escenario en Cholet Esmeralda',
      'Estimada Sra. Beatriz, ¿el precio de jornada completa incluye el uso de la pantalla LED gigante y la suite real para los novios?',
      0
    );

    const insertNotification = db.prepare(`
      INSERT INTO notifications (user_id, type, title, message, related_id, is_read)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertNotification.run(
      ownerLaPazUserId,
      'reserva_nueva',
      'Nueva solicitud de reserva recibida (RES-LPZ-2026-201)',
      'Camila Fernández solicitó reservar el Gran Salón Illimani Cristal para una Graduación (260 invitados).',
      venueIds[0],
      0
    );

    insertNotification.run(
      ownerElAltoUserId,
      'reserva_nueva',
      'Nueva solicitud de reserva recibida (RES-ALT-2026-203)',
      'Camila Fernández solicitó reservar el Palacio Real Cholet Esmeralda para un Matrimonio (480 invitados).',
      venueIds[1],
      0
    );

    insertNotification.run(
      client1Id,
      'reserva_confirmada',
      '¡Tu reserva RES-LPZ-2026-103 está confirmada!',
      'Grupo Illimani Eventos confirmó tu fecha en el Gran Salón Illimani Cristal. Puedes coordinar los detalles finales por WhatsApp o mensajería interna.',
      venueIds[0],
      0
    );

    return { seeded: true, venuesCount: venueIds.length, adminId };
  });
}

if (require.main === module) {
  const forceReset = process.argv.includes('--reset');
  const res = seedDatabase({ forceReset });
  console.log('[SEED] Base de datos inicializada correctamente:', res);
}

module.exports = {
  seedDatabase,
  formatOffsetDate
};
