/* ============================================================
   کدبازار — اسکریپت مشترک (هدر، فوتر، سبد خرید، جستجو)
   ============================================================ */

/* ---------- لوگو ---------- */
function logoHTML(size = 38) {
  return `<a class="brand" href="index.html" aria-label="کدبازار — صفحه اصلی">
    <svg class="brand-mark" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id="lg-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4F46E5"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs>
      <rect width="64" height="64" rx="15" fill="url(#lg-g)"/>
      <path d="M25 21 17 32l8 11M39 21l8 11-8 11" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="32" cy="32" r="2.4" fill="#fff"/>
    </svg>
    <span class="brand-txt">کد<em>بازار</em></span></a>`;
}

/* ---------- هدر ---------- */
function headerHTML() {
  return `
  <div class="announce" id="announce">
    <div class="container announce-in">
      <span class="announce-txt">${icon('gift', 16)} با عضویت ویژه کدبازار، محصولات منتخب‌تان را تا ۴۶٪ ارزان‌تر دریافت کنید.</span>
      <a class="announce-link" href="membership.html">مشاهده پلن‌ها ${icon('arrow-left', 14)}</a>
      <button class="announce-close" id="announceClose" type="button" aria-label="بستن نوار اعلان">${icon('close', 15)}</button>
    </div>
  </div>
  <header class="site-header" id="siteHeader">
    <div class="container header-in">
      ${logoHTML()}
      <nav class="nav" aria-label="ناوبری اصلی">
        <a href="index.html" data-nav="home">خانه</a>
        <a href="products.html" data-nav="shop">فروشگاه</a>
        <a href="membership.html" data-nav="membership">عضویت ویژه</a>
        <a href="about.html" data-nav="about">درباره ما</a>
        <a href="contact.html" data-nav="contact">تماس</a>
      </nav>
      <div class="header-actions">
        <button class="icon-btn" id="openSearch" type="button" aria-label="جستجوی محصولات">${icon('search', 21)}</button>
        <a class="icon-btn cart-btn" href="cart.html" aria-label="سبد خرید">
          ${icon('cart', 21)}<span class="badge-cart" id="cartBadge">۰</span>
        </a>
        <a class="user-chip" href="panel.html" id="userChip">${userChipHTML()}</a>
        <button class="icon-btn burger" id="burger" type="button" aria-label="باز کردن منو" aria-expanded="false">
          <span class="burger-lines">${icon('menu', 22)}</span>
        </button>
      </div>
    </div>
    <div class="mobile-menu" id="mobileMenu">
      <nav aria-label="ناوبری موبایل">
        <a href="index.html" data-nav="home">خانه</a>
        <a href="products.html" data-nav="shop">فروشگاه</a>
        <a href="membership.html" data-nav="membership">عضویت ویژه</a>
        <a href="panel.html" data-nav="panel">پنل کاربری</a>
        <a href="cart.html" data-nav="cart">سبد خرید</a>
        <a href="about.html" data-nav="about">درباره ما</a>
        <a href="contact.html" data-nav="contact">تماس</a>
      </nav>
    </div>
  </header>`;
}

function userChipHTML() {
  const u = getUser();
  if (u) return `${avatar(u.name, hash(u.name) % 6, 30)}<span class="uc-txt">پنل ${esc(u.name.split(' ')[0])}</span>`;
  return `${icon('user', 19)}<span class="uc-txt">ورود / پنل</span>`;
}

