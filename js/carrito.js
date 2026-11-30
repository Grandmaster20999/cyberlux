import {
  addToCart,
  bindProductCardActions,
  clearCart,
  escapeHtml,
  fetchProducts,
  formatPrice,
  getCart,
  getFavorites,
  initShell,
  removeFromCart,
  renderProductCard,
  showToast,
  updateCartQty,
} from "./main.js";

let allProducts = [];
let promoDiscountRate = 0;
let promoCodeApplied = "";

function renderCartView() {
  const cartContainer = document.getElementById("cart-content");
  const favContainer = document.getElementById("favorites-grid");
  const favCountEl = document.getElementById("favorites-count");

  const cartItems = getCart()
    .map((entry) => {
      const product = allProducts.find((p) => p.id === entry.id);
      return product ? { ...entry, product } : null;
    })
    .filter(Boolean);

  if (cartContainer) {
    if (cartItems.length === 0) {
      cartContainer.innerHTML = `
        <div class="empty-state">
          <h2 class="empty-state__title">Tu carrito está vacío</h2>
          <p class="empty-state__desc">
            Explora el catálogo para añadir lámparas, apliques o piezas decorativas para tu hogar.
          </p>
          <a href="catalogo.html" class="btn btn-primary">Ir al catálogo</a>
        </div>
      `;
    } else {
      const subtotal = cartItems.reduce(
        (sum, item) => sum + item.product.precio * item.cantidad,
        0
      );
      const shipping = subtotal >= 300 ? 0 : 18;
      const discount = subtotal * promoDiscountRate;
      const total = Math.max(0, subtotal - discount + shipping);

      const listHtml = cartItems
        .map(
          (item) => `
          <article class="cart-item">
            <a href="producto.html?id=${encodeURIComponent(item.product.id)}" class="cart-item__thumb">
              <img
                src="${escapeHtml(item.product.imagen)}"
                alt="${escapeHtml(item.product.nombre)}"
                referrerpolicy="no-referrer"
                onerror="this.onerror=null;this.src='${escapeHtml(item.product.imagenFallback || "/img/p1.svg")}';"
              />
            </a>
            <div class="cart-item__info">
              <div class="meta-line">
                <span>${escapeHtml(item.product.categoria)}</span>
                <span aria-hidden="true">·</span>
                <span>Acabado: ${escapeHtml(item.acabado)}</span>
              </div>
              <a href="producto.html?id=${encodeURIComponent(item.product.id)}" class="cart-item__title">
                ${escapeHtml(item.product.nombre)}
              </a>
              <span class="tabular-nums" style="font-size: 0.875rem; color: var(--text-secondary);">
                ${formatPrice(item.product.precio)} c/u
              </span>
            </div>
            <div class="cart-item__actions">
              <span class="product-card__price">${formatPrice(item.product.precio * item.cantidad)}</span>
              <div style="display: flex; align-items: center; gap: 8px;">
                <div class="qty-stepper">
                  <button
                    type="button"
                    class="js-cart-dec"
                    data-id="${escapeHtml(item.id)}"
                    data-acabado="${escapeHtml(item.acabado)}"
                    aria-label="Disminuir cantidad"
                  >−</button>
                  <span>${item.cantidad}</span>
                  <button
                    type="button"
                    class="js-cart-inc"
                    data-id="${escapeHtml(item.id)}"
                    data-acabado="${escapeHtml(item.acabado)}"
                    aria-label="Aumentar cantidad"
                  >+</button>
                </div>
                <button
                  type="button"
                  class="btn btn-ghost btn-sm js-cart-remove"
                  data-id="${escapeHtml(item.id)}"
                  data-acabado="${escapeHtml(item.acabado)}"
                >
                  Quitar
                </button>
              </div>
            </div>
          </article>
        `
        )
        .join("");

      cartContainer.innerHTML = `
        <div class="cart-layout">
          <div class="cart-list">${listHtml}</div>
          <aside class="cart-summary" aria-label="Resumen del pedido">
            <h2 style="font-size: 1.25rem;">Resumen del pedido</h2>
            <div class="summary-row">
              <span>Subtotal</span>
              <span class="tabular-nums">${formatPrice(subtotal)}</span>
            </div>
            <div class="summary-row">
              <span>Envío asegurado</span>
              <span class="tabular-nums">${shipping === 0 ? "Gratuito" : formatPrice(shipping)}</span>
            </div>
            ${
              discount > 0
                ? `<div class="summary-row status-label--ok">
                    <span>Descuento (${escapeHtml(promoCodeApplied)})</span>
                    <span class="tabular-nums">-${formatPrice(discount)}</span>
                  </div>`
                : ""
            }
            <p class="field-hint">
              ${
                shipping === 0
                  ? "Tu pedido califica para envío gratuito en 48 h."
                  : `Te faltan ${formatPrice(300 - subtotal)} para obtener envío gratuito.`
              }
            </p>

            <form id="promo-form" class="promo-row" novalidate>
              <label for="promo-input" class="sr-only">Código promocional</label>
              <input
                id="promo-input"
                type="text"
                class="field-input"
                placeholder="Código (prueba CYBERLUX10)"
                value="${escapeHtml(promoCodeApplied)}"
              />
              <button type="submit" class="btn btn-secondary">Aplicar</button>
            </form>

            <div class="summary-row summary-row--total">
              <span>Total</span>
              <span class="tabular-nums">${formatPrice(total)}</span>
            </div>

            <form id="checkout-form" class="contact-form" novalidate>
              <div class="field-group">
                <label class="field-label" for="checkout-name">Nombre para el envío</label>
                <input id="checkout-name" type="text" class="field-input" placeholder="Elena Morales" required />
                <span class="field-error" id="err-checkout-name"></span>
              </div>
              <div class="field-group">
                <label class="field-label" for="checkout-email">Correo de confirmación</label>
                <input id="checkout-email" type="email" class="field-input" placeholder="elena@cyberlux.es" required />
                <span class="field-error" id="err-checkout-email"></span>
              </div>
              <button type="submit" class="btn btn-primary">Confirmar pedido</button>
            </form>
          </aside>
        </div>
      `;

      // Bind stepper & remove actions
      cartContainer.querySelectorAll(".js-cart-inc").forEach((btn) => {
        btn.addEventListener("click", () => {
          updateCartQty(btn.dataset.id, btn.dataset.acabado, 1);
          renderCartView();
        });
      });

      cartContainer.querySelectorAll(".js-cart-dec").forEach((btn) => {
        btn.addEventListener("click", () => {
          updateCartQty(btn.dataset.id, btn.dataset.acabado, -1);
          renderCartView();
        });
      });

      cartContainer.querySelectorAll(".js-cart-remove").forEach((btn) => {
        btn.addEventListener("click", () => {
          removeFromCart(btn.dataset.id, btn.dataset.acabado);
          showToast("Producto eliminado del carrito");
          renderCartView();
        });
      });

      // Promo code form
      document.getElementById("promo-form")?.addEventListener("submit", (event) => {
        event.preventDefault();
        const code = (document.getElementById("promo-input")?.value || "").trim().toUpperCase();
        if (code === "CYBERLUX10" || code === "BOREAL10") {
          promoDiscountRate = 0.1;
          promoCodeApplied = code;
          showToast(`Código ${code} aplicado (10% de descuento)`);
          renderCartView();
        } else if (!code) {
          promoDiscountRate = 0;
          promoCodeApplied = "";
          renderCartView();
        } else {
          showToast("Código no válido. Usa CYBERLUX10 para 10% de descuento.");
        }
      });

      // Checkout submit with validation
      document.getElementById("checkout-form")?.addEventListener("submit", (event) => {
        event.preventDefault();
        const nameInput = document.getElementById("checkout-name");
        const emailInput = document.getElementById("checkout-email");
        const errName = document.getElementById("err-checkout-name");
        const errEmail = document.getElementById("err-checkout-email");

        const nameVal = (nameInput?.value || "").trim();
        const emailVal = (emailInput?.value || "").trim();
        let valid = true;

        if (nameVal.length < 3) {
          if (errName) errName.textContent = "Introduce un nombre de al menos 3 caracteres.";
          nameInput?.setAttribute("aria-invalid", "true");
          valid = false;
        } else {
          if (errName) errName.textContent = "";
          nameInput?.removeAttribute("aria-invalid");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
          if (errEmail) errEmail.textContent = "Introduce un correo electrónico válido.";
          emailInput?.setAttribute("aria-invalid", "true");
          valid = false;
        } else {
          if (errEmail) errEmail.textContent = "";
          emailInput?.removeAttribute("aria-invalid");
        }

        if (!valid) return;

        const orderNumber = `CLX-${Math.floor(1000 + Math.random() * 9000)}`;
        clearCart();
        promoDiscountRate = 0;
        promoCodeApplied = "";

        cartContainer.innerHTML = `
          <div class="receipt-box" role="status">
            <div class="status-label status-label--ok">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <span>Pedido confirmado</span>
            </div>
            <h2 style="font-size: 1.5rem;">Pedido #${orderNumber} registrado</h2>
            <p style="color: var(--text-secondary);">
              Gracias, <strong>${escapeHtml(nameVal)}</strong>. Hemos enviado el resumen del pedido por
              <strong>${formatPrice(total)}</strong> a <strong>${escapeHtml(emailVal)}</strong>.
            </p>
            <div class="hero__actions">
              <a href="catalogo.html" class="btn btn-primary">Seguir explorando</a>
              <a href="index.html" class="btn btn-secondary">Volver al inicio</a>
            </div>
          </div>
        `;
        showToast(`Pedido #${orderNumber} confirmado`);
      });
    }
  }

  // Render Favorites Section
  if (favContainer) {
    const favIds = getFavorites();
    const favProducts = allProducts.filter((p) => favIds.includes(p.id));
    if (favCountEl) {
      favCountEl.textContent = `${favProducts.length} guardados`;
    }
    if (favProducts.length === 0) {
      favContainer.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3 class="empty-state__title">Aún no tienes favoritos guardados</h3>
          <p class="empty-state__desc">
            Pulsa el icono de corazón en cualquier producto del catálogo para guardarlo aquí.
          </p>
          <a href="catalogo.html" class="btn btn-secondary">Explorar productos</a>
        </div>
      `;
    } else {
      favContainer.innerHTML = favProducts.map(renderProductCard).join("");
      bindProductCardActions(favContainer, allProducts, () => {
        renderCartView();
      });
      // Re-sync cart when adding from favorites
      favContainer.querySelectorAll(".js-add-cart").forEach((btn) => {
        btn.addEventListener("click", () => {
          setTimeout(renderCartView, 0);
        });
      });
    }
  }
}

async function initCartPage() {
  initShell();
  try {
    allProducts = await fetchProducts();
    renderCartView();
  } catch (error) {
    const cartContainer = document.getElementById("cart-content");
    if (cartContainer) {
      cartContainer.innerHTML = `
        <div class="empty-state">
          <h2 class="empty-state__title">No pudimos cargar tu carrito</h2>
          <p class="empty-state__desc">${error.message}</p>
        </div>
      `;
    }
  }
}

document.addEventListener("DOMContentLoaded", initCartPage);
