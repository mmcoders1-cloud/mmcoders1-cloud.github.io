/* ============================================================
   کاردان — هسته مشترک
   احراز سبک، علاقه‌مندی‌ها، مقایسه، توست، رندر کارت، انیمیشن‌ها
   ============================================================ */
'use strict';

/* ---------- ابزارهای پایه ---------- */
const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const faNum = v => String(v).replace(/\d/g, d => FA_DIGITS[+d]);
const toEnDigits = v => String(v)
  .replace(/[۰-۹]/g, d => FA_DIGITS.indexOf(d))
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const fmt = n => faNum(Number(n).toLocaleString('en-US'));
const faPrice = n => fmt(n) + ' تومان';

/* ذخیره‌سازی محلی با پیشوند اختصاصی */
const store = {
  get(k, fb) { try { const v = localStorage.getItem('kd_' + k); return v === null ? fb : JSON.parse(v); } catch (e) { return fb; } },
  set(k, v) { try { localStorage.setItem('kd_' + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem('kd_' + k); } catch (e) {} },
};

/* تاریخ شمسی بدون کتابخانه */
const faDate = (date, opt) => new Intl.DateTimeFormat('fa-IR', opt || { weekday: 'long', day: 'numeric', month: 'long' }).format(date);

/* هش ساده برای نمونه‌گیری پایدار (اسلات‌های اشغال) */
const hashStr = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

/* ---------- آیکون‌های SVG قابل استفاده در رندر داینامیک ---------- */
const ICONS = {
  star: '<svg class="icon icon--fill" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  heart: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
  check: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
  x: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  pin: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  clock: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  swap: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><polyline points="17 2 21 6 17 10"/><path d="M21 6H8"/><polyline points="7 22 3 18 7 14"/><path d="M3 18h13"/></svg>',
  arrow: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
  calendar: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  user: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  verified: '<svg class="icon icon--fill" viewBox="0 0 24 24"><path d="M12 1.7l2.4 1.8 3-.2 1 2.8 2.5 1.7-.8 2.9.8 2.9-2.5 1.7-1 2.8-3-.2L12 22.3l-2.4-1.8-3 .2-1-2.8L3.1 16.2l.8-2.9-.8-2.9L5.6 8.7l1-2.8 3 .2z" opacity=".95"/><path d="M9.2 12.2l2 2 3.8-4.2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  info: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  search: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  sparkle: '<svg class="icon icon--fill" viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.4L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.6L19 15z" opacity=".7"/></svg>',
  shield: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 11.5 11.5 14 15.5 9.5"/></svg>',
  wallet: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M16 13h3"/><path d="M2 10h20"/><path d="M6 6V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"/></svg>',
  bell: '<svg class="icon icon--stroke" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
};

/* ---------- توست ---------- */
function toast(msg, type) {
  let box = $('.toasts');
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = 'toast ' + (type === 'err' ? 'toast--err' : 'toast--ok');
  t.innerHTML = (type === 'err' ? ICONS.x : ICONS.check) + '<span>' + msg + '</span>';
  box.appendChild(t);
  setTimeout(() => { t.classList.add('toast--out'); setTimeout(() => t.remove(), 320); }, 3400);
}

/* ---------- کاربر ---------- */
const user = {
  get() { return store.get('user', null); },
  set(u) { store.set('user', u); renderUserChip(); document.dispatchEvent(new CustomEvent('kd:user-changed')); },
  clear() { store.del('user'); renderUserChip(); document.dispatchEvent(new CustomEvent('kd:user-changed')); },
};

function renderUserChip() {
  const u = user.get();
  $$('[data-auth-area]').forEach(area => {
    const chip = area.querySelector('.user-chip');
    const login = area.querySelector('.btn-auth');
    if (u) {
      if (login) login.style.display = 'none';
      if (chip) {
        chip.classList.add('user-chip--show');
        chip.querySelector('.user-chip__ava').textContent = u.name.trim().charAt(0);
        chip.querySelector('.user-chip__name').textContent = u.name.split(' ')[0];
      }
    } else {
      if (login) login.style.display = '';
      if (chip) chip.classList.remove('user-chip--show');
    }
  });
  const acctName = $('#acct-name');
  if (acctName && u) { acctName.textContent = u.name; $('#acct-phone').textContent = faNum(toEnDigits(u.phone)); }
}

/* ---------- مودال احراز هویت ---------- */
function buildAuthModal() {
  if ($('#auth-overlay')) return;
  const el = document.createElement('div');
  el.className = 'overlay'; el.id = 'auth-overlay';
  el.innerHTML =
    '<div class="modal" role="dialog" aria-modal="true" aria-label="ورود یا ثبت‌نام">' +
    '<button class="modal__close" type="button" aria-label="بستن">' + ICONS.x + '</button>' +
    '<h3 id="am-title">خوش آمدید</h3>' +
    '<p class="m-desc">برای رزرو نوبت، ذخیره علاقه‌مندی‌ها و مدیریت حساب، وارد شوید یا ثبت‌نام کنید.</p>' +
    '<div class="modal__tabs"><button type="button" data-tab="login" class="on">ورود</button><button type="button" data-tab="reg">ثبت‌نام</button></div>' +
    '<form id="auth-form" novalidate>' +
    '<div class="field" data-f="name" style="display:none"><label for="af-name">نام و نام خانوادگی</label><input class="input" id="af-name" type="text" placeholder="مثلاً سارا محمدی" autocomplete="name"></div>' +
    '<div class="field"><label for="af-phone">شماره موبایل</label><input class="input" id="af-phone" type="tel" inputmode="tel" placeholder="۰۹۱۲ ··· ····" autocomplete="tel"></div>' +
    '<div class="field" data-f="city" style="display:none"><label for="af-city">شهر</label><select class="input" id="af-city"><option>تهران</option><option>کرج</option><option>اصفهان</option><option>مشهد</option><option>شیراز</option><option>تبریز</option></select></div>' +
    '<p class="form-err" id="auth-err">شماره موبایل معتبر نیست؛ با ۰۹ شروع شده و ۱۱ رقم است.</p>' +
    '<button class="btn btn--primary btn--block" type="submit" id="auth-submit">ورود</button>' +
    '<p class="cta__hint" style="color:var(--muted)">با ورود، قوانین کاردان را می‌پذیرید.</p>' +
    '</form></div>';
  document.body.appendChild(el);

  let mode = 'login';
  const sync = () => {
    $$('[data-tab]', el).forEach(b => b.classList.toggle('on', b.dataset.tab === mode));
    $('[data-f="name"]', el).style.display = mode === 'reg' ? '' : 'none';
    $('[data-f="city"]', el).style.display = mode === 'reg' ? '' : 'none';
    $('#am-title', el).textContent = mode === 'reg' ? 'ساخت حساب کاربری' : 'خوش آمدید';
    $('#auth-submit', el).textContent = mode === 'reg' ? 'ثبت‌نام و ورود' : 'ورود';
  };
  $$('[data-tab]', el).forEach(b => b.addEventListener('click', () => { mode = b.dataset.tab; sync(); }));

  const close = () => el.classList.remove('overlay--show');
  $('.modal__close', el).addEventListener('click', close);
  el.addEventListener('click', e => { if (e.target === el) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  $('#auth-form', el).addEventListener('submit', e => {
    e.preventDefault();
    const err = $('#auth-err', el);
    const phone = toEnDigits($('#af-phone', el).value).replace(/[\s-]/g, '');
    if (!/^09\d{9}$/.test(phone)) { err.classList.add('form-err--show'); return; }
    err.classList.remove('form-err--show');
    if (mode === 'reg') {
      const name = $('#af-name', el).value.trim();
      if (name.length < 3) { err.textContent = 'لطفاً نام و نام خانوادگی را کامل وارد کنید.'; err.classList.add('form-err--show'); return; }
      err.classList.remove('form-err--show');
      const existed = store.get('user', null);
      if (existed && existed.phone === phone) { user.set({ name, phone, city: $('#af-city', el).value, mode: 'reg' }); }
      else user.set({ name, phone, city: $('#af-city', el).value, mode: 'reg' });
      toast('حساب شما ساخته شد؛ خوش آمدید ' + name.split(' ')[0] + '!');
    } else {
      const saved = store.get('user', null);
      if (!saved) { err.textContent = 'حسابی با این شماره یافت نشد؛ لطفاً ثبت‌نام کنید.'; err.classList.add('form-err--show'); return; }
      if (saved.phone !== phone) { err.textContent = 'این شماره با حساب فعال شما یکسان نیست.'; err.classList.add('form-err--show'); return; }
      toast('خوش برگشتید، ' + saved.name.split(' ')[0] + '!');
    }
    close();
  });
  sync();
}
function openAuth(mode) {
  buildAuthModal();
  if (mode) $$('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === mode));
  $('#auth-overlay').classList.add('overlay--show');
}

/* ---------- علاقه‌مندی‌ها ---------- */
const favs = {
  list() { return store.get('favs', []); },
  has(id) { return this.list().includes(id); },
  toggle(id) {
    const l = this.list(); const i = l.indexOf(id);
    if (i > -1) { l.splice(i, 1); toast('از علاقه‌مندی‌ها حذف شد'); } else { l.push(id); toast('به علاقه‌مندی‌ها اضافه شد'); }
    store.set('favs', l); syncFavUI();
    return i === -1;
  },
};
function syncFavUI() {
  const list = favs.list();
  $$('[data-fav]').forEach(btn => {
    const on = list.includes(btn.dataset.fav);
    btn.classList.toggle('heart--on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  $$('[data-fav-count]').forEach(el => { el.textContent = faNum(list.length); });
}

/* ---------- مقایسه ---------- */
const CMP_MAX = 3;
const cmp = {
  list() { return store.get('cmp', []); },
  has(id) { return this.list().includes(id); },
  toggle(id) {
    let l = this.list();
    if (l.includes(id)) { l = l.filter(x => x !== id); toast('از مقایسه حذف شد'); }
    else if (l.length >= CMP_MAX) { toast('حداکثر ' + faNum(CMP_MAX) + ' متخصص قابل مقایسه است', 'err'); return false; }
    else { l.push(id); toast('به مقایسه اضافه شد (' + faNum(l.length) + ' از ' + faNum(CMP_MAX) + ')'); }
    store.set('cmp', l); syncCmpUI(); return true;
  },
};
function syncCmpUI() {
  const list = cmp.list();
  $$('[data-cmp]').forEach(box => {
    box.classList.toggle('cmp-check--on', list.includes(box.dataset.cmp));
    box.querySelector('input').checked = list.includes(box.dataset.cmp);
  });
  $$('[data-cmp-count]').forEach(el => { el.textContent = faNum(list.length); });
  const tray = $('#cmp-tray');
  if (tray) {
    tray.classList.toggle('tray--show', list.length > 0);
    const chips = $('.tray__chips', tray);
    chips.innerHTML = '';
    list.forEach(id => {
      const p = getProvider(id);
      const chip = document.createElement('span');
      chip.className = 'tray__chip';
      chip.innerHTML = '<span>' + p.name + '</span><button type="button" aria-label="حذف از مقایسه">' + ICONS.x + '</button>';
      chip.querySelector('button').addEventListener('click', () => cmp.toggle(id));
      chips.appendChild(chip);
    });
    $('.tray__hint', tray).textContent = list.length >= 2
      ? 'آماده مقایسه است'
      : 'برای مقایسه، حداقل ' + faNum(2) + ' متخصص انتخاب کنید';
    const go = $('.tray .btn', tray);
    if (go) go.disabled = list.length < 2;
  }
}

/* ---------- رندر کارت متخصص ---------- */
function renderProviderCard(p, opts) {
  opts = opts || {};
  const va = p.verified ? '<span class="p-va" title="احراز هویت شده">' + ICONS.check + '</span>' : '';
  const heartOn = favs.has(p.id);
  const cmpOn = cmp.has(p.id);
  const el = document.createElement('article');
  el.className = 'p-card reveal';
  el.innerHTML =
    '<div class="p-card__top">' +
      '<div class="p-ava" style="background:linear-gradient(135deg,' + p.grad[0] + ',' + p.grad[1] + ')">' + p.name.charAt(0) + va + '</div>' +
      '<div style="flex:1;min-width:0">' +
        '<div class="p-card__name">' + p.name + '</div>' +
        '<div class="p-card__title">' + p.title + '</div>' +
        '<div class="p-card__rate">' + ICONS.star + faNum(p.rating) + ' <span>(' + faNum(p.reviews) + ' نظر)</span></div>' +
      '</div>' +
    '</div>' +
    '<div class="p-card__tags">' +
      '<span class="tag tag--brand">' + getCat(p.cat).name + '</span>' +
      p.tags.slice(0, 2).map(t => '<span class="tag">' + t + '</span>').join('') +
    '</div>' +
    '<div class="p-card__foot">' +
      '<div class="p-card__price"><small>شروع خدمات از</small><b>' + faPrice(p.from) + '</b></div>' +
      '<div class="p-card__actions">' +
        '<button type="button" class="icon-btn heart' + (heartOn ? ' heart--on' : '') + '" data-fav="' + p.id + '" aria-label="افزودن به علاقه‌مندی‌ها" aria-pressed="' + heartOn + '">' + ICONS.heart + '</button>' +
        (opts.compare ? '<label class="cmp-check' + (cmpOn ? ' cmp-check--on' : '') + '" data-cmp="' + p.id + '"><input type="checkbox" ' + (cmpOn ? 'checked' : '') + '><span class="box">' + ICONS.check + '</span>مقایسه</label>' : '') +
        '<a class="btn btn--ghost btn--sm" href="provider.html?id=' + p.id + '">رزرو' + ICONS.arrow.replace('icon icon--stroke', 'icon icon--stroke icon--fwd') + '</a>' +
      '</div>' +
    '</div>';
  return el;
}

/* ---------- اتصال رویدادهای سراسری ---------- */
function bindGlobalEvents() {
  /* علاقه‌مندی */
  document.addEventListener('click', e => {
    const h = e.target.closest('[data-fav]');
    if (h) {
      const added = favs.toggle(h.dataset.fav);
      if (added) { h.classList.add('heart-pop'); setTimeout(() => h.classList.remove('heart-pop'), 450); }
    }
  });
  /* مقایسه */
  document.addEventListener('change', e => {
    const box = e.target.closest('[data-cmp]');
    if (box) { const ok = cmp.toggle(box.dataset.cmp); if (!ok) box.querySelector('input').checked = false; }
  });
}

/* ---------- هدر و منوی موبایل ---------- */
function initHeader() {
  const header = $('.header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const mnav = $('#mnav');
  if (mnav) {
    const open = () => { mnav.classList.add('mnav--open'); document.body.style.overflow = 'hidden'; };
    const close = () => { mnav.classList.remove('mnav--open'); document.body.style.overflow = ''; };
    $$('[data-mnav-open]').forEach(b => b.addEventListener('click', open));
    $$('[data-mnav-close]', mnav).forEach(b => b.addEventListener('click', close));
    $$('.mnav__link', mnav).forEach(a => a.addEventListener('click', close));
    mnav.addEventListener('click', e => { if (e.target === mnav) close(); });
  }
}

/* ---------- انیمیشن نمایش با اسکرول ---------- */
const io = ('IntersectionObserver' in window) ? new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }) : null;

function observeReveals() {
  const els = $$('.reveal:not(.in)');
  if (io) els.forEach(el => io.observe(el)); else els.forEach(el => el.classList.add('in'));
}

/* ---------- شمارنده‌ها ---------- */
function initCounters() {
  const els = $$('[data-count]');
  if (!els.length) return;
  const run = el => {
    const target = +el.dataset.count;
    const dur = 1400; const t0 = performance.now();
    const step = now => {
      const k = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(target * eased));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const cio = ('IntersectionObserver' in window) ? new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); } });
  }, { threshold: 0.5 }) : null;
  els.forEach(el => cio ? cio.observe(el) : run(el));
}

/* ---------- آکاردئون پرسش‌ها ---------- */
function initAccordions() {
  $$('.acc').forEach(item => {
    const btn = $('.acc__btn', item);
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      $$('.acc.open').forEach(o => o.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* ---------- فرم دریافت لینک نصب ---------- */
function initDownloadForm() {
  $$('.dl-form').forEach(f => {
    f.addEventListener('submit', e => {
      e.preventDefault();
      const inp = $('input', f); const err = $('.form-err', f.parentElement);
      const phone = toEnDigits(inp.value).replace(/[\s-]/g, '');
      if (!/^09\d{9}$/.test(phone)) { if (err) err.classList.add('form-err--show'); return; }
      if (err) err.classList.remove('form-err--show');
      const leads = store.get('leads', []);
      if (!leads.includes(phone)) leads.push(phone);
      store.set('leads', leads);
      inp.value = '';
      toast('لینک نصب برای شماره ' + faNum(phone) + ' پیامک شد');
    });
  });
}

/* ---------- فرم ثبت‌نام متخصص و فرم تماس ---------- */
function initPageForms() {
  const psu = $('#psu-form');
  if (psu) {
    psu.addEventListener('submit', e => {
      e.preventDefault();
      const err = $('#psu-err');
      const name = $('#psu-name').value.trim();
      const phone = toEnDigits($('#psu-phone').value).replace(/[\s-]/g, '');
      const cat = $('#psu-cat').value;
      const city = $('#psu-city').value;
      if (name.length < 3) { err.textContent = 'لطفاً نام و نام خانوادگی را کامل وارد کنید.'; err.classList.add('form-err--show'); return; }
      if (!/^09\d{9}$/.test(phone)) { err.textContent = 'شماره موبایل معتبر نیست؛ با ۰۹ شروع شده و ۱۱ رقم است.'; err.classList.add('form-err--show'); return; }
      err.classList.remove('form-err--show');
      const l = store.get('prospects', []);
      l.push({ name: name, phone: phone, cat: cat, city: city, at: Date.now() });
      store.set('prospects', l);
      psu.reset();
      toast('درخواست شما ثبت شد؛ تا ۴۸ ساعت کاری با شما تماس می‌گیریم');
    });
  }

  const cf = $('#contact-form');
  if (cf) {
    cf.addEventListener('submit', e => {
      e.preventDefault();
      const err = $('#cf-err');
      const name = $('#cf-name').value.trim();
      const contact = $('#cf-contact').value.trim();
      const topic = $('#cf-topic').value;
      const msg = $('#cf-msg').value.trim();
      if (name.length < 3) { err.textContent = 'لطفاً نام خود را کامل وارد کنید.'; err.classList.add('form-err--show'); return; }
      if (contact.length < 5) { err.textContent = 'راه ارتباطی (ایمیل یا شماره تماس) را وارد کنید.'; err.classList.add('form-err--show'); return; }
      if (msg.length < 10) { err.textContent = 'متن پیام باید حداقل ۱۰ حرف باشد.'; err.classList.add('form-err--show'); return; }
      err.classList.remove('form-err--show');
      const l = store.get('messages', []);
      l.push({ name: name, contact: contact, topic: topic, msg: msg, at: Date.now() });
      store.set('messages', l);
      cf.reset();
      toast('پیام شما ارسال شد؛ به‌زودی پاسخ می‌دهیم');
    });
  }
}

/* ---------- راه‌اندازی ---------- */
document.addEventListener('DOMContentLoaded', () => {
  bindGlobalEvents();
  initHeader();
  renderUserChip();
  syncFavUI();
  syncCmpUI();
  observeReveals();
  initCounters();
  initAccordions();
  initDownloadForm();
  initPageForms();

  /* دکمه‌های ورود */
  $$('[data-auth-open]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openAuth(b.dataset.authOpen || null); }));

  /* دکمه‌های فروشگاه در فراخوان: هدایت به فرم شماره */
  $$('[data-dl-hint]').forEach(b => b.addEventListener('click', () => {
    const inp = $('.dl-form input');
    if (inp) { inp.focus(); inp.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    toast('شماره موبایلتان را وارد کنید تا لینک نصب پیامک شود');
  }));

  /* سال شمسی فوتر */
  $$('[data-fa-year]').forEach(el => { el.textContent = new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(new Date()); });
});