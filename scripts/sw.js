/* Service worker Lab Fisika: aplikasi tetap jalan offline setelah kunjungan pertama.
 * Templat ini diisi saat build oleh plugin `serviceWorker` di vite.config.ts:
 * daftar file hasil build (PRECACHE) dan sidik isi build (nama CACHE).
 *
 * - Halaman (navigasi): jaringan dulu, cadangan dari cache → deploy baru langsung terlihat.
 * - /assets/* (nama ber-hash, tidak pernah berubah): cache dulu, simpan yang baru diunduh.
 * - Tanpa skipWaiting: versi baru aktif setelah semua tab versi lama ditutup, jadi tab
 *   yang masih terbuka tidak kehilangan chunk yang belum dimuatnya.
 */
const PRECACHE = __PRECACHE__;
const CACHE = 'lf-' + __VERSION__;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('lf-') && k !== CACHE) await caches.delete(k);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.pathname === '/') {
            const copy = res.clone();
            e.waitUntil(caches.open(CACHE).then((c) => c.put('/', copy)));
          }
          return res;
        })
        .catch(async () => (await caches.match('/')) || Response.error()),
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && url.pathname.startsWith('/assets/')) {
            const copy = res.clone();
            e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)));
          }
          return res;
        }),
    ),
  );
});
