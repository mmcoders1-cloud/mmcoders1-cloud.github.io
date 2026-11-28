/* سبزینه — منطق مشترک دمو (سبد، جستجو، رندر، فرم‌ها) — داده‌ها نمایشی است */
'use strict';

/* ---------- ابزار ---------- */
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const money = n => fa(Number(n).toLocaleString('en-US')) + ' تومان';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stars = r => fa(r) + ' <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/></svg>';

/* ---------- سبد خرید ---------- */
const Cart = {
  items: JSON.parse(sessionStorage.getItem('sabzineh-cart') || '[]'),
  save() { sessionStorage.setItem('sabzineh-cart', JSON.stringify(this.items)); this.sync(); },
  add(id, qty = 1, weight = null) {
    const p = PRODUCTS.find(x => x.id === id); if (!p) return;
    const key = id + (weight || p.weight);
    const ex = this.items.find(i => i.key === key);
    if (ex) ex.qty += qty;
    else this.items.push({ key, id, qty, weight: weight || p.weight });
    this.save();
    toast('«' + p.name + '» به سبد خرید اضافه شد');
  },
  remove(key) { this.items = this.items.filter(i => i.key !== key); this.save(); },
  count() { return this.items.reduce((s, i) => s + i.qty, 0); },
  total() { return this.items.reduce((s, i) => { const p = PRODUCTS.find(x => x.id === i.id); return s + (p ? p.price * i.qty : 0); }, 0); },
  sync() {
    $$('.cart-count').forEach(el => { el.textContent = fa(this.count()); el.style.display = this.count() ? 'flex' : 'none'; });
    renderDrawer();
  }
};

function renderDrawer() {
  const box = $('#cart-items'); if (!box) return;
  if (!Cart.items.length) { box.innerHTML = '<div class="drawer-empty">سبد خرید خالی است.<br>از «فروشگاه» یک محصول انتخاب کنید.</div>'; }
  else box.innerHTML = Cart.items.map(i => {
    const p = PRODUCTS.find(x => x.id === i.id);
    return '<div class="c-item"><img src="assets/img/photos/' + p.img + '" alt="' + esc(p.name) + '"><div><b>' + esc(p.name) + '</b><span class="cprice">' + money(p.price) + '</span><button class="rm" data-rm="' + i.key + '">حذف</button></div><div class="qty"><button data-q="-1" data-key="' + i.key + '" aria-label="کاهش">−</button><input value="' + fa(i.qty) + '" readonly aria-label="تعداد"><button data-q="1" data-key="' + i.key + '" aria-label="افزایش">+</button></div></div>';
  }).join('');
  const t = $('#cart-total'); if (t) t.textContent = money(Cart.total());
}

/* ---------- توست ---------- */
let toastTimer;
function toast(msg) {
  let el = $('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- کارت محصول ---------- */
function productCard(p, withQuick = true) {
  const badge = p.off ? '<span class="p-badge off">٪' + fa(Math.round((1 - p.price / p.old) * 100)) + ' تخفیف</span>'
    : (p.badge ? '<span class="p-badge">' + p.badge + '</span>' : '');
  return '<article class="p-card reveal">' + badge +
    '<div class="media"><a href="product.html?id=' + p.id + '" aria-label="' + esc(p.name) + '"><img loading="lazy" src="assets/img/photos/' + p.img + '" alt="' + esc(p.name) + '"></a>' +
    (withQuick ? '<button class="p-quick" data-quick="' + p.id + '">نگاه سریع</button>' : '') + '</div>' +
    '<div class="p-body"><span class="p-cat">' + p.catName + '</span>' +
    '<h3 class="p-name"><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3>' +
    '<div class="p-rate">' + stars(p.rate) + '<span>(' + fa(p.sold) + ' فروش)</span></div>' +
    '<div class="p-foot"><div class="p-price">' + (p.off ? '<span class="old">' + money(p.old) + '</span>' : '') + money(p.price) + ' <small>/ ' + p.weight + '</small></div>' +
    '<button class="p-add" data-add="' + p.id + '" aria-label="افزودن ' + esc(p.name) + ' به سبد"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button></div></div></article>';
}

function bindCards(root) {
  root.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) { Cart.add(add.dataset.add); return; }
    const q = e.target.closest('[data-quick]');
    if (q) openQuick(q.dataset.quick);
  });
}

