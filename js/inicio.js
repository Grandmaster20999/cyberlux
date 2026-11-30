import {
  bindProductCardActions,
  fetchProducts,
  initShell,
  renderProductCard,
} from "./main.js";

async function initHome() {
  initShell();
  const grid = document.getElementById("featured-grid");
  if (!grid) return;

  try {
    const products = await fetchProducts();
    const featured = products.filter((item) => item.destacado).slice(0, 4);
    grid.innerHTML = featured.map(renderProductCard).join("");
    bindProductCardActions(grid, products);
  } catch (error) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <h3 class="empty-state__title">No pudimos cargar las piezas destacadas</h3>
        <p class="empty-state__desc">${error.message}</p>
      </div>
    `;
  }
}

document.addEventListener("DOMContentLoaded", initHome);
