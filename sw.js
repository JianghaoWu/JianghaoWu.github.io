// Retire the legacy offline cache so returning readers receive current publications.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await caches.delete('site-cache-v1');
    await self.registration.unregister();
  })());
});