/* ---------- فوتر ---------- */
function footerHTML() {
  const cats = KB.categories.map(c => `<li><a href="products.html?cat=${c.id}">${c.title}</a></li>`).join('');
  return `
  <footer class="site-footer">
    <div class="container f-grid">
      <div class="f-col f-about">
        ${logoHTML(40)}
        <p>کدبازار بازار تخصصی محصولات دیجیتال توسعه‌دهندگان است؛ از قالب و افزونه تا اسکریپت و کیت رابط کاربری. با عضویت ویژه، محصولاتی که نیاز دارید را با قیمت ویژه دریافت کنید و همیشه یک قدم جلوتر باشید.</p>
        <div class="f-social">
          <a href="contact.html" aria-label="اینستاگرام کدبازار">${socialIcon('instagram')}</a>
          <a href="contact.html" aria-label="تلگرام کدبازار">${socialIcon('telegram')}</a>
          <a href="contact.html" aria-label="لینکدین کدبازار">${socialIcon('linkedin')}</a>
          <a href="mailto:info@kodbazar.ir" aria-label="ایمیل کدبازار">${socialIcon('mail')}</a>
        </div>
      </div>
      <div class="f-col">
        <h4 class="f-title">دسترسی سریع</h4>
        <ul class="f-links">
          <li><a href="index.html">صفحه اصلی</a></li>
          <li><a href="products.html">فروشگاه محصولات</a></li>
          <li><a href="membership.html">عضویت ویژه</a></li>
          <li><a href="cart.html">سبد خرید</a></li>
          <li><a href="about.html">درباره ما</a></li>
          <li><a href="contact.html">تماس با ما</a></li>
        </ul>
      </div>
      <div class="f-col">
        <h4 class="f-title">دسته‌بندی‌ها</h4>
        <ul class="f-links">${cats}</ul>
      </div>
      <div class="f-col">
        <h4 class="f-title">تماس با کدبازار</h4>
        <ul class="f-contact">
          <li>${icon('pin', 18)}<span>تهران، خیابان ولیعصر، برج نگین، طبقه ۹، واحد ۹۰۲</span></li>
          <li>${icon('phone', 18)}<span dir="ltr">${fa('021-91008800')}</span></li>
          <li>${icon('mail', 18)}<span dir="ltr">info@kodbazar.ir</span></li>
          <li>${icon('clock', 18)}<span>پشتیبانی: همه‌روزه، ۲۴ ساعته</span></li>
        </ul>
        <div class="f-badges">
          <div class="trust-badge">${icon('shield', 26)}<span><b>نماد اعتماد<br>الکترونیکی</b></span></div>
          <div class="trust-badge">${icon('lock', 26)}<span><b>درگاه پرداخت<br>امن شتاب</b></span></div>
        </div>
      </div>
    </div>
    <div class="f-bottom">
      <div class="container f-bottom-in">
        <span>© ${faYear()} کدبازار — تمامی حقوق مادی و معنوی محفوظ است.</span>
        <span>ساخته‌شده با دقت و علاقه در تهران</span>
      </div>
    </div>
  </footer>`;
}

function faYear() {
  try { return new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(new Date()); }
  catch (e) { return '۱۴۰۵'; }
}

/* ---------- آیکون‌های شبکه‌های اجتماعی ---------- */
const SOCIAL_ICONS = {
  instagram: '<rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5.2"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.2" cy="6.8" r="1.05" fill="currentColor" stroke="none"/>',
  telegram:  '<path d="m21.8 3.2-19 7.4 5.8 2.4 2.1 6.5 3-4.1 5.1 3.9Z"/><path d="m8.6 13 9.6-8"/>',
  linkedin:  '<rect x="2.8" y="2.8" width="18.4" height="18.4" rx="3.6"/><path d="M7.3 10.4v6.4"/><circle cx="7.3" cy="7.5" r="1.05" fill="currentColor" stroke="none"/><path d="M11.5 16.8v-6.4M11.5 13.4c0-2.5 6.1-2.8 6.1.4v3"/>',
  mail:      '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'
};
function socialIcon(name) {
  return `<svg class="ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SOCIAL_ICONS[name]}</svg>`;
}

/* ============================================================
   کارت محصول (مشترک بین صفحات)
   ============================================================ */
