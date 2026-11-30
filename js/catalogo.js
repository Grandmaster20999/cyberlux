import {
  bindProductCardActions,
  fetchProducts,
  formatPrice,
  getFavorites,
  initShell,
  renderProductCard,
} from "./main.js";

const state = {
  search: "",
  category: "Todos",
  sort: "featured",
  maxPrice: 400,
  onlyInStock: false,
  onlyFavorites: false,
};

let allProducts = [];

function readQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get("categoria");
  if (cat) state.category = cat;
  if (params.get("favoritos") === "1") state.onlyFavorites = true;
}

function getFilteredProducts() {
  const favIds = new Set(getFavorites());
  const term = state.search.trim().toLowerCase();

  const filtered = allProducts.filter((item) => {
    if (state.category !== "Todos" && item.categoria !== state.category) {
      return false;
    }
    if (item.precio > state.maxPrice) {
      return false;
    }
    if (state.onlyInStock && !item.enStock) {
      return false;
    }
    if (state.onlyFavorites && !favIds.has(item.id)) {
      return false;
    }
    if (term) {
      const haystack = `${item.nombre} ${item.categoria} ${item.sku} ${item.descripcionCorta}`.toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (state.sort === "price-asc") {
    sorted.sort((a, b) => a.precio - b.precio);
  } else if (state.sort === "price-desc") {
    sorted.sort((a, b) => b.precio - a.precio);
  } else if (state.sort === "name-asc") {
    sorted.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  } else {
    sorted.sort((a, b) => Number(b.destacado) - Number(a.destacado));
  }
  return sorted;
}

function syncFilterControls() {
  document.querySelectorAll(".js-cat-tab").forEach((btn) => {
    const active = btn.dataset.category === state.category;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  const searchInput = document.getElementById("filter-search");
  const sortSelect = document.getElementById("filter-sort");
  const priceInput = document.getElementById("filter-price");
  const priceLabel = document.getElementById("filter-price-value");
  const stockCheck = document.getElementById("filter-stock");
  const favCheck = document.getElementById("filter-favorites");

  if (searchInput) searchInput.value = state.search;
  if (sortSelect) sortSelect.value = state.sort;
  if (priceInput) priceInput.value = String(state.maxPrice);
  if (priceLabel) priceLabel.textContent = formatPrice(state.maxPrice);
  if (stockCheck) stockCheck.checked = state.onlyInStock;
  if (favCheck) favCheck.checked = state.onlyFavorites;
}

function renderCatalog() {
  const grid = document.getElementById("catalog-grid");
  const countEl = document.getElementById("catalog-count");
  if (!grid) return;

  const items = getFilteredProducts();
  if (countEl) {
    countEl.textContent = `Mostrando ${items.length} de ${allProducts.length} productos`;
  }

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <h3 class="empty-state__title">Sin resultados con los filtros actuales</h3>
        <p class="empty-state__desc">
          Ajusta el rango de precio, la categoría o limpia la búsqueda para ver todas las piezas disponibles.
        </p>
        <button type="button" class="btn btn-primary" id="empty-reset-btn">
          Restablecer filtros
        </button>
      </div>
    `;
    const emptyReset = document.getElementById("empty-reset-btn");
    if (emptyReset) {
      emptyReset.addEventListener("click", resetFilters);
    }
    return;
  }

  grid.innerHTML = items.map(renderProductCard).join("");
}

function resetFilters() {
  state.search = "";
  state.category = "Todos";
  state.sort = "featured";
  state.maxPrice = 400;
  state.onlyInStock = false;
  state.onlyFavorites = false;
  syncFilterControls();
  renderCatalog();
}

async function initCatalog() {
  initShell();
  readQueryParams();

  const grid = document.getElementById("catalog-grid");
  const searchInput = document.getElementById("filter-search");
  const sortSelect = document.getElementById("filter-sort");
  const priceInput = document.getElementById("filter-price");
  const stockCheck = document.getElementById("filter-stock");
  const favCheck = document.getElementById("filter-favorites");
  const resetBtn = document.getElementById("reset-filters-btn");

  try {
    allProducts = await fetchProducts();
    syncFilterControls();
    renderCatalog();

    bindProductCardActions(grid, allProducts, () => {
      if (state.onlyFavorites) {
        renderCatalog();
      }
    });

    document.querySelectorAll(".js-cat-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.category || "Todos";
        syncFilterControls();
        renderCatalog();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", (event) => {
        state.search = event.target.value;
        renderCatalog();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", (event) => {
        state.sort = event.target.value;
        renderCatalog();
      });
    }

    if (priceInput) {
      priceInput.addEventListener("input", (event) => {
        state.maxPrice = Number(event.target.value);
        syncFilterControls();
        renderCatalog();
      });
    }

    if (stockCheck) {
      stockCheck.addEventListener("change", (event) => {
        state.onlyInStock = event.target.checked;
        renderCatalog();
      });
    }

    if (favCheck) {
      favCheck.addEventListener("change", (event) => {
        state.onlyFavorites = event.target.checked;
        renderCatalog();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", resetFilters);
    }
  } catch (error) {
    if (grid) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3 class="empty-state__title">Error al cargar el catálogo</h3>
          <p class="empty-state__desc">${error.message}</p>
        </div>
      `;
    }
  }
}

document.addEventListener("DOMContentLoaded", initCatalog);
