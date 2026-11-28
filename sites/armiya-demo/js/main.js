/* ===== منطق مشترک فروشگاه ارمیا (نسخه نمایشی) ===== */

/* ---------- ابزارهای کمکی ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

function faNum(n) { return Number(n).toLocaleString('fa-IR'); }
function money(n) { return faNum(n) + ' <span class="unit">تومان</span>'; }
function offPercent(p) { return p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0; }
function stars(rate) { return '★'.repeat(rate) + '☆'.repeat(5 - rate); }

function toast(msg, warn = false) {
  let wrap = $('.toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const t = document.createElement('div');
  t.className = 'toast' + (warn ? ' warn' : '');
  t.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span>' + msg + '</span>';
  wrap.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 320); }, 2800);
}

/* ---------- سبد خرید ---------- */
const CART_KEY = 'armiya_cart_v1';
function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch { return {}; } }
function saveCart(c) { localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCartBadge(); }
function cartCount() { return Object.values(getCart()).reduce((a, b) => a + b, 0); }
function updateCartBadge() {
  const el = $('#cart-count'); if (!el) return;
  const n = cartCount();
  el.textContent = faNum(n);
  el.classList.toggle('hidden', n === 0);
}
function addToCart(id, qty = 1, silent = false) {
  const c = getCart();
  c[id] = (c[id] || 0) + qty;
  saveCart(c);
  if (!silent) toast('محصول به سبد خرید اضافه شد ✓');
}
function removeFromCart(id) {
  const c = getCart(); delete c[id]; saveCart(c);
}

/* ---------- کارت محصول ---------- */
function productCard(p) {
  const off = offPercent(p);
  return `
  <article class="product-card">
    <div class="img-wrap">
      <span class="tape" aria-hidden="true"></span>
      <a href="product.html?p=${p.slug}" aria-label="${p.name}">
        <img src="${p.img}" alt="${p.name}" loading="lazy">
      </a>
      ${off ? `<span class="off-badge">${faNum(off)}٪ تخفیف</span>` : ''}
    </div>
    <div class="p-body">
      <div class="p-code"><span>کد کالا</span><b>A-${faNum(100 + p.id)}</b></div>
      <a class="p-name" href="product.html?p=${p.slug}">${p.name}</a>
      <div class="p-meta">${p.brand} • ${catName(p.cat)}</div>
      <div class="p-price-row">
        ${p.oldPrice ? `<span class="p-old">${faNum(p.oldPrice)}</span>` : ''}
        <span class="p-price">${money(p.price)}</span>
      </div>
      <div class="p-actions">
        <button class="btn btn-outline js-add" data-id="${p.id}">افزودن به سبد</button>
      </div>
    </div>
  </article>`;
}

