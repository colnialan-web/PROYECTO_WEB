# INFORME ACADÉMICO DE PROYECTO — PROGRAMACIÓN WEB (INF-113)

**Universidad Mayor de San Andrés (UMSA)**  
**Facultad de Ciencias Puras y Naturales — Carrera de Informática**  
**Materia:** Programación Web (`INF-113`)  
**Docente:** Lic. Víctor Pozo  
**Proyecto:** Plataforma Web de Descubrimiento, Comparación y Reserva de Salones de Eventos en La Paz y El Alto (**ALTUS EVENTOS**)  
**Gestión:** 2026

---

## 1. Descripción del Problema

En las ciudades de **La Paz** y **El Alto** (Bolivia), el mercado de alquiler de salones de eventos sociales y corporativos (matrimonios, quince años, graduaciones, bautizos, cumpleaños y congresos empresariales) presenta una marcada fragmentación e informalidad digital:

1. **Dispersión de la información**: Los clientes deben recorrer presencialmente distintas zonas (Calacoto, Sopocachi, Miraflores, Ciudad Satélite, Villa Adela, 16 de Julio, Río Seco, etc.) o buscar publicaciones dispersas en redes sociales sin precios transparentes, capacidades verificadas ni ubicación exacta.
2. **Desconocimiento de disponibilidad real**: No existe un calendario público actualizado donde los interesados puedan verificar qué fechas están disponibles, reservadas o en proceso de confirmación antes de desplazarse al local.
3. **Riesgo de reservas duplicadas (sobreventa)**: Muchos propietarios registran reservas manualmente en cuadernos o agendas físicas, generando conflictos de horarios cuando dos clientes reservan la misma fecha.
4. **Falta de canales estructurados de cotización y seguimiento**: La comunicación inicial carece de datos estandarizados (fecha, horario, cantidad de invitados, tipo de evento y presupuesto estimado en Bolivianos `Bs.`), dificultando tanto la atención del propietario como el seguimiento por parte del cliente.

---

## 2. Objetivo General

Diseñar y desarrollar una **plataforma web Full-Stack interactiva, moderna y responsiva** (**ALTUS EVENTOS**) que permita descubrir, filtrar, comparar y reservar salones de eventos en las ciudades de **La Paz** y **El Alto**, integrando un sistema de calendario de disponibilidad en tiempo real, prevención transaccional de reservas duplicadas, mensajería directa y paneles de gestión para clientes, propietarios y administradores.

---

## 3. Objetivos Específicos

1. **Analizar y aplicar las competencias adquiridas en la asignatura `INF-113` (Programación Web)** y programación algorítmica (`PROGRA1`), empleando **HTML5 Semántico**, **CSS3 Avanzado (Variables, Flexbox, CSS Grid, Media Queries)**, **Bootstrap 5.3.8**, **Bootstrap Icons 1.13.1**, **JavaScript ES6+ modular**, **SweetAlert2** y algoritmos propios de ordenamiento y análisis estadístico.
2. **Diseñar e implementar una base de datos relacional normalizada en 3FN (`SQLite 3`)** con 13 tablas, integridad referencial (`FOREIGN KEY`) y restricciones de unicidad para almacenar usuarios, propietarios verificados, zonas geográficas de La Paz y El Alto, ubicaciones con coordenadas GPS, salones, galerías de imágenes, comodidades, disponibilidad, reservas, reseñas, mensajes y notificaciones.
3. **Desarrollar un motor de búsqueda y filtrado multicriterio** que combine en tiempo real ciudad (`La Paz` / `El Alto`), zona barrial, rango de precios en `Bs.`, capacidad de invitados, tipo de evento, calificación mínima, fecha disponible y ordenamiento algorítmico.
4. **Implementar un sistema de calendario interactivo de disponibilidad** con cinco estados visuales diferenciados (`Disponible`, `Reservado`, `Pendiente de confirmación`, `Bloqueado por propietario` y `Seleccionado`), sincronizado en tiempo real con la base de datos.
5. **Construir un flujo transaccional de reservas y coordinación directa** que valide conflictos de horario mediante transacciones ACID, calcule cotizaciones transparentes en Bolivianos (`Bs.`), permita enviar mensajes internos en plataforma y genere enlaces dinámicos de contacto vía **WhatsApp** (`wa.me/591...`).
6. **Proveer paneles diferenciados según rol de usuario** (`Visitante`, `Cliente`, `Propietario` y `Administrador`) protegidos mediante autenticación JWT (`HMAC-SHA256`) y contraseñas cifradas con `scrypt`.

