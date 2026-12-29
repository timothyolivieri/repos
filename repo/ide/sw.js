self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));
self.addEventListener('fetch', (event) => {
  console.log(5, 'sw.js', {event});
  // destination is '' for fetch() and XHR
  if (event.request.destination !== '') return;

  event.respondWith((async () => {
    const client = await clients.get(event.clientId);
    if (!client || !new URL(client.url).pathname.startsWith('/')) {
      return fetch(event.request);
    }
    var referrer = event.request.referrer;
    if(referrer) {
      var url = new URL(referrer);
      console.log(17, {url});
    }
    const headers = new Headers(event.request.headers);
    headers.set('X-From-Parent', 'yes');
    return fetch(new Request(event.request, { headers }));
  })());
});