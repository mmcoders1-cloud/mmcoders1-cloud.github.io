/* ============================================================
   شب‌تاب — ثبت سرویس‌ورکر
   در حالت file:// سرویس‌ورکر پشتیبانی نمی‌شود؛ بی‌صدا رد می‌شویم
   تا رابط کاربری بدون خطا کار کند. برای تجربهٔ کامل (آفلاین و نصب)
   پروژه را از طریق سرور محلی باز کنید (README را ببینید).
   ============================================================ */
"use strict";

(function () {
  if (!("serviceWorker" in navigator)) return;
  if (location.protocol === "file:") {
    console.info("[شب‌تاب] حالت file:// — سرویس‌ورکر ثبت نمی‌شود؛ برای نصب و آفلاین کامل از سرور محلی استفاده کنید.");
    return;
  }
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js", { scope: "./" })
      .then(reg => {
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (nw) nw.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              console.info("[شب‌تاب] نسخهٔ تازه در پس‌زمینه آماده شد؛ با بارگذاری مجدد فعال می‌شود.");
            }
          });
        });
        console.info("[شب‌تاب] سرویس‌ورکر ثبت شد؛ برنامه برای حالت آفلاین آماده است.");
      })
      .catch(err => console.warn("[شب‌تاب] ثبت سرویس‌ورکر ناموفق بود:", err));
  });
})();
