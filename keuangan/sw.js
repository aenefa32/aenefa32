/* Overflow: cangkang aplikasi dibuka dari cache (instan), lalu diperbarui diam-diam di latar belakang.
   Data keuangan (Apps Script) tidak pernah disimpan di sini. */
const C = 'ku-v7';
const SHELL = ['./', 'index.html', 'manifest.json', 'ov-icon-180.png', 'ov-icon-192.png', 'ov-icon-512.png',
  'fonts/jost-400.woff2', 'fonts/jost-500.woff2', 'fonts/jost-600.woff2', 'fonts/bodoni-500.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ku-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(r, {ignoreSearch: true}).then(m => {
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; });
    if (m) { net.catch(() => {}); return m; }
    return net.catch(() => c.match('index.html'));
  })));
});
