const prefix = `shrimp-pwa:${self.registration.scope}:`;
const cacheName = prefix + 'v1-18-angle-rationale';
const urls = ["index.html", "manifest.webmanifest", "icon-192-any.png", "icon-512-any.png", "icon-512-maskable.png"].map(asset => new URL(asset, self.registration.scope).href);
const app = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', event => {
  const requests = urls.map(url => new Request(url, {cache: 'reload', redirect: 'error'}));
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(requests)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const entry = request.mode === 'navigate' &&
    (url.href === self.registration.scope || url.href === app);
  if (!entry && !urls.includes(url.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      return await fetch(request);
    } catch {
      return (await cache.match(entry ? app : request)) ?? Response.error();
    }
  })());
});
