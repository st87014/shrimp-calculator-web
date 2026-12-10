// Retire the former public site's service worker and its scoped offline cache.
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const prefix = `shrimp-pwa:${self.registration.scope}:`;
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix))
      .map(name => caches.delete(name)));
    await self.registration.unregister();
  })());
});
