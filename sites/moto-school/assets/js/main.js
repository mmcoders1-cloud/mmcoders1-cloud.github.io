/* ============================================================
   ایمن‌ران — منطق مشترک سایت
   ============================================================ */

(function () {
  'use strict';

  document.documentElement.classList.add('js');

  const ICON = {
    check: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    x: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    phone: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    user: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    eye: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    cal: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    play: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4.5v15a1 1 0 0 0 1.54.84l11.2-7.5a1 1 0 0 0 0-1.68L7.54 3.66A1 1 0 0 0 6 4.5z"/></svg>',
    like: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    video: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;color:var(--brand)"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>',
    success: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/></svg>',
    info: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>'
  };

  /* ---------- هدر و دکمه بالا ---------- */
  const header = document.querySelector('.site-header');
  const fabTop = document.querySelector('.fab-top');
  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (fabTop) fabTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (fabTop) fabTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- منوی موبایل ---------- */
  const mm = document.getElementById('mobileMenu');
  const burger = document.querySelector('.burger');
  if (mm) {
    burger && burger.addEventListener('click', () => { mm.classList.add('open'); document.body.classList.add('modal-locked'); });
    mm.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    const closeBtn = mm.querySelector('.mm-close');
    closeBtn && closeBtn.addEventListener('click', closeMenu);
  }
  function closeMenu() { if (mm) { mm.classList.remove('open'); document.body.classList.remove('modal-locked'); } }

  /* ---------- لینک فعال ناوبری ---------- */
  (function markActive() {
    let file = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link[data-page]').forEach(a => {
      if (a.dataset.page === file) a.classList.add('active');
    });
  })();

  /* ---------- ظهور با اسکرول ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .06, rootMargin: '0px 0px 60px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- شمارنده آمار ---------- */
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      const el = e.target, target = parseInt(el.dataset.count, 10), suffix = el.dataset.suffix || '';
      const t0 = performance.now(), dur = 1500;
      (function tick(now) {
        const p = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
        el.innerHTML = faNum(Math.round(target * eased)) + (suffix ? '<small>' + suffix + '</small>' : '');
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: .4 });
  document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

  /* ---------- توست ---------- */
  let toastWrap = document.querySelector('.toast-wrap');
  if (!toastWrap) { toastWrap = document.createElement('div'); toastWrap.className = 'toast-wrap'; document.body.appendChild(toastWrap); }
  window.showToast = function (msg, ok = true) {
    const t = document.createElement('div');
    t.className = 'toast' + (ok ? '' : ' err');
    t.innerHTML = (ok ? ICON.success : ICON.info) + '<span>' + msg + '</span>';
    toastWrap.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 3400);
  };

  /* ---------- کپی شماره تماس ---------- */
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt);
    }
    return new Promise((res, rej) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy') ? res() : rej();
        ta.remove();
      } catch (e) { rej(e); }
    });
  }
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      copyText(btn.dataset.copy || '09123456789')
        .then(() => showToast('شماره تماس کپی شد؛ منتظر تماس شما هستیم.'))
        .catch(() => showToast('کپی خودکار ممکن نشد؛ شماره را یادداشت کنید: ' + SITE.phoneDisplay, false));
    });
  });

  /* ---------- آکاردئون سوالات ---------- */
  document.querySelectorAll('.faq-q').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const ans = item.querySelector('.faq-a');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(o => {
        o.classList.remove('open');
        const a = o.querySelector('.faq-a'); if (a) a.style.maxHeight = '0px';
      });
      if (!isOpen) { item.classList.add('open'); ans.style.maxHeight = ans.scrollHeight + 'px'; }
    });
  });

  /* ---------- مودال عمومی ---------- */
  function lockBody() { document.body.classList.add('modal-locked'); }
  function unlockBody() { document.body.classList.remove('modal-locked'); }
  function wireOverlay(ov) {
    ov.addEventListener('click', e => { if (e.target === ov) closeModal(ov); });
    ov.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => closeModal(ov)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('open')) closeModal(ov); });
  }
  function closeModal(ov) { ov.classList.remove('open'); unlockBody(); const v = ov.querySelector('video'); if (v) { v.pause(); } }

  /* ---------- مودال موفقیت ثبت‌نام/پیام ---------- */
  function successModal(title, html) {
    const ov = document.createElement('div');
    ov.className = 'modal-overlay';
    ov.innerHTML =
      '<div class="modal-box" style="text-align:center;padding:44px 34px 36px">' +
      '<button class="modal-close" data-close aria-label="بستن">' + ICON.x + '</button>' +
      '<div style="width:76px;height:76px;border-radius:50%;background:var(--ok-soft);color:var(--ok);display:flex;align-items:center;justify-content:center;margin:0 auto 18px">' +
      '<svg class="ic" style="width:38px;height:38px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/></svg></div>' +
      '<h3 style="font-size:1.25rem">' + title + '</h3>' +
      '<div style="font-size:.92rem;color:var(--muted);line-height:2.1;margin-top:12px">' + html + '</div>' +
      '<button class="btn btn-primary btn-block mt-3" data-close>متوجه شدم</button>' +
      '</div>';
    document.body.appendChild(ov);
    wireOverlay(ov);
    requestAnimationFrame(() => ov.classList.add('open'));
    lockBody();
    return ov;
  }

  /* ---------- فرم‌ها ---------- */
  const enDigits = s => String(s).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const phoneOK = p => /^09\d{9}$/.test(enDigits(p).replace(/[\s-]/g, ''));

  function setError(input, msg) {
    const f = input.closest('.field');
    if (!f) return;
    f.classList.toggle('error', !!msg);
    const err = f.querySelector('.field-err');
    if (err && msg) err.innerHTML = ICON.info + '<span>' + msg + '</span>';
  }
  function liveClear(form) {
    form.querySelectorAll('input,select,textarea').forEach(i => {
      i.addEventListener('input', () => setError(i, null));
      i.addEventListener('change', () => setError(i, null));
    });
  }

  const regForm = document.getElementById('registerForm');
  if (regForm) {
    liveClear(regForm);
    regForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = regForm.name, phone = regForm.phone, course = regForm.course, slot = regForm.slot;
      let ok = true;
      if (name.value.trim().length < 3) { setError(name, 'نام و نام خانوادگی را کامل وارد کنید.'); ok = false; }
      if (!phoneOK(phone.value)) { setError(phone, 'شماره موبایل معتبر وارد کنید (مثل ۰۹۱۲۳۴۵۶۷۸۹).'); ok = false; }
      if (!course.value) { setError(course, 'یکی از دوره‌ها را انتخاب کنید.'); ok = false; }
      if (!ok) return;
      const regs = lsGet(LS.regs, []);
      const code = 'IM-' + String(Math.floor(1000 + Math.random() * 9000));
      regs.push({ name: name.value.trim(), phone: enDigits(phone.value).replace(/[\s-]/g, ''), course: course.value, slot: slot.value, code, ts: Date.now() });
      lsSet(LS.regs, regs);
      const last = regs[regs.length - 1];
      const cName = COURSES.find(c => c.id === last.course);
      regForm.reset();
      successModal('ثبت‌نام شما دریافت شد',
        '<b style="color:var(--ink)">' + last.name + ' عزیز، خوش آمدید!</b><br>' +
        'درخواست شما برای «' + (cName ? cName.label : 'دوره') + '» ثبت شد و کد پیگیری شما <b class="ltr" style="color:var(--brand-600)">' + code + '</b> است.<br>' +
        'استاد شریفی حداکثر تا ۲۴ ساعت آینده برای هماهنگی جلسه اول با شما تماس می‌گیرد.');
      showToast('ثبت‌نام با موفقیت ذخیره شد.');
    });
  }

  const msgForm = document.getElementById('contactForm');
  if (msgForm) {
    liveClear(msgForm);
    msgForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = msgForm.name, phone = msgForm.phone, text = msgForm.message;
      let ok = true;
      if (name.value.trim().length < 3) { setError(name, 'نام خود را کامل وارد کنید.'); ok = false; }
      if (!phoneOK(phone.value)) { setError(phone, 'شماره موبایل معتبر وارد کنید.'); ok = false; }
      if (text.value.trim().length < 10) { setError(text, 'پیام شما کوتاه است؛ کمی بیشتر توضیح دهید.'); ok = false; }
      if (!ok) return;
      const msgs = lsGet(LS.msgs, []);
      msgs.push({ name: name.value.trim(), phone: enDigits(phone.value).replace(/[\s-]/g, ''), message: text.value.trim(), ts: Date.now() });
      lsSet(LS.msgs, msgs);
      msgForm.reset();
      showToast('پیام شما ارسال شد؛ خیلی زود پاسخ می‌دهیم.');
    });
  }

  /* ---------- مودال پخش ویدیو ---------- */
  let videoModal = null, currentVideo = null;
  function getVideoModal() {
    if (videoModal) return videoModal;
    videoModal = document.createElement('div');
    videoModal.className = 'modal-overlay';
    videoModal.innerHTML =
      '<div class="modal-box wide">' +
      '<button class="modal-close" data-close aria-label="بستن">' + ICON.x + '</button>' +
      '<div class="player-wrap"><video id="sitePlayer" controls playsinline preload="metadata"></video></div>' +
      '<div class="v-info">' +
      '<h3 id="vmTitle"></h3>' +
      '<div class="v-meta-row">' +
      '<span>' + ICON.user + '<b id="vmStudent"></b></span>' +
      '<span id="vmLevel"></span>' +
      '<span>' + ICON.cal + '<span id="vmDate"></span></span>' +
      '<span>' + ICON.eye + '<span id="vmViews"></span></span>' +
      '</div>' +
      '<p id="vmDesc" style="font-size:.9rem;color:var(--muted);line-height:2.05;margin-top:14px"></p>' +
      '<div class="v-cta">' +
      '<a class="btn btn-primary" href="tel:' + SITE.phoneTel + '">' + ICON.phone + ' تماس برای ثبت‌نام</a>' +
      '<a class="btn btn-outline" href="courses.html">مشاهده دوره‌ها</a>' +
      '</div></div></div>';
    document.body.appendChild(videoModal);
    wireOverlay(videoModal);
    return videoModal;
  }
  function viewsOf(id) {
    const v = lsGet(LS.views, {});
    return (VIDEOS.find(x => x.id === id) || { baseViews: 0 }).baseViews + (v[id] || 0);
  }
  window.openVideo = function (id) {
    const data = VIDEOS.find(v => v.id === id);
    if (!data) return;
    currentVideo = data;
    const m = getVideoModal();
    const vid = m.querySelector('#sitePlayer');
    vid.src = data.src;
    vid.poster = data.poster;
    document.getElementById('vmTitle').textContent = 'تمرین: ' + data.title;
    document.getElementById('vmStudent').textContent = data.student;
    const lv = document.getElementById('vmLevel');
    lv.innerHTML = '<i class="course-level ' + data.levelClass + '" style="font-style:normal">' + data.level + '</i>';
    document.getElementById('vmDate').textContent = faDigit(data.date);
    document.getElementById('vmDesc').textContent = data.desc;
    const seen = sessionStorage.getItem('imaran_seen_' + id);
    if (!seen) { sessionStorage.setItem('imaran_seen_' + id, '1'); const v = lsGet(LS.views, {}); v[id] = (v[id] || 0) + 1; lsSet(LS.views, v); }
    document.getElementById('vmViews').textContent = faNum(viewsOf(id)) + ' بازدید';
    m.classList.add('open');
    lockBody();
    vid.play().catch(() => {});
    refreshLikeButtons && refreshLikeButtons();
  };

  /* ---------- کارت‌های ویدیوی صفحه اصلی ---------- */
  const previewRow = document.getElementById('videoPreview');
  if (previewRow) {
    previewRow.innerHTML = VIDEOS.map(v =>
      '<article class="video-card reveal">' +
      '<div class="v-thumb" data-video="' + v.id + '" role="button" aria-label="پخش ویدیو ' + v.title + '" tabindex="0">' +
      '<img src="' + v.poster + '" alt="ویدیو تمرین ' + v.title + ' — ' + v.student + '" loading="lazy">' +
      '<div class="v-play"><span>' + ICON.play + '</span></div>' +
      '<span class="v-dur">' + v.duration + '</span>' +
      '</div>' +
      '<div class="v-body">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px">' +
      '<h3 class="v-title">' + v.title + '</h3>' +
      '<span class="course-level ' + v.levelClass + '" style="flex:none">' + v.level + '</span>' +
      '</div>' +
      '<p class="v-desc">' + v.desc.slice(0, 86) + '…</p>' +
      '<div class="v-foot">' +
      '<span class="v-student">' + ICON.user + v.student + '</span>' +
      '<span class="v-actions"><span>' + ICON.eye.replace('class="ic"', 'class="ic" style="width:16px;height:16px"') + faNum(viewsOf(v.id)) + '</span></span>' +
      '</div></div></article>'
    ).join('');
    previewRow.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }

  /* کلیک روی هر کارت ویدیو در هر صفحه */
  document.addEventListener('click', e => {
    const thumb = e.target.closest('[data-video]');
    if (thumb) window.openVideo(thumb.dataset.video);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const thumb = e.target.closest && e.target.closest('[data-video]');
      if (thumb) window.openVideo(thumb.dataset.video);
    }
  });

  /* برای صفحه گالری (videos.js) */
  window.ICON = ICON;
  window.refreshLikeButtons = null;
  window.viewsOf = viewsOf;
})();
