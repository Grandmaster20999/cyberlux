const STORAGE_KEYS = {
  theme: "boreal_theme",
  cart: "boreal_cart",
  favorites: "boreal_favorites",
};

let cachedProducts = null;
let toastTimer = null;

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatPrice(value) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(value) || 0);
}

export async function fetchProducts() {
  if (cachedProducts) {
    return cachedProducts;
  }
  const response = await fetch("data/productos.json");
  if (!response.ok) {
    throw new Error("No se pudo cargar el catálogo de productos.");
  }
  cachedProducts = await response.json();
  return cachedProducts;
}

/* ==========================================================================
   Theme Management (Gemini Dark Default + Light Mode)
   ========================================================================== */
export function getTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function applyTheme(theme) {
  const normalized = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = normalized;
  try {
    localStorage.setItem(STORAGE_KEYS.theme, normalized);
  } catch {
    // Storage unavailable
  }

  document.querySelectorAll(".js-theme-toggle").forEach((btn) => {
    const isDark = normalized === "dark";
    btn.setAttribute("aria-pressed", String(isDark));
    btn.innerHTML = isDark
      ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg><span>Modo claro</span>`
      : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><span>Modo oscuro</span>`;
  });
}

export function toggleTheme() {
  const next = getTheme() === "dark" ? "light" : "dark";
  applyTheme(next);
  showToast(next === "dark" ? "Modo oscuro activado" : "Modo claro activado");
}

/* ==========================================================================
   Cart State (localStorage)
   ========================================================================== */
export function getCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.cart);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(items));
  } catch {
    // Storage unavailable
  }
  updateHeaderBadges();
}

export function getCartCount() {
  return getCart().reduce((sum, item) => sum + (Number(item.cantidad) || 0), 0);
}

export function addToCart(product, cantidad = 1, acabado = null) {
  if (!product || !product.enStock) {
    showToast("Este producto está disponible solo bajo pedido.");
    return;
  }
  const chosenFinish =
    acabado ||
    (product.acabados && product.acabados[0]
      ? product.acabados[0].nombre
      : "Estándar");
  const cart = getCart();
  const existing = cart.find(
    (item) => item.id === product.id && item.acabado === chosenFinish,
  );
  if (existing) {
    existing.cantidad += cantidad;
  } else {
    cart.push({
      id: product.id,
      acabado: chosenFinish,
      cantidad,
    });
  }
  saveCart(cart);
  showToast(`Añadido al carrito: ${product.nombre}`);
}

export function updateCartQty(id, acabado, delta) {
  const cart = getCart();
  const target = cart.find(
    (item) => item.id === id && item.acabado === acabado,
  );
  if (!target) return;
  target.cantidad += delta;
  const nextCart =
    target.cantidad <= 0
      ? cart.filter((item) => !(item.id === id && item.acabado === acabado))
      : cart;
  saveCart(nextCart);
}

export function removeFromCart(id, acabado) {
  const nextCart = getCart().filter(
    (item) => !(item.id === id && item.acabado === acabado),
  );
  saveCart(nextCart);
}

export function clearCart() {
  saveCart([]);
}

/* ==========================================================================
   Favorites State (localStorage)
   ========================================================================== */
export function getFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.favorites);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFavorites(ids) {
  try {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(ids));
  } catch {
    // Storage unavailable
  }
  updateHeaderBadges();
}

export function isFavorite(id) {
  return getFavorites().includes(id);
}

export function toggleFavorite(id, productName = "") {
  const favs = getFavorites();
  const exists = favs.includes(id);
  const next = exists ? favs.filter((item) => item !== id) : [...favs, id];
  saveFavorites(next);
  showToast(
    exists
      ? `Eliminado de favoritos${productName ? `: ${productName}` : ""}`
      : `Guardado en favoritos${productName ? `: ${productName}` : ""}`,
  );
  return !exists;
}

/* ==========================================================================
   Header Badges, Toast & Product Card Renderer
   ========================================================================== */
