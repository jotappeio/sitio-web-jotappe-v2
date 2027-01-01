const page = new URL(self.registration.scope).pathname;
const cacheName = 'atacama-v84-lang-' + page;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.add(new Request(page, {cache:'reload'}))));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.mode !== 'navigate' || event.request.method !== 'GET' ||
      url.origin !== location.origin || url.pathname !== page || url.search) return;
  event.respondWith(fetch(event.request).catch(async () => (await caches.open(cacheName)).match(page)));
});
