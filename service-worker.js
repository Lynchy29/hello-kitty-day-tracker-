/* De cacheversie verandert wanneer oude bestanden vervangen moeten worden. */
const CACHE_NAME = 'kitty-health-v1';

/* Alle kernbestanden worden tijdens installatie lokaal opgeslagen. */
const APP_SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './languages/nl.json',
  './languages/en.json',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', event => {
  const absoluteFiles = APP_SHELL.map(file => new URL(file, self.registration.scope).href);

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(absoluteFiles))
      .then(() => self.skipWaiting())
  );
});

/* Oude cacheversies worden verwijderd zodat verouderde code niet blijft hangen. */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(cacheNames => Promise.all(
        cacheNames
          .filter(cacheName => cacheName !== CACHE_NAME)
          .map(cacheName => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

/*
 * Cache-first maakt de app snel en offline bruikbaar.
 * Nieuwe bezochte GET-bestanden worden ook automatisch bewaard.
 */
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) return cachedResponse;

      return fetch(event.request)
        .then(networkResponse => {
          if (networkResponse.ok) {
            const responseCopy = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseCopy));
          }
          return networkResponse;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match(new URL('./index.html', self.registration.scope).href);
          }
          return Response.error();
        });
    })
  );
});
