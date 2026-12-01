export function renderFooter() {
  return `
    <footer class="altus-footer mt-5">
      <div class="container">
        <div class="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
          <div class="col-lg-4">
            <div class="d-flex align-items-center gap-2 mb-3">
              <span class="brand-icon-box">
                <i class="bi bi-gem"></i>
              </span>
              <div>
                <span class="fw-bold text-white d-block heading-font">CHOLETS &amp; SALONES PRECIOSOS</span>
                <span class="text-warning" style="font-size: 0.72rem; letter-spacing: 0.08em;">LA PAZ &middot; EL ALTO &middot; BOLIVIA</span>
              </div>
            </div>
            <p class="small text-slate-400 mb-3">
              Plataforma web moderna para descubrir, comparar y reservar salones de eventos y cholets imperiales en La Paz y El Alto, con coordinación directa entre cliente y propietario.
            </p>
            <!-- Enlaces funcionales a Redes Sociales -->
            <div class="d-flex align-items-center gap-2 mb-3">
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                class="neo-social-circle text-decoration-none"
                title="Facebook Oficial"
                aria-label="Facebook"
              >
                <i class="bi bi-facebook"></i>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                class="neo-social-circle text-decoration-none"
                title="X / Twitter Oficial"
                aria-label="X Twitter"
              >
                <i class="bi bi-twitter-x"></i>
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                class="neo-social-circle text-decoration-none"
                title="Instagram Oficial"
                aria-label="Instagram"
              >
                <i class="bi bi-instagram"></i>
              </a>
              <a
                href="https://www.tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                class="neo-social-circle text-decoration-none"
                title="TikTok Oficial"
                aria-label="TikTok"
              >
                <i class="bi bi-tiktok"></i>
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                class="neo-social-circle text-decoration-none"
                title="Canal de YouTube"
                aria-label="YouTube"
              >
                <i class="bi bi-youtube"></i>
              </a>
              <a
                href="https://wa.me/59170112233?text=Hola%2C%20quisiera%20informaci%C3%B3n%20sobre%20los%20Cholets%20y%20Salones%20de%20Eventos%20en%20La%20Paz%20y%20El%20Alto."
                target="_blank"
                rel="noopener noreferrer"
                class="neo-social-circle text-decoration-none"
                title="WhatsApp Directo"
                aria-label="WhatsApp"
              >
                <i class="bi bi-whatsapp"></i>
              </a>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <span class="badge bg-dark border border-secondary text-light">
                <i class="bi bi-mortarboard-fill text-warning me-1"></i>Proyecto Universitario INF-113 (UMSA)
              </span>
              <span class="badge bg-dark border border-secondary text-light">
                <i class="bi bi-geo-alt-fill text-info me-1"></i>Datos de Demostración
              </span>
            </div>
          </div>

          <div class="col-6 col-md-4 col-lg-2">
            <h6 class="text-white fw-bold mb-3 small text-uppercase">Zonas en La Paz</h6>
            <ul class="list-unstyled small d-grid gap-2">
              <li><a href="#explore" class="text-decoration-none text-secondary hover-white" data-quick-zone="La Paz:Calacoto">Calacoto (Zona Sur)</a></li>
              <li><a href="#explore" class="text-decoration-none text-secondary hover-white" data-quick-zone="La Paz:Achumani">Achumani</a></li>
              <li><a href="#explore" class="text-decoration-none text-secondary hover-white" data-quick-zone="La Paz:Irpavi">Irpavi</a></li>
              <li><a href="#explore" class="text-decoration-none text-secondary hover-white" data-quick-zone="La Paz:Sopocachi">Sopocachi</a></li>
              <li><a href="#explore" class="text-decoration-none text-secondary hover-white" data-quick-zone="La Paz:Miraflores">Miraflores</a></li>
              <li><a href="#explore" class="text-decoration-none text-secondary hover-white" data-quick-zone="La Paz:Centro / El Prado">Centro / El Prado</a></li>
            </ul>
          </div>

          <div class="col-6 col-md-4 col-lg-2">
            <h6 class="text-white fw-bold mb-3 small text-uppercase">Zonas en El Alto</h6>
            <ul class="list-unstyled small d-grid gap-2">
              <li><a href="#explore" class="text-decoration-none text-secondary hover-white" data-quick-zone="El Alto:Ciudad Satélite">Ciudad Satélite</a></li>
              <li><a href="#explore" class="text-decoration-none text-secondary hover-white" data-quick-zone="El Alto:16 de Julio / La Ceja">16 de Julio / La Ceja</a></li>
              <li><a href="#explore" class="text-decoration-none text-secondary hover-white" data-quick-zone="El Alto:Río Seco / Av. Juan Pablo II">Río Seco / J. Pablo II</a></li>
              <li><a href="#explore" class="text-decoration-none text-secondary hover-white" data-quick-zone="El Alto:Villa Adela">Villa Adela</a></li>
              <li><a href="#explore" class="text-decoration-none text-secondary hover-white" data-quick-zone="El Alto:Senkata / Av. 6 de Marzo">Senkata / 6 de Marzo</a></li>
            </ul>
          </div>

          <div class="col-md-4 col-lg-4">
            <h6 class="text-white fw-bold mb-3 small text-uppercase">Cuentas de Prueba (1 Clic)</h6>
            <p class="small mb-2">Prueba los 4 niveles de rol del sistema:</p>
            <div class="d-flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm btn-outline-light rounded-pill" data-demo-login="cliente@eventos.bo" data-demo-pass="Cliente2026!">
                <i class="bi bi-person me-1"></i>Cliente
              </button>
              <button type="button" class="btn btn-sm btn-outline-warning rounded-pill" data-demo-login="propietario@eventos.bo" data-demo-pass="Propietario2026!">
                <i class="bi bi-building me-1"></i>Propietario La Paz
              </button>
              <button type="button" class="btn btn-sm btn-outline-info rounded-pill" data-demo-login="elena.mamani@eventos.bo" data-demo-pass="Propietario2026!">
                <i class="bi bi-gem me-1"></i>Propietaria El Alto
              </button>
              <button type="button" class="btn btn-sm btn-outline-danger rounded-pill" data-demo-login="admin@eventos.bo" data-demo-pass="Admin2026!">
                <i class="bi bi-shield-lock me-1"></i>Admin
              </button>
            </div>
          </div>
        </div>

        <div class="d-flex flex-column flex-md-row justify-content-between align-items-center pt-4 small">
          <div>
            &copy; 2026 <strong>ALTUS EVENTOS / CHOLETS PRECIOSOS Bolivia</strong> &middot; Universidad Mayor de San Andrés (UMSA) &middot; Carrera de Informática (INF-113).
          </div>
          <div class="mt-2 mt-md-0">
            Todos los establecimientos y teléfonos (+591 700...) son datos ficticios de demostración académica.
          </div>
        </div>
      </div>
    </footer>
  `;
}
