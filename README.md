# ALTUS EVENTOS / CHOLETS PRECIOSOS — Plataforma Web de Reserva de Salones de Eventos (La Paz y El Alto, Bolivia)

![Estado del Proyecto](https://img.shields.io/badge/Estado-Producci%C3%B3n_Acad%C3%A9mica_2026-059669?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-v22_LTS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-REST_API-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite_3-13_Tablas_3FN-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.8-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)

![Vista Previa — Cholets & Salones Preciosos en La Paz y El Alto](docs/preview-hero.png)

## 1. Descripción del Proyecto

**ALTUS EVENTOS / CHOLETS PRECIOSOS** es una plataforma web Full-Stack profesional, moderna e interactiva diseñada para descubrir, comparar, cotizar y reservar salones de eventos sociales y corporativos en las ciudades de **La Paz** y **El Alto, Bolivia** (matrimonios, quince años, cumpleaños, graduaciones, bautizos, eventos empresariales y recepciones sociales en *cholets* imperiales, jardines en Zona Sur o salones ejecutivos en el Centro).

El proyecto ha sido desarrollado cumpliendo los estándares técnicos y académicos de la materia **Programación Web (`INF-113`)** de la **Carrera de Informática — UMSA**, articulando todos los materiales prácticos del semestre con una arquitectura cliente-servidor completa, interfaz **Neo-Andina Glassmorphism**, **Mapa Híbrido Satelital estilo Google Maps** con red de **Mi Teleférico** y **Street View 360°**, base de datos relacional normalizada y validación transaccional de reservas.

---

## 2. Tecnologías Utilizadas y Relación con los Materiales Universitarios

Antes de iniciar el desarrollo se inspeccionaron todos los materiales utilizados durante el semestre en `INF-113` y las prácticas de algoritmos en Python (`vectores.py`). El detalle exhaustivo se encuentra en [`docs/technologies.md`](docs/technologies.md).

| Tecnología / Concepto del Semestre | Origen en Materiales Universitarios | Aplicación en el Proyecto |
|---|---|---|
| **HTML5 Semántico y Formularios Validados** | `MATERIAL/index.html`, `FORMULARIOS CON HTML5/` | Estructura semántica, atributos `required`, `min`, `max`, `type="date"`, `type="time"` y accesibilidad ARIA en [`frontend/index.html`](frontend/index.html) y vistas. |
| **CSS3 Variables (`:root`), Flexbox, CSS Grid y Responsive** | `MATERIAL/css/estilos.css`, `Lab_Flexbox_VPD/`, `PracLab_Proyecto_CSS_grid/` | Sistema de tokens de diseño en [`tokens.css`](frontend/src/styles/tokens.css), diseño Neo-Andino Glassmorphism en [`main.css`](frontend/src/styles/main.css), galería bento en [`components.css`](frontend/src/styles/components.css) y soporte `@media (prefers-reduced-motion: reduce)` en [`animations.css`](frontend/src/styles/animations.css). |
| **Bootstrap 5.3.8 + Bootstrap Icons 1.13.1** | `BOOTSTRAP_PRIMERA..CUARTA_PARTE_VPD/` | Servidos localmente desde [`frontend/public/vendor/`](frontend/public/vendor) para sistema de grillas responsivas, modales e iconografía moderna. |
| **JavaScript ES6+ Modular, DOM Dinámico y Filtros** | `MATERIAL/js/peliculas.js`, `PRIMERA/TERCERA PARTE JAVASCRIPT/` | Arquitectura SPA modular en [`frontend/src/`](frontend/src), estado reactivo en [`useStore.js`](frontend/src/hooks/useStore.js) y cliente REST en [`api.js`](frontend/src/services/api.js). |
| **SweetAlert2** | `MATERIAL/index.html` (`sweetalert2@11`) | Confirmaciones interactivas y alertas elegantes en reservas, recorrido audiovisual, bloqueos de calendario y autenticación en [`modals.js`](frontend/src/components/modals.js). |
| **Algoritmos de Ordenamiento y Estadística (`Selection Sort`, Media, Mediana, Desviación Estándar)** | `progra1/vectores.py` | Adaptados directamente a JavaScript en [`frontend/src/utils/analytics.js`](frontend/src/utils/analytics.js) para ordenar salones y calcular métricas del mercado paceño/alteño en tiempo real. |
| **Bases de Datos Relacionales (`SQLite 3`)** | `SEGUNDO PARCIAL_INF_113_B_II_2026.pdf` | Base de datos relacional en 3FN con 13 tablas en [`database/schema.sql`](database/schema.sql) gestionada con `node:sqlite` (`DatabaseSync`) y transacciones ACID en [`backend/config/db.js`](backend/config/db.js). |
| **Tipografías Google Fonts (`Cormorant Garamond`, `Plus Jakarta Sans`, `DM Sans`, `Space Grotesk`) + GSAP 3 + Mapa Híbrido Google Maps / Leaflet** | Incorporación moderna 2026 | Jerarquía tipográfica editorial Serif y numérica (`tabular-nums`), microinteracciones con GSAP y mapa satelital híbrido con selector de 4 capas (*Híbrido, Mapa, Relieve, Satélite*), red Mi Teleférico y Street View 360° en [`mapView.js`](frontend/src/components/mapView.js). |

---

## 3. Requisitos Previos e Instalación

### Requisitos del Sistema
- **Node.js**: versión `v22.x` LTS o superior (incluye soporte nativo para `node:sqlite` y `node:crypto`).
- **NPM**: versión `10.x` o superior.

### Pasos de Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/colnialan-web/PROYECTO_WEB.git
cd PROYECTO_WEB

# 2. Instalar dependencias del servidor (Express.js)
npm install

# 3. Iniciar la plataforma (crea y siembra automáticamente la base de datos SQLite con los 12 salones)
npm start
```

> **Nota**: Si deseas restaurar la base de datos a su estado inicial de demostración en cualquier momento, ejecuta `npm run seed`.

---

## 4. Variables de Entorno

El proyecto funciona inmediatamente sin configuración manual gracias a sus valores por defecto seguros en [`backend/config/env.js`](backend/config/env.js). Si deseas personalizarlos, puedes copiar el archivo [`.env.example`](.env.example) a `.env`:

```env
PORT=3000
HOST=127.0.0.1
NODE_ENV=development
DB_PATH=./database/salones_lapaz_elalto.db
JWT_SECRET=altus_lapaz_elalto_eventos_jwt_secret_2026_inf113
```

---

## 5. Ejecución de la Plataforma y Pruebas QA

### Iniciar el Servidor Web (Frontend + API RESTful)

```bash
npm start
```

Una vez iniciado, abre en tu navegador:
- **Aplicación Web**: `http://127.0.0.1:3000`
- **Mapa Híbrido de Precios**: `http://127.0.0.1:3000/#mapa-precios`
- **Estado de Salud de la API**: `http://127.0.0.1:3000/api/health`

### Ejecutar la Suite Automatizada de Verificación QA (15 Pruebas)

```bash
npm test
```

El script [`tests/qa_verification.mjs`](tests/qa_verification.mjs) verifica automáticamente:
1. Estado de salud de la API y base de datos SQLite con 12 salones en La Paz y El Alto.
2. Filtrado por ciudad (`La Paz` / `El Alto`), rango de precios, capacidad y ordenamiento.
3. Estadísticas analíticas y módulo algorítmico (`ordenacionSeleccion`, `promedio`, `mediana`, `desviacion`).
4. Ficha detallada del salón con galería de imágenes, comodidades, ubicación GPS y reseñas.
5. Calendario interactivo en tiempo real con estados `disponible`, `reservado`, `pendiente` y `bloqueado`.
6. Autenticación JWT de Cliente, Propietario y Administrador.
7. Creación de solicitudes de reserva con cálculo automático de precios en Bolivianos (`Bs.`).
8. **Protección contra reservas duplicadas (`HTTP 409 Conflict`)** en fechas ya confirmadas o bloqueadas.
9. Confirmación y rechazo de reservas por parte del propietario con sincronización inmediata del calendario.
10. Bloqueo y desbloqueo manual de fechas por mantenimiento o evento privado.
11. Creación de nuevos salones de eventos por propietarios autenticados.
12. Mensajería directa interna entre clientes y propietarios y publicación de reseñas calificadas.

---

## 6. Credenciales de Demostración (Acceso Rápido en 1 Clic)

El modal de **Iniciar Sesión** y el pie de página incluyen botones de **Acceso Rápido de Demostración** que autocompletan e inician sesión con un solo clic para facilitar la evaluación académica:

| Rol | Nombre | Correo Electrónico | Contraseña | Permisos Principales |
|---|---|---|---|---|
| **Cliente** | Valeria Quispe Condori | `cliente@eventos.bo` | `Cliente2026!` | Solicitar reservas, enviar mensajes a propietarios, consultar estado de reservas, cancelar solicitudes pendientes y publicar reseñas. |
| **Propietario (La Paz)** | Carlos Mendoza Rada | `propietario@eventos.bo` | `Propietario2026!` | Crear y editar salones, aceptar/rechazar solicitudes de reserva, bloquear/desbloquear fechas del calendario y responder mensajes. |
| **Propietario (El Alto)** | Elena Mamani Choque | `elena.mamani@eventos.bo` | `Propietario2026!` | Administrar salones y *cholets* de eventos en Ciudad Satélite, Villa Adela, 16 de Julio y Río Seco (El Alto). |
| **Administrador** | Admin General Altus | `admin@eventos.bo` | `Admin2026!` | Supervisión global de los 12 salones, gestión de todas las reservas de la plataforma y métricas consolidadas. |

---

## 7. Estructura del Proyecto

```text
PROYECTO_WEB/
├── frontend/                        # Aplicación Frontend SPA Modular
│   ├── index.html                   # Punto de entrada HTML5 semántico
│   ├── public/
│   │   ├── assets/                  # Recursos visuales Neo-Andinos (Illimani nocturno y Cholet 3D)
│   │   └── vendor/                  # Bootstrap 5.3.8 y Bootstrap Icons 1.13.1 locales
│   └── src/
│       ├── components/              # Navbar, VenueCard, CalendarWidget, MapView Híbrido, Lightbox, Modals
│       ├── hooks/                   # Estado global reactivo (useStore.js)
│       ├── layouts/                 # Estructura base y Footer (appShell.js)
│       ├── pages/                   # Home, Galería/Explorador, Mapa de Precios, Detalle Salón, Paneles
│       ├── services/                # Cliente HTTP Fetch (api.js)
│       ├── styles/                  # tokens.css, main.css, components.css, animations.css
│       ├── utils/                   # formatters.js, analytics.js (vectores.py), whatsapp.js
│       └── main.js                  # Enrutador SPA y controlador de vistas
├── backend/                         # Servidor Backend Node.js + Express
│   ├── config/                      # Variables de entorno (env.js) y conexión SQLite (db.js)
│   ├── controllers/                 # Controladores REST (auth, venue, booking, owner, review, message)
│   ├── middleware/                  # Autenticación JWT/scrypt y validación de datos
│   ├── models/                      # Modelos de acceso a datos SQL parametrizados
│   ├── routes/                      # Definición de rutas de la API RESTful
│   ├── services/                    # Motor de disponibilidad y prevención de conflictos
│   └── server.js                    # Punto de entrada HTTP + API + servidor estático SPA
├── database/                        # Capa de Persistencia Relacional
│   ├── schema.sql                   # Esquema DDL en 3FN (13 tablas relacionales)
│   ├── migrations/                  # Migración inicial 001_initial_schema.sql
│   └── seeds/                       # Seed con 12 salones de La Paz y El Alto (seed.js)
├── tests/                           # Suite de pruebas automatizadas QA (qa_verification.mjs)
├── docs/                            # Documentación Técnica y Académica
│   ├── Informe_Academico_INF113.md  # Informe completo para defensa universitaria
│   ├── technologies.md              # Diagnóstico de materiales universitarios y tecnologías
│   ├── architecture.md              # Arquitectura de software y flujos transaccionales
│   ├── database.md                  # Diccionario de datos y diagrama Entidad-Relación
│   └── preview-hero.png             # Captura principal de la interfaz
├── .env.example                     # Plantilla de variables de entorno
├── .gitignore                       # Exclusiones de control de versiones
├── package.json                     # Scripts y dependencias del proyecto
└── README.md                        # Guía principal del proyecto
```

---

## 8. Documentación Adicional

- 📄 [**Informe Académico INF-113**](docs/Informe_Academico_INF113.md): Planteamiento del problema, objetivos, justificación, alcance, requerimientos funcionales/no funcionales, diagramas y guía de exposición.
- 🔬 [**Diagnóstico de Materiales Universitarios y Tecnologías**](docs/technologies.md): Mapeo detallado entre los laboratorios de `INF-113` / `PROGRA1` y el código del proyecto.
- 🏗️ [**Arquitectura del Sistema**](docs/architecture.md): Diagrama de capas, seguridad JWT/`scrypt` y flujo transaccional de reservas.
- 🗄️ [**Diseño de Base de Datos Relacional**](docs/database.md): Diagrama ER, explicación de las 13 tablas en 3FN e índices de rendimiento.