function renderGrid(el, list) {
  if (!el) return;
  if (!list.length) {
    el.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
      <p>محصولی با این مشخصات پیدا نشد. عبارت دیگری را جستجو کنید یا همه محصولات را ببینید.</p>
      <br><a class="btn btn-green" href="shop.html">همه محصولات</a>
    </div>`;
    return;
  }
  el.innerHTML = list.map(productCard).join('');
}

function catName(slug) { const c = CATEGORIES.find(c => c.slug === slug); return c ? c.name : ''; }
function byId(id) { return PRODUCTS.find(p => p.id === Number(id)); }
function bySlug(slug) { return PRODUCTS.find(p => p.slug === slug); }

/* ---------- رویدادهای سراسری ---------- */
document.addEventListener('click', e => {
  const add = e.target.closest('.js-add');
  if (add) addToCart(add.dataset.id);
  const demoBtn = e.target.closest('.js-demo');
  if (demoBtn) toast(demoBtn.dataset.msg || 'این بخش در نسخهٔ نهایی سایت فعال می‌شود.', true);
});

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();

  const toggle = $('#nav-toggle');
  const navRow = $('#nav-row');
  if (toggle && navRow) toggle.addEventListener('click', () => navRow.classList.toggle('open'));

  const filterToggle = $('#filter-toggle');
  const filterBox = $('#filter-box');
  if (filterToggle && filterBox) filterToggle.addEventListener('click', () => filterBox.classList.toggle('open'));
  $$('.js-newsletter').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const input = f.querySelector('input');
    if (!input.value.trim()) { toast('لطفاً ایمیل یا شماره موبایل را وارد کنید.', true); return; }
    input.value = '';
    toast('عضویت شما در خبرنامه ارمیا ثبت شد ✓');
  }));

  // دکمه‌های شبکه‌های اجتماعی (نمایشی)
  $$('.js-social').forEach(b => b.addEventListener('click', () =>
    toast('صفحهٔ ' + b.dataset.net + ' در نسخهٔ نهایی متصل می‌شود.', true)));

  /* ----- صفحه فروشگاه ----- */
  const shopGrid = $('#shop-grid');
  if (shopGrid) initShop(shopGrid);

  /* ----- صفحه محصول ----- */
  const productPage = $('#product-page');
  if (productPage) initProduct(productPage);

  /* ----- سبد خرید ----- */
  const cartLayout = $('#cart-layout');
  if (cartLayout) initCart(cartLayout);

  /* ----- مجله ----- */
  const blogGrid = $('#blog-grid');
  if (blogGrid) { blogGrid.innerHTML = ARTICLES.map(a => articleCard(a)).join(''); }

  const articleFull = $('#article-full');
  if (articleFull) initArticle(articleFull);

  /* ----- خانه ----- */
  const amazing = $('#grid-amazing');
  if (amazing) {
    const offs = PRODUCTS.filter(p => p.oldPrice).slice(0, 4);
    renderGrid(amazing, offs);
    const best = [...PRODUCTS].sort((a, b) => b.reviews.length - a.reviews.length).slice(0, 8);
    renderGrid($('#grid-best'), best);
    const fresh = [...PRODUCTS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
    renderGrid($('#grid-new'), fresh);
  }
  const catStrip = $('#cat-strip');
  if (catStrip) {
    catStrip.innerHTML = CATEGORIES.map((c, i) => `
      <a class="cat-chip" href="shop.html?cat=${c.slug}">
        <i>${faNum(i + 1)}</i>
        <img class="cat-chip-img" src="${c.img}" alt="${c.name}" loading="lazy">
        <span>${c.name}</span>
      </a>`).join('');
  }
  const blogTeaser = $('#blog-teaser');
  if (blogTeaser) blogTeaser.innerHTML = ARTICLES.slice(0, 3).map(a => articleCard(a)).join('');

  /* ----- تماس: سوالات متداول ----- */
  const faqList = $('#faq-list');
  if (faqList && typeof FAQS !== 'undefined') {
    faqList.innerHTML = FAQS.map(f => `
      <div class="faq-item">
        <button class="faq-q"><span>${f.q}</span><span class="chev">+</span></button>
        <div class="faq-a"><p>${f.a}</p></div>
      </div>`).join('');
  }
  $$('.faq-q').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    $$('.faq-item').forEach(i => i.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  }));

  // فرم تماس و فرم نظر
  $$('.js-contact-form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    f.reset();
    const ok = f.querySelector('.form-success');
    if (ok) { ok.style.display = 'block'; setTimeout(() => ok.style.display = 'none', 4000); }
    toast('پیام شما ثبت شد. کارشناسان ارمیا تماس می‌گیرند ✓');
  }));
});

function articleCard(a) {
  return `<article class="article-card">
    <a class="a-img" href="article.html?id=${a.id}">
      <img src="${a.img}" alt="${a.title}" loading="lazy">
      <span class="a-num">${faNum(a.id)}</span>
    </a>
    <div class="a-body">
      <span class="a-date">${a.date}</span>
      <a href="article.html?id=${a.id}"><h3>${a.title}</h3></a>
      <p>${a.excerpt}</p>
      <a class="a-more" href="article.html?id=${a.id}">ادامه مطلب ←</a>
    </div>
  </article>`;
}

/* ---------- فروشگاه: فیلتر و مرتب‌سازی ---------- */
function initShop(grid) {
  const params = new URLSearchParams(location.search);
  const cat = params.get('cat') || '';
  const q = (params.get('q') || '').trim();
  let sort = params.get('sort') || 'new';

  const sidebar = $('#cat-filter');
  if (sidebar) {
    sidebar.innerHTML = `<li><a href="shop.html" class="${!cat ? 'active' : ''}">همه محصولات <span class="cnt">${faNum(PRODUCTS.length)}</span></a></li>` +
      CATEGORIES.map(c => {
        const n = PRODUCTS.filter(p => p.cat === c.slug).length;
        return `<li><a href="shop.html?cat=${c.slug}" class="${cat === c.slug ? 'active' : ''}">${c.name} <span class="cnt">${faNum(n)}</span></a></li>`;
      }).join('');
  }

  const titleEl = $('#shop-title');
  let title = 'همه محصولات';
  if (cat) title = catName(cat) || 'محصولات';
  if (q) title = `نتایج جستجوی «${q}»`;
  if (titleEl) titleEl.textContent = title;
  document.title = title + ' | لوازم‌التحریر ارمیا';
  const bc = $('#breadcrumb-cat');
  if (bc) bc.textContent = title;

  const sortSel = $('#sort-select');
  if (sortSel) {
    sortSel.value = sort;
    sortSel.addEventListener('change', () => {
      const p = new URLSearchParams(location.search);
      p.set('sort', sortSel.value);
      location.search = p.toString();
    });
  }

  function apply() {
    let list = [...PRODUCTS];
    if (cat) list = list.filter(p => p.cat === cat);
    if (q) list = list.filter(p => (p.name + ' ' + p.brand + ' ' + p.desc).includes(q));
    if (sort === 'new') list.sort((a, b) => b.date.localeCompare(a.date));
    if (sort === 'cheap') list.sort((a, b) => a.price - b.price);
    if (sort === 'exp') list.sort((a, b) => b.price - a.price);
    if (sort === 'off') list = list.filter(p => p.oldPrice).sort((a, b) => offPercent(b) - offPercent(a));
    renderGrid(grid, list);
    const res = $('#result-count');
    if (res) res.textContent = `${faNum(list.length)} محصول`;
  }
  apply();
}

/* ---------- صفحه محصول ---------- */
function initProduct(page) {
  const params = new URLSearchParams(location.search);
  const p = bySlug(params.get('p'));
  if (!p) {
    page.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <p>محصول مورد نظر پیدا نشد.</p><br><a class="btn btn-green" href="shop.html">رفتن به فروشگاه</a></div>`;
    return;
  }
  const off = offPercent(p);
  const rateAvg = p.reviews.length ? (p.reviews.reduce((a, r) => a + r.rate, 0) / p.reviews.length).toFixed(1) : '—';
  document.title = p.name + ' | لوازم‌التحریر ارمیا';
  $('#breadcrumb-cat').textContent = catName(p.cat);
  $('#breadcrumb-cat').href = `shop.html?cat=${p.cat}`;
  $('#breadcrumb-name').textContent = p.name;

  page.innerHTML = `
    <div class="gallery">
      <img src="${p.img}" alt="${p.name}">
    </div>
    <div class="pinfo">
      <div class="brand">برند: <b>${p.brand}</b> — دسته: <a href="shop.html?cat=${p.cat}" style="color:var(--orange)">${catName(p.cat)}</a></div>
      <h1>${p.name}</h1>
      <div class="rating"><span class="stars">${stars(Math.round(rateAvg))}</span> <span>${rateAvg} از ۵ — (${faNum(p.reviews.length)} نظر ثبت‌شده)</span></div>
      <div class="buybox">
        <div>
          ${p.oldPrice ? `<span class="old">${faNum(p.oldPrice)}</span> <span class="off-tag">${faNum(off)}٪</span>` : ''}
          <span class="price-big">${money(p.price)}</span>
        </div>
        <div class="qty">
          <button id="q-plus" aria-label="افزایش">+</button>
          <span id="q-val">۱</span>
          <button id="q-minus" aria-label="کاهش">−</button>
        </div>
        <button class="btn btn-primary js-add-main">افزودن به سبد خرید</button>
        <a class="btn btn-outline" href="cart.html">مشاهده سبد</a>
        <div class="stock-note"><b>موجود در انبار ارمیا</b> — ارسال همان روز برای سفارش‌های تا ساعت ۱۴</div>
      </div>
      <div class="pdesc">${p.desc}</div>
      <ul class="pfeatures">${p.features.map(f => `<li>${f}</li>`).join('')}</ul>
    </div>`;

  let qty = 1;
  const qv = $('#q-val');
  $('#q-plus').addEventListener('click', () => { qty++; qv.textContent = faNum(qty); });
  $('#q-minus').addEventListener('click', () => { if (qty > 1) { qty--; qv.textContent = faNum(qty); } });
  $('.js-add-main').addEventListener('click', () => addToCart(p.id, qty));

  // مرتبط‌ها
  let rel = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id);
  if (rel.length < 4) rel = rel.concat(PRODUCTS.filter(x => x.cat !== p.cat && x.id !== p.id));
  renderGrid($('#related-grid'), rel.slice(0, 4));

  // تب‌ها
  const panels = {
    desc: `<div class="pdesc">${p.desc}</div><p style="margin-top:10px;color:var(--muted);font-size:14px">این محصول در فروشگاه حضوری ارمیا (خیابان انقلاب) و به‌صورت آنلاین موجود است. برای مشاوره خرید با شمارهٔ ${STORE.phone} تماس بگیرید.</p>`,
    spec: `<table class="spec-table">${p.specs.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>`,
    reviews: p.reviews.map(r => `
      <div class="review">
        <div class="r-head"><span class="r-name">${r.name}</span><span class="r-stars">${stars(r.rate)}</span><span class="r-date">${r.date}</span></div>
        <p>${r.text}</p>
      </div>`).join('') + `
      <form class="review-form js-review-form" style="margin-top:18px;border-top:1px solid var(--line);padding-top:14px">
        <b style="font-size:15px;color:var(--green-dark)">ثبت نظر شما</b>
        <label>نام شما</label><input type="text" required placeholder="مثلاً: سارا احمدی">
        <label>امتیاز</label>
        <select><option>۵ — عالی</option><option>۴ — خوب</option><option>۳ — متوسط</option><option>۲ — ضعیف</option><option>۱ — خیلی بد</option></select>
        <label>متن نظر</label><textarea rows="3" required placeholder="تجربهٔ خود از این محصول را بنویسید…"></textarea>
        <br><button class="btn btn-green" style="margin-top:12px">ارسال نظر</button>
      </form>`,
  };

  $$('.tab-btns button').forEach(btn => btn.addEventListener('click', () => {
    $$('.tab-btns button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const panel = $('#tab-panel');
    panel.classList.remove('active');
    panel.innerHTML = panels[btn.dataset.tab];
    requestAnimationFrame(() => panel.classList.add('active'));
    const rf = panel.querySelector('.js-review-form');
    if (rf) rf.addEventListener('submit', e => { e.preventDefault(); rf.reset(); toast('نظر شما ثبت شد و پس از تایید نمایش داده می‌شود ✓'); });
  }));
  $$('.tab-btns button')[0].click();
}

