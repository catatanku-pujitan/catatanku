// Penyimpan tampilan supaya bisa dibuka tanpa internet. Naikkan VERSI setiap file tampilan berubah.
const VERSI = 'catatanku-v2';
const LUAR = 'catatanku-luar-v1'; // pembaca teks foto & huruf (diunduh sekali)
const FILE = ['./', './index.html', './stylesheet.css', './javascript.js', './manifest.webmanifest',
  './img/ikon-32.png', './img/ikon-180.png', './img/ikon-192.png', './img/ikon-512.png', './img/ikon-maskable-512.png',
  './img/kosong-catatan.webp', './img/kosong-tugas.webp', './img/kosong-jadwal.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(FILE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSI && n !== LUAR).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const luar = /cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if (u.origin !== location.origin && !luar) return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    if (res.ok && (luar || u.origin === location.origin)) { const c = res.clone(); caches.open(luar ? LUAR : VERSI).then(x => x.put(e.request, c)); }
    return res;
  }).catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
