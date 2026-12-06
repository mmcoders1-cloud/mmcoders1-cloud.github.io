/* ============================================================
   اسکافه کالا — منطق مشترک: سبد خرید، جستجو، هدر، ابزارها
   ============================================================ */

'use strict';

/* ---------- ابزارهای قالب‌بندی ---------- */
const fmt = (n) => new Intl.NumberFormat('fa-IR').format(Math.round(n));
const toman = (n) => fmt(n) + ' تومان';
const faNum = (n) => new Intl.NumberFormat('fa-IR').format(n);

const PRICE_FACTORS = { '250': 1, '1000': 3.42, '5000': 16.1 };
const weightPrice = (p, key) => Math.round((p.base * (PRICE_FACTORS[key] || 1)) / 1000) * 1000;
const weightOld = (p, key) => p.old ? Math.round((p.old * (PRICE_FACTORS[key] || 1)) / 1000) * 1000 : null;
const WEIGHT_LABEL = { '250': '۲۵۰ گرم', '1000': '۱ کیلوگرم', '5000': '۵ کیلوگرم' };
const PRODUCT_BY_ID = (id) => (typeof PRODUCTS !== 'undefined' ? PRODUCTS.find(p => p.id === id) : null);
const ARTICLE_BY_ID = (id) => (typeof ARTICLES !== 'undefined' ? ARTICLES.find(a => a.id === id) : null);
const qs = (s) => new URLSearchParams(location.search).get(s);

/* ---------- سبد خرید (localStorage) ---------- */
const Cart = {
  KEY: 'sk_cart_v1',
  get() { try { return JSON.parse(localStorage.getItem(this.KEY)) || []; } catch { return []; } },
  save(items) { localStorage.setItem(this.KEY, JSON.stringify(items)); document.dispatchEvent(new CustomEvent('cart:change')); },
  add(id, weight, grind, qty) {
    const items = this.get();
    const found = items.find(i => i.id === id && i.weight === weight && i.grind === grind);
    if (found) found.qty += qty; else items.push({ id, weight, grind, qty });
    this.save(items);
  },
  setQty(idx, qty) { const items = this.get(); if (!items[idx]) return; items[idx].qty = Math.max(1, Math.min(99, qty)); this.save(items); },
  remove(idx) { const items = this.get(); items.splice(idx, 1); this.save(items); },
  clear() { this.save([]); },
  count() { return this.get().reduce((s, i) => s + i.qty, 0); },
  total() { return this.get().reduce((s, i) => { const p = PRODUCT_BY_ID(i.id); return s + (p ? weightPrice(p, i.weight) * i.qty : 0); }, 0); },
};

