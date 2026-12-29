// Opens without internet: newest files when online, the saved ones when not.
const C = 'glass-planner-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('glass-planner-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const keep = r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; };
  // pictures and fonts rarely change: show the saved one at once and refresh it behind
  if (/\.(webp|woff2|png|jpg|svg)$/.test(u.pathname)) e.respondWith(caches.match(e.request).then(m => { const n = fetch(e.request).then(keep); if (m) { n.catch(() => {}); return m; } return n; }));
  else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match('./'))));
});
