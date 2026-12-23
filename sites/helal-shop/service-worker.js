/* =========================================================
   هلال | Service Worker — service-worker.js
   پیش‌بارگذاری همه assetهای محلی + استراتژی cache-first
   + صفحه آفلاین به‌عنوان fallback
   ========================================================= */
(function () {
  'use strict';

  var VERSION = 'hlar-v1.2.0';
  var STATIC_CACHE = 'hlar-static-' + VERSION;
  var RUNTIME_CACHE = 'hlar-runtime-' + VERSION;

  /* همه assetهای محلی — هیچ منبع خارجی وجود ندارد */
  var PRECACHE = [
    './',
    './index.html',
    './offline.html',
    './manifest.webmanifest',
    './css/styles.css',
    './css/header.css',
    './css/footer.css',
    './assets/articles/account-security.webp',
    './assets/articles/chatgpt-plus.webp',
    './assets/articles/netflix-guide.webp',
    './assets/articles/original-license.webp',
    './assets/articles/payment-methods.webp',
    './assets/articles/spotify-tips.webp',
    './assets/banners/hero.webp',
    './assets/banners/winter.webp',
    './assets/products/adobe.webp',
    './assets/products/applemusic.webp',
    './assets/products/canva.webp',
    './assets/products/chatgpt.webp',
    './assets/products/disney.webp',
    './assets/products/envato.webp',
    './assets/products/figma.webp',
    './assets/products/grammarly.webp',
    './assets/products/kindle.webp',
    './assets/products/m365.webp',
    './assets/products/netflix.webp',
    './assets/products/nordvpn.webp',
    './assets/products/office2021.webp',
    './assets/products/openai_api.webp',
    './assets/products/psn.webp',
    './assets/products/spotify.webp',
    './assets/products/steam.webp',
    './assets/products/tidal.webp',
    './assets/products/windows11.webp',
    './assets/products/xbox.webp',
    './assets/products/youtube.webp',
    './js/data.js',
    './js/ui.js',
    './js/art.js',
    './js/cart.js',
    './js/auth.js',
    './js/sw-register.js',
    './js/app.js'
  ];

  /* ---------- نصب: پیش‌بارگذاری ---------- */
  self.addEventListener('install', function (event) {
    event.waitUntil(
      caches.open(STATIC_CACHE)
        .then(function (cache) { return cache.addAll(PRECACHE); })
        .then(function () { return self.skipWaiting(); })
    );
  });

  /* ---------- فعال‌سازی: پاک‌سازی کش‌های قدیمی ---------- */
  self.addEventListener('activate', function (event) {
    event.waitUntil(
      caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key !== STATIC_CACHE && key !== RUNTIME_CACHE) return caches.delete(key);
        }));
      }).then(function () { return self.clients.claim(); })
    );
  });

  /* ---------- واکشی: cache-first + fallback آفلاین ---------- */
  self.addEventListener('fetch', function (event) {
    var req = event.request;
    if (req.method !== 'GET') return;

    /* ناوبری صفحه: اول کش، بعد شبکه، در نهایت offline.html */
    if (req.mode === 'navigate') {
      event.respondWith(
        caches.match('./index.html').then(function (cached) {
          var fetched = fetch(req)
            .then(function (res) {
              if (res && res.ok) {
                var copy = res.clone();
                caches.open(STATIC_CACHE).then(function (c) { c.put('./index.html', copy); });
              }
              return res;
            })
            .catch(function () {
              return cached || caches.match('./offline.html');
            });
          return cached ? Promise.resolve(cached).then(function (c) {
            /* کش داریم: سریع برمی‌گردانیم؛ به‌روزرسانی پس‌زمینه */
            fetched.catch(function () { /* — */ });
            return c;
          }) : fetched;
        })
      );
      return;
    }

    /* assetهای همان دامنه: cache-first */
    if (req.url.indexOf(self.location.origin) === 0 || req.url.indexOf('data:') === 0) {
      event.respondWith(
        caches.match(req).then(function (cached) {
          if (cached) return cached;
          return fetch(req).then(function (res) {
            if (res && res.ok && req.url.indexOf('http') === 0) {
              var copy = res.clone();
              caches.open(RUNTIME_CACHE).then(function (c) { c.put(req, copy); });
            }
            return res;
          }).catch(function () {
            return caches.match('./offline.html');
          });
        })
      );
    }
    /* درخواست‌های خارج از دامنه (نباید اتفاق بیفتد؛ دمو آفلاین است) رد می‌شود به شبکه عادی */
  });
})();