/* ---------- نگاه سریع ---------- */
function openQuick(id) {
  const p = PRODUCTS.find(x => x.id === id); if (!p) return;
  const m = $('#quick-modal');
  m.innerHTML = '<div class="box"><button class="close-x" data-close aria-label="بستن">×</button>' +
    '<img src="assets/img/photos/' + p.img + '" alt="' + esc(p.name) + '">' +
    '<div class="m-body"><span class="p-cat">' + p.catName + '</span><h3>' + esc(p.name) + '</h3>' +
    '<div class="p-rate">' + stars(p.rate) + '<span>(' + fa(p.sold) + ' فروش)</span></div>' +
    '<p style="font-size:.86rem;color:var(--muted);margin:10px 0">' + esc(p.short) + '</p>' +
    '<div class="pd-price-row" style="padding:12px 0"><div class="pd-price" style="font-size:1.2rem">' + money(p.price) + ' <small>/ ' + p.weight + '</small></div></div>' +
    '<div style="display:flex;gap:10px"><a class="btn btn-ghost btn-sm" href="product.html?id=' + p.id + '">صفحه محصول</a>' +
    '<button class="btn btn-primary btn-sm" data-add="' + p.id + '" style="flex:1">افزودن به سبد</button></div></div></div>';
  m.classList.add('open'); document.querySelector('.overlay').classList.add('open');
}

function closeAll() {
  $$('.modal.open,.overlay.open,.drawer.open').forEach(e => e.classList.remove('open'));
  document.body.style.overflow = '';
}

/* ---------- رندر فروشگاه ---------- */
function renderShop() {
  const grid = $('#shop-grid'); if (!grid) return;
  const qs = new URLSearchParams(location.search);
  const state = {
    cat: qs.get('cat') || 'all',
    q: qs.get('q') || '',
    sort: $('#sort-select') ? $('#sort-select').value : 'pop',
    max: $('#price-max') && $('#price-max').value ? +$('#price-max').value.replace(/\D/g, '') : Infinity
  };
  const pre = $('#shop-q'); if (pre && state.q && !pre.value) pre.value = state.q;
  $$('.chip[data-cat]').forEach(c => c.classList.toggle('active', c.dataset.cat === state.cat));
  $$('input[name="fcat"]').forEach(c => { c.checked = c.value === state.cat; });

  const si = $('#shop-q'); if (si && si.value.trim()) state.q = si.value.trim();
  let list = PRODUCTS.filter(p => (state.cat === 'all' || p.cat === state.cat) && (!state.q || (p.name + ' ' + p.short).includes(state.q)) && p.price <= state.max);
  if (state.sort === 'cheap') list.sort((a, b) => a.price - b.price);
  else if (state.sort === 'exp') list.sort((a, b) => b.price - a.price);
  else if (state.sort === 'rate') list.sort((a, b) => b.rate - a.rate);
  else list.sort((a, b) => b.sold - a.sold);

  const rc = $('#result-count'); if (rc) rc.textContent = fa(list.length) + ' محصول';
  grid.innerHTML = list.length ? list.map(p => productCard(p)).join('')
    : '<div class="empty" style="grid-column:1/-1"><b>محصولی پیدا نشد</b>عبارت دیگری را جستجو کنید یا فیلترها را تغییر دهید.</div>';
  observeReveals();
}