/* ---------- سبد خرید ---------- */
function initCart(layout) {
  let coupon = 0;
  const CODES = { 'ARMIA10': 10 };

  function render() {
    const c = getCart();
    const ids = Object.keys(c);
    if (!ids.length) {
      layout.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 7H6"/></svg>
        <p>سبد خرید شما خالی است.</p><br><a class="btn btn-green" href="shop.html">مشاهده محصولات</a></div>`;
      return;
    }
    let items = ids.map(id => ({ p: byId(id), qty: c[id] })).filter(x => x.p);
    const sub = items.reduce((a, x) => a + x.p.price * x.qty, 0);
    const off = Math.round(sub * coupon / 100);
    const ship = (sub - off) >= STORE.freeShipLimit ? 0 : STORE.shipCost;
    const total = sub - off + ship;

    layout.innerHTML = `
      <div class="cart-box">
        ${items.map(x => `
        <div class="cart-item">
          <a href="product.html?p=${x.p.slug}"><img src="${x.p.img}" alt="${x.p.name}"></a>
          <div>
            <a class="ci-name" href="product.html?p=${x.p.slug}">${x.p.name}</a>
            <div class="ci-price">${faNum(x.p.price)} تومان × ${faNum(x.qty)} = ${faNum(x.p.price * x.qty)} تومان</div>
          </div>
          <div class="ci-controls">
            <div class="qty">
              <button class="js-plus" data-id="${x.p.id}">+</button>
              <span>${faNum(x.qty)}</span>
              <button class="js-minus" data-id="${x.p.id}">−</button>
            </div>
            <button class="ci-remove js-remove" data-id="${x.p.id}">حذف</button>
          </div>
        </div>`).join('')}
      </div>
      <div class="summary">
        <h3>خلاصه سفارش</h3>
        <div class="sum-row"><span>جمع کالاها</span><span>${faNum(sub)} تومان</span></div>
        ${coupon ? `<div class="sum-row off"><span>تخفیف کد ${coupon}٪</span><span>−${faNum(off)} تومان</span></div>` : ''}
        <div class="sum-row"><span>هزینه ارسال</span><span>${ship ? faNum(ship) + ' تومان' : 'رایگان'}</span></div>
        <div class="sum-row total"><span>مبلغ قابل پرداخت</span><span>${faNum(total)} تومان</span></div>
        <form class="coupon js-coupon"><input type="text" placeholder="کد تخفیف (مثلاً ARMIA10)"><button type="submit">اعمال</button></form>
        <form class="checkout-form js-checkout">
          <label>نام و نام خانوادگی</label><input type="text" required>
          <label>شماره موبایل</label><input type="tel" required pattern="[0-9۰-۹+ ]{10,14}" placeholder="۰۹۱۲…">
          <label>آدرس تحویل</label><textarea rows="2" required></textarea>
          <label>روش پرداخت</label>
          <div class="pay-methods">
            <label><input type="radio" name="pay" checked value="online"> پرداخت آنلاین</label>
            <label><input type="radio" name="pay" value="cod"> پرداخت در محل</label>
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:14px">ثبت نهایی سفارش</button>
        </form>
      </div>`;

    $$('.js-plus', layout).forEach(b => b.addEventListener('click', () => { const c2 = getCart(); c2[b.dataset.id]++; saveCart(c2); render(); }));
    $$('.js-minus', layout).forEach(b => b.addEventListener('click', () => {
      const c2 = getCart();
      if (c2[b.dataset.id] > 1) { c2[b.dataset.id]--; } else { delete c2[b.dataset.id]; }
      saveCart(c2); render();
    }));
    $$('.js-remove', layout).forEach(b => b.addEventListener('click', () => { removeFromCart(b.dataset.id); toast('محصول از سبد حذف شد.'); render(); }));

    const cf = $('.js-coupon', layout);
    cf.addEventListener('submit', e => {
      e.preventDefault();
      const code = cf.querySelector('input').value.trim().toUpperCase();
      if (CODES[code]) { coupon = CODES[code]; toast('کد تخفیف با موفقیت اعمال شد ✓'); render(); }
      else { toast('کد تخفیف معتبر نیست.', true); }
    });

    const ck = $('.js-checkout', layout);
    ck.addEventListener('submit', e => {
      e.preventDefault();
      const id = 'ARM-' + String(Math.floor(1000 + Math.random() * 9000)).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
      layout.innerHTML = `<div class="success-card" style="grid-column:1/-1">
        <div class="stamp">ثبت شد</div>
        <div class="ok-circle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></div>
        <h2>سفارش شما با موفقیت ثبت شد</h2>
        <p>کد پیگیری سفارش: <span class="code">${id}</span></p>
        <p style="margin-top:8px">جزئیات ارسال از طریق پیامک اطلاع‌رسانی می‌شود.<br>(نسخهٔ نمایشی — پرداخت واقعی در نسخهٔ نهایی فعال می‌شود)</p>
        <br><a class="btn btn-green" href="shop.html">ادامه خرید</a> <a class="btn btn-outline" href="index.html">صفحه اصلی</a>
      </div>`;
      localStorage.removeItem(CART_KEY);
      updateCartBadge();
    });
  }
  render();
}

/* ---------- مجله: مقاله ---------- */
function initArticle(el) {
  const params = new URLSearchParams(location.search);
  const a = ARTICLES.find(x => x.id === Number(params.get('id')));
  if (!a) {
    el.innerHTML = `<div class="empty-state"><p>مقاله پیدا نشد.</p><br><a class="btn btn-green" href="blog.html">همه مقالات</a></div>`;
    return;
  }
  document.title = a.title + ' | مجله ارمیا';
  const html = a.body.map(([t, txt]) => t === 'h' ? `<h2>${txt}</h2>` : `<p>${txt}</p>`).join('');
  const others = ARTICLES.filter(x => x.id !== a.id);
  el.innerHTML = `
    <article class="article-full">
      <nav class="breadcrumb"><a href="index.html">خانه</a><span class="sep">/</span><a href="blog.html">مجله ارمیا</a><span class="sep">/</span><span>${a.title}</span></nav>
      <h1 style="margin-top:10px">${a.title}</h1>
      <div class="meta">${a.date} — تیم محتوای ارمیا</div>
      <img src="${a.img}" alt="${a.title}">
      ${html}
      <div class="article-nav">
        <a class="btn btn-outline" href="blog.html">بازگشت به مجله</a>
        <a class="btn btn-primary" href="shop.html">مشاهده محصولات پیشنهادی</a>
      </div>
    </article>
    <section style="margin-top:26px">
      <div class="section-head"><h2>مقالات دیگر</h2></div>
      <div class="grid grid-3">${others.map(x => articleCard(x)).join('')}</div>
    </section>`;
}
