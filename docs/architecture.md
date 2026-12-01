# Arquitectura del Sistema — ALTUS EVENTOS (La Paz & El Alto)

## 1. Visión General de la Arquitectura

**ALTUS EVENTOS** sigue una arquitectura cliente-servidor en 3 capas (**Presentación Modular ES6+**, **Lógica de Negocio / API REST Express** y **Persistencia Relacional Transaccional SQLite 3**), diseñada para ejecutarse localmente con cero fricción y máxima mantenibilidad.

```mermaid
flowchart TD
    subgraph Cliente["Capa de Presentación (Frontend Modular ES6+ / Bootstrap 5.3.8)"]
        UI_Home["Página Principal & Buscador Hero"]
        UI_Explorer["Explorador Multicriterio + Mapa Split-View"]
        UI_Detail["Ficha de Salón + Galería CSS Grid + Calendario Vivo"]
        UI_Client["Panel de Cliente (Mis Reservas y Mensajes)"]
        UI_Owner["Panel de Propietario y Administrador"]
        Utils["Módulos Utils: analytics.js (progra1), whatsapp.js, formatters.js"]
    end

    subgraph Servidor["Capa de Aplicación y Seguridad (Backend Node.js 22 + Express)"]
        AuthMW["Middleware JWT (HMAC-SHA256) + Control de Roles + Sanitización"]
        Ctrl_Auth["authController (Registro, Login, Perfil, Recuperación)"]
        Ctrl_Venue["venueController (Filtros Combinados, Catálogo, Detalle)"]
        Ctrl_Booking["bookingController (Flujo de Reserva y Estados)"]
        Ctrl_Owner["ownerController (Dashboard, CRUD Salones, Bloqueos)"]
        Ctrl_Review["reviewController & messageController"]
        Svc_Avail["availabilityService (Prevención de Duplicados y Sincronización)"]
    end

    subgraph Datos["Capa de Datos Relacional (SQLite 3 en 3FN)"]
        DB[(salones_lapaz_elalto.db\n13 Tablas Normalizadas + Transacciones ACID)]
    end

    subgraph Externos["Integraciones Gratuitas Sin Tarjeta"]
        OSM["OpenStreetMap + Leaflet.js\n(Coordenadas La Paz y El Alto)"]
        WA["WhatsApp Directo (wa.me)\nEnlaces Dinámicos Codificados"]
    end

    UI_Home --> AuthMW
    UI_Explorer --> AuthMW
    UI_Detail --> AuthMW
    UI_Client --> AuthMW
    UI_Owner --> AuthMW

    AuthMW --> Ctrl_Auth
    AuthMW --> Ctrl_Venue
    AuthMW --> Ctrl_Booking
    AuthMW --> Ctrl_Owner
    AuthMW --> Ctrl_Review

    Ctrl_Venue --> Svc_Avail
    Ctrl_Booking --> Svc_Avail
    Ctrl_Owner --> Svc_Avail

    Ctrl_Auth --> DB
    Ctrl_Venue --> DB
    Ctrl_Booking --> DB
    Ctrl_Owner --> DB
    Ctrl_Review --> DB
    Svc_Avail --> DB

    UI_Explorer --> OSM
    UI_Detail --> OSM
    UI_Detail --> WA
    UI_Client --> WA
    UI_Owner --> WA
```

---

## 2. Diagrama de Casos de Uso por Rol

```mermaid
flowchart LR
    Visitante(["👤 Visitante"])
    Cliente(["🙋‍♀️ Cliente Registrado"])
    Propietario(["🏢 Propietario de Salón"])
    Admin(["🛡️ Administrador"])

    subgraph Plataforma["ALTUS EVENTOS — Casos de Uso"]
        UC1("Explorar y filtrar salones en La Paz y El Alto")
        UC2("Consultar galería, mapa interactivo y calendario")
        UC3("Contactar propietario vía enlace dinámico de WhatsApp")
        UC4("Registrarse, iniciar sesión y recuperar contraseña")
        UC5("Enviar solicitud de reserva (sin pago online obligatorio)")
        UC6("Consultar estado de solicitud y cancelar pendientes")
        UC7("Enviar mensajes internos y publicar reseñas calificadas")
        UC8("Crear, editar y eliminar establecimientos propios")
        UC9("Bloquear o habilitar fechas en el calendario")
        UC10("Confirmar, rechazar o finalizar solicitudes de reserva")
        UC11("Supervisar métricas globales de toda la plataforma")
    end

    Visitante --> UC1
    Visitante --> UC2
    Visitante --> UC3
    Visitante --> UC4

    Cliente --> UC1
    Cliente --> UC2
    Cliente --> UC3
    Cliente --> UC5
    Cliente --> UC6
    Cliente --> UC7

    Propietario --> UC8
    Propietario --> UC9
    Propietario --> UC10
    Propietario --> UC7

    Admin --> UC8
    Admin --> UC9
    Admin --> UC10
    Admin --> UC11
```

---

## 3. Reglas de Sincronización entre Reservas y Calendario

1. **Días Disponibles (`disponible`)**: Permiten iniciar una solicitud de reserva tanto por jornada completa como por horas.
2. **Solicitud Creada (`pendiente`)**: Cuando un cliente envía el formulario de reserva, `bookingModel.createBookingRequest` ejecuta una transacción `BEGIN IMMEDIATE TRANSACTION`, verifica con `availabilityService.checkVenueDateAvailability` que no exista conflicto de horario y registra tanto la fila en `bookings` como el estado `pendiente` en `availability`.
3. **Prevención de Reservas Duplicadas**: Cualquier intento posterior de reservar el mismo salón, fecha y turno superpuesto es rechazado en el backend con un mensaje explicativo antes de escribir en la base de datos.
4. **Confirmación del Propietario (`confirmada`)**: Al confirmar la solicitud desde el Panel de Propietario, la fecha pasa automáticamente a estado `reservado` en el calendario y se genera una notificación para el cliente.
5. **Rechazo o Cancelación (`rechazada` / `cancelada`)**: Libera automáticamente el registro en `availability` para que la fecha vuelva a estar `disponible`.