/* ---------- رندر صفحه محصول ---------- */
function renderProduct() {
  const wrap = $('#product-view'); if (!wrap) return;
  const id = new URLSearchParams(location.search).get('id') || PRODUCTS[0].id;
  const p = PRODUCTS.find(x => x.id === id) || PRODUCTS[0];
  document.title = p.name + ' | فروشگاه سبزینه (نمونه دمو)';
  const crumb = $('#crumb-name'); if (crumb) crumb.textContent = p.name;

  const gal = p.gallery.length > 1 ? p.gallery.map((g, i) => '<button class="' + (i ? '' : 'active') + '" data-gal="' + g + '"><img loading="lazy" src="assets/img/photos/' + g + '" alt="' + esc(p.name) + ' — تصویر ' + fa(i + 1) + '"></button>').join('') : '';
  wrap.innerHTML =
    '<div class="gallery"><div class="main"><img id="gal-main" src="assets/img/photos/' + p.img + '" alt="' + esc(p.name) + '"></div>' +
    (gal ? '<div class="thumbs">' + gal + '</div>' : '') + '</div>' +
    '<div class="pd-info"><span class="p-cat">' + p.catName + '</span><h1>' + esc(p.name) + '</h1>' +
    '<div class="pd-meta"><span>' + stars(p.rate) + ' (' + fa(p.reviews) + ' دیدگاه)</span><i class="sep"></i><span>' + fa(p.sold) + ' فروش موفق</span><i class="sep"></i><span>موجود در انبار</span></div>' +
    '<p class="lead" style="max-width:none">' + esc(p.short) + '</p>' +
    '<div class="pd-price-row"><div class="pd-price">' + money(p.price) + (p.off ? '<span class="old">' + money(p.old) + '</span><span class="pd-discount">٪' + fa(Math.round((1 - p.price / p.old) * 100)) + '</span>' : '') + ' <small>/ ' + p.weight + '</small></div></div>' +
    '<div class="opt-title">وزن بسته‌بندی:</div><div class="weight-opts">' +
    p.weights.map((w, i) => '<label class="' + (i ? '' : 'active') + '"><input type="radio" name="w" value="' + w[0] + '" ' + (i ? '' : 'checked') + '>' + w[0] + ' — ' + money(w[1]) + '</label>').join('') + '</div>' +
    '<div class="pd-actions"><div class="qty"><button type="button" data-q="-1" aria-label="کاهش">−</button><input id="pd-qty" value="۱" readonly aria-label="تعداد"><button type="button" data-q="1" aria-label="افزایش">+</button></div>' +
    '<button class="btn btn-primary" id="pd-add">افزودن به سبد خرید</button></div>' +
    '<div class="pd-notes"><div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>ارسال ۲۴ ساعته تهران</div><div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 4v5c0 4.4-3 8-7 9-4-1-7-4.6-7-9V7z"/></svg>ضمانت اصالت کالا</div><div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/></svg>بازگشت ۷ روزه</div></div></div>';

  let qty = 1;
  wrap.addEventListener('click', e => {
    const qb = e.target.closest('[data-q]');
    if (qb) { qty = Math.min(9, Math.max(1, qty + +qb.dataset.q)); $('#pd-qty').value = fa(qty); }
    const t = e.target.closest('[data-gal]');
    if (t) { $('#gal-main').src = 'assets/img/photos/' + t.dataset.gal; $$('.thumbs button').forEach(b => b.classList.remove('active')); t.classList.add('active'); }
    const w = e.target.closest('.weight-opts label');
    if (w) { $$('.weight-opts label').forEach(l => l.classList.remove('active')); w.classList.add('active'); }
  });
  $('#pd-add').addEventListener('click', () => {
    const w = document.querySelector('.weight-opts input:checked');
    Cart.add(p.id, qty, w ? w.value : null);
  });

  const tabs = $('#tabs-box');
  tabs.innerHTML = '<div class="tab-btns"><button class="active" data-tab="t1">معرفی و خواص</button><button data-tab="t2">مشخصات</button><button data-tab="t3">دیدگاه‌ها (' + fa(p.reviews) + ')</button></div>' +
    '<div class="tab-panel active" id="t1">' + esc(p.long) + '</div>' +
    '<div class="tab-panel" id="t2"><table class="spec-table"><tbody>' +
    Object.entries(p.specs).map(([k, v]) => '<tr><td>' + k + '</td><td>' + v + '</td></tr>').join('') + '</tbody></table></div>' +
    '<div class="tab-panel" id="t3">' + p.revs.map(r => '<div class="review"><div class="avatar">' + r[0][0] + '</div><div><div class="head"><b>' + r[0] + '</b><span class="stars">' + '★'.repeat(r[1]) + '☆'.repeat(5 - r[1]) + '</span></div><p>' + esc(r[2]) + '</p></div></div>').join('') + '</div>';
  tabs.addEventListener('click', e => {
    const b = e.target.closest('[data-tab]'); if (!b) return;
    $$('.tab-btns button').forEach(x => x.classList.remove('active'));
    $$('.tab-panel').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); $('#' + b.dataset.tab).classList.add('active');
  });

  const rel = $('#related-grid');
  const related = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).concat(PRODUCTS.filter(x => x.cat !== p.cat)).slice(0, 4);
  rel.innerHTML = related.map(x => productCard(x)).join('');
  bindCards(rel); observeReveals();
}

