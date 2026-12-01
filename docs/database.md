# Diseño de Base de Datos Relacional (3FN)

## 1. Justificación del Motor SQLite 3

Se seleccionó **SQLite 3** (con soporte nativo `node:sqlite`, `PRAGMA foreign_keys = ON` y modo `WAL`) por dos razones fundamentales:

1. **Alineación con los Materiales Universitarios**: En la práctica de laboratorio de `INF-113` (`PracLab_Proyecto_CSS_grid/PracLab_CSS grid_vpd/index.html`, sección *Gestores de Base de Datos*) se estudia explícitamente **SQLite** junto a PostgreSQL y MySQL como SGBD relacional para garantizar integridad, seguridad y consultas SQL eficientes.
2. **Portabilidad Académica Total**: Permite ejecutar todas las consultas SQL relacionales, vistas agregadas, claves foráneas en cascada e índices sin depender de un demonio externo que pueda fallar al defender el proyecto en los laboratorios de la universidad.

---

## 2. Diagrama Entidad-Relación (ERD)

```mermaid
erDiagram
    USERS ||--o| OWNERS : "1:1 perfil propietario"
    USERS ||--o{ BOOKINGS : "realiza solicitudes"
    USERS ||--o{ REVIEWS : "publica opiniones"
    USERS ||--o{ MESSAGES : "envía/recibe"
    USERS ||--o{ NOTIFICATIONS : "recibe alertas"

    ZONES ||--o{ LOCATIONS : "contiene ubicaciones"
    OWNERS ||--o{ VENUES : "administra salones"
    LOCATIONS ||--|| VENUES : "ubica 1:1"

    VENUES ||--o{ VENUE_IMAGES : "tiene galería"
    VENUES ||--o{ VENUE_AMENITIES : "incluye"
    AMENITIES ||--o{ VENUE_AMENITIES : "catálogo N:M"

    VENUES ||--o{ BOOKINGS : "recibe reservas"
    VENUES ||--o{ AVAILABILITY : "calendario por fecha"
    BOOKINGS ||--o| AVAILABILITY : "sincroniza estado"
    VENUES ||--o{ REVIEWS : "es calificado en"
    BOOKINGS ||--o| REVIEWS : "verifica asistencia"
    VENUES ||--o{ MESSAGES : "consulta sobre"

    USERS {
        int id PK
        string full_name
        string email UK
        string password_hash
        string phone
        string role "cliente | propietario | admin"
        string city "La Paz | El Alto"
        int is_verified
    }

    OWNERS {
        int id PK
        int user_id FK, UK
        string business_name
        string nit_document
        string whatsapp_phone
        int response_rate
    }

    ZONES {
        int id PK
        string city "La Paz | El Alto"
        string name "Calacoto, Satélite, etc."
        string macrodistrict
        int altitude_masl
    }

    LOCATIONS {
        int id PK
        int zone_id FK
        string address
        string reference_point
        float latitude
        float longitude
    }

    VENUES {
        int id PK
        int owner_id FK
        int location_id FK, UK
        string slug UK
        string name
        string architectural_style
        string rental_modality
        float base_price_bs
        float hourly_price_bs
        int max_capacity
        string status
    }

    VENUE_IMAGES {
        int id PK
        int venue_id FK
        string image_url
        string category "portada | interior | exterior | decoracion"
        string caption
    }

    AMENITIES {
        int id PK
        string code UK
        string name
        string icon_class
        string category
    }

    VENUE_AMENITIES {
        int venue_id PK, FK
        int amenity_id PK, FK
        int is_included
    }

    BOOKINGS {
        int id PK
        string booking_code UK
        int venue_id FK
        int client_id FK
        string event_date
        string schedule_slot
        int guest_count
        string event_type
        float total_price_bs
        string status "pendiente | confirmada | rechazada | cancelada | finalizada"
    }

    AVAILABILITY {
        int id PK
        int venue_id FK
        string date
        string slot
        string status "disponible | reservado | pendiente | bloqueado"
        int booking_id FK
    }

    REVIEWS {
        int id PK
        int venue_id FK
        int user_id FK
        int booking_id FK
        int rating "1..5"
        string title
        string comment
    }
```

---

## 3. Restricciones e Integridad Implementadas

- **Unicidad de Disponibilidad (`UNIQUE(venue_id, date, slot)`)**: Garantiza a nivel de esquema que ningún salón tenga estados contradictorios para la misma fecha y turno.
- **Validaciones de Dominio (`CHECK`)**:
  - Precios positivos (`base_price_bs > 0`).
  - Capacidades coherentes (`max_capacity >= min_capacity` y `min_capacity >= 10`).
  - Coordenadas geográficas acotadas al área metropolitana de La Paz y El Alto (`latitude BETWEEN -17.0 AND -16.0`, `longitude BETWEEN -68.5 AND -67.5`).
  - Calificaciones acotadas (`rating BETWEEN 1 AND 5`).