function productCard(p, i = 0) {
  const cat = catById(p.cat);
  const disc = discountPct(p);
  const badge = p.badge === 'hot' ? '<span class="badge b-hot">پرفروش</span>' : p.badge === 'new' ? '<span class="badge b-new">جدید</span>' : '';
  return `
  <article class="product-card reveal" style="--d:${(i % 4) * .07}s">
    <a class="pc-cover" href="product.html?id=${p.id}" aria-label="مشاهده ${esc(p.title)}">
      ${cover(p)}
      <span class="pc-badges">${badge}<span class="badge b-disc">${icon('percent', 12)} ${fa(disc)}٪ سود اعضا</span></span>
    </a>
    <div class="pc-body">
      <a class="pc-cat" href="products.html?cat=${p.cat}">${cat.title}</a>
      <h3 class="pc-title"><a href="product.html?id=${p.id}">${esc(p.title)}</a></h3>
      <div class="pc-meta">${stars(p.rating)}<span class="pc-rate">${fa(p.rating)}</span><span class="dot">·</span><span>${fa(p.sales)} فروش</span></div>
      <div class="pc-prices">
        <div class="p-pr">
          <span class="price-old"><del>${money(p.price)}</del> تومان</span>
          <span class="price-now">${money(p.mprice)} <small>تومان</small></span>
        </div>
        <button class="pc-add" type="button" data-add="${p.id}" aria-label="افزودن ${esc(p.title)} به سبد خرید">${icon('cart', 19)}</button>
      </div>
      <div class="pc-member">${icon('verified', 14)} قیمت ویژه اعضا · بدون عضویت ${money(p.price)} تومان</div>
    </div>
  </article>`;
}

/* ============================================================
   نشان سبد خرید
   ============================================================ */
function updateCartBadge() {
  const b = $('#cartBadge'); if (!b) return;
  const n = cartCount();
  b.textContent = fa(n);
  b.classList.toggle('show', n > 0);
}
function bumpCartBadge() {
  updateCartBadge();
  const b = $('#cartBadge');
  if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
}

/* ============================================================
   جستجوی سراسری
   ============================================================ */
function openSearchOverlay() {
  let ov = $('#searchOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'searchOverlay';
    ov.className = 'search-overlay';
    ov.innerHTML = `
      <div class="so-box">
        <div class="so-field">
          <span class="so-ic">${icon('search', 22)}</span>
          <input type="text" id="soInput" aria-label="جستجوی محصولات" autocomplete="off">
          <button class="so-close" type="button" aria-label="بستن جستجو">${icon('close', 18)}</button>
        </div>
        <p class="so-hint">نام محصول یا دسته‌بندی موردنظر را بنویسید؛ برای دیدن همه نتایج کلید Enter را بزنید.</p>
        <div class="so-results" id="soResults" aria-live="polite"></div>
        <a class="so-all" href="products.html">مشاهده همه محصولات فروشگاه ${icon('arrow-left', 16)}</a>
      </div>`;
    document.body.appendChild(ov);
    const input = $('#soInput', ov);
    input.addEventListener('input', debounce(() => renderSearchResults(input.value), 160));
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && input.value.trim()) {
        location.href = 'products.html?q=' + encodeURIComponent(input.value.trim());
      }
    });
    $('.so-close', ov).addEventListener('click', closeSearchOverlay);
    ov.addEventListener('click', e => { if (e.target === ov) closeSearchOverlay(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSearchOverlay(); });
  }
  ov.classList.add('open');
  document.body.style.overflow = 'hidden';
  renderSearchResults('');
  setTimeout(() => $('#soInput').focus(), 80);
}
function closeSearchOverlay() {
  const ov = $('#searchOverlay');
  if (ov) ov.classList.remove('open');
  document.body.style.overflow = '';
}
function renderSearchResults(q) {
  const box = $('#soResults'); if (!box) return;
  q = String(q || '').trim();
  const norm = s => String(s).replace(/ي/g, 'ی').replace(/ك/g, 'ک').toLowerCase();
  let list;
  if (!q) {
    list = [...KB.products].sort((a, b) => b.sales - a.sales).slice(0, 4);
  } else {
    list = KB.products.filter(p => norm(p.title).includes(norm(q)) || norm(catById(p.cat).title).includes(norm(q))).slice(0, 6);
  }
  if (!list.length) {
    box.innerHTML = `<div class="so-empty">${icon('search', 34)}<p>نتیجه‌ای برای «${esc(q)}» پیدا نشد.</p><span>املای عبارت را بررسی کنید یا از دسته‌بندی‌ها استفاده کنید.</span></div>`;
    return;
  }
  box.innerHTML = (q ? '' : '<div class="so-label">پرطرفدارترین‌ها</div>') + list.map(p => `
    <a class="so-item" href="product.html?id=${p.id}">
      <span class="so-thumb">${cover(p)}</span>
      <span class="so-tx"><b>${esc(p.title)}</b><small>${catById(p.cat).title} · ${fa(p.sales)} فروش</small></span>
      <span class="so-price">${money(p.mprice)}<small>تومان</small></span>
    </a>`).join('');
}