/* ---------- Toast ---------- */
function toast(msg, link) {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span>${msg}</span>${link ? `<a href="${link.href}">${link.text}</a>` : ''}`;
  wrap.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 3400);
}

/* ---------- آیکون‌های تکرارشونده ---------- */
const ICONS = {
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.6"/><circle cx="17.5" cy="20" r="1.6"/><path d="M3 4h2.2l2.1 11.2a1.5 1.5 0 0 0 1.5 1.3h8.6a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>',
};

/* ---------- رندر کارت محصول ---------- */
function renderProductCard(p) {
  const badge = { new: '<span class="flag flag--new">جدید</span>', hot: '<span class="flag flag--hot">پرفروش</span>', sale: '<span class="flag flag--sale">٪ تخفیف</span>', out: '<span class="flag flag--out">اتمام موجودی</span>' }[p.badge] || '';
  const old = p.old ? `<s class="num">${fmt(p.old)}</s>` : '';
  const notes = p.notes.slice(0, 3).map(n => `<span class="chip chip--line">${n}</span>`).join('');
  const isCoffee = p.cat === 'coffee';
  return `
  <article class="p-card reveal">
    <div class="p-media">
      ${badge}
      <img src="${p.img}" alt="${p.alt}" loading="lazy">
    </div>
    <div class="p-body">
      <h3 class="p-name"><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <div class="p-en latin">${p.en}</div>
      <div class="p-notes">${notes}</div>
      <div class="p-foot">
        <div class="p-price">
          ${old ? old : ''}
          <b class="num">${fmt(p.base)} <small>تومان</small></b>
          <small>${isCoffee ? 'شروع از ۲۵۰ گرم' : (p.cat === 'gear' ? 'با گارانتی رسمی' : '')}</small>
        </div>
        <button class="p-add" data-add="${p.id}" aria-label="افزودن ${p.name} به سبد خرید">${ICONS.plus}</button>
      </div>
    </div>
  </article>`;
}

function bindAddButtons(root) {
  (root || document).querySelectorAll('[data-add]').forEach(btn => {
    if (btn.dataset.bound) return; btn.dataset.bound = '1';
    btn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const p = PRODUCT_BY_ID(btn.dataset.add);
      if (!p) return;
      Cart.add(p.id, p.cat === 'coffee' ? '250' : '250', p.cat === 'coffee' ? 'دانه کامل' : '—', 1);
      toast(`«${p.name}» به سبد اضافه شد`, { text: 'مشاهده سبد', href: 'cart.html' });
    });
  });
}

/* ---------- هدر: منو، جستجو، نشان سبد ---------- */
function initHeader() {
  const drawer = document.getElementById('drawer');
  const burger = document.getElementById('burgerBtn');
  const overlay = document.getElementById('searchOverlay');
  const sBtn = document.getElementById('searchBtn');
  const sClose = document.getElementById('searchClose');
  const sInput = document.getElementById('searchInput');
  const sResults = document.getElementById('searchResults');

  if (burger && drawer) {
    const close = () => drawer.classList.remove('open');
    burger.addEventListener('click', () => drawer.classList.add('open'));
    drawer.querySelector('.backdrop').addEventListener('click', close);
    drawer.querySelector('.d-close').addEventListener('click', close);
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  }

  const openSearch = () => { overlay.classList.add('open'); sInput.value = ''; renderSearch(''); setTimeout(() => sInput.focus(), 60); };
  const closeSearch = () => overlay.classList.remove('open');
  if (sBtn) sBtn.addEventListener('click', openSearch);
  if (sClose) sClose.addEventListener('click', closeSearch);
  if (overlay) {
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeSearch(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSearch(); });
  }

  function renderSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) { sResults.innerHTML = `<div class="search-empty">نام دانه، منشأ یا نوت طعمی را جستجو کنید…</div>`; return; }
    const hits = PRODUCTS.filter(p => [p.name, p.en, p.origin, ...p.notes, p.roast || ''].join(' ').toLowerCase().includes(q)).slice(0, 8);
    if (!hits.length) { sResults.innerHTML = `<div class="search-empty">چیزی برای «${q}» پیدا نشد؛ عبارت دیگری امتحان کنید.</div>`; return; }
    sResults.innerHTML = hits.map(p => `
      <a class="sr-item" href="product.html?id=${p.id}">
        <img src="${p.img}" alt="${p.alt}" loading="lazy">
        <div><div class="sr-t">${p.name}</div><div class="sr-p num">${toman(p.base)}</div></div>
      </a>`).join('');
  }
  if (sInput) sInput.addEventListener('input', () => renderSearch(sInput.value));

  const updateBadge = () => { const b = document.getElementById('cartBadge'); if (b) b.textContent = faNum(Cart.count()); };
  document.addEventListener('cart:change', updateBadge);
  updateBadge();

  /* منوی فعال */
  const page = document.body.dataset.page;
  document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === page) a.classList.add('active'); });

  /* خبرنامه */
  const nl = document.getElementById('nlForm');
  if (nl) nl.addEventListener('submit', (e) => {
    e.preventDefault();
    const em = nl.querySelector('input');
    if (!/^\S+@\S+\.\S+$/.test(em.value)) { toast('ایمیل معتبر نیست؛ دوباره بررسی کنید'); em.focus(); return; }
    toast('عضویت شما در خبرنامه ثبت شد ✓');
    em.value = '';
  });
}

/* ---------- Reveal on scroll ---------- */
function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('vis'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

/* ---------- Accordion ---------- */
function initFaq() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q'), a = item.querySelector('.faq-a');
    if (!q || !a) return;
    q.addEventListener('click', () => {
      const open = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(o => { o.classList.remove('open'); o.querySelector('.faq-a').style.maxHeight = null; });
      if (!open) { item.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  bindAddButtons(document);
  initReveal();
  initFaq();
});
