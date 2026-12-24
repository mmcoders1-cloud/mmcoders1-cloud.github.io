/* ============================================================
   زرنشان | هسته مشترک: نرخ لحظه‌ای طلا، قیمت‌گذاری، سبد خرید،
   احراز هویت پیامکی، هدر/فوتر، دراور سبد، جستجو و اعلان‌ها
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- ابزارهای پایه ---------------- */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const bus = new EventTarget();
  const emit = (n, d = {}) => {
    bus.dispatchEvent(new CustomEvent(n, { detail: d }));
    try { window.dispatchEvent(new CustomEvent('z:' + n, { detail: d })); } catch (e) {}
  };
  const on = (n, f) => bus.addEventListener(n, (e) => f(e.detail));

  const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  const toEnDigits = (s) => String(s == null ? '' : s).replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const faNum = (n, digits) => {
    if (n == null || isNaN(n)) return '—';
    return Number(n).toLocaleString('fa-IR', digits != null
      ? { maximumFractionDigits: digits, minimumFractionDigits: digits }
      : { maximumFractionDigits: 0 });
  };
  const toman = (n) => faNum(Math.round(n)) + ' تومان';
  const shortToman = (n) => {
    n = Math.round(n);
    if (n >= 1e9) return faNum(n / 1e9, n % 1e9 === 0 ? 0 : 2) + ' میلیارد';
    if (n >= 1e6) return faNum(n / 1e6, n % 1e6 === 0 ? 0 : 1) + ' میلیون';
    return faNum(n);
  };
  const clockFmt = (ms) => {
    ms = Math.max(0, ms);
    const s = Math.floor(ms / 1000);
    return faNum(Math.floor(s / 60)).padStart(2, '۰') + ':' + faNum(s % 60).padStart(2, '۰');
  };
  const timeFa = (d = new Date()) => {
    try {
      return new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(d);
    } catch (e) { return ''; }
  };
  const readLS = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } };
  const writeLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const qs = (name) => new URLSearchParams(location.search).get(name);

  /* ---------------- آیکون‌ها ---------------- */
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.6-3.8 3.7-6 7.5-6s6.9 2.2 7.5 6"/>',
    bag: '<path d="M5.5 8h13l1 12.5h-15L5.5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    truck: '<path d="M2.5 6.5h11v9.5h-11zM13.5 9.5h4l3 3v3.5h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    cert: '<circle cx="12" cy="9" r="5"/><path d="m9 13.5-1 7.5 4-2 4 2-1-7.5"/>',
    star: '<path d="m12 3.2 2.7 5.4 6 .9-4.3 4.2 1 5.9-5.4-2.8-5.4 2.8 1-5.9L3.3 9.5l6-.9L12 3.2Z" fill="currentColor" stroke="none"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M6.5 7l.8 12.5h9.4L17.5 7M10 11v5M14 11v5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    arrow: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
    pin: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7 8 6.5L20 7"/>',
    sparkle: '<path d="M12 3.5c.7 4.4 2.1 5.8 6.5 6.5-4.4.7-5.8 2.1-6.5 6.5-.7-4.4-2.1-5.8-6.5-6.5 4.4-.7 5.8-2.1 6.5-6.5ZM19 15.5c.3 1.9.9 2.5 2.8 2.8-1.9.3-2.5.9-2.8 2.8-.3-1.9-.9-2.5-2.8-2.8 1.9-.3 2.5-.9 2.8-2.8Z" fill="currentColor" stroke="none"/>',
    filter: '<path d="M4 6.5h16M7 12h10M10 17.5h4"/>',
    heart: '<path d="M12 20s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.5-3.5M4 5v4h4M4 13a8 8 0 0 0 14.5 3.5M20 19v-4h-4"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.2" stroke-width="2"/>',
    alert: '<path d="M12 4 2.8 19.5h18.4L12 4Z"/><path d="M12 10v4.2M12 17v.2" stroke-width="2"/>',
    box: '<path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9L12 3Z"/><path d="m3.5 7.5 8.5 4.5 8.5-4.5M12 12v9"/>',
    home: '<path d="m3.5 11 8.5-7 8.5 7v9h-5.8v-5.5h-5.4V20H3.5v-9Z"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r="1" fill="currentColor" stroke="none"/>',
    telegram: '<path d="m21 4.5-3 15-5.6-4.2-3 2.8.4-4.8L18 6.5 8.6 12 4 10.4 21 4.5Z"/>',
    whatsapp: '<path d="M4 20l1.2-4A7.8 7.8 0 1 1 12 19.8a7.7 7.7 0 0 1-3.8-1L4 20Z"/><path d="M9 9.5c.4 2.4 2.6 4.4 5 4.8"/>',
    verify: '<path d="m12 2.8 2.3 1.7 2.8-.2.9 2.7 2.4 1.5-.9 2.7.9 2.7-2.4 1.5-.9 2.7-2.8-.2L12 21.2l-2.3-1.7-2.8.2-.9-2.7L3.6 15.5l.9-2.7-.9-2.7L6 8.6l.9-2.7 2.8.2L12 2.8Z"/><path d="m9 12 2.2 2.2L15.2 10"/>'
  };
  const icon = (name, cls = '') =>
    `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  const BRAND_SVG = `
    <svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="21.5" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".5"/>
      <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">
        <path d="M24 7c3.3 4.8 3.5 9.2 0 12.4C20.5 16.2 20.7 11.8 24 7Z"/>
        <path d="M24 7c3.3 4.8 3.5 9.2 0 12.4C20.5 16.2 20.7 11.8 24 7Z" transform="rotate(45 24 24)"/>
        <path d="M24 7c3.3 4.8 3.5 9.2 0 12.4C20.5 16.2 20.7 11.8 24 7Z" transform="rotate(90 24 24)"/>
        <path d="M24 7c3.3 4.8 3.5 9.2 0 12.4C20.5 16.2 20.7 11.8 24 7Z" transform="rotate(135 24 24)"/>
        <path d="M24 7c3.3 4.8 3.5 9.2 0 12.4C20.5 16.2 20.7 11.8 24 7Z" transform="rotate(180 24 24)"/>
        <path d="M24 7c3.3 4.8 3.5 9.2 0 12.4C20.5 16.2 20.7 11.8 24 7Z" transform="rotate(225 24 24)"/>
        <path d="M24 7c3.3 4.8 3.5 9.2 0 12.4C20.5 16.2 20.7 11.8 24 7Z" transform="rotate(270 24 24)"/>
        <path d="M24 7c3.3 4.8 3.5 9.2 0 12.4C20.5 16.2 20.7 11.8 24 7Z" transform="rotate(315 24 24)"/>
      </g>
      <circle cx="24" cy="24" r="2.4" fill="currentColor"/>
    </svg>`;

  /* ---------------- فروشگاه نرخ طلا (شبیه‌سازی لحظه‌ای) ---------------- */
  const STATE_KEY = 'zarin_gold_state_v1';
  const BASE = { r18: 16840000, r24: 22450000, prev18: 16721000, prev24: 22280000, ounce: 4188, usd: 92800 };

  function seedHistory(end, n, vol) {
    const arr = [end];
    for (let i = 1; i < n; i++) {
      const p = arr[arr.length - 1] * (1 - (Math.random() - 0.5) * vol);
      arr.push(Math.round(p / 1000) * 1000);
    }
    return arr.reverse();
  }

  let state = readLS(STATE_KEY, null);
  if (!state || !state.r18) {
    state = Object.assign({}, BASE);
    state.h1d = seedHistory(state.r18, 48, 0.0016);
    state.h7d = seedHistory(state.r18, 56, 0.006);
    writeLS(STATE_KEY, state);
  }
  const saveState = () => writeLS(STATE_KEY, state);

  const Store = {
    get state() { return state; },
    r18: () => state.r18,
    r24: () => state.r24,
    changePct: () => ((state.r18 / state.prev18) - 1) * 100,
    mazaneh: () => Math.round((state.r18 * 4.6083) / 1000) * 1000,
    rateFor(purity) { return purity === 24 ? state.r24 : state.r18; },
    breakdown(p) {
      const rate = this.rateFor(p.purity);
      const gold = p.weight * rate;
      const wage = p.weight * p.wage;
      const profit = (gold + wage) * (p.profit / 100);
      const tax = wage * 0.09;
      const r = (v) => Math.round(v / 1000) * 1000;
      const g = r(gold), w = r(wage), pr = r(profit), t = r(tax);
      return { rate, gold: g, wage: w, profit: pr, profitPct: p.profit, tax: t, taxPct: 9, total: g + w + pr + t };
    },
    priceOf(p) { return this.breakdown(p).total; },
    lastUpdate: new Date(),
    tick() {
      const drift = (Math.random() - 0.47) * 0.0011;
      state.r18 = Math.round((state.r18 * (1 + drift)) / 1000) * 1000;
      state.r24 = Math.round((state.r24 * (1 + drift * 1.05)) / 1000) * 1000;
      state.ounce = Math.round((state.ounce * (1 + (Math.random() - 0.5) * 0.0012)) * 10) / 10;
      state.h1d.push(state.r18); if (state.h1d.length > 60) state.h1d.shift();
      state.h7d.push(state.r18); if (state.h7d.length > 60) state.h7d.shift();
      this.lastUpdate = new Date();
      saveState();
      emit('gold', state);
    },
    jump(pct = 1.2) {
      const k = 1 + pct / 100;
      state.r18 = Math.round((state.r18 * k) / 1000) * 1000;
      state.r24 = Math.round((state.r24 * k) / 1000) * 1000;
      state.h1d.push(state.r18); state.h7d.push(state.r18);
      this.lastUpdate = new Date();
      saveState();
      emit('gold', state);
    },
    reset() {
      Object.assign(state, BASE);
      state.h1d = seedHistory(state.r18, 48, 0.0016);
      state.h7d = seedHistory(state.r18, 56, 0.006);
      saveState();
      emit('gold', state);
    },
    start() { if (!this._t) this._t = setInterval(() => this.tick(), 4200); }
  };

  /* ---------------- ابزارهای محصول ---------------- */
  const products = () => window.PRODUCTS || [];
  const productById = (id) => products().find((p) => p.id === id) || null;
  const categoryById = (id) => (window.CATEGORIES || []).find((c) => c.id === id) || null;
  const purityLabel = (p) => (p.purity === 24 ? '۲۴ عیار (۹۹۵)' : '۱۸ عیار (۷۵۰)');

  /* ---------------- علاقه‌مندی‌ها ---------------- */
  const WISH_KEY = 'zarin_wish_v1';
  const Wish = {
    list() { return readLS(WISH_KEY, []); },
    has(id) { return this.list().includes(id); },
    toggle(id) {
      const l = this.list();
      const i = l.indexOf(id);
      if (i > -1) l.splice(i, 1); else l.push(id);
      writeLS(WISH_KEY, l);
      $$(`[data-wish="${id}"]`).forEach((b) => { b.classList.toggle('is-on', i === -1); });
      return i === -1;
    }
  };

  /* ---------------- سبد خرید ---------------- */
  const CART_KEY = 'zarin_cart_v1';
  const VALID_MS = 15 * 60 * 1000;   // مدت اعتبار سبد: ۱۵ دقیقه
  const SUDDEN_PCT = 0.0035;         // تغییر ناگهانی نرخ: بیش از ۰٫۳۵٪

  const Cart = {
    VALID_MS, SUDDEN_PCT,
    get() {
      const c = readLS(CART_KEY, null);
      if (!c || !Array.isArray(c.items)) return { items: [], createdAt: 0, expiresAt: 0, rateAtAdd: 0 };
      c.items = c.items.filter((it) => productById(it.id));
      return c;
    },
    save(c) { writeLS(CART_KEY, c); emit('cart', c); },
    info(c) {
      c = c || this.get();
      if (!c.items.length) return { empty: true, count: 0, remaining: 0, status: 'empty', diffPct: 0 };
      const count = c.items.reduce((a, i) => a + i.qty, 0);
      const remaining = Math.max(0, c.expiresAt - Date.now());
      const diff = (state.r18 / c.rateAtAdd) - 1;
      let status = 'ok';
      if (remaining <= 0) status = 'expired';
      else if (Math.abs(diff) >= SUDDEN_PCT) status = 'rate';
      return { empty: false, count, remaining, status, diffPct: diff * 100 };
    },
    add(id, qty = 1) {
      if (!productById(id)) return;
      const c = this.get();
      const now = Date.now();
      const info = this.info(c);
      const ex = c.items.find((i) => i.id === id);
      if (ex) ex.qty = Math.min(10, ex.qty + qty); else c.items.push({ id, qty: Math.min(10, qty) });
      if (!c.createdAt || info.status !== 'ok') {
        c.createdAt = now;
        c.expiresAt = now + VALID_MS;
        c.rateAtAdd = state.r18;
      }
      this.save(c);
    },
    setQty(id, qty) {
      const c = this.get();
      const it = c.items.find((i) => i.id === id);
      if (!it) return;
      it.qty = Math.max(1, Math.min(10, qty));
      this.save(c);
    },
    remove(id) {
      const c = this.get();
      c.items = c.items.filter((i) => i.id !== id);
      if (!c.items.length) { c.createdAt = 0; c.expiresAt = 0; c.rateAtAdd = 0; }
      this.save(c);
    },
    clear() { this.save({ items: [], createdAt: 0, expiresAt: 0, rateAtAdd: 0 }); },
    refresh() {
      const c = this.get();
      if (!c.items.length) return;
      c.createdAt = Date.now();
      c.expiresAt = Date.now() + VALID_MS;
      c.rateAtAdd = state.r18;
      this.save(c);
    },
    totals(c) {
      c = c || this.get();
      let subtotal = 0;
      const rows = [];
      c.items.forEach((it) => {
        const p = productById(it.id);
        if (!p) return;
        const unit = Store.priceOf(p);
        subtotal += unit * it.qty;
        rows.push({ item: it, product: p, unit, line: unit * it.qty });
      });
      const shipping = subtotal === 0 ? 0 : (subtotal >= 50000000 ? 0 : 350000);
      return { rows, subtotal, shipping, total: subtotal + shipping, count: c.items.reduce((a, i) => a + i.qty, 0) };
    }
  };

  /* ---------------- احراز هویت (OTP پیامکی) ---------------- */
  const USER_KEY = 'zarin_user_v1';
  const Auth = {
    DEMO_OTP: '123456',
    getUser() { return readLS(USER_KEY, null); },
    setUser(u) { writeLS(USER_KEY, u); emit('auth', u); },
    logout() { try { localStorage.removeItem(USER_KEY); } catch (e) {} emit('auth', null); },
    validPhone(v) { return /^09\d{9}$/.test(toEnDigits(v).trim()); },
    validNationalId(code) {
      code = toEnDigits(code).trim();
      if (!/^\d{10}$/.test(code)) return false;
      if (/^(\d)\1{9}$/.test(code)) return false;
      let sum = 0;
      for (let i = 0; i < 9; i++) sum += Number(code[i]) * (10 - i);
      const r = sum % 11;
      const c = Number(code[9]);
      return (r < 2 && c === r) || (r >= 2 && c === 11 - r);
    },
    luhn(num) {
      num = toEnDigits(num).replace(/\D/g, '');
      if (num.length !== 16) return false;
      let sum = 0, alt = false;
      for (let i = num.length - 1; i >= 0; i--) {
        let d = Number(num[i]);
        if (alt) { d *= 2; if (d > 9) d -= 9; }
        sum += d; alt = !alt;
      }
      return sum % 10 === 0;
    }
  };

  /* ---------------- اعلان (Toast) ---------------- */
  function toast(msg, type = 'ok') {
    let wrap = $('#toastWrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toastWrap'; wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const ic = type === 'ok' ? 'check' : type === 'warn' ? 'alert' : 'info';
    const t = document.createElement('div');
    t.className = 'toast toast-' + type;
    t.innerHTML = `${icon(ic)}<span>${msg}</span>`;
    wrap.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 320); }, 3400);
  }

  /* ---------------- کارت محصول ---------------- */
  function productCard(p) {
    const cat = categoryById(p.category);
    const wished = Wish.has(p.id);
    return `
    <article class="p-card" data-reveal>
      <div class="p-card-media">
        <a href="product.html?id=${p.id}" aria-label="${p.name}">
          <img src="${p.img}" alt="${p.name}" loading="lazy" width="600" height="600">
        </a>
        ${p.badge ? `<span class="p-badge badge-${p.badgeType}">${p.badge}</span>` : ''}
        <span class="p-weight">${faNum(p.weight)} گرم</span>
        <button class="p-wish ${wished ? 'is-on' : ''}" data-wish="${p.id}" aria-label="افزودن به علاقه‌مندی‌ها" title="علاقه‌مندی">${icon('heart')}</button>
      </div>
      <div class="p-card-body">
        <span class="p-cat">${cat ? cat.name : ''} · ${p.purity === 24 ? '۲۴ عیار' : '۱۸ عیار'}</span>
        <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
        <div class="p-price-row">
          <div class="p-price">
            <span class="p-price-label">قیمت لحظه‌ای</span>
            <b data-price="${p.id}">${toman(Store.priceOf(p))}</b>
          </div>
          <button class="p-add" data-add="${p.id}" aria-label="افزودن به سبد خرید" title="افزودن به سبد خرید">${icon('bag')}</button>
        </div>
      </div>
    </article>`;
  }

  /* ---------------- هدر و فوتر ---------------- */
  const NAV = [
    { href: 'index.html', label: 'خانه', page: 'home' },
    { href: 'shop.html', label: 'محصولات', page: 'shop', drop: true },
    { href: 'gold.html', label: 'نرخ لحظه‌ای طلا', page: 'gold' },
    { href: 'about.html', label: 'درباره ما', page: 'about' },
    { href: 'contact.html', label: 'تماس با ما', page: 'contact' }
  ];

  function topbarHTML() {
    const pct = Store.changePct();
    const up = pct >= 0;
    return `
      <div class="topbar-note">${icon('truck')} ارسال بیمه‌شده رایگان برای سفارش‌های بالای ۵۰ میلیون تومان</div>
      <a class="topbar-rate" href="gold.html" title="مشاهده صفحه نرخ طلا">
        <span class="live-dot ${up ? '' : 'down'}"></span>
        <span class="tr-label">طلای ۱۸ عیار:</span>
        <b>${faNum(state.r18)}</b>
        <span class="tr-unit">تومان</span>
        <span class="chg ${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${faNum(Math.abs(pct), 2)}٪</span>
      </a>`;
  }

  function renderHeader() {
    const host = $('#site-header');
    if (!host) return;
    const page = document.body.dataset.page || '';
    const links = NAV.map((n) => {
      const active = n.page === page ? ' is-active' : '';
      if (n.drop) {
        const drop = (window.CATEGORIES || []).map((c) => `<a href="shop.html?cat=${c.id}">${c.name}</a>`).join('');
        return `<div class="nav-item has-drop">
          <a class="nav-link${active}" href="${n.href}">${n.label} ${icon('chevron', 'ico-xs')}</a>
          <div class="dropdown">${drop}<a href="shop.html" class="drop-all">مشاهده همه محصولات</a></div>
        </div>`;
      }
      return `<a class="nav-link${active}" href="${n.href}">${n.label}</a>`;
    }).join('');

    host.innerHTML = `
      <div class="topbar"><div class="container topbar-in" id="topbarIn">${topbarHTML()}</div></div>
      <header class="site-header" id="siteHeader">
        <div class="container header-in">
          <button class="icon-btn menu-btn" id="menuBtn" aria-label="منو">${icon('menu')}</button>
          <a class="brand" href="index.html" aria-label="زرنشان - صفحه اصلی">
            ${BRAND_SVG}
            <span class="brand-text">
              <b>زرنشان</b>
              <small>گالری طلا و جواهر</small>
            </span>
          </a>
          <nav class="main-nav" aria-label="منوی اصلی">${links}</nav>
          <div class="header-actions">
            <button class="icon-btn" id="searchBtn" aria-label="جستجو">${icon('search')}</button>
            <button class="icon-btn" id="accountBtn" aria-label="حساب کاربری">${icon('user')}</button>
            <button class="icon-btn cart-btn" id="cartBtn" aria-label="سبد خرید">
              ${icon('bag')}
              <span class="cart-count" id="cartCount" hidden></span>
            </button>
            <div class="account-pop" id="accountPop" hidden></div>
          </div>
        </div>
      </header>`;

    $('#menuBtn').addEventListener('click', openMenu);
    $('#searchBtn').addEventListener('click', openSearch);
    $('#accountBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const u = Auth.getUser();
      if (!u) { openLogin(); return; }
      const pop = $('#accountPop');
      pop.hidden = !pop.hidden;
    });
    $('#cartBtn').addEventListener('click', openDrawer);
    document.addEventListener('click', (e) => {
      const pop = $('#accountPop');
      if (pop && !pop.hidden && !e.target.closest('#accountPop') && !e.target.closest('#accountBtn')) pop.hidden = true;
    });
    updateHeaderState();
  }

  function updateHeaderState() {
    const pct = Store.changePct();
    const up = pct >= 0;
    const top = $('#topbarIn');
    if (top) top.innerHTML = topbarHTML();
    const info = Cart.info();
    const badge = $('#cartCount');
    if (badge) {
      badge.hidden = info.empty;
      badge.textContent = faNum(info.count);
    }
    const btn = $('#accountBtn');
    const pop = $('#accountPop');
    if (!btn || !pop) return;
    const u = Auth.getUser();
    btn.classList.toggle('is-auth', !!u);
    if (u) {
      btn.innerHTML = `<span class="avatar">${faNum(Number(toEnDigits(u.phone).slice(-2)))}</span>`;
      pop.innerHTML = `
        <div class="ap-head">
          <span class="avatar">${faNum(Number(toEnDigits(u.phone).slice(-2)))}</span>
          <div><b>کاربر زرنشان</b><small>${faNum(toEnDigits(u.phone))}</small></div>
        </div>
        <div class="ap-state">${icon('shield')} هویت شما تأیید شده است</div>
        <a href="cart.html">${icon('bag')} سبد خرید من</a>
        <button type="button" id="logoutBtn">${icon('close')} خروج از حساب</button>`;
      const lo = $('#logoutBtn');
      if (lo) lo.addEventListener('click', () => { Auth.logout(); pop.hidden = true; toast('از حساب خود خارج شدید.', 'info'); });
    } else {
      btn.innerHTML = icon('user');
      pop.innerHTML = '';
      pop.hidden = true;
    }
  }

  function renderFooter() {
    const host = $('#site-footer');
    if (!host) return;
    const cats = (window.CATEGORIES || []).map((c) => `<a href="shop.html?cat=${c.id}">${c.name}</a>`).join('');
    host.innerHTML = `
      <footer class="site-footer">
        <div class="container footer-grid">
          <div class="footer-brand">
            <a class="brand brand-light" href="index.html">
              ${BRAND_SVG}
              <span class="brand-text"><b>زرنشان</b><small>گالری طلا و جواهر</small></span>
            </a>
            <p>زرنشان، خانه‌ای برای طلا و جواهر اصیل ایرانی است؛ جایی که هنر دست استادان قلم‌زن، با قیمت‌گذاری شفاف و لحظه‌ای به دست شما می‌رسد.</p>
            <div class="socials">
              <a href="contact.html" aria-label="اینستاگرام">${icon('instagram')}</a>
              <a href="contact.html" aria-label="تلگرام">${icon('telegram')}</a>
              <a href="contact.html" aria-label="واتس‌اپ">${icon('whatsapp')}</a>
            </div>
          </div>
          <div class="footer-col">
            <h4>دسترسی سریع</h4>
            <a href="index.html">خانه</a>
            <a href="shop.html">فروشگاه</a>
            <a href="gold.html">نرخ لحظه‌ای طلا</a>
            <a href="about.html">درباره ما</a>
            <a href="contact.html">تماس با ما</a>
            <a href="cart.html">سبد خرید</a>
            <a href="account.html">حساب کاربری</a>
            <a href="faq.html">سوالات متداول</a>
            <a href="policies.html">قوانین و اینماد</a>
            <a href="proposal.html">پیشنهاد اجرا</a>
          </div>
          <div class="footer-col">
            <h4>دسته‌بندی‌ها</h4>
            ${cats}
          </div>
          <div class="footer-col footer-contact">
            <h4>تماس با ما</h4>
            <p>${icon('pin')} تهران، خیابان ولیعصر، نبش کوچه یاس، پلاک ۱۲۴</p>
            <p>${icon('phone')} <a href="tel:02191002233" dir="ltr">۰۲۱-۹۱۰۰۲۲۳۳</a></p>
            <p>${icon('mail')} <a href="mailto:info@zarnechan.example" dir="ltr">info@zarnechan.example</a></p>
            <p>${icon('clock')} شنبه تا پنجشنبه، ۱۰ تا ۲۰</p>
          </div>
        </div>
        <div class="container trust-row">
          <div class="trust-badge">${icon('shield')}<span>نماد اعتماد الکترونیکی<small>در حال دریافت</small></span></div>
          <div class="trust-badge">${icon('cert')}<span>اتحادیه طلا و جواهر تهران<small>عضویت فعال</small></span></div>
          <div class="trust-badge">${icon('verify')}<span>ساماندهی فروشگاه‌های اینترنتی<small>ثبت‌شده</small></span></div>
          <div class="trust-badge">${icon('lock')}<span>پرداخت امن با درگاه بانکی<small>SSL / 256-bit</small></span></div>
        </div>
        <div class="footer-bottom">
          <div class="container footer-bottom-in">
            <span>© ۱۴۰۵ گالری زرنشان — کلیه حقوق محفوظ است.</span>
            <span class="demo-note">این وب‌سایت یک نسخه نمایشی (دمو) است و نرخ‌ها به‌صورت شبیه‌سازی‌شده به‌روز می‌شوند.</span>
          </div>
        </div>
      </footer>`;
  }

  /* ---------------- لایه‌ها: overlay مشترک ---------------- */
  const layers = {};
  function ensureOverlay() {
    let ov = $('#zOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'zOverlay';
      ov.className = 'overlay';
      ov.hidden = true;
      ov.addEventListener('click', closeAllLayers);
      document.body.appendChild(ov);
    }
    return ov;
  }
  function openLayer(name, panel) {
    closeAllLayers();
    layers[name] = panel;
    ensureOverlay().hidden = false;
    document.body.classList.add('no-scroll');
    requestAnimationFrame(() => { panel.classList.add('open'); });
  }
  function closeAllLayers() {
    const ov = $('#zOverlay');
    if (ov) ov.hidden = true;
    Object.keys(layers).forEach((k) => { layers[k].classList.remove('open'); delete layers[k]; });
    document.body.classList.remove('no-scroll');
    stopDrawerTick();
  }
  const closeDrawer = () => closeAllLayers();
  const closeMenu = () => closeAllLayers();

  /* ---------------- منوی موبایل ---------------- */
  let menuEl = null;
  function buildMenu() {
    menuEl = document.createElement('aside');
    menuEl.className = 'side-panel mobile-menu';
    menuEl.setAttribute('aria-label', 'منوی موبایل');
    const links = NAV.map((n) => `<a href="${n.href}">${n.label} ${icon('arrow', 'ico-xs')}</a>`).join('');
    const cats = (window.CATEGORIES || []).map((c) => `<a href="shop.html?cat=${c.id}">${c.name}</a>`).join('');
    menuEl.innerHTML = `
      <div class="panel-head">
        <a class="brand" href="index.html">${BRAND_SVG}<span class="brand-text"><b>زرنشان</b><small>گالری طلا و جواهر</small></span></a>
        <button class="icon-btn" data-close-layer aria-label="بستن">${icon('close')}</button>
      </div>
      <div class="panel-body">
        <nav class="mm-links">${links}</nav>
        <h5>دسته‌بندی‌ها</h5>
        <div class="mm-cats">${cats}</div>
        <div class="mm-cta">
          <a class="btn btn-gold btn-block" href="gold.html">${icon('sparkle')} نرخ لحظه‌ای طلا</a>
          <a class="btn btn-outline btn-block" href="tel:02191002233">${icon('phone')} ۰۲۱-۹۱۰۰۲۲۳۳</a>
        </div>
      </div>`;
    document.body.appendChild(menuEl);
    menuEl.addEventListener('click', (e) => { if (e.target.closest('[data-close-layer]')) closeAllLayers(); });
  }
  function openMenu() { if (!menuEl) buildMenu(); openLayer('menu', menuEl); }

  /* ---------------- جستجو ---------------- */
  let searchEl = null;
  function buildSearch() {
    searchEl = document.createElement('div');
    searchEl.className = 'search-overlay';
    searchEl.hidden = true;
    searchEl.innerHTML = `
      <div class="container search-box">
        <div class="search-top">
          ${icon('search', 'ico-lg')}
          <input id="searchInput" type="search" placeholder="نام محصول را جستجو کنید… مثلاً گردنبند ترنج" autocomplete="off">
          <button class="icon-btn" id="searchClose" aria-label="بستن">${icon('close')}</button>
        </div>
        <div class="search-results" id="searchResults"></div>
      </div>`;
    document.body.appendChild(searchEl);
    const input = $('#searchInput', searchEl);
    $('#searchClose', searchEl).addEventListener('click', closeSearch);
    searchEl.addEventListener('click', (e) => { if (e.target === searchEl) closeSearch(); });
    input.addEventListener('input', () => renderSearch(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = input.value.trim();
        location.href = 'shop.html' + (q ? '?q=' + encodeURIComponent(q) : '');
      }
    });
    renderSearch('');
  }
  function renderSearch(q) {
    const box = $('#searchResults', searchEl);
    q = q.trim().replace(/ي/g, 'ی').replace(/ك/g, 'ک');
    if (!q) {
      box.innerHTML = `
        <div class="search-hint">جستجوهای پرطرفدار:</div>
        <div class="search-chips">${['گردنبند', 'انگشتر', 'فیروزه', 'النگو', 'مروارید', 'شمش'].map((w) => `<button type="button" data-q="${w}">${w}</button>`).join('')}</div>`;
      $$('[data-q]', box).forEach((b) => b.addEventListener('click', () => { const inp = $('#searchInput'); inp.value = b.dataset.q; renderSearch(b.dataset.q); inp.focus(); }));
      return;
    }
    const list = products().filter((p) => {
      const cat = categoryById(p.category);
      return (p.name + ' ' + p.desc + ' ' + (cat ? cat.name : '')).includes(q);
    }).slice(0, 6);
    if (!list.length) { box.innerHTML = `<div class="search-empty">محصولی با «${q}» پیدا نشد. <a href="shop.html">مشاهده همه محصولات</a></div>`; return; }
    box.innerHTML = list.map((p) => `
      <a class="search-item" href="product.html?id=${p.id}">
        <img src="${p.img}" alt="${p.name}">
        <span><b>${p.name}</b><small>${categoryById(p.category) ? categoryById(p.category).name : ''} · ${faNum(p.weight)} گرم</small></span>
        <em data-price="${p.id}">${toman(Store.priceOf(p))}</em>
      </a>`).join('');
  }
  function openSearch() { if (!searchEl) buildSearch(); searchEl.hidden = false; document.body.classList.add('no-scroll'); setTimeout(() => { const i = $('#searchInput'); if (i) { i.focus(); i.select(); } }, 40); }
  function closeSearch() { if (searchEl) searchEl.hidden = true; document.body.classList.remove('no-scroll'); }

  /* ---------------- دراور سبد خرید ---------------- */
  let drawerEl = null, drawerTickTimer = null;
  function buildDrawer() {
    drawerEl = document.createElement('aside');
    drawerEl.className = 'side-panel drawer';
    drawerEl.setAttribute('aria-label', 'سبد خرید');
    drawerEl.innerHTML = `
      <div class="panel-head">
        <h3>سبد خرید <span class="drawer-count" id="drawerCount"></span></h3>
        <button class="icon-btn" data-close-layer aria-label="بستن">${icon('close')}</button>
      </div>
      <div class="drawer-status" id="drawerStatus"></div>
      <div class="drawer-body" id="drawerBody"></div>
      <div class="drawer-foot" id="drawerFoot"></div>`;
    document.body.appendChild(drawerEl);
    drawerEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-layer]')) { closeDrawer(); return; }
      const rm = e.target.closest('[data-remove]');
      if (rm) { Cart.remove(rm.dataset.remove); return; }
      const inc = e.target.closest('[data-inc]');
      if (inc) { const it = Cart.get().items.find((i) => i.id === inc.dataset.inc); if (it) Cart.setQty(it.id, it.qty + 1); return; }
      const dec = e.target.closest('[data-dec]');
      if (dec) { const it = Cart.get().items.find((i) => i.id === dec.dataset.dec); if (it) Cart.setQty(it.id, it.qty - 1); return; }
      if (e.target.closest('[data-refresh-cart]')) { Cart.refresh(); toast('سبد خرید با نرخ جدید به‌روزرسانی شد.', 'ok'); return; }
    });
  }
  function openDrawer() { if (!drawerEl) buildDrawer(); renderDrawer(); openLayer('drawer', drawerEl); startDrawerTick(); }
  function stopDrawerTick() { if (drawerTickTimer) { clearInterval(drawerTickTimer); drawerTickTimer = null; } }
  function startDrawerTick() {
    stopDrawerTick();
    drawerTickTimer = setInterval(() => {
      if (!drawerEl || !drawerEl.classList.contains('open')) { stopDrawerTick(); return; }
      const info = Cart.info();
      if (info.empty || info.status !== 'ok') { renderDrawer(); return; }
      const cl = $('#drawerClock');
      if (cl) cl.textContent = clockFmt(info.remaining);
      const bar = $('#drawerBar');
      if (bar) bar.style.width = Math.max(0, (info.remaining / VALID_MS) * 100) + '%';
    }, 1000);
  }
  function drawerStatusHTML(info) {
    if (info.status === 'rate') {
      return `<div class="alert alert-warn">
        <div>${icon('alert')}<span>نرخ طلا به‌طور ناگهانی تغییر کرد (<b>${info.diffPct > 0 ? '+' : '−'}${faNum(Math.abs(info.diffPct), 2)}٪</b>). قیمت‌های این سبد باید بازمحاسبه شوند.</span></div>
        <button class="btn btn-sm btn-gold" data-refresh-cart>${icon('refresh')} تأیید نرخ جدید</button>
      </div>`;
    }
    if (info.status === 'expired') {
      return `<div class="alert alert-warn">
        <div>${icon('clock')}<span>مدت اعتبار این سبد خرید به پایان رسید. قیمت‌ها بر اساس نرخ جدید محاسبه شد.</span></div>
        <button class="btn btn-sm btn-gold" data-refresh-cart>${icon('refresh')} فعال‌سازی مجدد سبد</button>
      </div>`;
    }
    const pct = Math.max(0, Math.min(100, (info.remaining / VALID_MS) * 100));
    return `<div class="drawer-timer">
      <div class="dt-row">${icon('clock')}<span>اعتبار این سبد خرید:</span><b id="drawerClock">${clockFmt(info.remaining)}</b></div>
      <div class="dt-bar"><i id="drawerBar" style="width:${pct}%"></i></div>
      <small>در صورت تغییر ناگهانی نرخ طلا، قیمت‌ها به‌صورت خودکار به‌روز می‌شوند.</small>
    </div>`;
  }
  function renderDrawer() {
    if (!drawerEl) return;
    const info = Cart.info();
    const totals = Cart.totals();
    const body = $('#drawerBody', drawerEl);
    const foot = $('#drawerFoot', drawerEl);
    const st = $('#drawerStatus', drawerEl);
    const cnt = $('#drawerCount', drawerEl);
    if (cnt) cnt.textContent = info.empty ? '' : `(${faNum(info.count)} قلم)`;
    if (info.empty) {
      st.innerHTML = '';
      body.innerHTML = `<div class="drawer-empty">${icon('bag', 'ico-xl')}<h4>سبد خرید شما خالی است</h4><p>از ویترین زرنشان، قطعه‌ای متناسب با سلیقه خود انتخاب کنید.</p><a class="btn btn-gold" href="shop.html" data-close-layer>${icon('sparkle')} مشاهده محصولات</a></div>`;
      foot.innerHTML = '';
      return;
    }
    st.innerHTML = drawerStatusHTML(info);
    body.innerHTML = totals.rows.map(({ item, product: p, line }) => `
      <div class="d-item">
        <a class="d-thumb" href="product.html?id=${p.id}"><img src="${p.img}" alt="${p.name}"></a>
        <div class="d-info">
          <a class="d-name" href="product.html?id=${p.id}">${p.name}</a>
          <span class="d-meta">${faNum(p.weight)} گرم · ${purityLabel(p)}</span>
          <div class="d-row">
            <span class="d-price" data-drawer-line="${p.id}">${toman(line)}</span>
            <div class="qty qty-sm">
              <button type="button" data-dec="${p.id}" aria-label="کاهش">${icon('minus')}</button>
              <span>${faNum(item.qty)}</span>
              <button type="button" data-inc="${p.id}" aria-label="افزایش">${icon('plus')}</button>
            </div>
          </div>
        </div>
        <button class="d-remove" data-remove="${p.id}" aria-label="حذف">${icon('trash')}</button>
      </div>`).join('') + `
      <div class="drawer-services">
        <span>${icon('shield')} ضمانت اصالت و عیار</span>
        <span>${icon('truck')} ارسال بیمه‌شده</span>
      </div>`;
    const dis = info.status !== 'ok';
    foot.innerHTML = `
      <div class="d-total"><span>جمع سبد</span><b>${toman(totals.subtotal)}</b></div>
      <p class="d-note">قیمت‌ها بر اساس نرخ لحظه‌ای طلا محاسبه شده‌اند. هزینه ارسال در مرحله پرداخت محاسبه می‌شود.</p>
      <a class="btn btn-gold btn-block ${dis ? 'is-disabled' : ''}" href="${dis ? 'javascript:void(0)' : 'checkout.html'}" ${dis ? 'data-disabled-link' : ''}>تکمیل خرید ${icon('arrow')}</a>
      <a class="btn btn-ghost btn-block" href="cart.html">مشاهده سبد خرید</a>`;
  }

  /* ---------------- مودال ورود با OTP ---------------- */
  let loginBackdrop = null, pendingAfterLogin = null, loginCode = Auth.DEMO_OTP, otpPhone = '';
  function buildLogin() {
    loginBackdrop = document.createElement('div');
    loginBackdrop.className = 'overlay is-modal';
    loginBackdrop.id = 'loginBackdrop';
    loginBackdrop.hidden = true;
    loginBackdrop.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="loginTitle">
        <button class="icon-btn modal-close" id="loginClose" aria-label="بستن">${icon('close')}</button>
        <div class="modal-brand">
          <span class="brand-mark-wrap">${BRAND_SVG}</span>
          <b>زرنشان</b>
        </div>
        <div data-step="phone">
          <h3 id="loginTitle">ورود | ثبت‌نام</h3>
          <p class="modal-sub">شماره موبایل خود را وارد کنید تا کد یکبارمصرف برایتان پیامک شود.</p>
          <label class="field">
            <span>شماره موبایل</span>
            <input id="loginPhone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" maxlength="11">
          </label>
          <p class="field-err" id="loginPhoneErr"></p>
          <button class="btn btn-gold btn-block" id="loginSend">دریافت کد تأیید</button>
          <p class="modal-note">${icon('shield')} اطلاعات شما نزد ما محفوظ است و فقط برای احراز هویت استفاده می‌شود.</p>
        </div>
        <div data-step="otp" hidden>
          <h3>کد تأیید را وارد کنید</h3>
          <p class="modal-sub">کد ۶ رقمی به شماره <b id="loginPhoneShow"></b> پیامک شد.</p>
          <div class="otp-row" id="otpRow">
            ${Array.from({ length: 6 }).map(() => '<input type="text" inputmode="numeric" maxlength="1" autocomplete="one-time-code" aria-label="رقم کد تأیید">').join('')}
          </div>
          <p class="field-err" id="loginOtpErr"></p>
          <div class="otp-demo">کد نمایشی این دمو: <b id="loginDemoCode"></b></div>
          <button class="btn btn-gold btn-block" id="loginVerify">تأیید و ادامه</button>
          <div class="otp-foot">
            <button type="button" class="link-btn" id="loginChange">تغییر شماره</button>
            <button type="button" class="link-btn" id="loginResend">ارسال مجدد کد</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(loginBackdrop);

    const phoneIn = $('#loginPhone', loginBackdrop);
    const errP = $('#loginPhoneErr', loginBackdrop);
    const errO = $('#loginOtpErr', loginBackdrop);
    const stepPhone = $('[data-step="phone"]', loginBackdrop);
    const stepOtp = $('[data-step="otp"]', loginBackdrop);
    const otpInputs = $$('#otpRow input', loginBackdrop);

    const showStep = (s) => {
      stepPhone.hidden = s !== 'phone';
      stepOtp.hidden = s !== 'otp';
      errP.textContent = ''; errO.textContent = '';
    };
    const sendCode = () => {
      loginCode = Auth.DEMO_OTP; // کد نمایشی ثابت دمو
      $('#loginDemoCode', loginBackdrop).textContent = faNum(loginCode);
      $('#loginPhoneShow', loginBackdrop).textContent = faNum(otpPhone);
      otpInputs.forEach((i) => { i.value = ''; });
      showStep('otp');
      setTimeout(() => otpInputs[0].focus(), 60);
    };

    phoneIn.addEventListener('input', () => {
      phoneIn.value = toEnDigits(phoneIn.value).replace(/\D/g, '').slice(0, 11);
      errP.textContent = '';
    });
    phoneIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#loginSend', loginBackdrop).click(); });

    $('#loginSend', loginBackdrop).addEventListener('click', () => {
      const v = toEnDigits(phoneIn.value).trim();
      if (!Auth.validPhone(v)) { errP.textContent = 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.'; phoneIn.focus(); return; }
      otpPhone = v;
      sendCode();
      toast('کد تأیید پیامک شد. (کد نمایشی در پنجره درج شده است)', 'info');
    });

    otpInputs.forEach((inp, idx) => {
      inp.addEventListener('input', () => {
        inp.value = toEnDigits(inp.value).replace(/\D/g, '').slice(-1);
        errO.textContent = '';
        if (inp.value && idx < 5) otpInputs[idx + 1].focus();
        if (otpInputs.every((i) => i.value)) $('#loginVerify', loginBackdrop).click();
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !inp.value && idx > 0) otpInputs[idx - 1].focus();
        if (e.key === 'ArrowLeft' && idx < 5) otpInputs[idx + 1].focus();
        if (e.key === 'ArrowRight' && idx > 0) otpInputs[idx - 1].focus();
      });
      inp.addEventListener('paste', (e) => {
        e.preventDefault();
        const t = toEnDigits((e.clipboardData || window.clipboardData).getData('text')).replace(/\D/g, '').slice(0, 6);
        t.split('').forEach((d, i) => { if (otpInputs[i]) otpInputs[i].value = d; });
        if (t.length === 6) $('#loginVerify', loginBackdrop).click();
        else if (otpInputs[t.length]) otpInputs[t.length].focus();
      });
    });

    const verify = () => {
      const code = otpInputs.map((i) => i.value).join('');
      if (code.length < 6) { errO.textContent = 'لطفاً کد ۶ رقمی را کامل وارد کنید.'; return; }
      if (code !== loginCode) {
        errO.textContent = 'کد وارد شده صحیح نیست. (کد نمایشی را از کادر بالا کپی کنید)';
        const row = $('#otpRow', loginBackdrop);
        row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake');
        return;
      }
      Auth.setUser({ phone: otpPhone, verified: true, at: Date.now() });
      const afterLogin = pendingAfterLogin;
      pendingAfterLogin = null;
      closeLogin();
      toast('با موفقیت وارد شدید. خوش آمدید!', 'ok');
      if (typeof afterLogin === 'function') afterLogin();
    };
    $('#loginVerify', loginBackdrop).addEventListener('click', verify);
    $('#loginChange', loginBackdrop).addEventListener('click', () => { showStep('phone'); setTimeout(() => phoneIn.focus(), 40); });
    $('#loginResend', loginBackdrop).addEventListener('click', () => { sendCode(); toast('کد تأیید مجدداً پیامک شد.', 'info'); });
    $('#loginClose', loginBackdrop).addEventListener('click', closeLogin);
    loginBackdrop.addEventListener('click', (e) => { if (e.target === loginBackdrop) closeLogin(); });
  }
  function openLogin(cb) {
    if (!loginBackdrop) buildLogin();
    pendingAfterLogin = typeof cb === 'function' ? cb : null;
    loginBackdrop.hidden = false;
    document.body.classList.add('no-scroll');
    $('[data-step="phone"]', loginBackdrop).hidden = false;
    $('[data-step="otp"]', loginBackdrop).hidden = true;
    $('#loginPhoneErr', loginBackdrop).textContent = '';
    const p = $('#loginPhone', loginBackdrop);
    p.value = ''; setTimeout(() => p.focus(), 60);
  }
  function closeLogin() {
    if (!loginBackdrop) return;
    loginBackdrop.hidden = true;
    document.body.classList.remove('no-scroll');
    pendingAfterLogin = null;
  }

  /* ---------------- انیمیشن ورود ---------------- */
  let revealIO = null;
  function initReveal(root) {
    root = root || document;
    const els = $$('[data-reveal]:not(.in)', root);
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    if (!revealIO) {
      revealIO = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); } });
      }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
    }
    els.forEach((e) => revealIO.observe(e));
  }

  /* ---------------- قیمت‌های زنده ---------------- */
  function refreshLivePrices(root) {
    $$('[data-price]', root || document).forEach((el) => {
      const p = productById(el.dataset.price);
      if (!p) return;
      el.textContent = toman(Store.priceOf(p));
    });
    $$('[data-drawer-line]', root || document).forEach((el) => {
      const p = productById(el.dataset.drawerLine);
      if (!p) return;
      const it = Cart.get().items.find((i) => i.id === p.id);
      if (it) el.textContent = toman(Store.priceOf(p) * it.qty);
    });
  }

  /* ---------------- رویدادهای کلیک سراسری ---------------- */
  function bindGlobalDelegates() {
    document.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-add]');
      if (addBtn) {
        e.preventDefault();
        Cart.add(addBtn.dataset.add, 1);
        openDrawer();
        return;
      }
      const wishBtn = e.target.closest('[data-wish]');
      if (wishBtn) {
        e.preventDefault();
        const added = Wish.toggle(wishBtn.dataset.wish);
        toast(added ? 'به علاقه‌مندی‌های شما اضافه شد.' : 'از علاقه‌مندی‌ها حذف شد.', 'info');
        return;
      }
      const disLink = e.target.closest('[data-disabled-link]');
      if (disLink) { e.preventDefault(); toast('ابتدا نرخ جدید را تأیید کنید.', 'warn'); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (loginBackdrop && !loginBackdrop.hidden) closeLogin();
      if (searchEl && !searchEl.hidden) closeSearch();
      closeAllLayers();
    });
  }

  /* ---------------- راه‌اندازی ---------------- */
  function init() {
    renderHeader();
    renderFooter();
    buildGlobalShell();
    bindGlobalDelegates();
    initReveal();
    refreshLivePrices();
    Store.start();

    on('gold', () => {
      updateHeaderState();
      refreshLivePrices();
      if (drawerEl && drawerEl.classList.contains('open')) renderDrawer();
      const pct = Store.changePct();
      document.body.classList.toggle('gold-down', pct < 0);
    });
    on('cart', () => {
      updateHeaderState();
      if (drawerEl && drawerEl.classList.contains('open')) renderDrawer();
    });
    on('auth', () => updateHeaderState());
    on('toast', (d) => toast(d.msg, d.type || 'ok'));
  }

  function buildGlobalShell() {
    // overlay برای دراور/منو
    ensureOverlay();
  }

  window.Z = {
    $, $$, icon, faNum, toman, shortToman, clockFmt, timeFa, toEnDigits, qs, readLS, writeLS,
    on,
    Store, Cart, Auth, Wish, toast, productCard, productById, categoryById, purityLabel, products, categories: () => window.CATEGORIES || [],
    refreshLivePrices, initReveal, openLogin, openDrawer, closeDrawer, closeAllLayers, openSearch, closeSearch,
    VALID_MS: VALID_MS, SUDDEN_PCT: SUDDEN_PCT, VALID_MS_FALLBACK: null
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