/* ============================================================
   انیمیشن‌های اسکرول و شمارنده
   ============================================================ */
let _revealIO = null;
function initReveal() {
  if (!('IntersectionObserver' in window)) { $$('.reveal').forEach(el => el.classList.add('in')); return; }
  _revealIO = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); _revealIO.unobserve(en.target); } });
  }, { threshold: .1, rootMargin: '0px 0px -36px 0px' });
  scanReveal();
}
function scanReveal() {
  if (_revealIO) $$('.reveal:not(.in)').forEach(el => _revealIO.observe(el));
}

function initCounters() {
  const els = $$('[data-count]');
  if (!els.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      io.unobserve(el);
      const target = +el.dataset.count;
      const suffix = el.dataset.suffix || '';
      const dur = 1500, t0 = performance.now();
      const tick = now => {
        const k = Math.min(1, (now - t0) / dur);
        const ease = 1 - Math.pow(1 - k, 3);
        el.textContent = money(Math.round(target * ease)) + suffix;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: .4 });
  els.forEach(el => io.observe(el));
}

/* ============================================================
   کارت پلن عضویت (مشترک بین صفحه اصلی و صفحه عضویت)
   ============================================================ */
function planCardHTML(pl) {
  const gold = pl.id === 'gold';
  return `
  <article class="plan-card ${gold ? 'gold' : ''} reveal">
    ${gold ? `<span class="plan-ribbon">${icon('sparkles', 13)} ${pl.badge}</span>` : ''}
    <div class="plan-name">
      <span class="plan-ic">${icon(gold ? 'verified' : 'tag', 24)}</span>
      <div><h3>پلن ${pl.title}</h3></div>
    </div>
    <p class="plan-desc">${pl.desc}</p>
    <div class="plan-price"><b>${money(pl.price)}</b><span>تومان / ${pl.days >= 60 ? 'دو ماه' : 'یک ماه'}</span></div>
    <div class="plan-meta">
      <span class="pm-item">${icon('package', 16)} ${fa(pl.quota)} محصول</span>
      <span class="pm-item">${icon('clock', 16)} ${fa(pl.days)} روز اعتبار</span>
    </div>
    <ul class="plan-feats">${pl.features.map(f => `<li>${icon('check', 15)} ${f}</li>`).join('')}</ul>
    <button class="btn ${gold ? 'btn-gold' : 'btn-primary'} btn-lg btn-block" type="button" data-buy-plan="${pl.id}">
      انتخاب پلن ${pl.title}
    </button>
  </article>`;
}

/* ---------- اعمال اشتراک پس از خرید ---------- */
function applyMembership(plan) {
  const m = getMembership();
  const now = Date.now();
  if (m && m.plan === plan.id && now < m.end) {
    m.end += plan.days * 864e5;
    m.quotaTotal += plan.quota;
    store.set(K.mem, m);
    return { renewed: true };
  }
  const claimed = (m && now < m.end && m.claimed) ? m.claimed : [];
  store.set(K.mem, {
    plan: plan.id, title: plan.title, price: plan.price,
    start: now, end: now + plan.days * 864e5,
    quotaTotal: plan.quota, quotaUsed: 0, claimed
  });
  return { renewed: false };
}

