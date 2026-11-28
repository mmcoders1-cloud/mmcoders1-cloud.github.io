/* ============================================================
   کدبازار — کتابخانه ابزارهای مشترک
   ============================================================ */

/* ---------- اعداد و ارقام فارسی ---------- */
const FA_D = '۰۱۲۳۴۵۶۷۸۹';
const fa = v => String(v).replace(/\d/g, d => FA_D[+d]).replace(/\./g, '٫');
const en = v => String(v).replace(/[۰-۹]/g, d => String(FA_D.indexOf(d))).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

function money(n) {
  let s = String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return s.replace(/[0-9,]/g, ch => ch === ',' ? '٬' : FA_D[+ch]);
}
const moneyT = n => money(n) + ' تومان';

function faDate(ts) {
  try { return new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(ts)); }
  catch (e) {
    const d = new Date(ts);
    return fa(d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate());
  }
}
function faDateTime(ts) {
  try { return new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(ts)); }
  catch (e) { return faDate(ts); }
}

/* ---------- دسترسی سریع ---------- */
const $  = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const param = n => new URLSearchParams(location.search).get(n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const hash = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const validPhone = v => !!/^09\d{9}$/.exec(v);
const validEmail = v => !!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.exec(v);

/* ---------- ذخیره‌سازی محلی ---------- */
const store = {
  get(k, d = null) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const K = {
  user: 'kb_user', mem: 'kb_membership', cart: 'kb_cart', orders: 'kb_orders',
  reviews: 'kb_reviews', news: 'kb_newsletter', deal: 'kb_deal_end',
  ann: 'kb_announce', msgs: 'kb_messages'
};

/* ---------- کاربر ---------- */
const getUser = () => store.get(K.user, null);
const setUser = u => store.set(K.user, u);

/* ---------- سبد خرید ---------- */
const getCart  = () => store.get(K.cart, []);
function setCart(c) { store.set(K.cart, c); updateCartBadge(); }
function addToCart(id, qty = 1) {
  const c = getCart();
  const it = c.find(x => x.id === id);
  if (it) it.qty = Math.min(99, it.qty + qty); else c.push({ id, qty });
  setCart(c);
  bumpCartBadge();
}
const cartCount = () => getCart().reduce((s, i) => s + i.qty, 0);

/* ---------- عضویت ویژه ---------- */
const getMembership = () => store.get(K.mem, null);
function membershipActive() { const m = getMembership(); return !!(m && Date.now() < m.end); }
function remainingQuota() { const m = getMembership(); if (!membershipActive()) return 0; return Math.max(0, m.quotaTotal - m.quotaUsed); }
function claimedList() {
  const m = getMembership();
  if (!m || !m.claimed) return [];
  return m.claimed.map(c => (typeof c === 'string') ? { id: c, ts: null } : c);
}
const claimedIds = () => claimedList().map(c => c.id);
function consumeQuota(ids) {
  const m = getMembership(); if (!m) return;
  const have = new Set(claimedIds());
  ids.forEach(id => {
    if (!have.has(id)) { m.claimed.push({ id, ts: Date.now() }); m.quotaUsed++; }
  });
  store.set(K.mem, m);
}

/* ---------- سفارش‌ها ---------- */
const getOrders = () => store.get(K.orders, []);
function addOrder(o) { const a = getOrders(); a.unshift(o); store.set(K.orders, a); }

/* ---------- داده‌ها ---------- */
const productById = id => KB.products.find(p => p.id === id);
const catById = id => KB.categories.find(c => c.id === id);
const planById = id => KB.plans.find(p => p.id === id);
const discountPct = p => Math.round((p.price - p.mprice) / p.price * 100);

/* ============================================================
   آیکون‌های SVG (خطی — سبک یکدست ۲۴×۲۴)
   ============================================================ */
const ICONS = {
  search:   '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.2-4.2"/>',
  cart:     '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  user:     '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  menu:     '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  close:    '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  star:     '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
  check:    '<path d="m20 6-11 11-5-5"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'arrow-left':   '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  shield:   '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
  zap:      '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  package:  '<path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  card:     '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  clock:    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  layers:   '<path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 12 10 5 10-5"/><path d="m2 17 10 5 10-5"/>',
  code:     '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  globe:    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 4 9 15 15 0 0 1-4 9 15 15 0 0 1-4-9 15 15 0 0 1 4-9Z"/>',
  puzzle:   '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
  server:   '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01"/><path d="M6 18h.01"/>',
  wrench:   '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/>',
  pen:      '<path d="m12 19 7-7 3 3-7 7-3-3Z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5Z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/>',
  phone:    '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7 12.8 12.8 0 0 0 .7 2.8 2 2 0 0 1-.4 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4 12.8 12.8 0 0 0 2.8.7 2 2 0 0 1 1.8 2Z"/>',
  mail:     '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  pin:      '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  send:     '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
  gift:     '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  verified: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
  refresh:  '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  headset:  '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M3 14a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M21 14a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2Z"/>',
  file:     '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2Z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  trash:    '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  plus:     '<path d="M12 5v14"/><path d="M5 12h14"/>',
  minus:    '<path d="M5 12h14"/>',
  logout:   '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  filter:   '<path d="M22 3H2l8 9.5V19l4 2v-8.5L22 3Z"/>',
  tag:      '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42Z"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
  percent:  '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  lock:     '<rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  grid:     '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list:     '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
  users:    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  infinity: '<path d="M12 12c-2-2.7-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.3 6-4Z"/><path d="M12 12c2 2.7 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.3-6 4Z"/>',
  info:     '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  trend:    '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>'
};

function icon(name, size = 24, fill = false) {
  const body = ICONS[name] || ICONS.info;
  return `<svg class="ic ic-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${fill ? 0 : 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

/* ============================================================
   ژنراتور کاور SVG محصولات
   ============================================================ */
function cover(p, mode = 'a') {
  const [c1, c2] = p.c;
  const gid = `cg-${p.id}-${mode}`, did = `cd-${p.id}-${mode}`;
  const ic = ICONS[p.icon] || ICONS.package;
  const S = 5.5, IW = 24 * S;
  const cx = Math.round((640 - IW) / 2), cy = Math.round((400 - IW) / 2);
  const g = (x, y, s, op, sw = 1.5) =>
    `<g transform="translate(${x},${y}) scale(${s})" fill="none" stroke="rgba(255,255,255,${op})" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ic}</g>`;
  const dots = `<pattern id="${did}" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.7" fill="rgba(255,255,255,.14)"/></pattern>`;
  const base = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>${dots}</defs>
    <rect width="640" height="400" fill="url(#${gid})"/>`;

  let art = '';
  if (mode === 'b') {
    art = `<rect width="640" height="400" fill="url(#${did})"/>
      <circle cx="320" cy="200" r="128" fill="rgba(255,255,255,.14)"/>
      <circle cx="320" cy="200" r="128" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.5" stroke-dasharray="6 8"/>
      <circle cx="80" cy="70" r="46" fill="rgba(255,255,255,.10)"/>
      <circle cx="575" cy="330" r="62" fill="rgba(255,255,255,.08)"/>
      ${g(cx, cy, S, .95)}`;
  } else if (mode === 'c') {
    art = `<rect width="640" height="400" fill="url(#${did})"/>
      <g transform="rotate(-18 320 200)"><rect x="120" y="-80" width="64" height="560" fill="rgba(255,255,255,.07)"/><rect x="240" y="-80" width="34" height="560" fill="rgba(255,255,255,.09)"/><rect x="420" y="-80" width="80" height="560" fill="rgba(255,255,255,.06)"/></g>
      <circle cx="560" cy="60" r="70" fill="rgba(255,255,255,.10)"/>
      ${g(96, 120, S, .95)}
      <g transform="translate(470,232)"><rect x="-26" y="-26" width="52" height="52" rx="14" fill="rgba(255,255,255,.18)"/><g transform="translate(-12,-12) scale(1)" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic}</g></g>`;
  } else if (mode === 'd') {
    art = `<rect width="640" height="400" fill="url(#${did})"/>
      <circle cx="110" cy="330" r="110" fill="rgba(255,255,255,.10)"/>
      <circle cx="540" cy="80" r="56" fill="rgba(255,255,255,.10)"/>
      ${g(430, 90, 3.4, .28)}
      ${g(120, 210, S, .95)}`;
  } else {
    art = `<rect width="640" height="400" fill="url(#${did})"/>
      <circle cx="565" cy="52" r="86" fill="rgba(255,255,255,.10)"/>
      <circle cx="70" cy="360" r="118" fill="rgba(255,255,255,.08)"/>
      <circle cx="596" cy="330" r="52" fill="rgba(255,255,255,.07)"/>
      ${g(cx + 18, cy + 18, S, .16, 3)}
      ${g(cx, cy, S, .95)}`;
  }
  return `<svg class="cover-svg" viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(p.title)}" preserveAspectRatio="xMidYMid slice">${base}${art}</svg>`;
}

