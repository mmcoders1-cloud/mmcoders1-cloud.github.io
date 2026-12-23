/* =========================================================
   هلال | ابزارهای رابط کاربری — ui.js
   ارقام فارسی، تاریخ شمسی، آیکون‌ها، توست، مودال، اسکلتون
   ========================================================= */
window.HLAR = window.HLAR || {};

HLAR.ui = (function () {
  'use strict';

  var FA_DIGITS = { '0': '۰', '1': '۱', '2': '۲', '3': '۳', '4': '۴', '5': '۵', '6': '۶', '7': '۷', '8': '۸', '9': '۹' };

  /* ---------- ارقام و پول ---------- */
  function fa(v) {
    return String(v == null ? '' : v).replace(/[0-9]/g, function (d) { return FA_DIGITS[d]; });
  }
  function money(n, withUnit) {
    n = Math.round(Number(n) || 0);
    var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    return fa(s) + (withUnit === false ? '' : ' تومان');
  }

  /* ---------- تاریخ شمسی ---------- */
  var J_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  var G_DAY_M = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

  function toJalali(date) {
    var gy = date.getFullYear(), gm = date.getMonth() + 1, gd = date.getDate();
    var gy2 = gm > 2 ? gy + 1 : gy;
    var days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) +
      Math.floor((gy2 + 399) / 400) + gd + G_DAY_M[gm - 1];
    var jy = -1595 + 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
      jy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }
    var jm, jd;
    if (days < 186) { jm = 1 + Math.floor(days / 31); jd = 1 + (days % 31); }
    else { jm = 7 + Math.floor((days - 186) / 30); jd = 1 + ((days - 186) % 30); }
    return { jy: jy, jm: jm, jd: jd };
  }
  function jalali(date) { /* «۲ دی ۱۴۰۴» */
    var j = toJalali(date);
    return fa(j.jd) + ' ' + J_MONTHS[j.jm - 1] + ' ' + fa(j.jy);
  }
  function jalaliShort(date) { /* «۱۴۰۴/۱۰/۰۲» */
    var j = toJalali(date);
    var mm = String(j.jm); if (mm.length < 2) mm = '0' + mm;
    var dd = String(j.jd); if (dd.length < 2) dd = '0' + dd;
    return fa(j.jy + '/' + mm + '/' + dd);
  }
  function dayDiff(date) {
    var start = new Date(); start.setHours(0, 0, 0, 0);
    var end = new Date(date); end.setHours(0, 0, 0, 0);
    return Math.round((end - start) / 86400000);
  }
  function leftLabel(days) {
    if (days == null) return '—';
    if (days < 0) return fa(-days) + ' روز پیش منقضی شد';
    if (days === 0) return 'امروز پایان می‌یابد';
    if (days === 1) return 'فردا پایان می‌یابد';
    if (days < 31) return fa(days) + ' روز مانده';
    var months = Math.round(days / 30);
    return fa(months) + ' ماه مانده';
  }

  /* ---------- آیکون‌ها (stroke 24×24) ---------- */
  var ICONS = {
    cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 4h2l2.4 11h11.2l2-8H6"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.6 3.8-5.2 7-5.2s5.8 1.6 7 5.2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>',
    moon: '<path d="M20 13.5A8.5 8.5 0 0 1 10.5 4 7.5 7.5 0 1 0 20 13.5z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.2-3.2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M4.5 12.5l5 5 10-11"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.4l6.1-.8z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    shield: '<path d="M12 3l7.5 3v5.4c0 4.6-3.1 8.1-7.5 9.6-4.4-1.5-7.5-5-7.5-9.6V6z"/><path d="M9 12l2 2 4-4.5"/>',
    zap: '<path d="M13 2L5 13h6l-1 9 8-11h-6z"/>',
    headset: '<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="6" rx="1.6"/><rect x="17" y="13" width="4" height="6" rx="1.6"/><path d="M20 18a4 4 0 0 1-4 3.5h-2"/>',
    wallet: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h12A2.5 2.5 0 0 1 20 7.5v9A2.5 2.5 0 0 1 17.5 19h-12A2.5 2.5 0 0 1 3 16.5z"/><path d="M15 12h5v3h-5a1.5 1.5 0 0 1 0-3z"/>',
    ticket: '<path d="M4 8V6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5V8a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 14.5V12a2 2 0 0 0 0-4z"/><path d="M12 6v2M12 12v2M12 16v2" stroke-dasharray="0"/>',
    chevronDown: '<path d="M6 9.5l6 6 6-6"/>',
    chevronLeft: '<path d="M14.5 6l-6 6 6 6"/>',
    chevronRight: '<path d="M9.5 6l6 6-6 6"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    sort: '<path d="M8 5v14M8 19l-3-3M8 19l3-3M16 19V5M16 5l-3 3M16 5l3 3"/>',
    telegram: '<path d="M21 4.5L3 11.2l5.2 1.8L10 19l2.8-3.6 5 3.4z"/><path d="M8.2 13l9-6.5"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1" fill="currentColor" stroke="none"/>',
    whatsapp: '<path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5 1 0 1.5-.6 1.5-1.2l-1.8-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-1.7c-.7 0-1.6.5-1.6 1z"/>',
    phone: '<path d="M5 4h4l1.5 4L8 9.7a12.5 12.5 0 0 0 6.3 6.3l1.7-2.5 4 1.5v4a1.5 1.5 0 0 1-1.6 1.5C10 19.9 4.1 14 3.5 5.6A1.5 1.5 0 0 1 5 4z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
    location: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 8l-4 4 4 4M6 12h9"/>',
    edit: '<path d="M4 20l4-1L20.5 6.5a2 2 0 0 0-3-3L5 16z"/><path d="M13.5 6.5l3 3"/>',
    creditCard: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
    bell: '<path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
    home: '<path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5V14h5v6.5"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>',
    blog: '<path d="M5 4h13a1.5 1.5 0 0 1 1.5 1.5V20H6.5A1.5 1.5 0 0 1 5 18.5z"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.2"/>',
    alert: '<path d="M12 4L2.8 20h18.4z"/><path d="M12 10v4M12 17v.2"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-6"/>',
    gift: '<rect x="3.5" y="9" width="17" height="11" rx="1.8"/><path d="M3.5 13h17M12 9v11M12 9s-4.5.3-4.5-2.4C7.5 4.8 11 4.6 12 9zM12 9s4.5.3 4.5-2.4C16.5 4.8 13 4.6 12 9z"/>',
    play: '<path d="M8 5.5v13l11-6.5z"/>',
    music: '<path d="M9 18.5V6l11-2.5V16"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><circle cx="9.5" cy="13.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.5" cy="13.5" r="1.2" fill="currentColor" stroke="none"/><path d="M12 8V4.5M12 4.5h.2M2.5 13v3M21.5 13v3M9.5 16.8c1.6 1 3.4 1 5 0"/>',
    pen: '<path d="M4 20l4.5-1.2L20.8 6.5a2.2 2.2 0 0 0-3.2-3.2L5.2 15.5z"/><path d="M14.5 5.5l3.2 3.2"/>',
    gamepad: '<path d="M7 8h10a5 5 0 0 1 4.8 6.3l-.9 3.4a2.3 2.3 0 0 1-3.9 1l-1.8-1.7H8.8L7 18.7a2.3 2.3 0 0 1-3.9-1l-.9-3.4A5 5 0 0 1 7 8z"/><path d="M8.5 11.5v3M7 13h3M15.5 12h.2M17.5 14h.2"/>',
    key: '<circle cx="8" cy="14" r="4"/><path d="M10.8 11.2L20 4M16 6.5l2.5 2.5M13.5 9l2 2"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
    send: '<path d="M21 3.5L10.5 14M21 3.5L14.5 21l-4-7-7-4z"/>',
    sparkles: '<path d="M12 4l1.7 4.6L18 10.3l-4.3 1.7L12 16.6l-1.7-4.6L6 10.3l4.3-1.7z"/><path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8zM5 3l.6 1.7L7.3 5.3l-1.7.6L5 7.6l-.6-1.7-1.7-.6 1.7-.6z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    package: '<path d="M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9z"/><path d="M12 12l8.5-4.5M12 12L3.5 7.5M12 12v9"/>',
    message: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H9l-5 4z"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.7 2.2c-.7.5-1.2 1-1.2 1.8M12 17v.2"/>',
    chart: '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.5 5.5l1.6 1.6M16.9 16.9l1.6 1.6M18.5 5.5l-1.6 1.6M7.1 16.9l-1.6 1.6"/>',
    download: '<path d="M12 3v11M7.5 10.5L12 15l4.5-4.5M4 20h16"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
    verify: '<path d="M12 2.5l2.3 1.8 2.9-.3 1 2.7 2.5 1.5-.7 2.8.7 2.8-2.5 1.5-1 2.7-2.9-.3L12 21.5l-2.3-1.8-2.9.3-1-2.7L3.3 15.8l.7-2.8-.7-2.8 2.5-1.5 1-2.7 2.9.3z"/><path d="M9.3 12l2 2 3.6-4"/>',
    spinner: '<path d="M12 3a9 9 0 1 1-9 9" />',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 2.6 4 5.8 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.8-4-9s1.2-6.4 4-9z"/>',
    bolt: '<path d="M12 3v6m0 6v6M4.5 8.5l4 2.5m7 2l4 2.5m-15 0l4-2.5m7-2l4-2.5"/>',
    crown: '<path d="M4 17l-1.5-9L8 12l4-7 4 7 5.5-4L20 17z"/><path d="M5 20h14"/>',
    headset2: '<path d="M12 3a9 9 0 0 0-9 9v5a3 3 0 0 0 3 3h2v-7H6v-1a6 6 0 0 1 12 0v1h-2v7h2a3 3 0 0 0 3-3v-5a9 9 0 0 0-9-9z"/>'
  };

  function icon(name, size, cls) {
    var body = ICONS[name] || ICONS.info;
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" width="' + (size || 22) + '" height="' + (size || 22) +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }
  function iconPath(name) { return ICONS[name] || ICONS.info; }

  /* ---------- ستاره‌ها ---------- */
  function stars(rating, size) {
    size = size || 15;
    var pct = Math.max(0, Math.min(100, (rating / 5) * 100));
    function row(cls) {
      var s = '<div class="stars-row ' + cls + '" aria-hidden="true">';
      for (var i = 0; i < 5; i++) s += icon('star', size);
      return s + '</div>';
    }
    return '<span class="stars" role="img" aria-label="امتیاز ' + fa(String(rating)) + ' از ۵">' +
      row('stars-base') + '<span class="stars-fill" style="width:' + pct + '%">' + row('stars-top') + '</span></span>';
  }

  /* ---------- توست ---------- */
  var TOAST_ICONS = { success: 'checkCircle', error: 'alert', warn: 'alert', info: 'info' };
  function toast(msg, type) {
    type = type || 'success';
    var wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    var t = document.createElement('div');
    t.className = 'toast toast-' + type;
    t.innerHTML = icon(TOAST_ICONS[type] || 'info', 20) + '<span>' + esc(msg) + '</span>';
    wrap.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 350);
    }, 3400);
    var kids = wrap.children;
    if (kids.length > 3) wrap.removeChild(kids[0]);
  }

  /* ---------- مودال ---------- */
  function modal(html, opts) {
    opts = opts || {};
    closeModal();
    var root = document.getElementById('modalRoot');
    var back = document.createElement('div');
    back.className = 'modal-back';
    back.id = 'activeModal';
    back.innerHTML = '<div class="modal-card ' + (opts.cls || '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    back.addEventListener('click', function (e) { if (e.target === back) closeModal(); });
    root.appendChild(back);
    requestAnimationFrame(function () { back.classList.add('open'); });
    document.body.classList.add('no-scroll');
    return back;
  }
  function closeModal() {
    var m = document.getElementById('activeModal');
    if (m) { m.remove(); document.body.classList.remove('no-scroll'); }
  }
  function confirmBox(msg, onYes, opts) {
    opts = opts || {};
    var el = modal(
      '<div class="confirm-box">' +
      '<div class="confirm-ic">' + icon(opts.icon || 'alert', 26) + '</div>' +
      '<h3>' + esc(opts.title || 'تایید عملیات') + '</h3>' +
      '<p>' + esc(msg) + '</p>' +
      '<div class="confirm-actions">' +
      '<button class="btn btn-outline" id="cfNo">انصراف</button>' +
      '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" id="cfYes">' + esc(opts.yes || 'تایید') + '</button>' +
      '</div></div>', { cls: 'modal-sm' });
    el.querySelector('#cfNo').addEventListener('click', closeModal);
    el.querySelector('#cfYes').addEventListener('click', function () { closeModal(); onYes && onYes(); });
  }

  /* ---------- اسکلتون ---------- */
  function skelGrid(n) {
    var out = '';
    for (var i = 0; i < (n || 8); i++) {
      out += '<div class="skel-card"><div class="skel skel-thumb"></div>' +
        '<div class="skel skel-line w70"></div><div class="skel skel-line w45"></div>' +
        '<div class="skel skel-line w60"></div></div>';
    }
    return '<div class="prod-grid">' + out + '</div>';
  }
  function skelRows(n) {
    var out = '';
    for (var i = 0; i < (n || 4); i++) {
      out += '<div class="skel-row"><div class="skel skel-avatar"></div>' +
        '<div class="skel-row-lines"><div class="skel skel-line w60"></div><div class="skel skel-line w90"></div></div></div>';
    }
    return out;
  }

  /* ---------- سایر ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms || 250);
    };
  }
  function progress(pct, extraCls) {
    pct = Math.max(0, Math.min(100, pct));
    return '<div class="progress ' + (extraCls || '') + '" role="progressbar" aria-valuenow="' + Math.round(pct) + '" aria-valuemin="0" aria-valuemax="100">' +
      '<span class="progress-bar" style="width:' + pct + '%"></span></div>';
  }
  function statusBadge(status) {
    var map = {
      delivered: ['تحویل شده', 'st-success', 'checkCircle'],
      processing: ['در حال پردازش', 'st-warn', 'refresh'],
      pending: ['در انتظار پرداخت', 'st-info', 'clock'],
      canceled: ['لغو شده', 'st-danger', 'close'],
      open: ['باز', 'st-info', 'message'],
      answered: ['پاسخ داده شده', 'st-success', 'checkCircle'],
      closed: ['بسته شده', 'st-muted', 'check'],
      active: ['فعال', 'st-success', 'checkCircle'],
      expired: ['منقضی شده', 'st-danger', 'clock']
    };
    var m = map[status] || [status, 'st-muted', 'info'];
    return '<span class="status-badge ' + m[1] + '">' + icon(m[2], 14) + m[0] + '</span>';
  }
  function avatar(name, seed, size) {
    return HLAR.art.avatar(name, seed, size);
  }
  function empty(kind, title, sub, action) {
    var art = HLAR.art.emptyState(kind || 'default');
    return '<div class="empty"><div class="empty-art">' + art + '</div>' +
      '<h3>' + esc(title || 'اینجا خالی است') + '</h3>' +
      (sub ? '<p>' + esc(sub) + '</p>' : '') +
      (action || '') + '</div>';
  }
  function fmtPhone(p) {
    p = String(p || '');
    if (p.length === 11) return fa(p.slice(0, 4) + ' ' + p.slice(4, 7) + ' ' + p.slice(7));
    return fa(p);
  }

  return {
    fa: fa, money: money, jalali: jalali, jalaliShort: jalaliShort,
    toJalali: toJalali, dayDiff: dayDiff, leftLabel: leftLabel,
    icon: icon, iconPath: iconPath, stars: stars, toast: toast,
    modal: modal, closeModal: closeModal, confirmBox: confirmBox,
    skelGrid: skelGrid, skelRows: skelRows, esc: esc, debounce: debounce,
    progress: progress, statusBadge: statusBadge, avatar: avatar,
    empty: empty, fmtPhone: fmtPhone
  };
})();
