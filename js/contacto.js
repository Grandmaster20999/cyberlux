import { escapeHtml, fetchProducts, initShell, showToast } from "./main.js";

const validators = {
  nombre(val) {
    const clean = val.trim();
    if (clean.length < 3) return "Introduce tu nombre completo (mínimo 3 caracteres).";
    if (/^\d+$/.test(clean)) return "El nombre no puede contener solo números.";
    return "";
  },
  correo(val) {
    const clean = val.trim();
    if (!clean) return "El correo electrónico es obligatorio.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      return "Introduce un formato de correo válido (ejemplo@dominio.com).";
    }
    return "";
  },
  motivo(val) {
    if (!val) return "Selecciona un motivo de consulta.";
    return "";
  },
  mensaje(val) {
    const clean = val.trim();
    if (clean.length < 20) return "Cuéntanos más detalles (mínimo 20 caracteres).";
    if (clean.length > 500) return "El mensaje no puede superar los 500 caracteres.";
    return "";
  },
  privacidad(checked) {
    if (!checked) return "Debes aceptar el aviso de privacidad para enviar la consulta.";
    return "";
  },
};

function setFieldError(inputEl, errorEl, message) {
  if (errorEl) errorEl.textContent = message;
  if (inputEl) {
    if (message) {
      inputEl.setAttribute("aria-invalid", "true");
    } else {
      inputEl.removeAttribute("aria-invalid");
    }
  }
}

async function initContactPage() {
  initShell();

  // Populate product interest select
  const productSelect = document.getElementById("contact-product");
  if (productSelect) {
    try {
      const products = await fetchProducts();
      products.forEach((p) => {
        const option = document.createElement("option");
        option.value = p.nombre;
        option.textContent = `${p.nombre} (${p.sku})`;
        productSelect.appendChild(option);
      });
    } catch {
      // Optional field, safe to ignore
    }
  }

  // FAQ accordion behavior
  document.querySelectorAll(".js-faq-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  // Form validation
  const form = document.getElementById("contact-form");
  const formWrapper = document.getElementById("contact-form-wrapper");
  if (!form || !formWrapper) return;

  const nombreInput = document.getElementById("contact-name");
  const correoInput = document.getElementById("contact-email");
  const motivoSelect = document.getElementById("contact-reason");
  const mensajeInput = document.getElementById("contact-message");
  const privacidadInput = document.getElementById("contact-privacy");
  const charCounter = document.getElementById("message-char-count");

  const errNombre = document.getElementById("err-contact-name");
  const errCorreo = document.getElementById("err-contact-email");
  const errMotivo = document.getElementById("err-contact-reason");
  const errMensaje = document.getElementById("err-contact-message");
  const errPrivacidad = document.getElementById("err-contact-privacy");

  // Live character counter & inline validation
  mensajeInput?.addEventListener("input", () => {
    const len = mensajeInput.value.length;
    if (charCounter) {
      charCounter.textContent = `${len} / 500 caracteres`;
    }
    if (errMensaje?.textContent) {
      setFieldError(mensajeInput, errMensaje, validators.mensaje(mensajeInput.value));
    }
  });

  nombreInput?.addEventListener("blur", () => {
    setFieldError(nombreInput, errNombre, validators.nombre(nombreInput.value));
  });

  correoInput?.addEventListener("blur", () => {
    setFieldError(correoInput, errCorreo, validators.correo(correoInput.value));
  });

  motivoSelect?.addEventListener("change", () => {
    setFieldError(motivoSelect, errMotivo, validators.motivo(motivoSelect.value));
  });

  privacidadInput?.addEventListener("change", () => {
    setFieldError(privacidadInput, errPrivacidad, validators.privacidad(privacidadInput.checked));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const msgNombre = validators.nombre(nombreInput?.value || "");
    const msgCorreo = validators.correo(correoInput?.value || "");
    const msgMotivo = validators.motivo(motivoSelect?.value || "");
    const msgMensaje = validators.mensaje(mensajeInput?.value || "");
    const msgPrivacidad = validators.privacidad(Boolean(privacidadInput?.checked));

    setFieldError(nombreInput, errNombre, msgNombre);
    setFieldError(correoInput, errCorreo, msgCorreo);
    setFieldError(motivoSelect, errMotivo, msgMotivo);
    setFieldError(mensajeInput, errMensaje, msgMensaje);
    setFieldError(privacidadInput, errPrivacidad, msgPrivacidad);

    const firstInvalid = [
      { msg: msgNombre, el: nombreInput },
      { msg: msgCorreo, el: correoInput },
      { msg: msgMotivo, el: motivoSelect },
      { msg: msgMensaje, el: mensajeInput },
      { msg: msgPrivacidad, el: privacidadInput },
    ].find((entry) => entry.msg !== "");

    if (firstInvalid) {
      firstInvalid.el?.focus();
      showToast("Revisa los campos marcados antes de enviar.");
      return;
    }

    const ticket = `CS-${Math.floor(10000 + Math.random() * 89999)}`;
    const selectedProduct = productSelect?.value || "Ninguno en específico";

    formWrapper.innerHTML = `
      <div class="receipt-box" role="status">
        <div class="status-label status-label--ok">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <span>Consulta enviada correctamente</span>
        </div>
        <h2 style="font-size: 1.5rem;">Referencia #${ticket}</h2>
        <p style="color: var(--text-secondary);">
          Gracias, <strong>${escapeHtml(nombreInput.value.trim())}</strong>. Hemos recibido tu consulta sobre
          <strong>${escapeHtml(motivoSelect.value)}</strong> (producto: ${escapeHtml(selectedProduct)}) y te
          responderemos a <strong>${escapeHtml(correoInput.value.trim())}</strong> en menos de 24 horas hábiles.
        </p>
        <div class="hero__actions">
          <button type="button" class="btn btn-primary" id="new-contact-btn">Enviar otra consulta</button>
          <a href="catalogo.html" class="btn btn-secondary">Volver al catálogo</a>
        </div>
      </div>
    `;

    document.getElementById("new-contact-btn")?.addEventListener("click", () => {
      window.location.reload();
    });
    showToast(`Mensaje enviado · Ticket #${ticket}`);
  });
}

document.addEventListener("DOMContentLoaded", initContactPage);
