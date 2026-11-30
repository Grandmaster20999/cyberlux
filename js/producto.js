import {
  addToCart,
  bindProductCardActions,
  escapeHtml,
  fetchProducts,
  formatPrice,
  initShell,
  isFavorite,
  renderProductCard,
  toggleFavorite,
} from "./main.js";

async function initProductDetail() {
  initShell();
  const container = document.getElementById("pdp-container");
  const relatedGrid = document.getElementById("related-grid");
  const breadcrumbName = document.getElementById("breadcrumb-product");
  const breadcrumbCat = document.getElementById("breadcrumb-category");

  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id") || "p1";

  try {
    const products = await fetchProducts();
    const product = products.find((item) => item.id === productId);

    if (!product) {
      if (container) {
        container.innerHTML = `
          <div class="empty-state">
            <h1 class="empty-state__title">Producto no encontrado</h1>
            <p class="empty-state__desc">
              La referencia solicitada no existe o fue retirada de la colección actual.
            </p>
            <div class="hero__actions">
              <a href="catalogo.html" class="btn btn-primary">Volver al catálogo</a>
              <a href="404.html" class="btn btn-secondary">Ver página 404</a>
            </div>
          </div>
        `;
      }
      return;
    }

    document.title = `${product.nombre} — CyberLUX`;
    if (breadcrumbName) breadcrumbName.textContent = product.nombre;
    if (breadcrumbCat) {
      breadcrumbCat.textContent = product.categoria;
      breadcrumbCat.setAttribute(
        "href",
        `catalogo.html?categoria=${encodeURIComponent(product.categoria)}`
      );
    }

    let selectedFinish = product.acabados[0]?.nombre || "Estándar";
    let quantity = 1;
    let favActive = isFavorite(product.id);

    const specsRows = Object.entries(product.especificaciones || {})
      .map(
        ([key, val]) => `
        <tr>
          <th scope="row">${escapeHtml(key)}</th>
          <td>${escapeHtml(val)}</td>
        </tr>`
      )
      .join("");

    const finishButtons = (product.acabados || [])
      .map(
        (acabado, idx) => `
        <button
          type="button"
          class="swatch-btn js-swatch ${idx === 0 ? "is-active" : ""}"
          data-finish="${escapeHtml(acabado.nombre)}"
          aria-pressed="${idx === 0}"
        >
          <span class="swatch-dot" style="background-color: ${escapeHtml(acabado.hex)};"></span>
          <span>${escapeHtml(acabado.nombre)}</span>
        </button>`
      )
      .join("");

    container.innerHTML = `
      <div class="pdp-grid">
        <div class="pdp-gallery">
          <div class="pdp-gallery__frame">
            <img
              src="${escapeHtml(product.imagen)}"
              alt="${escapeHtml(product.nombre)}"
              referrerpolicy="no-referrer"
              onerror="this.onerror=null;this.src='${escapeHtml(product.imagenFallback || "/img/p1.svg")}';"
            />
          </div>
        </div>

        <div class="pdp-module">
          <div class="meta-line">
            <span>${escapeHtml(product.categoria)}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular-nums">${escapeHtml(product.sku)}</span>
            ${product.etiqueta ? `<span aria-hidden="true">·</span><span>${escapeHtml(product.etiqueta)}</span>` : ""}
          </div>

          <h1 class="pdp-title">${escapeHtml(product.nombre)}</h1>
          <div class="pdp-price">${formatPrice(product.precio)}</div>

          <div class="status-label ${product.enStock ? "status-label--ok" : "status-label--warn"}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              ${product.enStock
                ? '<polyline points="20 6 9 17 4 12"/>'
                : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'}
            </svg>
            <span>${product.enStock ? "Disponible en inventario · Envío en 48 h" : "Disponible bajo pedido (10–14 días)"}</span>
          </div>

          <p class="pdp-desc">${escapeHtml(product.descripcionLarga)}</p>

          <div class="field-group">
            <span class="field-label">Acabado: <strong id="selected-finish-label">${escapeHtml(selectedFinish)}</strong></span>
            <div class="swatch-row">${finishButtons}</div>
          </div>

          <div class="pdp-buy-row">
            <div class="qty-stepper" aria-label="Cantidad">
              <button type="button" id="qty-minus" aria-label="Reducir cantidad">−</button>
              <span id="qty-value">1</span>
              <button type="button" id="qty-plus" aria-label="Aumentar cantidad">+</button>
            </div>

            <button
              type="button"
              id="pdp-add-btn"
              class="btn btn-primary"
              ${product.enStock ? "" : "disabled"}
            >
              ${product.enStock ? "Añadir al carrito" : "Agotado temporalmente"}
            </button>

            <button
              type="button"
              id="pdp-fav-btn"
              class="btn btn-secondary"
              aria-pressed="${favActive}"
            >
              ${favActive ? "En favoritos" : "Guardar en favoritos"}
            </button>
          </div>

          <div>
            <h2 style="font-size: 1.0625rem; margin-bottom: 8px;">Especificaciones técnicas</h2>
            <table class="specs-table">
              <tbody>${specsRows}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    // Wire finish swatches
    container.querySelectorAll(".js-swatch").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedFinish = btn.dataset.finish || selectedFinish;
        const label = document.getElementById("selected-finish-label");
        if (label) label.textContent = selectedFinish;
        container.querySelectorAll(".js-swatch").forEach((other) => {
          const active = other === btn;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", String(active));
        });
      });
    });

    // Wire quantity stepper
    const qtyEl = document.getElementById("qty-value");
    document.getElementById("qty-minus")?.addEventListener("click", () => {
      if (quantity > 1) {
        quantity -= 1;
        if (qtyEl) qtyEl.textContent = String(quantity);
      }
    });
    document.getElementById("qty-plus")?.addEventListener("click", () => {
      if (quantity < 10) {
        quantity += 1;
        if (qtyEl) qtyEl.textContent = String(quantity);
      }
    });

    // Wire add to cart & favorite
    document.getElementById("pdp-add-btn")?.addEventListener("click", () => {
      addToCart(product, quantity, selectedFinish);
    });

    const favBtn = document.getElementById("pdp-fav-btn");
    favBtn?.addEventListener("click", () => {
      favActive = toggleFavorite(product.id, product.nombre);
      favBtn.setAttribute("aria-pressed", String(favActive));
      favBtn.textContent = favActive ? "En favoritos" : "Guardar en favoritos";
    });

    // Related products
    if (relatedGrid) {
      const related = products
        .filter((item) => item.id !== product.id)
        .sort((a, b) => Number(b.categoria === product.categoria) - Number(a.categoria === product.categoria))
        .slice(0, 3);
      relatedGrid.innerHTML = related.map(renderProductCard).join("");
      bindProductCardActions(relatedGrid, products);
    }
  } catch (error) {
    if (container) {
      container.innerHTML = `
        <div class="empty-state">
          <h1 class="empty-state__title">No se pudo cargar el producto</h1>
          <p class="empty-state__desc">${error.message}</p>
        </div>
      `;
    }
  }
}

document.addEventListener("DOMContentLoaded", initProductDetail);
