const CACHE = 'cyberlux-v1';
const BASE = self.registration.scope;
const ARCHIVOS = [
  '', 'index.html', 'catalogo.html', 'producto.html',
  'carrito.html', 'contacto.html', '404.html',
  'css/variables.css', 'css/base.css', 'css/components.css', 'css/pages.css',
  'js/main.js', 'js/inicio.js', 'js/catalogo.js', 'js/producto.js',
  'js/carrito.js', 'js/contacto.js',
  'data/productos.json',
  'img/p1.svg', 'img/p2.svg', 'img/p3.svg', 'img/p4.svg',
  'img/p5.svg', 'img/p6.svg', 'img/p7.svg', 'img/p8.svg',
  'icons/icon-192.png', 'icons/icon-512.png'
].map(f => new URL(f, BASE).href);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(res => res || fetch(e.request))
  );
});