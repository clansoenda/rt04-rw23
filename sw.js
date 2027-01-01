const CACHE_NAME = 'rt04-rw23-pwa-v55';
const STATIC_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './video-rtc.js',
  './supabase-backend.js',
  './app.js',
  './rt.jpeg',
  './denah-rt04.jpg?v=39',
  './header-denah.jpg',
  './header-warga.jpg',
  './header-iuran.jpg',
  './header-informasi.jpg',
  './header-kas.jpg',
  './header-photo.jpg',
  './header-cctv.jpg',
  './header-pengaturan.jpg',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

// Network-first: selalu ambil versi terbaru jika online, fallback ke cache jika offline
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Siaran CCTV, Supabase, dan CDN tidak perlu lewat service worker
  if (url.origin !== self.location.origin) return;
  // Gambar jarang berubah: ambil dari HP dulu agar halaman cepat terbuka.
  // Jika mengganti gambar, naikkan CACHE_NAME.
  if (/\.(jpe?g|png|webp)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(function (cache) {
        return cache.match(event.request).then(function (ada) {
          return ada || fetch(event.request).then(function (res) {
            if (res && res.status === 200) cache.put(event.request, res.clone());
            return res;
          });
        });
      })
    );
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, clone); });
        }
        return res;
      })
      .catch(function () {
        return caches.match(event.request);
      })
  );
});
