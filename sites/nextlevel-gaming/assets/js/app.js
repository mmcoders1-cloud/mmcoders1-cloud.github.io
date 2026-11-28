/* ============================================================
   نکست‌لِوِل — منطق مشترک سایت
   ابزارها، سبد خرید، هدر، اعلان‌ها و انیمیشن‌ها
   ============================================================ */

/* ---------- ابزارهای عمومی ---------- */
const NL = {
  /* اعداد فارسی */
  faNum: (n) => Number(n).toLocaleString('fa-IR'),

  /* قیمت با واحد تومان */
  price: (n) => Number(n).toLocaleString('fa-IR') + ' تومان',

  /* شناسه تصادفی سفارش/نوبت */
  code: (prefix) => prefix + '-' + Math.floor(1000 + Math.random() * 9000),

  /* پارامتر آدرس */
  param: (key) => new URLSearchParams(location.search).get(key),

  /* خواندن و نوشتن در حافظه مرورگر */
  store: {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v === null ? fallback : JSON.parse(v);
      } catch { return fallback; }
    },
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch { }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch { }
    }
  },

  /* یافتن محصول بر اساس شناسه */
  product: (id) => NL_PRODUCTS.find(p => p.id === id),
  catName: (id) => {
    const c = NL_CATEGORIES.find(c => c.id === id);
    return c ? c.name : '';
  },
  badgeInfo(b) {
    if (b === 'hot') return '<span class="badge badge-hot">پرفروش</span>';
    if (b === 'new') return '<span class="badge badge-new">جدید</span>';
    if (b === 'special') return '<span class="badge badge-special">ویژه</span>';
    return '';
  },

  /* آیکون‌های SVG مشترک */
  icons: {
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14"/></svg>',
    star: '<svg viewBox="0 0 24 24" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m7-7-7 7 7 7"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>'
  }
};

/* ---------- اعلان شناور ---------- */
function toast(message, type = 'success') {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  const icons = {
    success: NL.icons.check,
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/></svg>',
    error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6m0-6 6 6"/></svg>'
  };
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = '<span class="t-ico">' + (icons[type] || icons.info) + '</span><span>' + message + '</span>';
  wrap.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 320);
  }, 3200);
}

/* ---------- سبد خرید ---------- */
const Cart = {
  key: 'nl_cart',
  get() { return NL.store.get(this.key, []); },
  save(items) {
    NL.store.set(this.key, items);
    updateCartBadge();
  },
  count() {
    return this.get().reduce((s, it) => s + it.qty, 0);
  },
  add(id, qty = 1) {
    const p = NL.product(id);
    if (!p) return false;
    const items = this.get();
    const found = items.find(it => it.id === id);
    if (found) {
      found.qty = Math.min(found.qty + qty, p.stock);
    } else {
      items.push({ id, qty: Math.min(qty, p.stock) });
    }
    this.save(items);
    return true;
  },
  setQty(id, qty) {
    const p = NL.product(id);
    if (!p) return;
    qty = Math.max(1, Math.min(qty, p.stock));
    const items = this.get().map(it => it.id === id ? { ...it, qty } : it);
    this.save(items);
  },
  remove(id) {
    this.save(this.get().filter(it => it.id !== id));
  },
  clear() { this.save([]); },
  total() {
    return this.get().reduce((s, it) => {
      const p = NL.product(it.id);
      return p ? s + p.price * it.qty : s;
    }, 0);
  }
};

function updateCartBadge() {
  const badge = document.getElementById('cartCount');
  if (!badge) return;
  const c = Cart.count();
  badge.textContent = NL.faNum(c);
  badge.classList.toggle('hide-badge', c === 0);
  badge.classList.add('pop');
  setTimeout(() => badge.classList.remove('pop'), 300);
}

function addToCart(id, qty = 1, silent = false) {
  if (Cart.add(id, qty)) {
    if (!silent) toast('محصول به سبد خرید اضافه شد');
    return true;
  }
  toast('افزودن محصول ممکن نشد', 'error');
  return false;
}

/* ---------- رندر کارت محصول ---------- */
function productCard(p) {
  const discount = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
  return `
  <article class="p-card reveal">
    <a class="p-media" href="product.html?id=${p.id}" aria-label="${p.name}">
      <img src="${p.img}" alt="${p.name}" width="400" height="340" loading="lazy">
      <span class="badges">${NL.badgeInfo(p.badge)}${discount ? `<span class="badge badge-danger">${NL.faNum(discount)}٪ تخفیف</span>` : ''}</span>
      <button type="button" class="quick-add" data-add="${p.id}" aria-label="افزودن به سبد خرید">${NL.icons.plus}</button>
    </a>
    <div class="p-body">
      <span class="p-cat">${NL.catName(p.cat)}</span>
      <h3 class="p-name"><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <span class="p-rate">${NL.icons.star}<b>${p.rating.toLocaleString('fa-IR')}</b> (${NL.faNum(p.reviews)} نظر)</span>
      <div class="p-foot">
        <div class="p-price">
          ${p.old ? `<s>${NL.faNum(p.old)}</s>` : ''}
          <b>${NL.faNum(p.price)} <small>تومان</small></b>
        </div>
        <a class="p-link" href="product.html?id=${p.id}">جزئیات ${NL.icons.arrow}</a>
      </div>
    </div>
  </article>`;
}

/* اتصال دکمه‌های افزودن سریع (کارگزار رویداد) */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-add]');
  if (!btn) return;
  e.preventDefault();
  addToCart(btn.getAttribute('data-add'));
});

/* ---------- هدر و منو ---------- */
(function initHeader() {
  const header = document.getElementById('siteHeader');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  const toggle = document.getElementById('navToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('open');
      mobileNav.classList.toggle('open');
      document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
    });
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      toggle.classList.remove('open');
      mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    }));
  }
})();

/* ---------- انیمیشن ظهور ---------- */
function initReveal(root = document) {
  const els = root.querySelectorAll('.reveal:not(.in)');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en, i) => {
      if (en.isIntersecting) {
        setTimeout(() => en.target.classList.add('in'), (i % 4) * 70);
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  els.forEach(el => io.observe(el));
}

/* ---------- شمارنده آمار ---------- */
function initCounters(root = document) {
  const els = root.querySelectorAll('[data-count]');
  if (!els.length) return;
  const animate = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const dur = 1400;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('fa-IR') + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (!('IntersectionObserver' in window)) { els.forEach(animate); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) { animate(en.target); io.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  els.forEach(el => io.observe(el));
}

/* ---------- فرم خبرنامه ---------- */
document.addEventListener('submit', (e) => {
  const form = e.target.closest('.nl-form');
  if (!form) return;
  e.preventDefault();
  const input = form.querySelector('input[type="email"], input[name="email"]');
  const val = (input && input.value || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    toast('نشانی ایمیل را کامل وارد کنید', 'error');
    return;
  }
  const list = NL.store.get('nl_newsletter', []);
  if (!list.includes(val)) list.push(val);
  NL.store.set('nl_newsletter', list);
  input.value = '';
  toast('عضویت شما در خبرنامه ثبت شد');
});

/* راه‌اندازی عمومی صفحه */
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  initReveal();
  initCounters();
});
