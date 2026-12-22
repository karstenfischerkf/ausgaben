// Kleiner Service Worker: macht die App installierbar und lädt die Oberfläche
// auch bei schlechtem Netz. Daten (Google Apps Script) werden NIE zwischengespeichert.
const CACHE = 'ausgaben-v3';
const DATEIEN = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Server-Anfragen nicht anfassen
  // Erst Netz (immer aktuelle Version), bei Ausfall die gespeicherte Kopie
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }) // immer beim Server nachfragen, ob es eine neue Version gibt
      .then(antwort => {
        const kopie = antwort.clone();
        caches.open(CACHE).then(c => c.put(e.request, kopie));
        return antwort;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