/* ---------- آواتار ---------- */
const AVA_COLORS = [['#6366F1', '#8B5CF6'], ['#0EA5E9', '#2563EB'], ['#14B8A6', '#0EA5E9'], ['#F59E0B', '#F97316'], ['#F43F5E', '#D946EF'], ['#64748B', '#334155']];
function avatar(name, i = 0, size = 48) {
  const [c1, c2] = AVA_COLORS[i % AVA_COLORS.length];
  const parts = String(name).trim().split(/\s+/);
  const init = (parts[0] ? parts[0][0] : 'ک') + (parts[1] ? parts[1][0] : 'ب');
  const gid = 'ag' + (i % AVA_COLORS.length) + hash(name);
  return `<svg class="ava" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><circle cx="24" cy="24" r="24" fill="url(#${gid})"/><text x="24" y="25" text-anchor="middle" dominant-baseline="central" font-family="Vazirmatn, sans-serif" font-size="16" font-weight="700" fill="#fff">${esc(init)}</text></svg>`;
}

/* ---------- امتیاز ستاره‌ای ---------- */
function stars(r, size = 14) {
  const rr = Math.round(r);
  let out = '';
  for (let i = 1; i <= 5; i++) out += `<span class="st${i <= rr ? ' on' : ''}">${icon('star', size, i <= rr)}</span>`;
  return `<span class="stars">${out}</span>`;
}