---

## 4. Justificación

### 4.1 Justificación Tecnológica y Académica
El proyecto demuestra la integración vertical de las tecnologías estudiadas durante el semestre en `INF-113`:
- Del maquetado estructurado con **HTML5**, **Flexbox**, **CSS Grid** y **Bootstrap 5.3.8** hacia una arquitectura **Single-Page Application (SPA)** modular conectada a una **API RESTful** en **Node.js + Express**.
- De la manipulación imperativa de arreglos en memoria (vista en el proyecto de películas `MATERIAL/js/peliculas.js`) hacia la persistencia relacional en **SQLite 3** con consultas parametrizadas y transacciones atómicas.
- De los algoritmos clásicos de vectores en Python (`vectores.py`: ordenación por selección, media aritmética, mediana y desviación estándar) hacia un módulo analítico real en JavaScript (`frontend/src/utils/analytics.js`) que calcula métricas financieras y estadísticas de precios por ciudad en tiempo real.

### 4.2 Justificación Social y Económica
La plataforma impulsa la digitalización de pequeños y medianos propietarios de salones de eventos en **La Paz** y **El Alto**, brindándoles una vitrina digital moderna sin intermediarios opacos y facilitando a las familias e instituciones paceñas y alteñas la organización segura y transparente de sus eventos.

---

## 5. Alcance del Sistema

### 5.1 Alcance Geográfico
- **Ciudad de La Paz**: Calacoto (Zona Sur), Sopocachi, Miraflores, Achumani, Centro / Prado, Obrajes e Irpavi.
- **Ciudad de El Alto**: Ciudad Satélite, Villa Adela, Zona 16 de Julio, Río Seco y Ceja de El Alto.

### 5.2 Módulos Incluidos
1. **Módulo Público de Descubrimiento (`Home` y `Explorador`)**: Hero con buscador inmediato, categorías de eventos, salones destacados y populares, filtros multicriterio combinados, vista dividida con mapa interactivo (Leaflet + OpenStreetMap) y comparador estadístico de precios.
2. **Módulo de Ficha Detallada y Galería (`Venue Detail`)**: Galería fotográfica en cuadrícula CSS Grid con visor **Lightbox** interactivo (filtros interior/exterior y navegación por teclado), ficha técnica, servicios incluidos, mapa de ubicación y distribución porcentual de reseñas.
3. **Módulo de Disponibilidad y Calendario Interactivo**: Calendario mensual navegable conectado a la base de datos que bloquea días ocupados o cerrados y permite seleccionar fechas libres.
4. **Módulo de Solicitud de Reserva y Comunicación**: Formulario validado con cotización automática (por jornada completa o por horas), registro de reserva en estado `pendiente`, mensajería interna con el propietario y botón de coordinación inmediata por **WhatsApp**.
5. **Módulo de Panel del Cliente (`Mi Cuenta`)**: Seguimiento de solicitudes de reserva, historial de estados, cancelación de solicitudes pendientes, bandeja de mensajes recibidos/enviados y publicación de reseñas calificadas.
6. **Módulo de Panel del Propietario y Administrador (`Panel Propietario`)**:
   - Creación y edición completa de salones de eventos.
   - Gestión de solicitudes de reserva (`Aceptar` / `Rechazar` con motivo o contrapropuesta).
   - Administración del calendario (bloqueo y desbloqueo manual de fechas por mantenimiento o reserva externa).
   - Estadísticas operativas y financieras en Bolivianos (`Bs.`).

---

## 6. Requerimientos del Sistema

### 6.1 Requerimientos Funcionales (RF)

