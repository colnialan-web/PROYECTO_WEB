# Diagnóstico de Materiales Universitarios y Tecnologías Aplicadas

## 1. Inspección de la Subcarpeta `/home/alan/web/PROYECTO/MATERIAL` y Semestre Académico

Antes de diseñar e implementar **ALTUS EVENTOS (Plataforma Web de Reserva de Salones de Eventos para La Paz y El Alto)**, se realizó una auditoría exhaustiva de todos los archivos, laboratorios, prácticas y exámenes contenidos en `/home/alan/web/PROYECTO/MATERIAL/` y `/home/alan/progra1/`:

| Carpeta / Archivo en `MATERIAL/` | Tecnologías y Conceptos Identificados | Cómo y Dónde se Incorporaron en el Proyecto |
|---|---|---|
| `SEGUNDO PARCIAL_INF_113_B_II_2026.pdf`, `MATERIAL/index.html`, `accion.html`, `comedia.html`, `drama.html`, `scifi.html`, `js/peliculas.js`, `css/estilos.css` | **HTML5 Semántico**, **Bootstrap 5.3.8**, **Bootstrap Icons 1.13.1**, selector de ciudad (`La Paz`, `El Alto`), tarjetas con transición `translateY`, modales dinámicos alimentados por diccionario JS (`const PELICULAS = {...}`), generación dinámica de URLs con `encodeURIComponent`, y accesibilidad `@media (prefers-reduced-motion: reduce)`. | • Reutilización directa de los paquetes locales `bootstrap-5.3.8-dist` y `bootstrap-icons-1.13.1` en `frontend/public/vendor/`.<br>• Selector de ciudad **La Paz / El Alto** en el buscador principal y explorador.<br>• Generador dinámico de enlaces de **WhatsApp** con `encodeURIComponent` en `frontend/src/utils/whatsapp.js`.<br>• Regla `@media (prefers-reduced-motion: reduce)` en `frontend/src/styles/animations.css`. |
| `LAYOUT_FLOAT_FLEXBOX y CSS GRID`, `Lab_Flexbox_VPD/index.html`, `PracLab_Proyecto_CSS_grid/PracLab_CSS grid_vpd/index.html` y `estilos.css` | **CSS Flexbox** (`display: flex`, `flex-wrap`, `justify-content`, `align-items`, `gap`), **CSS Grid** (`display: grid`, `grid-template-columns`, `grid-template-rows`, `grid-area`), **Google Fonts** (`preconnect` + `fonts.googleapis.com`), y estudio de **Gestores de Base de Datos** (**SQLite**, **PostgreSQL**, **MySQL**). | • Galería de fotografías de cada salón estructurada con **CSS Grid** (`.venue-gallery-grid` en `frontend/src/styles/main.css`).<br>• Calendario interactivo de 7 columnas en **CSS Grid** (`.calendar-days-grid` en `frontend/src/styles/components.css`).<br>• Layout Split-View del explorador (`.explorer-layout`) y tarjetas con **Flexbox**.<br>• Motor relacional **SQLite 3** (`database/schema.sql`). |
| `BOOTSTRAP_PRIMERA PARTE_VPD` a `BOOTSTRAP_CUARTA PARTE_VPD` (`Ejemplo1.html` – `Ejemplo11.html`, `estilos10.css`, `estilos11.css`) | Variables CSS nativas (`:root { --primary-color... }`), `navbar-expand-lg sticky-top`, Hero Section con estadísticas, tarjetas de características, grillas responsivas (`col-12 col-md-6 col-lg-4`), sección de testimonios con estrellas `bi-star-fill`, y toggle de visibilidad de contraseña (`bi-eye` / `bi-eye-slash` en `Ejemplo9.html`). | • Sistema de tokens CSS en `:root` (`frontend/src/styles/tokens.css`).<br>• Botón mostrar/ocultar contraseña (`.btn-toggle-pass` con `bi-eye` / `bi-eye-slash`) en el modal de autenticación (`frontend/src/components/modals.js` y `main.js`).<br>• Secciones Hero, Estadísticas, Beneficios, Testimonios y Footer en `homePage.js`. |
| `PRIMERA PARTE JAVASCRIPT` y `TERCERA PARTE JAVASCRIPT` (` productos.js`, `Ejemplo13.html` – `Ejemplo19.html`, `Lab_Flexbox_VPD/js/mensaje.js`) | Manipulación del DOM (`getElementById`, `querySelector`, `addEventListener`, `DOMContentLoaded`), eventos (`click`, `change`, `submit`, `reset`), template literals ES6 (`` `${...}` ``), validación de formularios en cliente y alertas interactivas con **SweetAlert2 (`Swal.fire`)**. | • Arquitectura frontend en **JavaScript ES6+ Modular** sin depender de frameworks ajenos al semestre.<br>• Confirmaciones de reserva, cancelación, eliminación de salón y bloqueo de fechas con **SweetAlert2 (`Swal.fire`)** en `frontend/src/main.js`. |
| `/home/alan/progra1/vectores.py` (Laboratorio de Programación en Python 3.12) | Algoritmos de ordenamiento por selección (`ordenacionSeleccion`), cálculo de media aritmética (`promedio`), mediana (`mediana`) y desviación estándar muestral (`desviacion`). | • Portados a JavaScript ES6+ en `frontend/src/utils/analytics.js` para calcular en vivo el **Índice Estadístico del Mercado de Salones en La Paz vs. El Alto** (precio promedio, mediana en Bs., desviación estándar y capacidad media) mostrado en la página principal. |

---

## 2. Tecnologías Complementarias Incorporadas y su Justificación

Para alcanzar el nivel de una plataforma comercial moderna en 2026 sin traicionar la base tecnológica aprendida durante el semestre, se integraron de forma limpia:

1. **Tipografías de Google Fonts (`Plus Jakarta Sans`, `DM Sans` y `Space Grotesk`)**:
   - `Plus Jakarta Sans` aporta jerarquía editorial en títulos y encabezados.
   - `DM Sans` garantiza máxima legibilidad en descripciones, reseñas y contratos.
   - `Space Grotesk` (`tabular-nums`) asegura alineación numérica perfecta en precios en Bolivianos (`Bs.`), capacidades, calificaciones y días del calendario.
2. **Node.js (v22) + Express.js (Backend RESTful)**:
   - Permite programar el servidor exactamente en el mismo lenguaje (**JavaScript ES6+**) estudiado en `INF-113`, facilitando la defensa académica del código de punta a punta.
3. **SQLite 3 Nativo (`node:sqlite` — `DatabaseSync`)**:
   - Estudiado en la práctica de *Gestores de Base de Datos* (`PracLab_Proyecto_CSS_grid`), ofrece soporte completo de claves foráneas (`PRAGMA foreign_keys = ON`), transacciones `ACID` (`BEGIN IMMEDIATE TRANSACTION`), índices y restricciones `CHECK`/`UNIQUE` en un archivo local (`database/salones_lapaz_elalto.db`) sin requerir servidores de pago ni configuraciones externas complejas.
4. **Leaflet.js 1.9 + OpenStreetMap (CartoDB Voyager Tiles)**:
   - Solución 100% gratuita, abierta y sin tarjeta de crédito que renderiza mapas interactivos de **La Paz** y **El Alto** con marcadores de precio en `Bs.`, popups interactivos y enlaces directos a indicaciones de navegación.
5. **GSAP 3 (GreenSock Animation Platform)**:
   - Proporciona microinteracciones y transiciones de entrada suaves para tarjetas y métricas, respetando siempre `@media (prefers-reduced-motion: reduce)`.
