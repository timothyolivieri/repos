// sw.js (served from the same origin)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));

self.addEventListener('fetch', (event) => {
  // destination is '' for fetch() and XHR
  if (event.request.destination !== '') return;

  event.respondWith((async () => {
    const client = await clients.get(event.clientId);
    if (!client || !new URL(client.url).pathname.startsWith('/child/')) {
      return fetch(event.request);
    }
    const headers = new Headers(event.request.headers);
    headers.set('X-From-Parent', 'yes');
    return fetch(new Request(event.request, { headers }));
  })());
});