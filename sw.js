// Service worker – membolehkan "Add to Home Screen" & pastikan sentiasa guna versi terkini.
// Fail apps sendiri (html/js/css/config) sentiasa disemak semula dengan pelayan (tiada cache lama).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).catch(() => fetch(e.request)));
});
