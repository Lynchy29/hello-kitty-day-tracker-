self.addEventListener('install', event => {
  event.waitUntil(
    caches.open('kitty-cache').then(cache => {
      return cache.addAll([
        '/',
        '/index.html',
        '/css/style.css',
        '/js/app.js'
      ]);
    })
  );
});