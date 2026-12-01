-- ============================================================================
-- KANTUTA & ILLIMANI EVENTOS (ALTUS EVENTOS) — ESQUEMA RELACIONAL NORMALIZADO (3FN)
-- Proyecto Académico INF-113 (Programación Web) - Carrera de Informática UMSA
-- Ciudades: La Paz y El Alto, Bolivia
-- Motor: SQLite 3 (con integridad referencial PRAGMA foreign_keys = ON)
-- ============================================================================

PRAGMA foreign_keys = ON;

-- 1. TABLA DE USUARIOS (Roles: cliente, propietario, admin)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL CHECK(length(trim(full_name)) >= 3),
    email TEXT NOT NULL UNIQUE CHECK(instr(email, '@') > 1),
    password_hash TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '+591 70000000',
    role TEXT NOT NULL DEFAULT 'cliente' CHECK(role IN ('cliente', 'propietario', 'admin')),
    city TEXT NOT NULL DEFAULT 'La Paz' CHECK(city IN ('La Paz', 'El Alto')),
    avatar_url TEXT,
    is_verified INTEGER NOT NULL DEFAULT 1 CHECK(is_verified IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. TABLA DE PERFILES DE PROPIETARIOS (Relación 1:1 con users de rol 'propietario')
CREATE TABLE IF NOT EXISTS owners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    business_name TEXT NOT NULL,
    nit_document TEXT NOT NULL,
    whatsapp_phone TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    bio TEXT,
    office_address TEXT,
    response_rate INTEGER NOT NULL DEFAULT 98 CHECK(response_rate BETWEEN 0 AND 100),
    response_time_label TEXT NOT NULL DEFAULT 'Menos de 1 hora',
    verified_badge INTEGER NOT NULL DEFAULT 1 CHECK(verified_badge IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. TABLA DE ZONAS GEOGRÁFICAS (La Paz y El Alto)
CREATE TABLE IF NOT EXISTS zones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    city TEXT NOT NULL CHECK(city IN ('La Paz', 'El Alto')),
    name TEXT NOT NULL,
    macrodistrict TEXT NOT NULL,
    altitude_masl INTEGER NOT NULL DEFAULT 3640,
    center_lat REAL NOT NULL,
    center_lng REAL NOT NULL,
    description TEXT,
    UNIQUE(city, name)
);

-- 4. TABLA DE UBICACIONES EXACTAS (Normalización 1:1 con cada salón)
CREATE TABLE IF NOT EXISTS locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    zone_id INTEGER NOT NULL,
    address TEXT NOT NULL,
    reference_point TEXT,
    latitude REAL NOT NULL CHECK(latitude BETWEEN -17.0 AND -16.0),
    longitude REAL NOT NULL CHECK(longitude BETWEEN -68.5 AND -67.5),
    google_maps_Query TEXT,
    FOREIGN KEY (zone_id) REFERENCES zones(id) ON DELETE RESTRICT
);

-- 5. TABLA DE SALONES DE EVENTOS (VENUES)
CREATE TABLE IF NOT EXISTS venues (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER NOT NULL,
    location_id INTEGER NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    description TEXT NOT NULL,
    architectural_style TEXT NOT NULL DEFAULT 'Moderno Elegante',
    rental_modality TEXT NOT NULL DEFAULT 'ambos' CHECK(rental_modality IN ('jornada_completa', 'por_horas', 'ambos')),
    base_price_bs REAL NOT NULL CHECK(base_price_bs > 0),
    hourly_price_bs REAL NOT NULL DEFAULT 0 CHECK(hourly_price_bs >= 0),
    min_hours INTEGER NOT NULL DEFAULT 4 CHECK(min_hours >= 1),
    min_capacity INTEGER NOT NULL DEFAULT 30 CHECK(min_capacity >= 10),
    max_capacity INTEGER NOT NULL CHECK(max_capacity >= min_capacity),
    area_m2 INTEGER NOT NULL DEFAULT 350,
    event_types_json TEXT NOT NULL DEFAULT '["Matrimonios","Cumpleaños","Quince años"]',
    highlights_json TEXT NOT NULL DEFAULT '[]',
    rules TEXT NOT NULL,
    payment_conditions TEXT NOT NULL,
    is_featured INTEGER NOT NULL DEFAULT 0 CHECK(is_featured IN (0, 1)),
    is_popular INTEGER NOT NULL DEFAULT 0 CHECK(is_popular IN (0, 1)),
    is_demo INTEGER NOT NULL DEFAULT 1 CHECK(is_demo IN (0, 1)),
    status TEXT NOT NULL DEFAULT 'activo' CHECK(status IN ('activo', 'pausado', 'eliminado')),
    views_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE CASCADE,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE RESTRICT
);

-- 6. TABLA DE FOTOGRAFÍAS DE SALONES (Portada, Interior, Exterior, Decoración)
CREATE TABLE IF NOT EXISTS venue_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venue_id INTEGER NOT NULL,
    image_url TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'interior' CHECK(category IN ('portada', 'interior', 'exterior', 'decoracion')),
    caption TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE
);

-- 7. TABLA DE SERVICIOS / AMENIDADES (Catálogo Maestro)
CREATE TABLE IF NOT EXISTS amenities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    icon_class TEXT NOT NULL DEFAULT 'bi-check2-circle',
    category TEXT NOT NULL CHECK(category IN ('espacio', 'audiovisual', 'gastronomia', 'logistica', 'seguridad'))
);

