/* طلافرو — منطق مشترک دمو (کاملاً آفلاین، بدون هیچ درخواست خارجی) */
(function () {
  var T = window.TALAFRO, M = T.market;
  var PREFIX = document.body.dataset.root === '1' ? '../' : '';
  window.TF_PREFIX = PREFIX;

  /* ---------- ابزار اعداد فارسی ---------- */
  function fa(n) { return Number(n).toLocaleString('fa-IR'); }
  function money(n) { return fa(Math.round(n / 1000) * 1000) + ' تومان'; }
  window.faNum = fa; window.faMoney = money;

  /* ---------- فرمول قیمت طلا ---------- */
  function breakdown(p, weight, qty) {
    qty = qty || 1;
    if (p.coin) { var t = M[p.coin] * qty; return { base: t, wage: 0, profit: 0, vat: 0, total: t }; }
    var g = M['gram' + p.karat];
    var base = g * weight * qty;
    var wage = p.wage * weight * qty;
    var profit = base * T.profitRate;
    var vat = (wage + profit) * T.vatRate;
    return { base: base, wage: wage, profit: profit, vat: vat, total: base + wage + profit + vat };
  }
  window.tfBreakdown = breakdown;
  window.tfUnitPrice = function (p, weight) { return breakdown(p, weight || p.weight, 1).total; };

  /* ---------- سبد خرید (localStorage) ---------- */
  var CART_KEY = 'tf_cart';
  var cart = {
    get: function () { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } },
    save: function (l) { localStorage.setItem(CART_KEY, JSON.stringify(l)); badge(); },
    add: function (id, qty, weight) {
      var l = this.get(), f = l.find(function (x) { return x.id === id && String(x.w) === String(weight); });
      if (f) f.qty += qty; else l.push({ id: id, qty: qty, w: weight || null });
      this.save(l);
    },
    remove: function (idx) { var l = this.get(); l.splice(idx, 1); this.save(l); },
    clear: function () { this.save([]); },
    count: function () { return this.get().reduce(function (s, x) { return s + x.qty; }, 0); },
    total: function () { var s = 0; this.get().forEach(function (x) { var p = T.products.find(function (pp) { return pp.id === x.id; }); if (p) s += breakdown(p, x.w || p.weight, x.qty).total; }); return s; }
  };
  window.tfCart = cart;

  /* ---------- توست ---------- */
  var toastTimer = null;
  window.toast = function (msg, type) {
    var el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
    el.className = type || ''; el.innerHTML = '<span class="dot"></span>' + msg;
    requestAnimationFrame(function () { el.classList.add('show'); });
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3200);
  };

  /* ---------- آیکون‌های خطی SVG ---------- */
  var I = {
    cart: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2.5 3.5h2.2l2.5 12.5h11.6l2-9H6"/></svg>',
    user: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg>',
    menu: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 5v14M5 12h14"/></svg>',
    scale: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3v18M5 7h14M5 7l-2.6 6a2.9 2.9 0 0 0 5.2 0L5 7Zm14 0-2.6 6a2.9 2.9 0 0 0 5.2 0L19 7Z"/></svg>',
    coin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.5 9.5c0-1.1 1.1-2 2.5-2s2.5.7 2.5 1.8c0 2.6-5 1.9-5 4.4 0 1.1 1.1 1.8 2.5 1.8s2.5-.7 2.5-1.8"/></svg>',
    gem: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7 3h10l4 6-9 12L3 9l4-6Z"/><path d="M3 9h18M12 3l-3 6 3 12 3-12-3-6"/></svg>',
    bag: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 8h12l1.4 12.5a1 1 0 0 1-1 1.1H5.6a1 1 0 0 1-1-1.1L6 8Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>'
  };
  window.tfIcons = I;

  /* ---------- هدر و فوتر ---------- */
  function navLink(href, label) {
    var page = location.pathname.split('/').pop() || 'index.html';
    var on = page === href.split('#')[0] ? ' class="on"' : '';
    return '<a href="' + PREFIX + href + '"' + on + '>' + label + '</a>';
  }

  function headerHTML() {
    return '' +
      '<div class="ticker-bar"><div class="ticker-track">' + tickerItems() + tickerItems() + '</div></div>' +
      '<div class="site-header"><div class="wrap hd-in">' +
      '<a class="logo" href="' + PREFIX + 'index.html"><span class="logo-mark"></span><span>طلافرو<small>گالری طلا و جواهر</small></span></a>' +
      '<nav class="nav">' +
      navLink('index.html', 'خانه') + navLink('shop.html', 'فروشگاه') + navLink('about.html', 'درباره ما') +
      navLink('contact.html', 'تماس') + navLink('panel/login.html', 'پنل مشتری') + navLink('admin/index.html', 'مدیریت') +
      '</nav>' +
      '<div class="hd-tools">' +
      '<a class="icon-btn" href="' + PREFIX + 'panel/login.html" title="پنل مشتری">' + I.user + '</a>' +
      '<a class="icon-btn" href="' + PREFIX + 'cart.html" title="سبد خرید" id="hd-cart">' + I.cart + '<span class="cart-badge" id="cart-badge">۰</span></a>' +
      '<button class="icon-btn burger" id="burger" title="منو">' + I.menu + '</button>' +
      '</div></div>' +
      '<div class="m-menu" id="m-menu">' +
      '<a href="' + PREFIX + 'index.html">خانه</a><a href="' + PREFIX + 'shop.html">فروشگاه</a><a href="' + PREFIX + 'about.html">درباره ما</a>' +
      '<a href="' + PREFIX + 'contact.html">تماس با ما</a><a href="' + PREFIX + 'panel/login.html">پنل مشتری</a><a href="' + PREFIX + 'admin/index.html">داشبورد مدیریت</a>' +
      '</div></div>';
  }

  function tickerItems() {
    function item(l, v, d, cls) {
      return '<span>' + l + '<b class="num">' + v + '</b>' + (d ? '<i class="' + cls + ' num" style="font-style:normal;margin-right:6px">' + d + '</i>' : '') + '</span>';
    }
    return item('گرم طلای ۱۸ عیار', fa(M.gram18) + ' ت', '▲ ۰٫۴٪', 'up') +
      item('گرم طلای ۲۱ عیار', fa(M.gram21) + ' ت', '▲ ۰٫۳٪', 'up') +
      item('مثقال طلا', fa(M.mesghal) + ' ت', '▼ ۰٫۱٪', 'up') +
      item('سکه امامی', fa(M.coinEmami) + ' ت', '▲ ۰٫۸٪', 'up') +
      item('نیم‌سکه', fa(M.coinHalf) + ' ت') +
      item('ربع‌سکه', fa(M.coinQuarter) + ' ت') +
      item('اونس جهانی', fa(M.ounceUsd) + ' دلار', '▲ ۰٫۵٪', 'up');
  }

  function footerHTML() {
    var P = PREFIX;
    return '<footer class="site-footer"><div class="wrap">' +
      '<div class="ft-grid">' +
      '<div><a class="logo" style="margin-bottom:16px" href="' + P + 'index.html"><span class="logo-mark"></span><span>طلافرو<small>گالری طلا و جواهر</small></span></a>' +
      '<p style="margin-top:14px">بیش از دو دهه همراهی شما در خرید و فروش طلا و جواهر. اصالت کالا، قیمت شفاف روزانه و ضمانت بازخرید، تعهد ماست.</p></div>' +
      '<div><h4>دسترسی سریع</h4><ul>' +
      '<li><a href="' + P + 'shop.html">فروشگاه طلا</a></li><li><a href="' + P + 'shop.html?cat=سکه">سکه و شمش</a></li>' +
      '<li><a href="' + P + 'about.html">درباره طلافرو</a></li><li><a href="' + P + 'contact.html">تماس با ما</a></li>' +
      '<li><a href="' + P + 'terms.html">قوانین و مقررات</a></li></ul></div>' +
      '<div><h4>حساب کاربری</h4><ul>' +
      '<li><a href="' + P + 'panel/login.html">ورود به پنل مشتری</a></li>' +
      '<li><a href="' + P + 'panel/orders.html">پیگیری سفارش‌ها</a></li>' +
      '<li><a href="' + P + 'cart.html">سبد خرید</a></li>' +
      '<li><a href="' + P + 'admin/index.html">داشبورد مدیریت (نمونه)</a></li></ul></div>' +
      '<div><h4>ارتباط با ما</h4><ul>' +
      '<li>تهران، خیابان ولیعصر، گالری طلافرو، پلاک ۱۲۴</li>' +
      '<li class="num">تلفن: ۰۲۱ - ۸۸۷۷ ۶۶۵۵</li>' +
      '<li class="num">همراه: ۰۹۱۲ ۳۴۵ ۶۷۸۹</li>' +
      '<li>شنبه تا پنجشنبه، ۱۰ تا ۲۰</li></ul>' +
      '<div class="ft-badges" style="margin-top:14px"><span class="ft-badge">نمونه دمو — بدون درگاه واقعی</span></div></div>' +
      '</div>' +
      '<div class="ft-bottom"><span>© ۱۴۰۵ گالری طلافرو — تمام حقوق محفوظ است.</span><span>این نسخه، پیش‌نمایش دموی اختصاصی پروژه است.</span></div>' +
      '</div></footer>';
  }

  /* ---------- مقداردهی اولیه ---------- */
  function badge() {
    var el = document.getElementById('cart-badge');
    if (el) el.textContent = fa(cart.count());
  }

  document.addEventListener('DOMContentLoaded', function () {
    var h = document.getElementById('site-header');
    if (h) h.outerHTML = headerHTML();
    var f = document.getElementById('site-footer');
    if (f) f.outerHTML = footerHTML();
    badge();
    var b = document.getElementById('burger');
    if (b) b.addEventListener('click', function () { document.getElementById('m-menu').classList.toggle('open'); });
  });

  /* قرارداد سفارشی برای رندر قیمت: [data-tf-price] */
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-tf-price]').forEach(function (el) {
      var p = T.products.find(function (x) { return x.id === el.dataset.tfPrice; });
      if (p) el.textContent = money(tfUnitPrice(p));
    });
  });
})();
