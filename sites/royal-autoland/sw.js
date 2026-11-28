/* Royal AutoLand — offline shell (network-first for site files) */
var CACHE = "ral-shell-v5";
var ASSETS = [
  "./",
  "./index.html",
  "./services.html",
  "./cars.html",
  "./car.html",
  "./shop.html",
  "./academy.html",
  "./dashboard.html",
  "./contact.html",
  "./assets/css/style.css",
  "./assets/js/app.js",
  "./assets/js/data.js",
  "./assets/js/photos.js",
  "./assets/js/pages/home.js",
  "./assets/js/pages/services.js",
  "./assets/js/pages/cars.js",
  "./assets/js/pages/car.js",
  "./assets/js/pages/shop.js",
  "./assets/js/pages/academy.js",
  "./assets/js/pages/dashboard.js",
  "./assets/js/pages/contact.js",
  "./assets/img/logo.svg",
  "./assets/img/favicon.svg",
  "./assets/img/car-line.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;

  var sameOrigin = false;
  try { sameOrigin = new URL(event.request.url).origin === self.location.origin; } catch (e) { sameOrigin = false; }

  /* Site files: try the network first so code/style updates are never stale.
     Falls back to the cache when offline. */
  if (sameOrigin) {
    event.respondWith(
      fetch(event.request, { cache: "no-cache" }).then(function (response) {
        if (response && response.status === 200) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
        }
        return response;
      }).catch(function () {
        return caches.match(event.request).then(function (hit) {
          return hit || caches.match("./index.html");
        });
      })
    );
    return;
  }

  /* Cross-origin photos: cache first, then network. */
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (response) {
        if (response && (response.status === 200 || response.type === "opaque")) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
        }
        return response;
      });
    })
  );
});