-- 8. TABLA PIVOTE SALÓN - AMENIDADES (Relación N:M)
CREATE TABLE IF NOT EXISTS venue_amenities (
    venue_id INTEGER NOT NULL,
    amenity_id INTEGER NOT NULL,
    is_included INTEGER NOT NULL DEFAULT 1 CHECK(is_included IN (0, 1)),
    extra_note TEXT,
    PRIMARY KEY (venue_id, amenity_id),
    FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE,
    FOREIGN KEY (amenity_id) REFERENCES amenities(id) ON DELETE CASCADE
);

-- 9. TABLA DE RESERVAS (BOOKINGS)
CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_code TEXT NOT NULL UNIQUE,
    venue_id INTEGER NOT NULL,
    client_id INTEGER NOT NULL,
    event_date TEXT NOT NULL, -- Formato YYYY-MM-DD
    schedule_slot TEXT NOT NULL DEFAULT 'completo' CHECK(schedule_slot IN ('completo', 'manana', 'tarde', 'noche')),
    start_time TEXT NOT NULL DEFAULT '18:00',
    end_time TEXT NOT NULL DEFAULT '02:00',
    rental_type TEXT NOT NULL DEFAULT 'jornada_completa' CHECK(rental_type IN ('jornada_completa', 'por_horas')),
    hours_Booked INTEGER NOT NULL DEFAULT 8 CHECK(hours_Booked >= 1),
    guest_count INTEGER NOT NULL CHECK(guest_count >= 1),
    event_type TEXT NOT NULL,
    total_price_bs REAL NOT NULL CHECK(total_price_bs >= 0),
    client_name TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    client_email TEXT NOT NULL,
    payment_coordination TEXT NOT NULL DEFAULT 'A coordinar directamente con el propietario (efectivo / transferencia QR)',
    special_requests TEXT,
    owner_response_note TEXT,
    status TEXT NOT NULL DEFAULT 'pendiente' CHECK(status IN ('pendiente', 'confirmada', 'rechazada', 'cancelada', 'finalizada')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 10. TABLA DE DISPONIBILIDAD Y CALENDARIO (AVAILABILITY)
-- Sincronizada automáticamente con reservas y bloqueos manuales del propietario
CREATE TABLE IF NOT EXISTS availability (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venue_id INTEGER NOT NULL,
    date TEXT NOT NULL, -- Formato YYYY-MM-DD
    slot TEXT NOT NULL DEFAULT 'completo' CHECK(slot IN ('completo', 'manana', 'tarde', 'noche')),
    status TEXT NOT NULL CHECK(status IN ('disponible', 'reservado', 'pendiente', 'bloqueado')),
    booking_id INTEGER,
    reason TEXT,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(venue_id, date, slot),
    FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL
);

-- 11. TABLA DE RESEÑAS Y CALIFICACIONES (REVIEWS)
CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venue_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    booking_id INTEGER,
    rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
    cleanliness_rating INTEGER NOT NULL DEFAULT 5 CHECK(cleanliness_rating BETWEEN 1 AND 5),
    service_rating INTEGER NOT NULL DEFAULT 5 CHECK(service_rating BETWEEN 1 AND 5),
    acoustics_rating INTEGER NOT NULL DEFAULT 5 CHECK(acoustics_rating BETWEEN 1 AND 5),
    value_rating INTEGER NOT NULL DEFAULT 5 CHECK(value_rating BETWEEN 1 AND 5),
    event_type_attended TEXT NOT NULL DEFAULT 'Matrimonio',
    title TEXT NOT NULL,
    comment TEXT NOT NULL,
    is_demo INTEGER NOT NULL DEFAULT 0 CHECK(is_demo IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL
);

-- 12. TABLA DE MENSAJES INTERNOS ENTRE CLIENTE Y PROPIETARIO (MESSAGES)
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venue_id INTEGER NOT NULL,
    booking_id INTEGER,
    sender_id INTEGER NOT NULL,
    receiver_id INTEGER NOT NULL,
    subject TEXT NOT NULL DEFAULT 'Consulta sobre salón',
    content TEXT NOT NULL CHECK(length(trim(content)) >= 2),
    is_read INTEGER NOT NULL DEFAULT 0 CHECK(is_read IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 13. TABLA DE NOTIFICACIONES DEL SISTEMA (NOTIFICATIONS)
CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('reserva_nueva', 'reserva_confirmada', 'reserva_rechazada', 'mensaje', 'resena', 'sistema')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    related_id INTEGER,
    is_read INTEGER NOT NULL DEFAULT 0 CHECK(is_read IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================================
-- ÍNDICES DE RENDIMIENTO PARA BÚSQUEDAS Y FILTROS COMBINADOS
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_zones_city ON zones(city);
CREATE INDEX IF NOT EXISTS idx_locations_zone ON locations(zone_id);
CREATE INDEX IF NOT EXISTS idx_venues_owner ON venues(owner_id);
CREATE INDEX IF NOT EXISTS idx_venues_price ON venues(base_price_bs);
CREATE INDEX IF NOT EXISTS idx_venues_capacity ON venues(max_capacity);
CREATE INDEX IF NOT EXISTS idx_venues_status ON venues(status, is_featured, is_popular);
CREATE INDEX IF NOT EXISTS idx_bookings_venue_date ON bookings(venue_id, event_date, status);
CREATE INDEX IF NOT EXISTS idx_bookings_client ON bookings(client_id, status);
CREATE INDEX IF NOT EXISTS idx_availability_venue_date ON availability(venue_id, date, status);
CREATE INDEX IF NOT EXISTS idx_reviews_venue ON reviews(venue_id, rating);
CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
