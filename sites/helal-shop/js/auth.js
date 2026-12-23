/* =========================================================
   هلال | احراز هویت نمایشی و حساب کاربری — auth.js
   OTP ساختگی (۱۲۳۴) + نشست در localStorage + کیف پول و اشتراک‌ها
   ========================================================= */
window.HLAR = window.HLAR || {};

HLAR.auth = (function () {
  'use strict';

  var SESSION_KEY = 'hlar_session_v1';
  var ACCOUNT_KEY = 'hlar_account_v1';
  var PENDING_KEY = 'hlar_otp_v1';
  var DEMO_CODE = '1234';
  var ui = HLAR.ui;

  /* ---------- نشست ---------- */
  function session() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; }
  }
  function isLoggedIn() { return !!session(); }

  function requestOTP(phone) {
    phone = String(phone || '').replace(/\s/g, '').replace(/[۰-۹]/g, function (d) {
      return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
    });
    if (!/^09\d{9}$/.test(phone)) {
      return { ok: false, msg: 'شماره موبایل معتبر نیست. نمونه: ۰۹۱۲۳۴۵۶۷۸۹' };
    }
    var pending = { phone: phone, code: DEMO_CODE, ts: Date.now() };
    try { localStorage.setItem(PENDING_KEY, JSON.stringify(pending)); } catch (e) { /* — */ }
    return { ok: true, msg: 'کد تایید به شماره ' + ui.fmtPhone(phone) + ' ارسال شد.', phone: phone };
  }
  function pendingOTP() {
    try {
      var p = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
      if (p && Date.now() - p.ts < 10 * 60 * 1000) return p;
    } catch (e) { /* — */ }
    return null;
  }
  function verifyOTP(code, name) {
    var p = pendingOTP();
    if (!p) return { ok: false, msg: 'درخواست کد منقضی شده است. دوباره تلاش کنید.' };
    code = String(code || '').replace(/\s/g, '').replace(/[۰-۹]/g, function (d) {
      return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
    });
    if (code !== p.code) return { ok: false, msg: 'کد وارد شده اشتباه است.' };
    try { localStorage.removeItem(PENDING_KEY); } catch (e) { /* — */ }

    var mock = HLAR.DB.mockUser;
    var s = { phone: p.phone, name: name || mock.name, joined: Date.now() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    ensureAccount();
    return { ok: true, msg: 'خوش آمدید، ' + s.name + '! 🎉' };
  }
  function logout() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* — */ }
    document.dispatchEvent(new CustomEvent('auth:change'));
  }

  /* ---------- حساب کاربری (کیف پول، اشتراک، سفارش، تیکت) ---------- */
  function ensureAccount() {
    var acc = null;
    try { acc = JSON.parse(localStorage.getItem(ACCOUNT_KEY) || 'null'); } catch (e) { acc = null; }
    if (!acc) {
      var mock = HLAR.DB.mockUser;
      var now = Date.now();
      acc = {
        profile: { name: mock.name, email: mock.email, phone: mock.phone },
        wallet: mock.wallet,
        subs: HLAR.DB.mockSubs.map(function (ms) {
          return {
            id: ms.id, productId: ms.product, planM: ms.planM,
            expiresAt: now + ms.left * 86400000,
            startedLabel: ms.startedLabel
          };
        }),
        orders: JSON.parse(JSON.stringify(HLAR.DB.mockOrders)),
        tickets: JSON.parse(JSON.stringify(HLAR.DB.mockTickets)),
        tx: JSON.parse(JSON.stringify(HLAR.DB.mockTx)),
        createdAt: now
      };
      /* startedAt واقعی: پایان منهای مدت پلن */
      acc.subs.forEach(function (sub) {
        if (!sub.startedAt || sub.startedAt > now) {
          sub.startedAt = sub.expiresAt - sub.planM * 30 * 86400000;
        }
      });
      try { localStorage.setItem(ACCOUNT_KEY, JSON.stringify(acc)); } catch (e) { /* — */ }
    }
    return acc;
  }
  function daysAgoOf(ms) { return 0; } /* نگه‌داری سازگاری */

  function account() {
    if (!isLoggedIn()) return null;
    return ensureAccount();
  }
  function saveAccount(acc) {
    try { localStorage.setItem(ACCOUNT_KEY, JSON.stringify(acc)); } catch (e) { /* — */ }
  }

  function user() {
    var s = session();
    if (!s) return null;
    var acc = account();
    return {
      phone: s.phone, name: acc.profile.name, email: acc.profile.email,
      wallet: acc.wallet, joined: s.joined
    };
  }
  function updateProfile(patch) {
    var acc = account();
    if (!acc) return { ok: false, msg: 'ابتدا وارد شوید.' };
    if (patch.name) acc.profile.name = patch.name;
    if (patch.email !== undefined) acc.profile.email = patch.email;
    saveAccount(acc);
    document.dispatchEvent(new CustomEvent('auth:change'));
    return { ok: true, msg: 'پروفایل با موفقیت ذخیره شد.' };
  }

  /* ---------- کیف پول ---------- */
  function wallet() { var a = account(); return a ? a.wallet : 0; }
  function addTx(title, amount, kind) {
    var acc = account();
    if (!acc) return;
    acc.tx.unshift({ id: 'TX-' + String(8900 + Math.floor(Math.random() * 99)), title: title, amount: amount, date: ui.jalali(new Date()), kind: kind || 'pay' });
    acc.tx = acc.tx.slice(0, 40);
    saveAccount(acc);
  }
  function topUp(amount) {
    var acc = account();
    if (!acc) return { ok: false, msg: 'ابتدا وارد شوید.' };
    acc.wallet += amount;
    addTx('شارژ کیف پول — درگاه نمایشی', amount, 'topup');
    saveAccount(acc);
    document.dispatchEvent(new CustomEvent('auth:change'));
    return { ok: true, msg: 'کیف پول به مبلغ ' + ui.money(amount) + ' شارژ شد.' };
  }

  /* ---------- اشتراک‌ها ---------- */
  function subs() {
    var a = account();
    if (!a) return [];
    return a.subs.map(function (s) {
      var p = HLAR.DBX.product(s.productId);
      var left = ui.dayDiff(s.expiresAt);
      return {
        id: s.id, product: p, planM: s.planM, startedAt: s.startedAt,
        expiresAt: s.expiresAt, left: left,
        status: left >= 0 ? 'active' : 'expired',
        totalDays: Math.max(1, Math.round((s.expiresAt - s.startedAt) / 86400000))
      };
    });
  }
  function renew(subId, months, price) {
    var acc = account();
    if (!acc) return { ok: false, msg: 'ابتدا وارد شوید.' };
    var sub = null;
    for (var i = 0; i < acc.subs.length; i++) if (acc.subs[i].id === subId) sub = acc.subs[i];
    if (!sub) return { ok: false, msg: 'اشتراک یافت نشد.' };
    if (acc.wallet < price) return { ok: false, msg: 'موجودی کیف پول کافی نیست. ابتدا شارژ کنید.' };
    acc.wallet -= price;
    var base = Math.max(Date.now(), sub.expiresAt);
    sub.expiresAt = base + months * 30 * 86400000;
    sub.planM = months;
    addTx('تمدید اشتراک ' + HLAR.DBX.product(sub.productId).name + ' — ' + ui.fa(months) + ' ماهه', -price, 'renew');
    saveAccount(acc);
    document.dispatchEvent(new CustomEvent('auth:change'));
    return { ok: true, msg: 'اشتراک با موفقیت تمدید شد. ✅' };
  }

  /* ---------- سفارش‌ها ---------- */
  function orders() {
    var a = account();
    return a ? a.orders : [];
  }
  function addOrder(order, subItems) {
    var acc = account();
    if (!acc) return;
    acc.orders.unshift(order);
    /* محصولات اشتراکی → به اشتراک‌های من اضافه می‌شوند */
    (subItems || []).forEach(function (si) {
      acc.subs.push({
        id: 'sub' + (Date.now() % 100000) + acc.subs.length,
        productId: si.productId, planM: si.months,
        startedAt: Date.now(),
        expiresAt: Date.now() + si.months * 30 * 86400000,
        startedLabel: ui.jalali(new Date())
      });
    });
    saveAccount(acc);
    document.dispatchEvent(new CustomEvent('auth:change'));
  }
  function setOrderStatus(orderId, status) {
    var acc = account();
    if (!acc) return;
    acc.orders.forEach(function (o) { if (o.id === orderId) o.status = status; });
    saveAccount(acc);
  }

  /* ---------- تیکت‌ها ---------- */
  function tickets() {
    var a = account();
    return a ? a.tickets : [];
  }
  function addTicket(subject, dept, text) {
    var acc = account();
    if (!acc) return { ok: false, msg: 'ابتدا وارد شوید.' };
    acc.tickets.unshift({
      id: 'T-' + (1051 + acc.tickets.length),
      subject: subject, dept: dept, status: 'open',
      date: 'امروز',
      msgs: [{ me: true, text: text, time: 'امروز — ' + ui.fa(new Date().getHours() + ':' + String(new Date().getMinutes()).padStart(2, '0')) }]
    });
    saveAccount(acc);
    return { ok: true, msg: 'تیکت با موفقیت ثبت شد. کارشناسان ما پاسخ می‌دهند.' };
  }

  /* ---------- ریست کامل دمو ---------- */
  function resetDemo() {
    [SESSION_KEY, ACCOUNT_KEY, PENDING_KEY, 'hlar_cart_v1', 'hlar_theme'].forEach(function (k) {
      try { localStorage.removeItem(k); } catch (e) { /* — */ }
    });
    location.hash = '#/';
    location.reload();
  }

  return {
    requestOTP: requestOTP, verifyOTP: verifyOTP, pendingOTP: pendingOTP,
    isLoggedIn: isLoggedIn, session: session, logout: logout,
    user: user, updateProfile: updateProfile,
    wallet: wallet, topUp: topUp, addTx: addTx,
    subs: subs, renew: renew,
    orders: orders, addOrder: addOrder, setOrderStatus: setOrderStatus,
    tickets: tickets, addTicket: addTicket,
    resetDemo: resetDemo, ensureAccount: ensureAccount
  };
})();
