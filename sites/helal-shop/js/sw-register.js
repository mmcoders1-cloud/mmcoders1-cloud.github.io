/* =========================================================
   هلال | ثبت Service Worker — sw-register.js
   روی file:// سرویس‌ورکر وجود ندارد؛ بی‌صدا رد می‌شود و
   سایت به‌صورت عادی کار می‌کند. (از طریق سرور محلی فعال می‌شود)
   ========================================================= */
(function () {
  'use strict';
  if (location.protocol === 'file:') return;
  if (!('serviceWorker' in navigator)) return;

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./service-worker.js', { scope: './' })
      .then(function (reg) {
        /* بررسی به‌روزرسانی هر ۶۰ ثانیه (دمو) */
        setInterval(function () { reg.update().catch(function () { /* — */ }); }, 60000);
      })
      .catch(function () {
        /* ثبت ناموفق (مثلا بدون https) — سایت همچنان به‌صورت عادی کار می‌کند */
      });
  });
})();