/* ---------- فرایند خرید پلن ---------- */
function buyPlan(planId) {
  const pl = planById(planId);
  if (!pl) return;
  const ov = openModal(`
    <div style="text-align:center; margin-bottom:22px">
      <span class="kicker gold">${icon('sparkles', 14)} خرید اشتراک</span>
      <h3 style="font-size:1.25rem; font-weight:800; margin-top:10px">عضویت ویژه — پلن ${pl.title}</h3>
      <p style="color:var(--muted); font-size:.86rem; margin-top:6px">${fa(pl.quota)} محصول با قیمت ویژه · ${fa(pl.days)} روز اعتبار</p>
      <div style="margin-top:14px"><span style="font-size:1.9rem; font-weight:800; color:var(--gold-deep)">${money(pl.price)}</span> <span style="color:var(--muted); font-size:.85rem">تومان</span></div>
    </div>
    <form id="planForm" novalidate>
      ${payerFieldsHTML()}
      ${payMethodsHTML()}
      <button class="btn btn-gold btn-lg btn-block" type="submit" id="planPayBtn">
        ${icon('lock', 17)} پرداخت و فعال‌سازی اشتراک
      </button>
      <p style="display:flex; align-items:center; justify-content:center; gap:7px; font-size:.74rem; color:var(--muted); margin-top:12px">
        ${icon('shield', 14)} دارای ضمانت ۷ روزه بازگشت وجه
      </p>
    </form>`);

  const form = $('#planForm', ov);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const res = collectPayer();
    if (!res.ok) { markErrors(res.errors); toast('لطفاً خطاهای فرم را برطرف کنید', 'error'); return; }
    const btn = $('#planPayBtn', ov);
    simulatePay(btn, () => {
      savePayerAsUser(res.data);
      const applied = applyMembership(pl);
      addOrder({
        code: orderCode(), ts: Date.now(), plan: pl.id,
        title: `عضویت ویژه — پلن ${pl.title}`,
        items: [{ title: `اشتراک پلن ${pl.title} (${fa(pl.quota)} محصول / ${fa(pl.days)} روز)`, qty: 1, unit: pl.price, member: false }],
        subtotal: pl.price, memberDiscount: 0, coupon: 0, total: pl.price,
        payer: res.data, method: selectedPayMethod()
      });
      refreshUserChip();
      openModal(`
        <div class="order-success">
          <div class="os-check">${icon('check', 40)}</div>
          <h3 style="font-size:1.3rem; font-weight:800">اشتراک ${pl.title} فعال شد</h3>
          <span class="os-code">${orderCode()}</span>
          <p>${applied.renewed ? 'اشتراک شما تمدید و سهمیه جدید اضافه شد.' : 'از این لحظه، قیمت ویژه اعضا روی همه محصولات برای شما فعال است.'}</p>
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-top:22px">
            <a class="btn btn-primary" href="panel.html">ورود به پنل عضویت</a>
            <a class="btn btn-outline" href="products.html">مشاهده فروشگاه</a>
          </div>
        </div>`, { small: true });
      toast('اشتراک ویژه با موفقیت فعال شد');
    });
  });
}

/* ---------- به‌روزرسانی نمایش کاربر ---------- */
function refreshUserChip() {
  const c = $('#userChip');
  if (c) c.innerHTML = userChipHTML();
  updateCartBadge();
}

/* ---------- دکمه‌های خرید پلن (سراسری) ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-buy-plan]');
  if (!b) return;
  buyPlan(b.dataset.buyPlan);
});

/* ============================================================
   راه‌اندازی مشترک همه صفحات
   ============================================================ */
function initShell() {
  const h = $('#site-header-slot'), f = $('#site-footer-slot');
  if (h) h.outerHTML = headerHTML();
  if (f) f.outerHTML = footerHTML();

  const page = document.body.dataset.page || '';
  $$('[data-nav]').forEach(a => { if (a.dataset.nav === page) a.classList.add('active'); });

  /* اسکرول هدر */
  const header = $('#siteHeader');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* منوی موبایل */
  const burger = $('#burger'), mmenu = $('#mobileMenu');
  if (burger && mmenu) {
    burger.addEventListener('click', () => {
      const open = mmenu.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('a', mmenu).forEach(a => a.addEventListener('click', () => {
      mmenu.classList.remove('open'); burger.classList.remove('open');
    }));
  }

  /* نوار اعلان */
  const ann = $('#announce');
  if (ann) {
    if (store.get(K.ann)) ann.remove();
    else $('#announceClose').addEventListener('click', () => {
      store.set(K.ann, 1);
      ann.classList.add('hide');
      setTimeout(() => ann.remove(), 350);
    });
  }

  /* جستجو */
  const sb = $('#openSearch');
  if (sb) sb.addEventListener('click', openSearchOverlay);

  updateCartBadge();
  initReveal();
  initCounters();

  /* افزودن به سبد — سراسری */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    e.preventDefault();
    const id = b.dataset.add;
    const qty = Math.max(1, +en(b.dataset.qty || '1'));
    const p = productById(id);
    if (!p) return;
    addToCart(id, qty);
    toast(`«${esc(p.title)}» به سبد خرید اضافه شد`);
  });
}

initShell();
