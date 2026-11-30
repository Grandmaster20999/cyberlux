# CyberLUX — Catálogo de Iluminación y Decoración

Sitio web multipágina de catálogo de iluminación arquitectónica y decoración para el hogar con tema azul vibrante y tono oscuro amigable a la vista, además de modo claro intercambiable.

## Estructura del proyecto

```
├── 404.html
├── carrito.html
├── catalogo.html
├── contacto.html
├── index.html
├── producto.html
├── README.md
├── css
│   ├── base.css
│   ├── components.css
│   ├── pages.css
│   └── variables.css
├── data
│   └── productos.json
├── img
│   ├── p1.svg
│   ├── p2.svg
│   ├── p3.svg
│   ├── p4.svg
│   ├── p5.svg
│   ├── p6.svg
│   ├── p7.svg
│   └── p8.svg
└── js
    ├── carrito.js
    ├── catalogo.js
    ├── contacto.js
    ├── inicio.js
    ├── main.js
    └── producto.js
```

## Funcionalidades principales

- **Arquitectura multipágina**: Inicio (`index.html`), Catálogo (`catalogo.html`), Ficha de producto (`producto.html`), Carrito y Favoritos (`carrito.html`), Contacto (`contacto.html`) y página `404.html`.
- **Filtros dinámicos en catálogo**: Búsqueda en tiempo real, filtros por categoría, rango máximo de precio, disponibilidad en stock, filtro de favoritos y ordenamiento.
- **Carrito y Favoritos persistentes**: Almacenamiento en `localStorage`, control de cantidades, selección de acabados, código promocional (`CYBERLUX10`) y resumen de pedido con confirmación.
- **Modo oscuro y modo claro**: Tema oscuro azulado suave de baja fatiga visual por defecto con acentos azul eléctrico y ámbar cálido, con cambio instantáneo a modo claro.
- **Formulario de contacto validado**: Validación en tiempo real y al enviar (nombre, correo, motivo, longitud de mensaje, política de privacidad) con anuncios accesibles.
