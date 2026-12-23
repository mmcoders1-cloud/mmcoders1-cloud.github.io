/* ============================================================
   شب‌تاب — سرویس‌ورکر (استراتژی cache-first)
   همهٔ دارایی‌ها محلی‌اند؛ پس از اولین بازدید، بدون اینترنت هم
   برنامه کامل کار می‌کند و ناوبری‌های ناموفق به offline.html
   می‌روند.
   ============================================================ */
"use strict";

const VERSION = "shabtab-v1.0.0";
const CACHE = "shabtab-cache-" + VERSION;

const ASSETS = [
  "./",
  "./index.html",
  "./offline.html",
  "./manifest.webmanifest",
  "./css/styles.css",
  "./js/data.js",
  "./js/art.js",
  "./js/ui.js",
  "./js/app.js",
  "./js/sw-register.js",
  "./assets/icons/icon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/maskable-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  /* ناوبری صفحه: اول کش، بعد شبکه، در نهایت صفحهٔ آفلاین */
  if (req.mode === "navigate") {
    event.respondWith(
      caches.match(req).then(hit => {
        if (hit) return hit;
        return fetch(req)
          .then(res => {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy));
            return res;
          })
          .catch(() => caches.match("./offline.html").then(p => p || caches.match("./index.html")));
      })
    );
    return;
  }

  /* سایر دارایی‌ها: cache-first و ذخیرهٔ نسخهٔ تازه در پس‌زمینه */
  event.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
    })
  );
});