/* ---------- حالت خالی ---------- */
function emptyState(ic, title, sub, action = '') {
  return `<div class="empty-state"><div class="es-icon">${icon(ic, 40)}</div><h3>${title}</h3><p>${sub}</p>${action}</div>`;
}

/* ============================================================
   اعلان‌های شناور
   ============================================================ */
function toast(msg, type = 'success') {
  let wrap = $('.toasts');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toasts'; document.body.appendChild(wrap); }
  const t = document.createElement('div');
  t.className = 'toast toast-' + type;
  t.innerHTML = `<span class="t-ic">${icon(type === 'success' ? 'check' : type === 'error' ? 'close' : 'info', 18, type === 'success')}</span><span class="t-msg">${msg}</span>`;
  wrap.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 320); }, 3800);
}

/* ============================================================
   پنجره‌های مودال
   ============================================================ */
let _escHandler = null;
function openModal(html, opts = {}) {
  closeModal();
  const ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.innerHTML = `<div class="modal${opts.small ? ' modal-sm' : ''}" role="dialog" aria-modal="true">
    <button class="modal-close" aria-label="بستن پنجره" type="button">${icon('close', 18)}</button>
    <div class="modal-body">${html}</div></div>`;
  document.body.appendChild(ov);
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => ov.classList.add('show'));
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('.modal-close')) closeModal(); });
  _escHandler = e => { if (e.key === 'Escape') closeModal(); };
  document.addEventListener('keydown', _escHandler);
  return ov;
}
function closeModal() {
  const ov = $('.modal-overlay');
  if (ov) { ov.classList.remove('show'); setTimeout(() => ov.remove(), 240); }
  document.body.style.overflow = '';
  if (_escHandler) { document.removeEventListener('keydown', _escHandler); _escHandler = null; }
}

/* ============================================================
   فرم پرداخت مشترک (سبد خرید + خرید اشتراک)
   ============================================================ */
