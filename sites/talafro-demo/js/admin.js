/* طلافرو — داشبورد مدیریت: سایدبار، نمودارها، گردش کار، لاگ (دمو آفلاین) */
(function () {
  var fa = window.faNum, money = window.faMoney, toast = window.toast;

  var IC = {
    dash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/></svg>',
    gem: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 3h10l4 6-9 12L3 9l4-6Z"/><path d="M3 9h18"/></svg>',
    box: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></svg>',
    fin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 20V9M10 20V4M16 20v-7M21 20H3"/></svg>',
    usr: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="3.4"/><path d="M5 20c1.3-3.4 4-5.1 7-5.1s5.7 1.7 7 5.1"/></svg>',
    wf: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 6.5h10M4 12h16M4 17.5h12"/><path d="m17 5 2 2 3.5-3.5" transform="scale(.8) translate(4 1)"/></svg>',
    log: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" stroke-linecap="round" stroke-width="2.2"/></svg>',
    site: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.3 3.8 5.1 3.8 8.5s-1.3 6.2-3.8 8.5c-2.5-2.3-3.8-5.1-3.8-8.5s1.3-6.2 3.8-8.5Z"/></svg>'
  };

  function sideHTML(active) {
    function a(href, ic, label, key, badge) {
      return '<a href="' + href + '" class="' + (active === key ? 'on' : '') + '">' + IC[ic] + '<span>' + label + '</span>' + (badge ? '<span class="badge-count">' + badge + '</span>' : '') + '</a>';
    }
    return '<aside class="adm-side" id="adm-side">' +
      '<a class="logo" href="index.html"><span class="logo-mark"></span><span>طلافرو<small>سامانه مدیریت یکپارچه</small></span></a>' +
      '<span class="grp">مدیریت</span>' +
      a('index.html', 'dash', 'نمای کلی', 'dash') +
      a('products.html', 'gem', 'محصولات و قیمت‌گذاری', 'prd') +
      a('inventory.html', 'box', 'انبار طلا', 'inv') +
      '<span class="grp">مالی و فروش</span>' +
      a('finance.html', 'fin', 'مالی و سود و زیان', 'fin') +
      a('customers.html', 'usr', 'مشتریان', 'cst') +
      '<span class="grp">فرایندها</span>' +
      a('workflow.html', 'wf', 'گردش کار', 'wf', '۳') +
      a('audit.html', 'log', 'لاگ فعالیت‌ها', 'log') +
      '<div style="margin-top:auto;padding-top:14px;border-top:1px solid var(--line)">' +
      a('../index.html', 'site', 'مشاهده سایت فروشگاه', 'site') +
      '</div></aside>';
  }

  window.initAdmin = function (active, title) {
    var side = document.getElementById('adm-side-root');
    if (side) side.outerHTML = sideHTML(active);
    document.getElementById('adm-title').textContent = title;
    var burger = document.getElementById('adm-burger');
    if (burger) burger.addEventListener('click', function () {
      document.getElementById('adm-side').classList.toggle('open');
    });
  };

  /* ---------- نمودارها ---------- */
  function prep(cv) {
    var dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    var ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    return { ctx: ctx, w: w, h: h };
  }

  window.tfLine = function (id, data, labels) {
    var cv = document.getElementById(id); if (!cv) return;
    var p = prep(cv), ctx = p.ctx, w = p.w, h = p.h;
    var pad = { t: 14, b: 26, r: 8, l: 8 };
    var max = Math.max.apply(null, data) * 1.15, min = 0;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
    for (var i = 0; i <= 4; i++) {
      var y = pad.t + (h - pad.t - pad.b) * i / 4;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
      ctx.fillStyle = '#6f665a'; ctx.font = '10px Vazirmatn'; ctx.textAlign = 'right';
      ctx.fillText(fa(Math.round((max - (max * i / 4)) / 1e6)) + 'م', w - 12, y - 4);
    }
    var X = function (i) { return pad.l + (w - pad.l - pad.r) * i / (data.length - 1); };
    var Y = function (v) { return h - pad.b - (v - min) / (max - min) * (h - pad.t - pad.b); };
    var grad = ctx.createLinearGradient(0, pad.t, 0, h - pad.b);
    grad.addColorStop(0, 'rgba(212,175,55,.30)'); grad.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.beginPath(); ctx.moveTo(X(0), Y(data[0]));
    data.forEach(function (v, i) { ctx.lineTo(X(i), Y(v)); });
    ctx.lineTo(X(data.length - 1), h - pad.b); ctx.lineTo(X(0), h - pad.b); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    ctx.beginPath(); ctx.moveTo(X(0), Y(data[0]));
    data.forEach(function (v, i) { ctx.lineTo(X(i), Y(v)); });
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
    data.forEach(function (v, i) {
      if (i === data.length - 1 || i % 3 === 0) {
        ctx.beginPath(); ctx.arc(X(i), Y(v), 3.2, 0, 7); ctx.fillStyle = '#e2c68a'; ctx.fill();
      }
    });
    ctx.fillStyle = '#6f665a'; ctx.font = '10px Vazirmatn'; ctx.textAlign = 'center';
    labels.forEach(function (l, i) { if (i % 3 === 0) ctx.fillText(l, X(i), h - 8); });
  };

  window.tfBars = function (id, labels, s1, s2) {
    var cv = document.getElementById(id); if (!cv) return;
    var p = prep(cv), ctx = p.ctx, w = p.w, h = p.h;
    var pad = { t: 14, b: 26, r: 8, l: 8 };
    var max = Math.max(Math.max.apply(null, s1), Math.max.apply(null, s2)) * 1.15;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,.06)';
    for (var i = 0; i <= 4; i++) {
      var y = pad.t + (h - pad.t - pad.b) * i / 4;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
      ctx.fillStyle = '#6f665a'; ctx.font = '10px Vazirmatn'; ctx.textAlign = 'right';
      ctx.fillText(fa(Math.round((max - (max * i / 4)) / 1e6)) + 'م', w - 12, y - 4);
    }
    var n = labels.length, slot = (w - pad.l - pad.r) / n, bw = Math.min(18, slot / 3.2);
    labels.forEach(function (l, i) {
      var x0 = pad.l + slot * i + slot / 2;
      var v1 = s1[i], v2 = s2[i];
      var h1 = (v1 / max) * (h - pad.t - pad.b), h2 = (v2 / max) * (h - pad.t - pad.b);
      ctx.fillStyle = '#c9a45c';
      ctx.fillRect(x0 - bw - 2, h - pad.b - h1, bw, h1);
      ctx.fillStyle = '#5a6b7d';
      ctx.fillRect(x0 + 2, h - pad.b - h2, bw, h2);
      ctx.fillStyle = '#6f665a'; ctx.font = '10px Vazirmatn'; ctx.textAlign = 'center';
      ctx.fillText(l, x0, h - 8);
    });
  };

  /* ---------- ثبت لاگ دمو ---------- */
  window.tfLog = function (action, entity) {
    try {
      var l = JSON.parse(localStorage.getItem('tf_audit') || '[]');
      l.unshift({ u: 'مدیر سیستم', a: action, e: entity, t: 'همین حالا', ip: '192.168.1.۱۰۱', local: true });
      localStorage.setItem('tf_audit', JSON.stringify(l.slice(0, 30)));
    } catch (e) { }
  };

  /* ---------- گردش کار ---------- */
  var WF_STEPS = ['ثبت درخواست', 'تأیید سرپرست', 'تأیید مدیر', 'اجرا'];
  window.renderWF = function (boxId, requests) {
    var box = document.getElementById(boxId); if (!box) return;
    box.innerHTML = requests.map(function (r, ri) {
      var st = r.state;
      var steps = WF_STEPS.map(function (s, i) {
        var cls = i < st ? 'done' : (i === st && !r.rejected ? 'cur' : '');
        return '<div class="wf-st ' + cls + '">' + s + '</div>';
      }).join('');
      return '<div class="wf-card" data-wf="' + ri + '">' +
        '<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">' +
        '<div><h4>' + r.title + '</h4><span class="by">ثبت‌کننده: ' + r.by + ' · ' + r.date + ' · ' + r.level + '</span></div>' +
        (r.rejected ? '<span class="st-pill s-bad">رد شده</span>' :
          st >= 4 ? '<span class="st-pill s-ok">اجرا شد</span>' :
            '<span class="st-pill s-run">مرحله: ' + WF_STEPS[st] + '</span>') +
        '</div>' +
        '<div class="wf-steps">' + steps + '</div>' +
        (!r.rejected && st < 4 ?
          '<div style="display:flex;gap:8px;justify-content:flex-start;margin-top:10px">' +
          '<button class="mini-btn dz" data-ok="' + ri + '">تأیید مرحله جاری</button>' +
          '<button class="mini-btn rj" data-no="' + ri + '">رد درخواست</button></div>' : '') +
        '</div>';
    }).join('');
  };

  document.addEventListener('click', function (e) {
    var ok = e.target.closest('[data-ok]');
    var no = e.target.closest('[data-no]');
    if (ok && window.TF_WF) {
      var r = window.TF_WF[+ok.dataset.ok];
      r.state++;
      if (r.state >= 4) { toast('درخواست تأیید و اجرا شد.', 'ok'); window.tfLog('اجرا', r.title); }
      else { toast('مرحله «' + WF_STEPS[r.state - 1] + '» تأیید شد — گام بعدی: ' + WF_STEPS[r.state], 'ok'); window.tfLog('تأیید مرحله ' + fa(r.state), r.title); }
      window.renderWF('wf-box', window.TF_WF);
    }
    if (no && window.TF_WF) {
      var r2 = window.TF_WF[+no.dataset.no];
      r2.rejected = true;
      toast('درخواست رد شد و به ثبت‌کننده اطلاع داده شد.', 'bad');
      window.tfLog('رد', r2.title);
      window.renderWF('wf-box', window.TF_WF);
    }
  });
})();
