/* Cache-first PWA worker — scope is the /salamat/ folder */
var CACHE = "nabzman-v1";
var PRECACHE = [
  "./",
  "./index.html",
  "./favicon.ico",
  "./manifest.json",
  "./css/app.css",
  "./js/jalali.js",
  "./js/mock-data.js",
  "./js/views.js",
  "./js/app.js",
  "./assets/fonts/Vazirmatn-Regular.woff2",
  "./assets/fonts/Vazirmatn-Medium.woff2",
  "./assets/fonts/Vazirmatn-SemiBold.woff2",
  "./assets/fonts/Vazirmatn-Bold.woff2",
  "./assets/icons/favicon.webp",
  "./assets/icons/icon-32.webp",
  "./assets/icons/icon-48.webp",
  "./assets/icons/icon-72.webp",
  "./assets/icons/icon-96.webp",
  "./assets/icons/icon-144.webp",
  "./assets/icons/icon-180.webp",
  "./assets/icons/icon-192.webp",
  "./assets/icons/icon-256.webp",
  "./assets/icons/icon-512.webp",
  "./assets/icons/icon-maskable-192.webp",
  "./assets/icons/icon-maskable-512.webp",
  "./assets/images/logo.svg",
  "./assets/images/user.svg",
  "./assets/images/success.svg",
  "./assets/images/empty-cart.svg",
  "./assets/images/slide-1.svg",
  "./assets/images/slide-2.svg",
  "./assets/images/slide-3.svg",
  "./assets/images/doc-1.svg",
  "./assets/images/doc-2.svg",
  "./assets/images/doc-3.svg",
  "./assets/images/doc-4.svg",
  "./assets/images/doc-5.svg",
  "./assets/images/doc-6.svg",
  "./assets/images/doc-7.svg",
  "./assets/images/doc-8.svg",
  "./assets/images/doc-9.svg",
  "./assets/images/doc-10.svg",
  "./assets/images/med-1.svg",
  "./assets/images/med-2.svg",
  "./assets/images/med-3.svg",
  "./assets/images/med-4.svg",
  "./assets/images/med-5.svg",
  "./assets/images/med-6.svg",
  "./assets/images/med-7.svg",
  "./assets/images/med-8.svg",
  "./assets/images/med-9.svg",
  "./assets/images/med-10.svg",
  "./assets/images/med-11.svg",
  "./assets/images/med-12.svg",
  "./assets/images/prod-bp.svg",
  "./assets/images/prod-thermo.svg",
  "./assets/images/prod-glucose.svg",
  "./assets/images/prod-pillow.svg",
  "./assets/images/prod-massage.svg",
  "./assets/images/prod-protein.svg",
  "./assets/images/prod-sun.svg",
  "./assets/images/prod-mask.svg",
  "./assets/images/prod-scale.svg",
  "./assets/images/prod-humid.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(function (cache) {
        return cache.addAll(PRECACHE);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (k) {
              return k !== CACHE;
            })
            .map(function (k) {
              return caches.delete(k);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request)
        .then(function (res) {
          if (res && res.ok && res.type === "basic") {
            var copy = res.clone();
            caches.open(CACHE).then(function (cache) {
              cache.put(event.request, copy);
            });
          }
          return res;
        })
        .catch(function () {
          if (event.request.mode === "navigate") {
            return caches.match("./index.html");
          }
          return caches.match(event.request);
        });
    })
  );
});
