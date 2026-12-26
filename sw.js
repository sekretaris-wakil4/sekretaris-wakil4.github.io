/* Service worker LAPOR WAKIL IV
   Naikkan angka VERSI setiap kali Anda mengubah file aplikasi,
   supaya HP pengguna mengambil versi terbaru. */
const VERSI = 'lw4-v8';
const AWAS = !!self.LW4_AWAS; // true bila dijalankan lewat sw-pengawas.js
const HAL = AWAS ? './pengawas.html' : './index.html';
const IKON = AWAS ? 'pengawas-192.png' : 'icons/icon-192.png';
const milikIni = (c) => /pengawas\.html/.test(c.url) === AWAS;
const FILE_INTI = [
  './', './index.html', './style.css?v=2.2.0', './app.js?v=2.2.0', './config.js?v=2.2.0', './manifest.json', './manifest-pengawas.json', './pengawas.html', './pengawas-192.png',
  './icons/icon-192.png', './icons/icon-512.png', './icons/badge.png', './icons/logo-kampus.png', './icons/favicon.png'
];
const CFG_CACHE = 'lw4-cfg';
const CFG_URL = new URL(AWAS ? '__lw4cfg-pengawas' : '__lw4cfg', self.location.href).href;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(FILE_INTI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSI && k !== CFG_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Ambil dari internet dulu (supaya selalu versi terbaru), pakai cache bila sedang offline.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then((res) => {
        const copy = res.clone();
        caches.open(VERSI).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match(HAL)))
  );
});

/* ---------- Notifikasi saat aplikasi ditutup ----------
   Server mengirim sinyal → service worker mengambil laporan terbaru → tampil di HP. */
async function bacaCfg() {
  try { const r = await (await caches.open(CFG_CACHE)).match(CFG_URL); return r ? await r.json() : null; } catch (e) { return null; }
}
async function tulisCfg(cfg) {
  try { await (await caches.open(CFG_CACHE)).put(CFG_URL, new Response(JSON.stringify(cfg))); } catch (e) { /* abaikan */ }
}

self.addEventListener('push', (e) => { e.waitUntil(tanganiPush()); });

async function tanganiPush() {
  // Kalau aplikasi sedang terbuka di layar, cukup minta aplikasi memuat ulang data (aplikasi sendiri yang berbunyi).
  const wins = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(milikIni);
  const terlihat = wins.filter((w) => w.visibilityState === 'visible');
  if (terlihat.length) { terlihat.forEach((w) => w.postMessage('lw4-sync')); return; }

  const cfg = await bacaCfg();
  let tampil = 0;
  if (cfg && cfg.api && cfg.token) {
    try {
      const res = await fetch(cfg.api, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'notifBaru', token: cfg.token, sejak: cfg.sejak || '' })
      });
      const j = await res.json();
      if (j.ok) {
        for (const it of j.data.items) {
          await self.registration.showNotification(it.judul, {
            body: it.isi, tag: it.id, renotify: true,
            icon: IKON, badge: 'icons/badge.png',
            requireInteraction: !!it.darurat,
            vibrate: it.darurat ? [400, 150, 400, 150, 600] : [200, 100, 200],
            data: { id: it.id }
          });
          tampil++;
        }
        cfg.sejak = j.data.items.reduce((m, x) => (x.waktu > m ? x.waktu : m), cfg.sejak || '') || j.data.sekarang;
        await tulisCfg(cfg);
      }
    } catch (err) { /* tampilkan notifikasi umum di bawah */ }
  }
  if (!tampil) {
    await self.registration.showNotification(AWAS ? 'PENGAWAS WAKIL IV' : 'LAPOR WAKIL IV', {
      body: 'Ada pembaruan laporan. Ketuk untuk membuka.',
      tag: 'lw4-umum', renotify: true, icon: IKON, badge: 'icons/badge.png', vibrate: [200, 100, 200]
    });
  }
}

// Saat notifikasi diketuk, buka / fokuskan aplikasi.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list.filter(milikIni)) { if ('focus' in c) { c.postMessage('lw4-sync'); return c.focus(); } }
      return self.clients.openWindow(AWAS ? './pengawas.html' : './#panel');
    })
  );
});