export function updateHeaderBadges() {
  const count = getCartCount();
  document.querySelectorAll(".js-cart-count").forEach((el) => {
    el.textContent = String(count);
  });
}

export function showToast(message) {
  let toast = document.getElementById("global-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "global-toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}

export function renderProductCard(product) {
  const favActive = isFavorite(product.id);
  const stockLabel = product.enStock ? "En stock" : "Bajo pedido";
  const detailUrl = `producto.html?id=${encodeURIComponent(product.id)}`;
  const fallbackImg = product.imagenFallback || "img/p1.svg";

  return `
    <article class="product-card" data-product-id="${escapeHtml(product.id)}">
      <div class="product-card__media">
        <a href="${detailUrl}" aria-label="Ver detalles de ${escapeHtml(product.nombre)}">
          <img
            src="${escapeHtml(product.imagen)}"
            alt="${escapeHtml(product.nombre)}"
            loading="lazy"
            referrerpolicy="no-referrer"
            onerror="this.onerror=null;this.src='${escapeHtml(fallbackImg)}';"
          />
        </a>
        <button
          type="button"
          class="product-card__fav js-fav-btn ${favActive ? "is-active" : ""}"
          data-id="${escapeHtml(product.id)}"
          aria-pressed="${favActive}"
          aria-label="${favActive ? "Quitar de favoritos" : "Guardar en favoritos"}"
          title="${favActive ? "Quitar de favoritos" : "Guardar en favoritos"}"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="${favActive ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
      </div>
      <div class="product-card__body">
        <div class="meta-line">
          <span>${escapeHtml(product.categoria)}</span>
          <span aria-hidden="true">·</span>
          <span class="tabular-nums">${escapeHtml(product.sku)}</span>
          <span aria-hidden="true">·</span>
          <span>${stockLabel}</span>
        </div>
        <h3 class="product-card__title">
          <a href="${detailUrl}">${escapeHtml(product.nombre)}</a>
        </h3>
        <p class="product-card__desc">${escapeHtml(product.descripcionCorta)}</p>
        <div class="product-card__footer">
          <span class="product-card__price">${formatPrice(product.precio)}</span>
          <button
            type="button"
            class="btn btn-secondary btn-sm js-add-cart"
            data-id="${escapeHtml(product.id)}"
            ${product.enStock ? "" : "disabled"}
          >
            ${product.enStock ? "Añadir" : "Agotado"}
          </button>
        </div>
      </div>
    </article>
  `;
}

export function bindProductCardActions(
  container,
  products,
  onFavoritesChange = null,
) {
  if (!container) return;
  container.addEventListener("click", (event) => {
    const addBtn = event.target.closest(".js-add-cart");
    if (addBtn) {
      const id = addBtn.dataset.id;
      const product = products.find((p) => p.id === id);
      if (product) addToCart(product, 1);
      return;
    }

    const favBtn = event.target.closest(".js-fav-btn");
    if (favBtn) {
      const id = favBtn.dataset.id;
      const product = products.find((p) => p.id === id);
      const active = toggleFavorite(id, product ? product.nombre : "");
      favBtn.classList.toggle("is-active", active);
      favBtn.setAttribute("aria-pressed", String(active));
      favBtn.setAttribute(
        "aria-label",
        active ? "Quitar de favoritos" : "Guardar en favoritos",
      );
      const svg = favBtn.querySelector("svg");
      if (svg) svg.setAttribute("fill", active ? "currentColor" : "none");
      if (typeof onFavoritesChange === "function") {
        onFavoritesChange(id, active);
      }
    }
  });
}

/* ==========================================================================
   Global Shell Initialization
   ========================================================================== */
export function initShell() {
  applyTheme(getTheme());
  updateHeaderBadges();

  document.querySelectorAll(".js-theme-toggle").forEach((btn) => {
    btn.addEventListener("click", toggleTheme);
  });

  const menuBtn = document.getElementById("mobile-menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const isOpen = drawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        drawer.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
  }
  if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('SW registrado:', reg.scope))
      .catch(err => console.error('Error al registrar SW:', err));
  });
}
}