function payerFieldsHTML() {
  const u = getUser() || {};
  return `
  <div class="f-row">
    <div class="field"><label for="pf-name">نام و نام خانوادگی</label>
      <input class="input" id="pf-name" value="${esc(u.name || '')}" autocomplete="name"></div>
    <div class="field"><label for="pf-phone">شماره موبایل</label>
      <input class="input" id="pf-phone" value="${esc(u.phone || '')}" inputmode="tel" autocomplete="tel"></div>
  </div>
  <div class="field"><label for="pf-email">ایمیل (برای ارسال رسید و لینک دانلود)</label>
    <input class="input" id="pf-email" value="${esc(u.email || '')}" inputmode="email" autocomplete="email" dir="ltr"></div>`;
}

function collectPayer() {
  const name = en(($('#pf-name') || {}).value || '').trim();
  const phone = en(($('#pf-phone') || {}).value || '').trim();
  const email = en(($('#pf-email') || {}).value || '').trim();
  const errors = [];
  if (name.length < 3) errors.push(['pf-name', 'نام و نام خانوادگی را کامل وارد کنید']);
  if (!validPhone(phone)) errors.push(['pf-phone', 'شماره موبایل معتبر نیست (مثل ۰۹۱۲۳۴۵۶۷۸۹)']);
  if (!validEmail(email)) errors.push(['pf-email', 'ایمیل معتبر نیست']);
  return { ok: errors.length === 0, data: { name, phone, email }, errors };
}

function markErrors(errors) {
  $$('.input.err').forEach(i => i.classList.remove('err'));
  $$('.f-err').forEach(i => i.remove());
  errors.forEach(([id, msg]) => {
    const inp = $('#' + id);
    if (!inp) return;
    inp.classList.add('err');
    inp.insertAdjacentHTML('afterend', `<div class="f-err">${icon('info', 14)} ${msg}</div>`);
  });
}

function payMethodsHTML() {
  return `
  <div class="field"><label>روش پرداخت</label>
    <div class="pay-methods">
      <label class="pm-card"><input type="radio" name="paymethod" value="درگاه زرین‌پال" checked>
        <span class="pm-ic">${icon('card', 22)}</span>
        <span class="pm-tx"><b>درگاه زرین‌پال</b><small>پرداخت با کلیه کارت‌های شتاب</small></span>
        <span class="pm-check">${icon('check', 13)}</span></label>
      <label class="pm-card"><input type="radio" name="paymethod" value="درگاه بانک سامان">
        <span class="pm-ic">${icon('lock', 22)}</span>
        <span class="pm-tx"><b>درگاه بانک سامان</b><small>پرداخت امن مستقیم بانکی</small></span>
        <span class="pm-check">${icon('check', 13)}</span></label>
      <label class="pm-card"><input type="radio" name="paymethod" value="کارت به کارت">
        <span class="pm-ic">${icon('package', 22)}</span>
        <span class="pm-tx"><b>کارت به کارت</b><small>تایید دستی حداکثر تا یک ساعت</small></span>
        <span class="pm-check">${icon('check', 13)}</span></label>
    </div></div>`;
}

function selectedPayMethod() {
  const r = $('input[name="paymethod"]:checked');
  return r ? r.value : 'درگاه زرین‌پال';
}

function simulatePay(btn, done) {
  const old = btn.innerHTML;
  btn.disabled = true; btn.classList.add('loading');
  btn.innerHTML = `<span class="spinner"></span> در حال اتصال به درگاه پرداخت…`;
  setTimeout(() => { btn.innerHTML = `<span class="spinner"></span> در حال تایید تراکنش…`; }, 900);
  setTimeout(() => {
    btn.disabled = false; btn.classList.remove('loading');
    btn.innerHTML = old;
    done();
  }, 1900);
}

function orderCode() {
  return 'KB-' + new Date().getFullYear() + '-' + String(Math.floor(10000 + Math.random() * 89999));
}

function licenseKey(pid) {
  const u = getUser();
  const h = hash((u ? u.email : '') + '|' + pid);
  const hex = ('00000000' + h.toString(16).toUpperCase()).slice(-8);
  return 'KB-' + hex.slice(0, 4) + '-' + hex.slice(4);
}

function savePayerAsUser(d) {
  if (!getUser()) setUser({ name: d.name, phone: d.phone, email: d.email, joined: Date.now() });
}
