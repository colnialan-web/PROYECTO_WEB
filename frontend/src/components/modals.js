import { store } from '../hooks/useStore.js';
import { escapeHtml } from '../utils/formatters.js';

export function renderGlobalModals() {
  const user = store.user;

  return `
    <!-- 1. MODAL DE AUTENTICACIÓN (LOGIN, REGISTRO, RECUPERACIÓN Y ACCESO RÁPIDO DEMO) -->
    <div class="modal fade" id="altusAuthModal" tabindex="-1" aria-labelledby="altusAuthModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
          <div class="row g-0">
            <!-- Columna informativa & Credenciales de Demostración -->
            <div class="col-lg-5 bg-dark text-white p-4 d-flex flex-column justify-content-between" style="background: linear-gradient(155deg, #090d16 0%, #1e293b 100%);">
              <div>
                <span class="badge bg-warning text-dark mb-2">ALTUS EVENTOS · BOLIVIA</span>
                <h4 class="fw-bold text-white mb-2" id="altusAuthModalLabel">Tu evento ideal en La Paz y El Alto</h4>
                <p class="small text-white-50 mb-3">
                  Accede como Cliente para reservar y calificar salones, o como Propietario para administrar tus establecimientos y calendario.
                </p>

                <div class="p-3 rounded-3 mb-3" style="background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12);">
                  <div class="fw-bold small text-warning mb-2">
                    <i class="bi bi-lightning-charge-fill me-1"></i>Acceso Rápido de Demostración (1 clic)
                  </div>
                  <div class="d-grid gap-2">
                    <button type="button" class="btn btn-sm btn-outline-light text-start" data-demo-login="cliente@illimanieventos.bo" data-demo-pass="Cliente2026!">
                      <i class="bi bi-person-fill me-1 text-info"></i><strong>Cliente Demo:</strong> Camila Fernández
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-light text-start" data-demo-login="propietario.lapaz@illimanieventos.bo" data-demo-pass="Propietario2026!">
                      <i class="bi bi-building-fill me-1 text-warning"></i><strong>Propietario La Paz:</strong> Rodrigo Mendoza
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-light text-start" data-demo-login="propietario.elalto@illimanieventos.bo" data-demo-pass="Propietario2026!">
                      <i class="bi bi-gem me-1 text-success"></i><strong>Propietaria El Alto:</strong> Beatriz Choquehuanca
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-light text-start" data-demo-login="admin@illimanieventos.bo" data-demo-pass="Admin2026!">
                      <i class="bi bi-shield-lock-fill me-1 text-danger"></i><strong>Administrador:</strong> Ing. Alan
                    </button>
                  </div>
                </div>
              </div>
              <div class="small text-white-50">
                <i class="bi bi-shield-check text-success me-1"></i>Contraseñas protegidas con hash criptográfico scrypt + JWT.
              </div>
            </div>

            <!-- Columna de formularios -->
            <div class="col-lg-7 p-4 bg-white">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <ul class="nav nav-pills gap-2" id="authTabs" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button class="nav-link active rounded-pill px-3 py-1 small fw-bold" id="tab-login-btn" data-bs-toggle="pill" data-bs-target="#pane-login" type="button" role="tab">
                      Iniciar Sesión
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link rounded-pill px-3 py-1 small fw-bold" id="tab-register-btn" data-bs-toggle="pill" data-bs-target="#pane-register" type="button" role="tab">
                      Crear Cuenta
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link rounded-pill px-3 py-1 small fw-bold" id="tab-recover-btn" data-bs-toggle="pill" data-bs-target="#pane-recover" type="button" role="tab">
                      Recuperar Clave
                    </button>
                  </li>
                </ul>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
              </div>

              <div class="tab-content">
                <!-- PESTAÑA LOGIN -->
                <div class="tab-pane fade show active" id="pane-login" role="tabpanel">
                  <form id="formLogin" novalidate>
                    <div class="mb-3">
                      <label class="form-label small fw-bold" for="loginEmail">Correo electrónico *</label>
                      <input type="email" class="form-control" id="loginEmail" name="email" placeholder="ejemplo@correo.bo" required />
                    </div>
                    <div class="mb-3">
                      <label class="form-label small fw-bold" for="loginPassword">Contraseña *</label>
                      <!-- Patrón de mostrar/ocultar contraseña visto en Ejemplo9.html -->
                      <div class="input-group">
                        <input type="password" class="form-control" id="loginPassword" name="password" placeholder="••••••••" required />
                        <button class="btn btn-outline-secondary btn-toggle-pass" type="button" data-target="loginPassword" aria-label="Mostrar u ocultar contraseña">
                          <i class="bi bi-eye"></i>
                        </button>
                      </div>
                    </div>
                    <button type="submit" class="btn btn-altus-primary w-100 py-2">
                      <i class="bi bi-box-arrow-in-right me-1"></i>Ingresar a la Plataforma
                    </button>
                  </form>
                </div>

                <!-- PESTAÑA REGISTRO -->
                <div class="tab-pane fade" id="pane-register" role="tabpanel">
                  <form id="formRegister" novalidate>
                    <div class="row g-2">
                      <div class="col-12">
                        <label class="form-label small fw-bold" for="regFullName">Nombre completo *</label>
                        <input type="text" class="form-control form-control-sm" id="regFullName" required placeholder="Ej. Carla Quispe Condori" />
                      </div>
                      <div class="col-md-6">
                        <label class="form-label small fw-bold" for="regEmail">Correo electrónico *</label>
                        <input type="email" class="form-control form-control-sm" id="regEmail" required placeholder="carla@correo.bo" />
                      </div>
                      <div class="col-md-6">
                        <label class="form-label small fw-bold" for="regPhone">Teléfono / WhatsApp *</label>
                        <input type="tel" class="form-control form-control-sm" id="regPhone" required value="+591 70000000" />
                      </div>
                      <div class="col-md-6">
                        <label class="form-label small fw-bold" for="regCity">Ciudad *</label>
                        <select class="form-select form-select-sm" id="regCity">
                          <option value="La Paz" selected>La Paz</option>
                          <option value="El Alto">El Alto</option>
                        </select>
                      </div>
                      <div class="col-md-6">
                        <label class="form-label small fw-bold" for="regRole">Tipo de cuenta *</label>
                        <select class="form-select form-select-sm" id="regRole">
                          <option value="cliente" selected>Cliente (Busco alquilar salón)</option>
                          <option value="propietario">Propietario (Ofrezco mi salón)</option>
                        </select>
                      </div>
                      <div class="col-12 d-none" id="regOwnerFields">
                        <label class="form-label small fw-bold" for="regBusinessName">Nombre Comercial / Empresa del Propietario</label>
                        <input type="text" class="form-control form-control-sm" id="regBusinessName" placeholder="Ej. Eventos Reales S.R.L." />
                      </div>
                      <div class="col-md-6">
                        <label class="form-label small fw-bold" for="regPassword">Contraseña *</label>
                        <div class="input-group input-group-sm">
                          <input type="password" class="form-control" id="regPassword" required placeholder="Mín. 6 caracteres" />
                          <button class="btn btn-outline-secondary btn-toggle-pass" type="button" data-target="regPassword">
                            <i class="bi bi-eye"></i>
                          </button>
                        </div>
                      </div>
                      <div class="col-md-6">
                        <label class="form-label small fw-bold" for="regConfirmPassword">Confirmar Contraseña *</label>
                        <input type="password" class="form-control form-control-sm" id="regConfirmPassword" required placeholder="Repite tu contraseña" />
                      </div>
                    </div>
                    <button type="submit" class="btn btn-altus-gold w-100 mt-3 py-2">
                      <i class="bi bi-person-plus-fill me-1"></i>Crear Cuenta Ahora
                    </button>
                  </form>
                </div>

                <!-- PESTAÑA RECUPERAR CONTRASEÑA -->
                <div class="tab-pane fade" id="pane-recover" role="tabpanel">
                  <form id="formRecoverPassword" novalidate>
                    <p class="small text-muted">
                      Ingresa tu correo registrado y define tu nueva contraseña local.
                    </p>
                    <div class="mb-3">
                      <label class="form-label small fw-bold" for="recoverEmail">Correo electrónico *</label>
                      <input type="email" class="form-control" id="recoverEmail" required placeholder="cliente@illimanieventos.bo" />
                    </div>
                    <div class="mb-3">
                      <label class="form-label small fw-bold" for="recoverNewPass">Nueva contraseña *</label>
                      <input type="password" class="form-control" id="recoverNewPass" required placeholder="Mínimo 6 caracteres" />
                    </div>
                    <button type="submit" class="btn btn-altus-primary w-100">
                      <i class="bi bi-key-fill me-1"></i>Restablecer Contraseña
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 2. MODAL DE PERFIL DE USUARIO -->
    <div class="modal fade" id="altusProfileModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 rounded-4 shadow">
          <div class="modal-header border-bottom-0 pb-0">
            <h5 class="modal-title fw-bold">Mi Perfil de Usuario</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
          </div>
          <div class="modal-body">
            <form id="formUpdateProfile">
              <div class="mb-3">
                <label class="form-label small fw-bold">Nombre completo</label>
                <input type="text" class="form-control" id="profFullName" value="${escapeHtml(user?.fullName || '')}" required />
              </div>
              <div class="row g-2 mb-3">
                <div class="col-6">
                  <label class="form-label small fw-bold">Teléfono / WhatsApp</label>
                  <input type="text" class="form-control" id="profPhone" value="${escapeHtml(user?.phone || '')}" required />
                </div>
                <div class="col-6">
                  <label class="form-label small fw-bold">Ciudad base</label>
                  <select class="form-select" id="profCity">
                    <option value="La Paz" ${user?.city === 'La Paz' ? 'selected' : ''}>La Paz</option>
                    <option value="El Alto" ${user?.city === 'El Alto' ? 'selected' : ''}>El Alto</option>
                  </select>
                </div>
              </div>
              ${
                user?.ownerId
                  ? `
                <div class="mb-3">
                  <label class="form-label small fw-bold">Razón Social / Nombre Comercial</label>
                  <input type="text" class="form-control" id="profBusinessName" value="${escapeHtml(
                    user?.businessName || ''
                  )}" />
                </div>
                <div class="mb-3">
                  <label class="form-label small fw-bold">Dirección de Oficina</label>
                  <input type="text" class="form-control" id="profOfficeAddress" value="${escapeHtml(
                    user?.officeAddress || ''
                  )}" />
                </div>
              `
                  : ''
              }
              <button type="submit" class="btn btn-altus-primary w-100">Guardar Cambios</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;
}
