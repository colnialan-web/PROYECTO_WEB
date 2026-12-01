import { escapeHtml, buildFallbackImageSvg } from '../utils/formatters.js';

let currentImages = [];
let currentIndex = 0;

export function openLightbox(images = [], startIndex = 0) {
  if (!Array.isArray(images) || images.length === 0) return;
  currentImages = images;
  currentIndex = Math.max(0, Math.min(startIndex, images.length - 1));
  renderLightboxDom();
}

function renderLightboxDom() {
  let root = document.getElementById('altusLightboxRoot');
  if (!root) {
    root = document.createElement('div');
    root.id = 'altusLightboxRoot';
    document.body.appendChild(root);
  }

  const item = currentImages[currentIndex];
  const fallback = buildFallbackImageSvg(item.caption || 'Fotografía del salón');

  const categoryLabels = {
    portada: 'Fotografía Principal',
    interior: 'Interior del Salón',
    exterior: 'Exterior & Jardines',
    decoracion: 'Montaje & Decoración'
  };

  root.innerHTML = `
    <div class="lightbox-backdrop" role="dialog" aria-modal="true" aria-label="Galería de fotografías ampliada">
      <div class="d-flex justify-content-between align-items-center w-100 mb-3 px-2" style="max-width: 1100px;">
        <div class="text-white">
          <span class="badge bg-warning text-dark me-2">${
            categoryLabels[item.category] || 'Fotografía'
          }</span>
          <span class="small numeric-font text-white-50">${currentIndex + 1} / ${
    currentImages.length
  }</span>
        </div>
        <button type="button" class="btn btn-outline-light rounded-pill px-3 btn-sm" id="btnCloseLightbox">
          <i class="bi bi-x-lg me-1"></i>Cerrar (Esc)
        </button>
      </div>

      <div class="position-relative d-flex align-items-center justify-content-center w-100">
        <button
          type="button"
          class="btn btn-light rounded-circle shadow position-absolute start-0 ms-2 ms-md-4"
          style="width: 46px; height: 46px;"
          id="btnPrevLightbox"
          aria-label="Fotografía anterior"
        >
          <i class="bi bi-chevron-left"></i>
        </button>

        <img
          src="${escapeHtml(item.image_url)}"
          alt="${escapeHtml(item.caption)}"
          class="lightbox-main-img"
          onerror="this.onerror=null;this.src='${fallback}';"
        />

        <button
          type="button"
          class="btn btn-light rounded-circle shadow position-absolute end-0 me-2 me-md-4"
          style="width: 46px; height: 46px;"
          id="btnNextLightbox"
          aria-label="Fotografía siguiente"
        >
          <i class="bi bi-chevron-right"></i>
        </button>
      </div>

      <div class="mt-3 text-center text-white" style="max-width: 720px;">
        <p class="mb-0 fw-semibold">${escapeHtml(item.caption)}</p>
      </div>
    </div>
  `;

  root.querySelector('#btnCloseLightbox').addEventListener('click', closeLightbox);
  root.querySelector('#btnPrevLightbox').addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
    renderLightboxDom();
  });
  root.querySelector('#btnNextLightbox').addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % currentImages.length;
    renderLightboxDom();
  });
  root.querySelector('.lightbox-backdrop').addEventListener('click', (e) => {
    if (e.target.classList.contains('lightbox-backdrop')) {
      closeLightbox();
    }
  });
}

export function closeLightbox() {
  const root = document.getElementById('altusLightboxRoot');
  if (root) {
    root.innerHTML = '';
  }
}

window.addEventListener('keydown', (e) => {
  const root = document.getElementById('altusLightboxRoot');
  if (!root || !root.innerHTML) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') {
    currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
    renderLightboxDom();
  }
  if (e.key === 'ArrowRight') {
    currentIndex = (currentIndex + 1) % currentImages.length;
    renderLightboxDom();
  }
});
