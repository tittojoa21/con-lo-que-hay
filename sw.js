// Guarda la página para usarla sin internet. Con conexión, siempre muestra la última versión.
const CACHE = 'con-lo-que-hay';
const BASE = ['/', '/css/estilos.css', '/js/app.js', '/js/datos.js', '/js/dibujos.js', '/js/textos.js', '/js/compras.js',
  '/fonts/sansita-800.woff2', '/fonts/asap.woff2', '/favicon.svg', '/manifest.webmanifest', '/img/icono-192.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/_vercel')) return;
  const clave = url.pathname; // sin parámetros
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const guardado = await cache.match(clave);
    if (guardado && clave.startsWith('/fonts/')) return guardado;
    const red = fetch(e.request).then(r => { if (r.ok && r.type === 'basic' && !r.redirected) cache.put(clave, r.clone()); return r; });
    if (!guardado) return red.catch(() => e.request.mode === 'navigate' ? cache.match('/') : Response.error());
    red.catch(() => {});
    const espera = new Promise(f => setTimeout(f, 3000, guardado)); // con mala señal no se queda esperando
    return Promise.race([red, espera]).catch(() => guardado);
  })());
});