| Código | Requerimiento Funcional | Prioridad | Estado |
|---|---|---|---|
| **RF-01** | El sistema debe permitir buscar y filtrar salones combinando ciudad (La Paz / El Alto), zona, precio mínimo/máximo, capacidad, tipo de evento, calificación y fecha disponible. | Alta | Cumplido |
| **RF-02** | El sistema debe permitir ordenar los resultados por precio más bajo, precio más alto, mejor calificados, más populares y más recientes. | Alta | Cumplido |
| **RF-03** | El sistema debe mostrar la ficha individual de cada salón con galería fotográfica ampliable (Lightbox), descripción, capacidad, servicios, precio en `Bs.`, mapa y reseñas. | Alta | Cumplido |
| **RF-04** | El sistema debe renderizar un calendario interactivo con estados diferenciados (`disponible`, `reservado`, `pendiente`, `bloqueado`, `seleccionado`) consultando la base de datos en tiempo real. | Alta | Cumplido |
| **RF-05** | El sistema debe impedir seleccionar o reservar fechas que ya se encuentren confirmadas o bloqueadas por el propietario para el mismo salón y horario. | Crítica | Cumplido |
| **RF-06** | El sistema debe permitir a un cliente autenticado enviar una solicitud de reserva indicando fecha, horario, cantidad de invitados, tipo de evento y datos de contacto. | Alta | Cumplido |
| **RF-07** | El sistema debe permitir contactar directamente al propietario mediante mensajería interna y mediante enlace dinámico de WhatsApp con mensaje prellenado. | Alta | Cumplido |
| **RF-08** | El sistema debe permitir al propietario aceptar o rechazar solicitudes de reserva, actualizando automáticamente el calendario de disponibilidad al confirmar una reserva. | Crítica | Cumplido |
| **RF-09** | El sistema debe permitir al propietario registrar nuevos salones, editar sus datos y bloquear/desbloquear fechas en su calendario. | Alta | Cumplido |
| **RF-10** | El sistema debe autenticar usuarios y controlar permisos según los roles `Visitante`, `Cliente`, `Propietario` y `Administrador`. | Alta | Cumplido |
| **RF-11** | El sistema debe permitir a los clientes publicar reseñas con calificación de 1 a 5 estrellas y actualizar el promedio del salón automáticamente. | Media | Cumplido |

### 6.2 Requerimientos No Funcionales (RNF)

| Código | Requerimiento No Funcional | Criterio Técnico Aplicado |
|---|---|---|
| **RNF-01** | **Diseño Responsivo (Mobile-First)** | Adaptación fluida a pantallas móviles (`375px`), tablets (`768px`) y escritorio (`1440px+`) usando Bootstrap 5.3.8, Flexbox y CSS Grid. |
| **RNF-02** | **Rendimiento e Imágenes** | Carga diferida (`loading="lazy"`) en fotografías y respaldo SVG automático (`onerror`) cuando falle una imagen externa. |
| **RNF-03** | **Accesibilidad y Movimiento Reducido** | Atributos `aria-label`, contraste tipográfico AA y soporte completo para `@media (prefers-reduced-motion: reduce)`. |
| **RNF-04** | **Seguridad de Datos** | Consultas SQL 100% parametrizadas (prevención de inyección SQL), contraseñas con `crypto.scryptSync` + salt aleatorio y tokens firmados con `HMAC-SHA256`. |
| **RNF-05** | **Consistencia Transaccional** | Uso de transacciones ACID (`BEGIN IMMEDIATE ... COMMIT / ROLLBACK`) en SQLite para evitar condiciones de carrera en reservas simultáneas. |

---

## 7. Diagrama de Casos de Uso

