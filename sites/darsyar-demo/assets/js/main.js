/* درس‌یار — اسکریپت مشترک دمو (بدون وابستگی خارجی) */
(function () {
  'use strict';

  /* ---------- توست ---------- */
  window.toast = function (msg, warn) {
    var wrap = document.querySelector('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    var t = document.createElement('div');
    t.className = 'toast' + (warn ? ' warn' : '');
    t.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg><span></span>';
    t.querySelector('span').textContent = msg;
    wrap.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; t.style.transition = '.4s'; }, 2600);
    setTimeout(function () { t.remove(); }, 3100);
  };

  /* ---------- منوی موبایل ---------- */
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var m = document.querySelector('.mobile-menu');
      m.classList.toggle('open');
      burger.setAttribute('aria-expanded', m.classList.contains('open'));
    });
  }

  /* ---------- آکاردئون سوالات ---------- */
  document.querySelectorAll('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.faq-item');
      var a = item.querySelector('.faq-a');
      var open = item.classList.toggle('open');
      a.style.maxHeight = open ? a.scrollHeight + 'px' : '0';
    });
  });

  /* ---------- شمارنده‌های هیرو ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    var run = function (el) {
      var to = parseInt(el.getAttribute('data-count'), 10), cur = 0;
      var step = Math.max(1, Math.round(to / 60));
      var iv = setInterval(function () {
        cur += step;
        if (cur >= to) { cur = to; clearInterval(iv); }
        el.textContent = cur.toLocaleString('fa-IR');
      }, 24);
    };
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { run(e.target); obs.unobserve(e.target); } });
    }, { threshold: .4 });
    counters.forEach(function (c) { obs.observe(c); });
  }

  /* ---------- فیلتر مدرسین ---------- */
  var chips = document.querySelectorAll('.chip[data-cat]');
  var searchIn = document.getElementById('tSearch');
  var sortSel = document.getElementById('tSort');
  var cards = document.querySelectorAll('[data-tcard]');
  function applyFilter() {
    if (!cards.length) return;
    var cat = document.querySelector('.chip.active[data-cat]');
    var q = searchIn ? searchIn.value.trim() : '';
    var list = [];
    cards.forEach(function (c) {
      var ok = true;
      if (cat && cat.getAttribute('data-cat') !== 'all' && c.getAttribute('data-cat') !== cat.getAttribute('data-cat')) ok = false;
      if (ok && q && c.textContent.indexOf(q) === -1) ok = false;
      if (ok) list.push(c);
      c.style.display = ok ? '' : 'none';
    });
    if (sortSel && sortSel.value === 'cheap') {
      list.sort(function (a, b) { return (+a.getAttribute('data-price')) - (+b.getAttribute('data-price')); });
    } else if (sortSel && sortSel.value === 'rate') {
      list.sort(function (a, b) { return (+b.getAttribute('data-rate')) - (+a.getAttribute('data-rate')); });
    }
    var grid = document.getElementById('teacherGrid');
    if (grid && (sortSel.value === 'cheap' || sortSel.value === 'rate')) {
      list.forEach(function (c) { grid.appendChild(c); });
    }
    var empty = document.getElementById('noResult');
    if (empty) empty.style.display = list.length ? 'none' : 'block';
  }
  var urlCat = new URLSearchParams(location.search).get('cat');
  if (urlCat) {
    var ch = document.querySelector('.chip[data-cat="' + urlCat + '"]');
    if (ch) { chips.forEach(function (c) { c.classList.remove('active'); }); ch.classList.add('active'); }
  }
  chips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('active'); });
      ch.classList.add('active');
      applyFilter();
    });
  });
  if (searchIn) { searchIn.addEventListener('input', applyFilter); }
  if (sortSel) { sortSel.addEventListener('change', applyFilter); }

  /* ---------- رزرو: روزها و اسلات‌ها ---------- */
  var dayTabs = document.querySelectorAll('.day-tab');
  var slotGrid = document.getElementById('slotGrid');
  var slotData = {
    d1: { label: 'شنبه ۱ آذر', slots: ['۰۹:۰۰', '۱۰:۳۰', '۱۴:۰۰', '۱۶:۰۰', '۱۹:۰۰', '۲۰:۳۰'], off: [1, 4] },
    d2: { label: 'یکشنبه ۲ آذر', slots: ['۰۸:۳۰', '۱۱:۰۰', '۱۵:۳۰', '۱۷:۰۰', '۱۹:۳۰'], off: [2] },
    d3: { label: 'دوشنبه ۳ آذر', slots: ['۰۹:۳۰', '۱۲:۰۰', '۱۶:۳۰', '۱۸:۰۰', '۲۱:۰۰'], off: [] },
    d4: { label: 'سه‌شنبه ۴ آذر', slots: ['۱۰:۰۰', '۱۳:۰۰', '۱۵:۰۰', '۱۹:۰۰', '۲۰:۰۰'], off: [0, 3] }
  };
  function renderSlots(day) {
    if (!slotGrid) return;
    var d = slotData[day];
    slotGrid.innerHTML = '';
    d.slots.forEach(function (s, i) {
      var b = document.createElement('button');
      b.className = 'slot';
      b.type = 'button';
      b.innerHTML = s + '<small>۵۵ دقیقه</small>';
      if (d.off.indexOf(i) > -1) { b.classList.add('disabled'); b.setAttribute('disabled', ''); b.innerHTML = s + '<small>تکمیل</small>'; }
      else {
        b.addEventListener('click', function () {
          slotGrid.querySelectorAll('.slot').forEach(function (x) { x.classList.remove('selected'); });
          b.classList.add('selected');
          var sum = document.getElementById('bookSummary');
          if (sum) {
            sum.classList.add('show');
            sum.innerHTML = 'جلسه با <b>' + (document.querySelector('[data-teacher]').getAttribute('data-teacher')) +
              '</b> — <b>' + d.label + '</b> ساعت <b>' + s + '</b> رزرو می‌شود. پس از تأیید، مبلغ از کیف پول شما بلوکه خواهد شد.';
          }
          var btn = document.getElementById('bookBtn');
          if (btn) btn.disabled = false;
        });
      }
      slotGrid.appendChild(b);
    });
  }
  dayTabs.forEach(function (t) {
    t.addEventListener('click', function () {
      dayTabs.forEach(function (x) { x.classList.remove('active'); });
      t.classList.add('active');
      renderSlots(t.getAttribute('data-day'));
    });
  });
  if (dayTabs.length) renderSlots('d1');

  var bookBtn = document.getElementById('bookBtn');
  if (bookBtn) {
    bookBtn.disabled = true;
    bookBtn.addEventListener('click', function () {
      var back = document.getElementById('bookModal');
      if (back) back.classList.add('open');
    });
    var confirmBtn = document.getElementById('confirmBook');
    if (confirmBtn) confirmBtn.addEventListener('click', function () {
      var sel = slotGrid.querySelector('.slot.selected');
      if (sel) { sel.classList.remove('selected'); sel.classList.add('booked'); sel.innerHTML = sel.textContent.split('۵۵')[0] + '<small>رزرو شد</small>'; sel.setAttribute('disabled', ''); }
      document.getElementById('bookModal').classList.remove('open');
      document.getElementById('bookSummary').classList.remove('show');
      bookBtn.disabled = true;
      toast('رزرو شما ثبت شد! جزئیات در پنل دانشجو و پیامک تأیید ارسال می‌شود.');
    });
  }

  /* ---------- مودال عمومی ---------- */
  document.querySelectorAll('[data-close-modal]').forEach(function (b) {
    b.addEventListener('click', function () {
      b.closest('.modal-backdrop').classList.remove('open');
    });
  });
  document.querySelectorAll('.modal-backdrop').forEach(function (b) {
    b.addEventListener('click', function (e) { if (e.target === b) b.classList.remove('open'); });
  });

  /* ---------- اعتبارسنجی فرم‌ها ---------- */
  function validate(form) {
    var ok = true;
    form.querySelectorAll('.field').forEach(function (f) {
      var inp = f.querySelector('input,textarea,select');
      f.classList.remove('error');
      if (!inp || !inp.required) return;
      if (!inp.value.trim() || (inp.type === 'email' && !/^\S+@\S+\.\S+$/.test(inp.value)) || (inp.type === 'tel' && inp.value.replace(/\D/g, '').length < 10)) {
        f.classList.add('error'); ok = false;
      }
    });
    return ok;
  }
  var contactForm = document.getElementById('contactForm');
  if (contactForm) contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (validate(contactForm)) {
      contactForm.reset();
      toast('پیام شما ثبت شد. کارشناسان ما تا ۲۴ ساعت آینده پاسخ می‌دهند.');
    } else toast('لطفاً فیلدهای ستاره‌دار را درست تکمیل کنید.', true);
  });

  /* ---------- ورود / ثبت‌نام ---------- */
  var authTabs = document.querySelectorAll('.auth-tab');
  var authForms = document.querySelectorAll('.auth-form');
  authTabs.forEach(function (t) {
    t.addEventListener('click', function () {
      authTabs.forEach(function (x) { x.classList.remove('active'); });
      t.classList.add('active');
      authForms.forEach(function (f) { f.style.display = f.id === t.getAttribute('data-form') ? 'block' : 'none'; });
    });
  });
  var loginForm = document.getElementById('loginForm');
  if (loginForm) loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var role = loginForm.querySelector('select[name=role]');
    if (validate(loginForm)) {
      toast('خوش آمدید! در حال انتقال به پنل ' + (role.value === 'teacher' ? 'مدرس' : 'دانشجو') + '…');
      setTimeout(function () { location.href = role.value === 'teacher' ? 'panel-teacher.html' : 'panel-student.html'; }, 900);
    } else toast('اطلاعات ورود را کامل کنید.', true);
  });

  /* ---------- کیف پول: برداشت ---------- */
  var withdrawBtn = document.getElementById('withdrawBtn');
  if (withdrawBtn) withdrawBtn.addEventListener('click', function () {
    document.getElementById('withdrawModal').classList.add('open');
  });
  var doWithdraw = document.getElementById('doWithdraw');
  if (doWithdraw) doWithdraw.addEventListener('click', function () {
    document.getElementById('withdrawModal').classList.remove('open');
    toast('درخواست برداشت ثبت شد. تسویه طی ۲۴ ساعت کاری انجام می‌شود.');
  });

  /* ---------- کلاس زنده ---------- */
  var timerEl = document.getElementById('classTimer');
  if (timerEl) {
    var sec = 1032;
    setInterval(function () {
      sec++;
      var m = Math.floor(sec / 60), s = sec % 60;
      timerEl.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }, 1000);
    var micBtn = document.getElementById('micBtn'), camBtn = document.getElementById('camBtn');
    if (micBtn) micBtn.addEventListener('click', function () {
      micBtn.classList.toggle('on');
      toast(micBtn.classList.contains('on') ? 'میکروفن خاموش شد.' : 'میکروفن روشن شد.');
    });
    if (camBtn) camBtn.addEventListener('click', function () {
      camBtn.classList.toggle('on');
      var self = document.querySelector('.tile-self');
      if (self) self.style.opacity = camBtn.classList.contains('on') ? '.35' : '1';
      toast(camBtn.classList.contains('on') ? 'دوربین خاموش شد.' : 'دوربین روشن شد.');
    });
    var chatIn = document.getElementById('chatInput');
    var chatBtn = document.getElementById('chatSend');
    var msgs = document.getElementById('chatMsgs');
    function send() {
      var v = chatIn.value.trim();
      if (!v) return;
      var el = document.createElement('div');
      el.className = 'msg me';
      var b = document.createElement('b'); b.textContent = 'شما';
      el.appendChild(b);
      el.appendChild(document.createTextNode(v));
      msgs.appendChild(el);
      chatIn.value = '';
      msgs.scrollTop = msgs.scrollHeight;
      setTimeout(function () {
        var r = document.createElement('div');
        r.className = 'msg them';
        var rb = document.createElement('b'); rb.textContent = 'مدرس';
        r.appendChild(rb);
        r.appendChild(document.createTextNode('پیام شما دریافت شد ✓ در دمو، گفت‌وگوی واقعی در نسخه اصلی فعال است.'));
        msgs.appendChild(r);
        msgs.scrollTop = msgs.scrollHeight;
      }, 900);
    }
    if (chatBtn) chatBtn.addEventListener('click', send);
    if (chatIn) chatIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
    var leaveBtn = document.getElementById('leaveBtn');
    if (leaveBtn) leaveBtn.addEventListener('click', function () { location.href = 'panel-student.html'; });
  }

  /* ---------- دکمه‌های نمایشی ---------- */
  document.querySelectorAll('[data-demo]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      toast(b.getAttribute('data-demo'), true);
    });
  });
})();