/* ---------- فرم تماس ---------- */
function initContact() {
  const f = $('#contact-form'); if (!f) return;
  f.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    f.querySelectorAll('[data-req]').forEach(inp => {
      const field = inp.closest('.field');
      const bad = !inp.value.trim() || (inp.type === 'email' && !/^\S+@\S+\.\S+$/.test(inp.value));
      field.classList.toggle('invalid', bad); if (bad) ok = false;
    });
    const box = $('#form-ok');
    if (ok) { box.style.display = 'block'; f.reset(); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast('پیام شما ثبت شد (نمونه دمو)'); }
  });
  const nl = $('#nl-form');
  if (nl) nl.addEventListener('submit', e => { e.preventDefault(); if (!nl.querySelector('input').value.trim()) return; nl.reset(); toast('عضویت در خبرنامه ثبت شد (نمونه دمو)'); });
}

/* ---------- ویرایش‌گر اپ‌ها: عمومی ---------- */
function observeReveals() {
  const io = 'io' in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .08 }) : null;
  $$('.reveal:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in'));
}

document.addEventListener('DOMContentLoaded', () => {
  Cart.sync();
  /* منوی موبایل */
  const burger = $('.burger'), mm = $('.mobile-menu');
  if (burger) burger.addEventListener('click', () => { const o = mm.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  /* باز/بسته‌های سراسری */
  const ov = document.querySelector('.overlay');
  const openDrawer = () => { renderDrawer(); $('#cart-drawer').classList.add('open'); ov.classList.add('open'); };
  $$('.js-cart').forEach(b => b.addEventListener('click', openDrawer));
  ov.addEventListener('click', closeAll);
  document.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) closeAll();
    const rm = e.target.closest('[data-rm]'); if (rm) Cart.remove(rm.dataset.rm);
    const qb = e.target.closest('.drawer [data-q]');
    if (qb) { const it = Cart.items.find(i => i.key === qb.dataset.key); if (it) { it.qty += +qb.dataset.q; if (it.qty < 1) return Cart.remove(it.key); Cart.save(); } }
    const add = e.target.closest('[data-add]'); if (add && e.target.closest('.modal,.drawer')) Cart.add(add.dataset.add);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  const co = $('#checkout-btn'); if (co) co.addEventListener('click', () => toast('این یک دموی نمایشی است — درگاه پرداخت واقعی نیست'));
  const goShop = $('#drawer-shop'); if (goShop) goShop.addEventListener('click', () => { closeAll(); location.href = 'shop.html'; });

  /* نمای فروشگاه */
  if ($('#shop-grid')) {
    bindCards($('#shop-grid'));
    $('#sort-select').addEventListener('change', renderShop);
    $('#shop-q').addEventListener('input', renderShop);
    $$('.chip[data-cat]').forEach(c => c.addEventListener('click', () => { location.search = c.dataset.cat === 'all' ? location.pathname : '?cat=' + c.dataset.cat; }));
    $$('input[name="fcat"]').forEach(c => c.addEventListener('change', () => { location.search = c.value === 'all' ? location.pathname : '?cat=' + c.value; }));
    const pm = $('#price-max');
    if (pm) pm.addEventListener('change', renderShop);
    renderShop();
  }
  if ($('#product-view')) renderProduct();
  $$('.grid-products').forEach(g => { if (g.id !== 'shop-grid' && g.id !== 'related-grid' && !g.dataset.bound) { bindCards(g); g.dataset.bound = 1; } });
  observeReveals();
  initContact();
  /* سال فوتر */
  $$('.fy').forEach(el => el.textContent = fa(1404));
});
