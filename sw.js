// Sube el número en cada cambio de archivos.
const CACHE = 'pepe-v2';
const ARCHIVOS = ['./', 'index.html', 'config.js', 'libro.js', 'nube.js', 'manifest.webmanifest', 'fonts/fredoka.woff2', 'fonts/nunito.woff2', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pepe-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Primero la red, para recibir cambios; sin internet, la copia guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