```mermaid
flowchart LR
    V["👤 Visitante"]
    C["🧑‍💼 Cliente"]
    P["🏢 Propietario"]
    A["🛡️ Administrador"]

    subgraph Plataforma["ALTUS EVENTOS — La Paz y El Alto"]
        UC1["Explorar y filtrar salones (La Paz / El Alto)"]
        UC2["Consultar ficha, galería Lightbox y mapa"]
        UC3["Verificar calendario de disponibilidad"]
        UC4["Registrarse / Iniciar sesión"]
        UC5["Solicitar reserva y cotización en Bs."]
        UC6["Contactar propietario (Chat interno / WhatsApp)"]
        UC7["Publicar reseña y calificación (1-5 ★)"]
        UC8["Publicar y editar salón de eventos"]
        UC9["Aceptar o rechazar solicitudes de reserva"]
        UC10["Bloquear / Desbloquear fechas del calendario"]
        UC11["Supervisar métricas globales y moderar plataforma"]
    end

    V --> UC1
    V --> UC2
    V --> UC3
    V --> UC4

    C --> UC1
    C --> UC2
    C --> UC3
    C --> UC5
    C --> UC6
    C --> UC7

    P --> UC8
    P --> UC9
    P --> UC10
    P --> UC6

    A --> UC8
    A --> UC9
    A --> UC10
    A --> UC11
```

---

## 8. Diagrama Entidad-Relación (Resumen)

El diseño detallado de las 13 tablas se encuentra en [`docs/database.md`](./database.md) y su definición SQL ejecutable en [`database/schema.sql`](../database/schema.sql).

```mermaid
erDiagram
    USERS ||--o| OWNERS : "perfil propietario"
    USERS ||--o{ BOOKINGS : "solicita"
    USERS ||--o{ REVIEWS : "califica"
    USERS ||--o{ MESSAGES : "envia/recibe"
    USERS ||--o{ NOTIFICATIONS : "recibe"
    OWNERS ||--o{ VENUES : "administra"
    ZONES ||--o{ VENUES : "clasifica"
    VENUES ||--|| LOCATIONS : "ubicado en"
    VENUES ||--o{ VENUE_IMAGES : "galeria"
    VENUES ||--o{ VENUE_AMENITIES : "incluye"
    AMENITIES ||--o{ VENUE_AMENITIES : "catalogo"
    VENUES ||--o{ BOOKINGS : "recibe"
    VENUES ||--o{ AVAILABILITY : "calendario"
    BOOKINGS ||--o{ AVAILABILITY : "sincroniza"
    VENUES ||--o{ REVIEWS : "evaluado en"
```

---

## 9. Guía Sugerida para la Defensa Académica (5 Minutos)

1. **Minuto 1 — Contexto y Materiales de `INF-113`**: Mostrar cómo la plataforma integra HTML5 semántico, CSS Variables, Flexbox, CSS Grid, Bootstrap 5.3.8 y JavaScript ES6+ vistos en los laboratorios del semestre, escalándolos a una arquitectura Full-Stack real.
2. **Minuto 2 — Descubrimiento y Filtrado en La Paz y El Alto**: Desde la portada (`Home`), buscar salones en **La Paz** o **El Alto**, aplicar filtros combinados en el **Explorador**, activar la vista con **Mapa Interactivo** y mostrar las métricas estadísticas calculadas con los algoritmos adaptados de `vectores.py`.
3. **Minuto 3 — Ficha del Salón, Galería Lightbox y Calendario Real**: Abrir el *Gran Salón Illimani Imperial* (Calacoto) o el *Palacio Real Cholet Alteño* (Villa Adela), abrir la galería fotográfica, inspeccionar el calendario interactivo (mostrando fechas disponibles en esmeralda, pendientes en ámbar, reservadas en rojo y bloqueadas en gris) y probar el botón de **WhatsApp** con mensaje prellenado.
4. **Minuto 4 — Solicitud de Reserva y Prevención de Duplicados**: Iniciar sesión con la cuenta de **Cliente** (`cliente@eventos.bo` / `Cliente2026!`), seleccionar una fecha libre, observar el cálculo automático del precio en `Bs.` y enviar la solicitud.
5. **Minuto 5 — Gestión del Propietario en Tiempo Real**: Cambiar en un clic a la cuenta de **Propietario** (`propietario@eventos.bo` / `Propietario2026!`), entrar al **Panel Propietario**, aceptar la solicitud recién creada y verificar cómo la fecha pasa automáticamente a estado **Reservado** en el calendario público, impidiendo reservas duplicadas.
