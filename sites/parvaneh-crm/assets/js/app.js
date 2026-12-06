/* پروانه CRM — هسته رابط کاربری نسخه نمایشی (بدون وابستگی خارجی) */
(function () {
  'use strict';

  /* ---------- ابزارهای عمومی ---------- */
  var FA = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
  window.faNum = function (s) {
    return String(s).replace(/[0-9]/g, function (d) { return FA[+d]; });
  };
  window.faMoney = function (n) {
    return faNum(String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '٬')) + ' تومان';
  };
  window.faMoneyShort = function (n) {
    if (n >= 1e9) return faNum((n / 1e9).toFixed(1).replace(/\.0$/, '')) + ' میلیارد تومان';
    return faMoney(n);
  };
  window.esc = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  /* درصد پیشرفت کل پروژه = میانگین وزنی مراحل (مرحله فعال به‌اندازه درصد خودش) */
  window.projPct = function (p) {
    var sum = 0;
    p.stages.forEach(function (s) { sum += (s === 2 ? 100 : s === 1 ? p.stagePct : 0); });
    return Math.round(sum / p.stages.length);
  };

  /* ---------- توست ---------- */
  var toastBox = null;
  window.toast = function (msg, type) {
    if (!toastBox) { toastBox = document.createElement('div'); toastBox.id = 'toasts'; document.body.appendChild(toastBox); }
    var t = document.createElement('div');
    t.className = 'toast ' + (type || 'ok');
    t.textContent = msg;
    toastBox.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; }, 3400);
    setTimeout(function () { t.remove(); }, 3800);
  };

  /* ---------- مودال ---------- */
  var ov = null;
  window.openModal = function (title, bodyHtml, footHtml) {
    closeModal();
    ov = document.createElement('div'); ov.className = 'overlay show';
    ov.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true">' +
      '<div class="modal-h"><h3>' + title + '</h3><button class="x" data-close aria-label="بستن">✕</button></div>' +
      '<div class="modal-b">' + bodyHtml + '</div>' +
      (footHtml ? '<div class="modal-f">' + footHtml + '</div>' : '') +
      '</div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.hasAttribute('data-close')) closeModal();
    });
    return ov;
  };
  window.closeModal = function () { if (ov) { ov.remove(); ov = null; } };
  window.confirmDlg = function (title, msg, okText, cb) {
    var m = openModal(title, '<p style="font-size:13.5px;color:#3c5a63">' + msg + '</p>',
      '<button class="btn btn-ghost" data-close>انصراف</button><button class="btn" data-ok>' + okText + '</button>');
    m.querySelector('[data-ok]').addEventListener('click', function () { closeModal(); cb(); });
  };

  /* ---------- پیش‌نمایش تصویر ---------- */
  window.lightbox = function (imgName, title) {
    openModal(title || 'پیش‌نمایش سند',
      '<img src="' + img(imgName) + '.jpg" alt="' + (title || '') + '" style="width:100%;border-radius:10px">',
      '<a class="btn btn-ghost" href="' + img(imgName) + '.jpg" download="' + encodeURIComponent(title || 'سند') + '.jpg">دانلود تصویر</a>' +
      '<button class="btn" data-close>بستن</button>');
  };

  /* ---------- خروجی اکسل (CSV واقعی) ---------- */
  window.downloadCSV = function (name, rows) {
    var lines = rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    var blob = new Blob(['\uFEFF' + lines], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 600);
    toast('فایل «' + name + '» دانلود شد.');
  };

  /* ---------- آواتار / تصویر ---------- */
  window.img = function (n) { return 'assets/img/' + n + '.jpg'; };

  /* ---------- نمادها (SVG داخلی) ---------- */
  var I = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    check: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8.5 12.5 2.5 2.5 5-6"/>',
    chat: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M9 11h6M9 14h4"/>',
    bell: '<path d="M18 9a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M15.5 14a6.5 6.5 0 0 1 6 6"/>',
    flow: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M6 8.5V12h12V8.5M12 12v3.5"/>',
    shield: '<path d="M12 3 5 6v5c0 5 3.5 8.5 7 10 3.5-1.5 7-5 7-10V6z"/><path d="m9.5 11.5 2 2 3.5-4"/>',
    coins: '<circle cx="9" cy="9" r="5.5"/><path d="M14.5 7.5a5.5 5.5 0 1 1-6.9 8.4"/><path d="M4 20h12"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8 13 5a7.2 7.2 0 0 1 2.5 1l2.3-.9 1.6 2.7-1.8 1.7a7 7 0 0 1 0 2.6l1.8 1.7-1.6 2.7-2.3-.9a7.2 7.2 0 0 1-2.5 1L12 21.2 11 19a7.2 7.2 0 0 1-2.5-1l-2.3.9-1.6-2.7 1.8-1.7a7 7 0 0 1 0-2.6L4.6 10.2 6.2 7.5l2.3.9A7.2 7.2 0 0 1 11 5.2z"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5A2.6 2.6 0 0 1 12 7.5c1.5 0 2.5 1 2.5 2.2 0 1.8-2.5 2-2.5 3.8"/><circle cx="12" cy="17" r=".5"/>',
    logout: '<path d="M9 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H9"/><path d="m15 16 4-4-4-4M19 12H9"/>',
    key: '<circle cx="8" cy="14" r="4"/><path d="m11 11 8-8M17 4l2.5 2.5M14.5 6.5 17 9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    dl: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>',
    up: '<path d="M12 20V9M7 13l5-5 5 5M4 4h16"/>',
    print: '<path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2"/><rect x="6" y="14" width="12" height="7"/>',
    file: '<path d="M6 3h8l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M13 3v5h5"/>',
    eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
    edit: '<path d="M4 20h4L20.5 7.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 6.5 3 3"/>',
    send: '<path d="M22 2 11 13M22 2 15 22l-4-9-9-4z"/>',
    building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    doc: '<path d="M6 3h8l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M9 12h6M9 16h6"/>'
  };
  window.ic = function (n, w) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="width:' + (w || 16) + 'px;height:' + (w || 16) + 'px">' + I[n] + '</svg>';
  };
  window.logo = function (s) {
    return '<svg viewBox="0 0 48 48" style="width:' + s + 'px;height:' + s + 'px" aria-hidden="true">' +
      '<path d="M24 26C18 12 8 8 4 10c-1 8 4 18 16 20 2.4.4 4-.4 4-4z" fill="#57c3d4"/>' +
      '<path d="M24 26c6-14 16-18 20-16 1 8-4 18-16 20-2.4.4-4-.4-4-4z" fill="#8fdbe8"/>' +
      '<path d="M24 27v13" stroke="#57c3d4" stroke-width="2.6" stroke-linecap="round"/></svg>';
  };

  /* ---------- منوی کناری و نوار بالا ---------- */
  var NAV = [
    { sec: 'عملیات روزانه', items: [
      { id: 'dashboard', t: 'داشبورد', ic: 'grid' },
      { id: 'projects', t: 'پروژه‌ها و پرونده‌ها', ic: 'folder', cnt: 'projects' },
      { id: 'tasks', t: 'وظایف و پیگیری‌ها', ic: 'check', cnt: 'tasks' },
      { id: 'messages', t: 'ارتباطات و پیام‌ها', ic: 'chat', cnt: 'msgs' },
      { id: 'documents', t: 'اسناد و پیوست‌ها', ic: 'doc' }
    ]},
    { sec: 'مدیریت سامانه', items: [
      { id: 'clients', t: 'کارفرمایان و مخاطبان', ic: 'building' },
      { id: 'workflow', t: 'الگوهای گردش کار', ic: 'flow' },
      { id: 'finance', t: 'اطلاعات مالی پروژه‌ها', ic: 'coins' },
      { id: 'users', t: 'کاربران و دسترسی', ic: 'users' },
      { id: 'reports', t: 'گزارش‌گیری مدیریتی', ic: 'chart' },
      { id: 'settings', t: 'پشتیبان‌گیری و تنظیمات', ic: 'gear' }
    ]},
    { sec: 'کمک و راهنما', items: [
      { id: 'support', t: 'پشتیبانی و راهنما', ic: 'help' }
    ]}
  ];

  function counts() {
    var d = window.PV_DATA || { projects: [], tasks: [], msgs: { inbox: [] } };
    return {
      projects: faNum(d.projects.length),
      tasks: faNum(d.tasks.filter(function (t) { return !t.done; }).length),
      msgs: faNum(d.msgs.inbox.length)
    };
  }

  function buildChrome() {
    var body = document.body;
    var page = body.getAttribute('data-page');
    if (!page) return;
    var root = document.getElementById('chrome-root');
    if (!root) return;
    var c = counts();

    var navHtml = NAV.map(function (s) {
      return '<div class="side-sec">' + s.sec + '</div><nav class="nav">' +
        s.items.map(function (it) {
          var cnt = it.cnt ? '<span class="cnt">' + c[it.cnt] + '</span>' : '';
          return '<a href="' + it.id + '.html" class="' + (it.id === page ? 'active' : '') + '">' + ic(it.ic) + '<span>' + it.t + '</span>' + cnt + '</a>';
        }).join('') + '</nav>';
    }).join('');

    var crumb = body.getAttribute('data-crumb') || '';
    root.innerHTML =
      '<aside class="sidebar" id="sidebar">' +
      '<div class="brand">' + logo(34) + '<div class="bn">پروانه CRM<small>PARVANEH ENGINEERING GROUP</small></div></div>' +
      navHtml +
      '<div class="side-user"><img src="' + img('avatar-1') + '" alt="م. رضایی"><div><div class="su-n">م. رضایی</div><div class="su-r">مدیر سامانه — نسخه نمایشی</div></div></div>' +
      '<div class="side-foot">استقرار: سرور داخلی پروانه — <b>v4.0.1</b></div>' +
      '</aside>' +
      '<div class="main"><header class="topbar">' +
      '<button class="iconbtn" id="burger" aria-label="منو">' + ic('menu') + '</button>' +
      '<div class="crumb"><span class="root">فضای کاری</span><span class="sep">/</span><b>' + crumb + '</b></div>' +
      '<div class="top-tools">' +
      '<div class="gsearch">' + ic('search') + '<input id="gq" type="search" placeholder="جستجوی سراسری…" aria-label="جستجو"></div>' +
      '<a class="iconbtn" href="support.html" title="راهنما">' + ic('help') + '</a>' +
      '<button class="iconbtn" id="chpwd" title="تغییر رمز">' + ic('key') + '</button>' +
      '<div class="userchip" id="uchip"><img src="' + img('avatar-1') + '" alt=""><div><div class="un">م. رضایی</div><div class="ur">مدیر سامانه</div></div>' +
      '<div class="menu-drop"><a href="users.html">پروفایل کاربری</a><a href="settings.html">تنظیمات سامانه</a><button class="danger" id="logout">خروج از حساب</button></div></div>' +
      '</div></header><div class="content" id="content-wrap"></div></div>';

    var wrap = document.getElementById('content-wrap');
    var pc = document.getElementById('page-content');
    while (pc && pc.firstChild) wrap.appendChild(pc.firstChild);
    if (pc) pc.remove();

    /* رفتارها */
    document.getElementById('burger').addEventListener('click', function () {
      document.getElementById('sidebar').classList.toggle('open');
    });
    var chip = document.getElementById('uchip');
    chip.addEventListener('click', function (e) {
      if (e.target.closest('.menu-drop')) return;
      chip.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (!chip.contains(e.target)) chip.classList.remove('open');
    });
    document.getElementById('logout').addEventListener('click', function () {
      confirmDlg('خروج از حساب', 'از حساب کاربری خود خارج می‌شوید؟', 'خروج', function () {
        location.href = 'index.html';
      });
    });
    document.getElementById('chpwd').addEventListener('click', function () {
      var m = openModal('تغییر رمز عبور',
        '<div class="field"><label>رمز عبور فعلی</label><input type="password" id="pc0" placeholder="••••••••"></div>' +
        '<div class="form-row"><div class="field"><label>رمز جدید</label><input type="password" id="pc1" placeholder="حداقل ۸ کاراکتر"></div>' +
        '<div class="field"><label>تکرار رمز جدید</label><input type="password" id="pc2"></div></div>' +
        '<p class="hint" style="color:var(--muted);font-size:12px">در نسخه نمایشی، تغییر رمز فقط روی نمونه آزمایشی اعمال می‌شود.</p>',
        '<button class="btn btn-ghost" data-close>انصراف</button><button class="btn" id="pwdok">ثبت تغییر</button>');
      m.querySelector('#pwdok').addEventListener('click', function () {
        var a = m.querySelector('#pc1').value, b = m.querySelector('#pc2').value;
        if (a.length < 8) { toast('رمز جدید باید حداقل ۸ کاراکتر باشد.', 'err'); return; }
        if (a !== b) { toast('تکرار رمز با رمز جدید یکسان نیست.', 'err'); return; }
        closeModal(); toast('رمز عبور با موفقیت به‌روزرسانی شد.');
      });
    });

    /* جستجوی سراسری: فیلتر ردیف‌ها/کارت‌های همان صفحه */
    var gi = document.getElementById('gq');
    gi.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      var q = gi.value.trim();
      var items = document.querySelectorAll('[data-searchable]');
      if (!items.length) { toast('موردی برای جستجو در این صفحه یافت نشد.'); return; }
      if (!q) { items.forEach(function (el) { el.style.display = ''; }); toast('فیلتر جستجو پاک شد.'); return; }
      var n = 0;
      items.forEach(function (el) {
        var hit = el.textContent.indexOf(q) > -1;
        el.style.display = hit ? '' : 'none';
        if (hit) n++;
      });
      toast(faNum(n) + ' نتیجه برای «' + q + '» یافت شد.');
    });
  }

  /* ---------- تاریخ امروز (شمسی، از خود مرورگر) ---------- */
  window.todayFa = function () {
    try {
      return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'full' }).format(new Date());
    } catch (e) { return 'پنجشنبه ۱۵ آذر ۱۴۰۵'; }
  };

  document.addEventListener('DOMContentLoaded', buildChrome);
})();
