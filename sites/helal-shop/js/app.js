/* =========================================================
   هلال | هسته برنامه — app.js
   روتر SPA مبتنی بر hash + همه صفحات + تعامل‌ها
   ========================================================= */
window.HLAR = window.HLAR || {};

HLAR.app = (function () {
  'use strict';
  var ui = HLAR.ui, art = HLAR.art, cart = HLAR.cart, auth = HLAR.auth;
  var DB = HLAR.DB, DBX = HLAR.DBX;

  /* =========================================================
     وضعیت برنامه
     ========================================================= */
  var route = { name: 'home', params: [], query: {} };
  var shopState = {
    q: '', cat: [], dur: [], platform: [], type: [], inStock: false,
    priceMin: null, priceMax: null, sort: 'popular', page: 1
  };
  var PER_PAGE = 8;
  var pdState = { planM: null, mainIdx: 0 };
  var addedReviews = loadReviews();
  var authStep = 1, otpTimer = null, otpLeft = 0;
  var checkoutDone = null, payMethod = 'zarin';
  var deferredPrompt = null;
  var renderSeq = 0;

  function loadReviews() {
    try { return JSON.parse(localStorage.getItem('hlar_reviews_v1') || '{}'); } catch (e) { return {}; }
  }
  function saveAddedReviews(pid, rev) {
    addedReviews[pid] = addedReviews[pid] || [];
    rev.date = ui.jalali(new Date());
    addedReviews[pid].unshift(rev);
    try { localStorage.setItem('hlar_reviews_v1', JSON.stringify(addedReviews)); } catch (e) { /* — */ }
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* =========================================================
     روتر
     ========================================================= */
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('?');
    var segs = parts[0].split('/').filter(Boolean);
    var query = {};
    if (parts[1]) {
      try {
        new URLSearchParams(parts[1]).forEach(function (v, k) { query[k] = v; });
      } catch (e) { /* — */ }
    }
    var name = segs[0] || 'home';
    return { name: name, params: segs.slice(1), query: query };
  }

  function syncNav() {
    var base = '/' + (route.name === 'dashboard' ? 'dashboard' : route.name);
    $all('[data-nav]').forEach(function (a) {
      var target = a.getAttribute('data-nav');
      var on = target === route.name ||
        (target === 'shop' && route.name === 'product') ||
        (target === 'blog' && route.name === 'post');
      a.classList.toggle('active', on);
    });
  }

  function render() {
    route = parseHash();
    if (otpTimer) { clearInterval(otpTimer); otpTimer = null; }
    cart.closeAllDrawers();
    ui.closeModal();
    checkoutDone = null;
    if (route.name !== 'auth') authStep = 1; /* فقط خروج از مسیر auth، مرحله را ریست می‌کند */
    var seq = ++renderSeq;
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });

    var main = document.getElementById('app');
    /* اسکلتون کوتاه برای حس لود واقعی */
    var heavy = (route.name === 'shop' || route.name === 'home' || route.name === 'dashboard' || route.name === 'blog' || route.name === 'admin');
    if (heavy) {
      main.innerHTML = '<div class="container section">' + ui.skelGrid(8) + '</div>';
      setTimeout(function () { if (seq === renderSeq) renderRoute(main); }, 220);
    } else {
      renderRoute(main);
    }
    syncNav();
    syncHeader();
    document.title = titleFor();
  }

  function titleFor() {
    switch (route.name) {
      case 'shop': return 'فروشگاه | هلال';
      case 'product': {
        var p = DBX.product(route.params[0]);
        return (p ? p.name + ' | ' : '') + 'هلال';
      }
      case 'cart': return 'سبد خرید | هلال';
      case 'checkout': return 'پرداخت | هلال';
      case 'auth': return 'ورود و ثبت‌نام | هلال';
      case 'dashboard': return 'پنل کاربری | هلال';
      case 'admin': return 'پیش‌نمایش مدیریت | هلال';
      case 'blog': case 'post': return 'وبلاگ | هلال';
      case 'about': return 'درباره ما | هلال';
      case 'contact': return 'تماس با ما | هلال';
      case 'faq': return 'سوالات متداول | هلال';
      case 'notfound': return 'صفحه پیدا نشد | هلال';
      default: return 'هلال | فروشگاه اشتراک‌های پریمیوم و محصولات دیجیتال';
    }
  }

  function renderRoute(main) {
    switch (route.name) {
      case 'home': return viewHome(main);
      case 'shop': return viewShop(main);
      case 'product': return viewProduct(main);
      case 'cart': return viewCart(main);
      case 'checkout': return viewCheckout(main);
      case 'auth': return viewAuth(main);
      case 'dashboard': return viewDashboard(main);
      case 'admin': return viewAdmin(main);
      case 'blog': return viewBlog(main);
      case 'post': return viewPost(main);
      case 'about': return viewAbout(main);
      case 'contact': return viewContact(main);
      case 'faq': return viewFaq(main);
      default: return view404(main);
    }
  }

  function navTo(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  /* =========================================================
     کامپوننت‌های مشترک
     ========================================================= */
  function prodCard(p) {
    var cat = DBX.category(p.cat);
    var minPlan = minPricePlan(p);
    var off = p.plans[0].old ? Math.round((1 - p.plans[0].price / p.plans[0].old) * 100) : 0;
    var badgeCls = p.badge === 'جدید' ? 'badge-new' : (p.badge === 'پرفروش' ? 'badge-hot' : (p.badge === 'پیشنهاد ویژه' ? 'badge-sale' : ''));
    return '<article class="prod-card">' +
      (p.badge ? '<span class="p-badge ' + badgeCls + '">' + ui.esc(p.badge) + '</span>' : '') +
      (!p.stock ? '<span class="p-badge badge-out">ناموجود</span>' : '') +
      '<a class="thumb" href="#/product/' + p.id + '" aria-label="' + ui.esc(p.name) + '">' + art.thumb(p) + '<span class="thumb-cta">' + ui.icon('eye', 16) + 'مشاهده و خرید</span></a>' +
      '<div class="p-body">' +
      '<span class="p-cat">' + ui.esc(cat ? cat.name : '') + '</span>' +
      '<a class="p-title" href="#/product/' + p.id + '">' + ui.esc(p.name) + '</a>' +
      '<div class="p-meta">' +
      '<span class="rate">' + ui.icon('star', 14) + ui.fa(p.rating) + ' <span class="p-old">(' + ui.fa(p.reviews) + ')</span></span>' +
      '<span>' + ui.icon('checkCircle', 13) + ' ' + ui.fa(p.sold) + ' فروش</span>' +
      '</div>' +
      '<div class="p-foot">' +
      '<div class="p-price"><span class="from">شروع از</span>' + ui.money(minPlan.price) +
      (off > 0 ? ' <span class="p-old">' + ui.money(minPlan.old, false) + '</span>' : '') + '</div>' +
      '<button class="p-add" data-action="add-cart" data-id="' + p.id + '" data-m="' + minPlan.m + '" aria-label="افزودن ' + ui.esc(p.name) + ' به سبد" ' + (p.stock ? '' : 'disabled') + '>' + ui.icon('cart', 19) + '</button>' +
      '</div></div></article>';
  }

  function minPricePlan(p) {
    var min = p.plans[0];
    for (var i = 1; i < p.plans.length; i++) if (p.plans[i].price < min.price) min = p.plans[i];
    return min;
  }

  function planLabel(p, plan) {
    if (plan.label) return plan.label;
    if (p.type === 'subscription') return ui.fa(plan.m) + ' ' + (p.planUnit || 'ماهه');
    return ui.fa(plan.m) + ' ' + (p.planUnit || 'عدد');
  }

  /* =========================================================
     صفحه اصلی
     ========================================================= */
  function viewHome(main) {
    var cats = DB.categories.map(function (c) {
      var n = DB.products.filter(function (p) { return p.cat === c.id; }).length;
      return '<a class="chip" href="#/shop?cat=' + c.id + '">' + art.catIcon(c, 20) + ui.esc(c.name) +
        '<span class="check-count">' + ui.fa(n) + '</span></a>';
    }).join('');

    var featured = DB.products.filter(function (p) { return p.badge === 'پیشنهاد ویژه' || p.rating >= 4.8; }).slice(0, 4);
    var best = DB.products.slice().sort(function (a, b) { return b.sold - a.sold; }).slice(0, 8);

    var trust = [
      { ic: 'zap', t: 'تحویل آنی', s: 'میانگین کمتر از ۱۵ دقیقه' },
      { ic: 'shield', t: 'ضمانت واقعی', s: 'جایگزینی در کل دوره فعال‌سازی' },
      { ic: 'headset', t: 'پشتیبانی ۲۴/۷', s: 'پاسخ واقعی، ربات نه' },
      { ic: 'creditCard', t: 'پرداخت امن', s: 'درگاه رسمی بانکی، ریالی' }
    ].map(function (t) {
      return '<div class="trust-item"><div class="trust-ic">' + ui.icon(t.ic, 22) + '</div><div><b>' + t.t + '</b><span>' + t.s + '</span></div></div>';
    }).join('');

    var steps = [
      { t: 'محصول را انتخاب کنید', s: 'از میان اشتراک‌ها، لایسنس‌ها و گیفت کارت‌های اورجینال؛ پلن دلخواه را بزنید.' },
      { t: 'ریالی پرداخت کنید', s: 'با درگاه امن بانکی یا کیف پول؛ بدون نیاز به کارت ارزی.' },
      { t: 'چند دقیقه‌ای تحویل بگیرید', s: 'اطلاعات حساب یا کد فعال‌سازی، در پنل و پیامک؛ با ضمانت کامل.' }
    ].map(function (s, i) {
      return '<div class="step"><div class="step-num">' + ui.fa(i + 1) + '</div><div><b>' + s.t + '</b><p>' + s.s + '</p></div></div>';
    }).join('');

    var posts = DB.posts.slice(0, 3).map(postCard).join('');
    var stats = DB.stats.map(function (s) {
      return '<div class="hstat"><b>' + ui.fa(s.num.toLocaleString('en-US')) + s.suffix + '</b><span>' + s.label + '</span></div>';
    }).join('');

    main.innerHTML =
      '<div class="container">' +
      '<section class="hero page-enter"><div class="hero-inner">' +
      '<div>' +
      '<span class="hero-kicker">' + ui.icon('sparkles', 15) + ' تخفیف ویژه زمستانه تا ۲۰٪ فعال است</span>' +
      '<h1>اشتراک‌های <span class="grad-text">پریمیوم</span> دنیا،<br>ریالی و با تحویل آنی</h1>' +
      '<p class="lead">اسپاتیفای، نتفلیکس، چت‌جی‌پی‌تی پلاس و ده‌ها سرویس دیگر؛ بدون نیاز به کارت ارزی، با ضمانت جایگزینی و پشتیبانی واقعی ۲۴ ساعته.</p>' +
      '<div class="hero-cta">' +
      '<a class="btn btn-lg btn-light" href="#/shop">' + ui.icon('grid', 19) + 'مشاهده فروشگاه</a>' +
      '<a class="btn btn-lg btn-glass" href="#/faq">' + ui.icon('question', 19) + 'سوال دارم</a>' +
      '</div>' +
      '<div class="hero-stats">' + stats + '</div>' +
      '</div>' +
      '<div class="hero-art-wrap">' + art.hero() + '</div>' +
      '</div></section>' +

      '<div id="installBanner" style="display:none">' +
      '<div class="install-banner"><div class="ib-ic">' + ui.icon('download', 22) + '</div>' +
      '<div><b>هلال را نصب کنید</b><span>دسترسی سریع‌تر، تجربه اپلیکیشن — نصب می‌شود روی گوشی و دسکتاپ.</span></div>' +
      '<button class="btn btn-primary btn-sm" data-action="install">نصب</button></div></div>' +

      '<section class="section-tight"><div class="chips no-scrollbar">' + cats + '</div></section>' +

      '<section class="section-tight promo-section"><div class="promo-banner">' +
      '<div class="promo-art">' + art.giftArt() + '</div>' +
      '<div class="promo-body">' +
      '<span class="promo-kicker">' + ui.icon('gift', 16) + ' کد تخفیف ویژه زمستانه</span>' +
      '<h3>با کد <b class="promo-code">HLAR20</b> تا ۲۰٪ تخفیف بگیرید</h3>' +
      '<p>روی همه پلن‌های ۳ ماه به بالا؛ قابل ترکیب با قیمت‌های عمده هلال. تا پایان دی ماه.</p>' +
      '<div class="promo-actions">' +
      '<button class="btn btn-primary" data-action="copy" data-copy="HLAR20">' + ui.icon('copy', 16) + 'کپی کد تخفیف</button>' +
      '<a class="btn btn-outline" href="#/shop?cat=music">مشاهده محصولات</a>' +
      '</div></div></div></section>' +

      '<section class="logo-strip-wrap"><div class="strip-label">' + ui.icon('verify', 15) + ' بیش از ۲۰ سرویس جهانی، یک فروشگاه</div>' +
      logoStripHTML() + '</section>' +

      '<section class="section-tight"><div class="section-head"><div><h2 class="section-title">پیشنهاد ویژه هلال</h2><div class="section-sub">محبوب‌ترین اشتراک‌ها با بهترین قیمت بازار</div></div>' +
      '<a class="section-more" href="#/shop">همه محصولات ' + ui.icon('chevronLeft', 15) + '</a></div>' +
      '<div class="prod-grid">' + featured.map(prodCard).join('') + '</div></section>' +

      '<section class="section-tight"><div class="section-head"><div><h2 class="section-title">پرفروش‌ترین‌ها</h2><div class="section-sub">انتخاب هزاران کاربر هلال در ماه‌های اخیر</div></div>' +
      '<a class="section-more" href="#/shop?sort=popular">مشاهده همه ' + ui.icon('chevronLeft', 15) + '</a></div>' +
      '<div class="prod-grid">' + best.map(prodCard).join('') + '</div></section>' +

      '<section class="section-tight"><div class="section-head"><div><h2 class="section-title">چرا هلال؟</h2><div class="section-sub">تجربه‌ای که هزاران بار تکرار شده</div></div></div>' +
      '<div class="trust-row">' + trust + '</div></section>' +

      '<section class="section-tight"><div class="section-head"><div><h2 class="section-title">مشتریان چه می‌گویند؟</h2><div class="section-sub">از میان بیش از ۱۲٬۴۰۰ سفارش موفق</div></div></div>' +
      '<div class="testi-grid">' + DB.testimonials.map(testiCard).join('') + '</div></section>' +

      '<section class="section-tight"><div class="section-head"><div><h2 class="section-title">خرید در ۳ قدم</h2><div class="section-sub">از انتخاب تا تحویل، کمتر از ۱۰ دقیقه</div></div></div>' +
      '<div class="steps">' + steps + '</div></section>' +

      '<section class="section-tight"><div class="section-head"><div><h2 class="section-title">از وبلاگ هلال</h2><div class="section-sub">راهنماها و ترفندهای دنیای سرویس‌های دیجیتال</div></div>' +
      '<a class="section-more" href="#/blog">همه مقالات ' + ui.icon('chevronLeft', 15) + '</a></div>' +
      '<div class="blog-grid">' + posts + '</div></section>' +

      '<section class="section"><div class="newsletter">' +
      '<h3>' + ui.icon('bell', 20) + ' از تخفیف‌ها جا نمانید</h3>' +
      '<p>هفته‌ای یک ایمیل؛ تازه‌ترین محصولات، کدهای تخفیف و راهنماها. هر زمان خواستید لغو کنید.</p>' +
      '<form class="nl-form" data-form="newsletter"><input class="input" type="email" required placeholder="ایمیل شما — مثل hi@example.com" aria-label="ایمیل">' +
      '<button class="btn btn-primary" type="submit">عضویت</button></form>' +
      '</div></section>' +
      '</div>';
    art.hydrate(main);
    bindForms(main);
  }

  function logoStripHTML() {
    var plats = [];
    DB.products.forEach(function (p) { if (plats.indexOf(p.platform) === -1) plats.push(p.platform); });
    var one = plats.map(function (pl) {
      return '<span class="ls-item">' + art.platformLogo(pl, 30, '#9aa0b3') + '<b>' + ui.esc(pl) + '</b></span>';
    }).join('');
    return '<div class="logo-strip" dir="ltr"><div class="logo-track">' + one + one + '</div></div>';
  }

  function testiCard(t) {
    return '<figure class="testi-card">' +
      ui.stars(t.rating, 15) +
      '<blockquote>' + ui.esc(t.text) + '</blockquote>' +
      '<figcaption><span class="tc-avatar">' + art.avatar(t.name, t.seed, 42) + '</span>' +
      '<span><b>' + ui.esc(t.name) + '</b><small>' + ui.esc(t.role) + '</small></span>' +
      '<span class="tc-badge">' + ui.icon('verify', 14) + 'خرید تاییدشده</span>' +
      '</figcaption></figure>';
  }

  function postCard(post) {
    return '<article class="post-card">' +
      '<a class="post-cover" href="#/post/' + post.id + '"><canvas data-cover="post" data-id="' + post.id + '" aria-label="' + ui.esc(post.title) + '"></canvas></a>' +
      '<div class="post-body">' +
      '<span class="post-tag">' + ui.esc(post.cat) + '</span>' +
      '<a class="post-title" href="#/post/' + post.id + '">' + ui.esc(post.title) + '</a>' +
      '<p class="post-excerpt">' + ui.esc(post.excerpt) + '</p>' +
      '<div class="post-meta"><span>' + ui.icon('calendar', 13) + post.date + '</span><span>' + ui.icon('clock', 13) + ui.fa(post.read) + ' دقیقه مطالعه</span></div>' +
      '</div></article>';
  }

  function bindForms(root) {
    $all('form[data-form]', root).forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var kind = f.getAttribute('data-form');
        if (kind === 'newsletter') {
          f.reset();
          ui.toast('عضویت شما در خبرنامه ثبت شد.', 'success');
        } else if (kind === 'contact') {
          f.reset();
          ui.toast('پیام شما ارسال شد؛ حداکثر طی یک روز کاری پاسخ می‌دهیم.', 'success');
        }
      });
    });
  }

  /* =========================================================
     فروشگاه + فیلترها
     ========================================================= */
  function applyShopQuery() {
    var q = route.query || {};
    shopState.page = 1;
    if (q.cat) shopState.cat = String(q.cat).split(',').filter(function (c) { return DBX.category(c); });
    if (q.dur) shopState.dur = String(q.dur).split(',');
    if (q.sort) shopState.sort = q.sort;
    if (q.q !== undefined) shopState.q = String(q.q);
  }

  function filteredProducts() {
    var st = shopState;
    var q = st.q.trim().toLowerCase();
    var list = DB.products.filter(function (p) {
      if (q) {
        var hay = (p.name + ' ' + p.platform + ' ' + p.short + ' ' + p.tags.join(' ')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      if (st.cat.length && st.cat.indexOf(p.cat) === -1) return false;
      if (st.dur.length) {
        var hasDur = p.plans.some(function (pl) { return st.dur.indexOf(String(pl.m)) !== -1; });
        if (!hasDur) return false;
      }
      if (st.platform.length && st.platform.indexOf(p.platform) === -1) return false;
      if (st.type.length && st.type.indexOf(p.type) === -1) return false;
      if (st.inStock && !p.stock) return false;
      if (st.priceMin != null || st.priceMax != null) {
        var inRange = p.plans.some(function (pl) {
          if (st.priceMin != null && pl.price < st.priceMin) return false;
          if (st.priceMax != null && pl.price > st.priceMax) return false;
          return true;
        });
        if (!inRange) return false;
      }
      return true;
    });
    var minP = function (p) { return minPricePlan(p).price; };
    switch (st.sort) {
      case 'priceAsc': list.sort(function (a, b) { return minP(a) - minP(b); }); break;
      case 'priceDesc': list.sort(function (a, b) { return minP(b) - minP(a); }); break;
      case 'rating': list.sort(function (a, b) { return b.rating - a.rating; }); break;
      case 'discount': list.sort(function (a, b) {
        var da = a.plans[0].old ? 1 - a.plans[0].price / a.plans[0].old : 0;
        var db = b.plans[0].old ? 1 - b.plans[0].price / b.plans[0].old : 0;
        return db - da;
      }); break;
      case 'popular': list.sort(function (a, b) { return b.sold - a.sold; }); break;
      case 'new': list.sort(function (a, b) {
        return (b.badge === 'جدید' ? 1 : 0) - (a.badge === 'جدید' ? 1 : 0) || b.rating - a.rating;
      }); break;
    }
    return list;
  }

  function viewShop(main) {
    applyShopQuery();
    var cat = DBX.category(route.query.cat);
    main.innerHTML =
      '<div class="container">' +
      (cat ? '<div class="breadcrumb"><a href="#/">خانه</a><span class="sep">/</span><a href="#/shop">فروشگاه</a><span class="sep">/</span><span>' + ui.esc(cat.name) + '</span></div>' :
        '<div class="breadcrumb"><a href="#/">خانه</a><span class="sep">/</span><span>فروشگاه</span></div>') +
      '<div class="page-hero" style="padding-bottom:0">' +
      '<h1>' + (cat ? ui.esc(cat.name) : 'فروشگاه هلال') + '</h1>' +
      '<p>' + (cat ? 'همه محصولات دسته «' + cat.name + '» با ضمانت و تحویل آنی.' : 'همه اشتراک‌ها، لایسنس‌ها و گیفت کارت‌ها؛ فیلترها را بزنید و دقیقا همان چیزی را پیدا کنید که لازم دارید.') + '</p>' +
      '</div>' +
      '<div class="shop-toolbar">' +
      '<div class="shop-search">' + ui.icon('search', 18) +
      '<input class="input" id="shopSearch" type="search" placeholder="جستجو در محصولات… (مثلا نتفلیکس)" value="' + ui.esc(shopState.q) + '" aria-label="جستجوی محصولات"></div>' +
      '<button class="btn btn-ghost filter-toggle" data-action="open-filters">' + ui.icon('filter', 17) + 'فیلترها</button>' +
      '<div class="select-wrap"><select class="input sort-select" id="sortSelect" aria-label="ترتیب نمایش">' +
      sortOptions() + '</select></div>' +
      '</div>' +
      '<div class="active-filters" id="activeFilters"></div>' +
      '<div class="shop-layout">' +
      '<aside class="filters" id="filtersPanel">' +
      '<div class="filters-head"><h3>فیلترها</h3><button class="icon-btn" data-action="close-filters" aria-label="بستن فیلترها">' + ui.icon('close', 20) + '</button></div>' +
      '<div class="filters-scroll">' + filtersHTML() + '</div>' +
      '<div class="filters-foot"><button class="btn btn-ghost" data-action="clear-filters">حذف همه</button>' +
      '<button class="btn btn-primary" data-action="close-filters">مشاهده نتایج</button></div>' +
      '</aside>' +
      '<div><div class="result-count" id="resultCount"></div><div id="shopGrid"></div><div id="shopPager"></div></div>' +
      '</div></div>';

    renderShopResults();
    bindShopControls(main);
  }

  function sortOptions() {
    var opts = [
      ['popular', 'محبوب‌ترین'], ['new', 'جدیدترین'], ['priceAsc', 'ارزان‌ترین'],
      ['priceDesc', 'گران‌ترین'], ['rating', 'بیشترین امتیاز'], ['discount', 'بیشترین تخفیف']
    ];
    return opts.map(function (o) {
      return '<option value="' + o[0] + '"' + (shopState.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');
  }

  function filtersHTML() {
    var cats = DB.categories.map(function (c) {
      var n = DB.products.filter(function (p) { return p.cat === c.id; }).length;
      return '<label class="check-row"><input type="checkbox" data-filter="cat" value="' + c.id + '"' +
        (shopState.cat.indexOf(c.id) !== -1 ? ' checked' : '') + '><span class="check-box">' + ui.icon('check', 13) + '</span>' +
        '<span class="cat-dot" style="background:' + c.color + '"></span>' + ui.esc(c.name) +
        '<span class="check-count">' + ui.fa(n) + '</span></label>';
    }).join('');

    var durs = [
      [1, '۱ ماهه'], [3, '۳ ماهه'], [6, '۶ ماهه'], [12, '۱۲ ماهه']
    ].map(function (d) {
      return '<label class="check-row"><input type="checkbox" data-filter="dur" value="' + d[0] + '"' +
        (shopState.dur.indexOf(String(d[0])) !== -1 ? ' checked' : '') + '><span class="check-box">' + ui.icon('check', 13) + '</span>' + d[1] + '</label>';
    }).join('');

    var platforms = [];
    DB.products.forEach(function (p) { if (platforms.indexOf(p.platform) === -1) platforms.push(p.platform); });
    platforms.sort();
    var platHTML = platforms.map(function (pl) {
      return '<label class="check-row"><input type="checkbox" data-filter="platform" value="' + ui.esc(pl) + '"' +
        (shopState.platform.indexOf(pl) !== -1 ? ' checked' : '') + '><span class="check-box">' + ui.icon('check', 13) + '</span>' + ui.esc(pl) + '</label>';
    }).join('');

    var types = [
      ['subscription', 'اشتراک دوره‌ای'], ['license', 'لایسنس دائمی'],
      ['giftcard', 'گیفت کارت'], ['credit', 'شارژ اعتبار']
    ].map(function (t) {
      return '<label class="check-row"><input type="checkbox" data-filter="type" value="' + t[0] + '"' +
        (shopState.type.indexOf(t[0]) !== -1 ? ' checked' : '') + '><span class="check-box">' + ui.icon('check', 13) + '</span>' + t[1] + '</label>';
    }).join('');

    return '<div class="f-group"><div class="f-title">' + ui.icon('grid', 16) + 'دسته‌بندی</div>' + cats + '</div>' +
      '<div class="f-group"><div class="f-title">' + ui.icon('clock', 16) + 'مدت اشتراک</div>' + durs + '</div>' +
      '<div class="f-group"><div class="f-title">' + ui.icon('wallet', 16) + 'محدوده قیمت (تومان)</div>' +
      '<div class="range-row">' +
      '<input class="input" id="priceMin" type="number" min="0" step="10000" placeholder="از" value="' + (shopState.priceMin || '') + '" aria-label="حداقل قیمت">' +
      '<span class="dash">—</span>' +
      '<input class="input" id="priceMax" type="number" min="0" step="10000" placeholder="تا" value="' + (shopState.priceMax || '') + '" aria-label="حداکثر قیمت">' +
      '</div>' +
      '<div class="range-quick">' +
      '<button data-action="quick-price" data-min="0" data-max="200000">تا ۲۰۰ هزار</button>' +
      '<button data-action="quick-price" data-min="200000" data-max="1000000">۲۰۰ تا ۱ میلیون</button>' +
      '<button data-action="quick-price" data-min="1000000" data-max="99999999">بالای ۱ میلیون</button>' +
      '</div></div>' +
      '<div class="f-group"><div class="f-title">' + ui.icon('package', 16) + 'نوع محصول</div>' + types + '</div>' +
      '<div class="f-group"><div class="f-title">' + ui.icon('star', 16) + 'پلتفرم</div>' + platHTML + '</div>' +
      '<div class="f-group"><label class="check-row"><input type="checkbox" id="inStockFilter"' + (shopState.inStock ? ' checked' : '') + '>' +
      '<span class="check-box">' + ui.icon('check', 13) + '</span>فقط کالاهای موجود</label></div>';
  }

  function bindShopControls(root) {
    var search = $('#shopSearch', root);
    search.addEventListener('input', ui.debounce(function () {
      shopState.q = search.value;
      shopState.page = 1;
      renderShopResults();
    }, 200));

    $('#sortSelect', root).addEventListener('change', function () {
      shopState.sort = this.value;
      shopState.page = 1;
      renderShopResults();
    });

    $all('[data-filter]', root).forEach(function (inp) {
      inp.addEventListener('change', function () {
        var k = inp.getAttribute('data-filter');
        var arr = shopState[k];
        var v = inp.value;
        if (inp.checked) { if (arr.indexOf(v) === -1) arr.push(v); }
        else shopState[k] = arr.filter(function (x) { return x !== v; });
        shopState.page = 1;
        renderShopResults();
      });
    });
    $('#inStockFilter', root).addEventListener('change', function () {
      shopState.inStock = this.checked;
      shopState.page = 1;
      renderShopResults();
    });
    ['#priceMin', '#priceMax'].forEach(function (sel) {
      $(sel, root).addEventListener('input', ui.debounce(function () {
        var v = parseInt(this.value, 10);
        shopState[sel === '#priceMin' ? 'priceMin' : 'priceMax'] = isNaN(v) ? null : v;
        shopState.page = 1;
        renderShopResults();
      }, 350));
    });
  }

  function activeFilterChips() {
    var chips = [];
    shopState.cat.forEach(function (c) {
      var cat = DBX.category(c);
      if (cat) chips.push([cat.name, 'cat', c]);
    });
    shopState.dur.forEach(function (d) { chips.push(['اشتراک ' + ui.fa(d) + ' ماهه', 'dur', d]); });
    shopState.platform.forEach(function (p) { chips.push([p, 'platform', p]); });
    shopState.type.forEach(function (t) {
      var map = { subscription: 'اشتراک دوره‌ای', license: 'لایسنس دائمی', giftcard: 'گیفت کارت', credit: 'شارژ اعتبار' };
      chips.push([map[t] || t, 'type', t]);
    });
    if (shopState.inStock) chips.push(['فقط موجودها', 'stock', '1']);
    if (shopState.priceMin != null || shopState.priceMax != null) {
      var label = 'قیمت: ' + (shopState.priceMin ? ui.money(shopState.priceMin, false) : '۰') + ' تا ' + (shopState.priceMax && shopState.priceMax < 99999999 ? ui.money(shopState.priceMax, false) : '∞');
      chips.push([label, 'price', '1']);
    }
    if (shopState.q) chips.push(['«' + shopState.q + '»', 'q', '1']);
    return chips.map(function (c) {
      return '<button class="filter-chip" data-action="remove-filter" data-k="' + c[1] + '" data-v="' + ui.esc(c[2]) + '">' + ui.esc(c[0]) + ' ' + ui.icon('close', 13) + '</button>';
    }).join('');
  }

  function renderShopResults() {
    var grid = $('#shopGrid'), pager = $('#shopPager'), countEl = $('#resultCount'), chipsEl = $('#activeFilters');
    if (!grid) return;
    var list = filteredProducts();
    var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (shopState.page > pages) shopState.page = pages;
    var slice = list.slice((shopState.page - 1) * PER_PAGE, shopState.page * PER_PAGE);

    countEl.textContent = list.length ? ui.fa(list.length) + ' محصول یافت شد' : 'محصولی یافت نشد';
    chipsEl.innerHTML = activeFilterChips();

    if (!list.length) {
      grid.innerHTML = ui.empty('search', 'محصولی مطابق فیلترها پیدا نشد', 'فیلترها را تغییر دهید یا عبارت دیگری جستجو کنید.',
        '<button class="btn btn-outline" data-action="clear-filters">حذف فیلترها</button>');
      pager.innerHTML = '';
      return;
    }
    grid.innerHTML = '<div class="prod-grid">' + slice.map(prodCard).join('') + '</div>';
    pager.innerHTML = pages > 1 ? pagerHTML(shopState.page, pages) : '';
  }

  function pagerHTML(current, pages) {
    var out = '<nav class="pagination" aria-label="صفحه‌بندی">';
    out += '<button class="page-btn" data-action="page-go" data-p="' + (current - 1) + '"' + (current <= 1 ? ' disabled' : '') + ' aria-label="صفحه قبل">' + ui.icon('chevronRight', 16) + '</button>';
    for (var i = 1; i <= pages; i++) {
      if (pages > 5 && i > 2 && i < pages - 1 && Math.abs(i - current) > 1) {
        if (out.indexOf('…') === -1 || true) { /* نمایش نقطه یک بار */ }
        if (i === 3 && current < 4 || (i === pages - 2 && current > pages - 3)) {
          out += '<span class="page-btn" style="border:none;background:none">…</span>';
        } else if (Math.abs(i - current) > 1) continue;
      }
      out += '<button class="page-btn' + (i === current ? ' active' : '') + '" data-action="page-go" data-p="' + i + '">' + ui.fa(i) + '</button>';
    }
    out += '<button class="page-btn" data-action="page-go" data-p="' + (current + 1) + '"' + (current >= pages ? ' disabled' : '') + ' aria-label="صفحه بعد">' + ui.icon('chevronLeft', 16) + '</button>';
    return out + '</nav>';
  }

  function removeFilter(k, v) {
    if (k === 'cat') shopState.cat = shopState.cat.filter(function (x) { return x !== v; });
    else if (k === 'dur') shopState.dur = shopState.dur.filter(function (x) { return x !== v; });
    else if (k === 'platform') shopState.platform = shopState.platform.filter(function (x) { return x !== v; });
    else if (k === 'type') shopState.type = shopState.type.filter(function (x) { return x !== v; });
    else if (k === 'stock') shopState.inStock = false;
    else if (k === 'price') { shopState.priceMin = null; shopState.priceMax = null; }
    else if (k === 'q') shopState.q = '';
    shopState.page = 1;
    var hash = '#/shop' + (shopState.cat.length ? '?cat=' + shopState.cat.join(',') : '');
    if (location.hash !== hash && (k === 'cat')) { location.hash = hash; return; }
    /* بدون رفرش کامل، فیلترها را بازسازی می‌کنیم */
    var panel = $('#filtersPanel');
    if (panel) {
      $('.filters-scroll', panel).innerHTML = filtersHTML();
      bindShopControls($('.filters-scroll', panel));
      var search = $('#shopSearch');
      if (search) {
        search.value = shopState.q;
        search.addEventListener('input', ui.debounce(function () {
          shopState.q = search.value; shopState.page = 1; renderShopResults();
        }, 200));
      }
    }
    renderShopResults();
  }

  function clearFilters() {
    shopState = { q: '', cat: [], dur: [], platform: [], type: [], inStock: false, priceMin: null, priceMax: null, sort: shopState.sort, page: 1 };
    if (location.hash.indexOf('#/shop') === 0) render();
    else navTo('#/shop');
    ui.toast('همه فیلترها حذف شد.', 'info');
  }

  /* =========================================================
     صفحه جزئیات محصول
     ========================================================= */
  function viewProduct(main) {
    var p = DBX.product(route.params[0]);
    if (!p) return view404(main);
    if (pdState.pid !== p.id || !currentPlan(p)) {
      pdState.pid = p.id;
      pdState.planM = route.query.plan ? parseInt(route.query.plan, 10) : (p.plans[0].old ? p.plans[0].m : minPricePlan(p).m);
      pdState.mainIdx = 0;
    }
    var cat = DBX.category(p.cat);
    var plan = currentPlan(p);
    var off = plan.old ? Math.round((1 - plan.price / plan.old) * 100) : 0;

    var reviewsAll = (addedReviews[p.id] || []).concat(DBX.reviewsOf(p.id));
    var avg = reviewsAll.length ? (reviewsAll.reduce(function (a, r) { return a + r.rating; }, 0) / reviewsAll.length) : p.rating;

    var thumbs = [
      '<button class="pd-thumb active" data-action="pd-view" data-idx="0" aria-label="نمای اصلی"><canvas data-cover="product" data-id="' + p.id + '" style="width:100%;height:100%;object-fit:cover"></canvas></button>',
      '<button class="pd-thumb" data-action="pd-view" data-idx="1" aria-label="نمای کارت اشتراک">' + art.thumb(p, 300, 225, 1) + '</button>',
      '<button class="pd-thumb" data-action="pd-view" data-idx="2" aria-label="نمای کلاژ قیمت">' + art.thumb(p, 520, 390, 2) + '</button>'
    ].join('');

    var pills = p.plans.map(function (pl) {
      var save = pl.old ? Math.round((1 - pl.price / pl.old) * 100) : 0;
      return '<button class="plan-pill' + (pl.m === pdState.planM ? ' active' : '') + '" data-action="plan-select" data-m="' + pl.m + '">' +
        (save ? '<span class="save-tag">' + ui.fa(save) + '٪ تخفیف</span>' : '') +
        ui.esc(planLabel(p, pl)) +
        '<small>' + ui.money(pl.price, false) + '</small></button>';
    }).join('');

    var feats = p.features.map(function (f) { return '<li>' + ui.icon('checkCircle', 17) + '<span>' + ui.esc(f) + '</span></li>'; }).join('');
    var specs = p.specs.map(function (s) { return '<tr><td>' + ui.esc(s[0]) + '</td><td>' + ui.esc(s[1]) + '</td></tr>'; }).join('');

    var faqPart = DB.faqs.slice(0, 4).map(function (f, i) {
      return '<details class="acc-item"><summary class="acc-head">' + ui.esc(f.q) + ui.icon('chevronDown', 18) + '</summary><div class="acc-body">' + ui.esc(f.a) + '</div></details>';
    }).join('');

    var reviewsHTML = reviewsAll.map(function (r) {
      return '<div class="review-item"><div class="review-avatar">' + art.avatar(r.name, null, 42) + '</div>' +
        '<div style="flex:1;min-width:0"><div class="review-head"><span class="review-name">' + ui.esc(r.name) + '</span>' +
        ui.stars(r.rating) + '<span class="review-date">' + ui.esc(r.date) + '</span></div>' +
        '<p class="review-text">' + ui.esc(r.text) + '</p></div></div>';
    }).join('');

    main.innerHTML =
      '<div class="container">' +
      '<div class="breadcrumb"><a href="#/">خانه</a><span class="sep">/</span><a href="#/shop">فروشگاه</a><span class="sep">/</span>' +
      '<a href="#/shop?cat=' + p.cat + '">' + ui.esc(cat ? cat.name : '') + '</a><span class="sep">/</span><span>' + ui.esc(p.name) + '</span></div>' +
      '<div class="pd-layout">' +
      '<div class="pd-gallery">' +
      '<div class="pd-cover" id="pdMain"></div>' +
      '<div class="pd-thumbs">' + thumbs + '</div>' +
      '</div>' +
      '<div class="pd-info">' +
      '<div class="pd-badges">' +
      (p.badge ? '<span class="p-badge" style="position:static">' + ui.esc(p.badge) + '</span>' : '') +
      '<span class="status-badge st-info">' + ui.icon('zap', 13) + ui.esc(p.delivery) + '</span>' +
      '<span class="status-badge st-success">' + ui.icon('shield', 13) + ui.esc(p.warranty) + '</span>' +
      '</div>' +
      '<h1 class="pd-title">' + ui.esc(p.name) + '</h1>' +
      '<p class="pd-sub">' + ui.esc(p.short) + '</p>' +
      '<div class="pd-rate-row">' + ui.stars(avg, 16) + '<b>' + ui.fa(avg.toFixed(1)) + '</b>' +
      '<span>(' + ui.fa(p.reviews) + ' دیدگاه خریداران)</span><span>·</span>' +
      '<span>' + ui.icon('checkCircle', 14) + ' ' + ui.fa(p.sold) + ' فروش موفق</span></div>' +
      '<div>' + '<div class="plan-label">' + ui.icon('clock', 16) + ' انتخاب پلن: </div>' +
      '<div class="plan-pills" role="radiogroup" aria-label="انتخاب پلن">' + pills + '</div></div>' +
      '<div class="price-box"><div>' +
      (plan.old ? '<div class="price-old">' + ui.money(plan.old) + '</div>' : '') +
      '<div class="price-now">' + ui.money(plan.price) + '</div></div>' +
      (off ? '<span class="price-off-tag">' + ui.fa(off) + '٪ تخفیف</span>' : '') +
      '</div>' +
      '<span class="stock-note ' + (p.stock ? 'in' : 'out') + '">' + ui.icon(p.stock ? 'checkCircle' : 'close', 16) +
      (p.stock ? 'موجود در انبار — آماده ارسال' : 'فعلا ناموجود') + '</span>' +
      '<div class="pd-actions">' +
      '<button class="btn btn-primary btn-lg" data-action="add-cart-main">' + ui.icon('cart', 19) + 'افزودن به سبد</button>' +
      '<button class="btn btn-outline btn-lg" data-action="buy-now">' + ui.icon('zap', 18) + 'خرید فوری</button>' +
      '</div>' +
      '<div class="pd-meta-list">' +
      '<span>' + ui.icon('check', 15) + ' اطلاعات حساب یا کد فعال‌سازی در پنل کاربری و پیامک تحویل داده می‌شود</span>' +
      '<span>' + ui.icon('check', 15) + ' پرداخت کاملا ریالی با درگاه امن بانکی</span>' +
      '<span>' + ui.icon('check', 15) + ' تگ‌ها: ' + p.tags.map(function (t) { return '#' + ui.esc(t); }).join(' ') + '</span>' +
      '</div>' +
      '</div></div>' +

      '<div class="pd-tabs">' +
      '<div class="tab-bar" role="tablist">' +
      '<button class="tab-btn active" data-action="tab" data-tab="desc" role="tab">' + ui.icon('info', 16) + 'توضیحات</button>' +
      '<button class="tab-btn" data-action="tab" data-tab="specs" role="tab">' + ui.icon('package', 16) + 'مشخصات</button>' +
      '<button class="tab-btn" data-action="tab" data-tab="reviews" role="tab">' + ui.icon('star', 16) + 'دیدگاه‌ها (' + ui.fa(reviewsAll.length) + ')</button>' +
      '<button class="tab-btn" data-action="tab" data-tab="faq" role="tab">' + ui.icon('question', 16) + 'پرسش‌های متداول</button>' +
      '</div>' +
      '<div class="tab-panel active" data-panel="desc">' +
      '<p style="font-size:14px;line-height:2.1;color:var(--text-2)">' + ui.esc(p.desc) + '</p>' +
      '<div class="plan-label" style="margin:14px 0 10px">' + ui.icon('sparkles', 16) + ' ویژگی‌های کلیدی</div>' +
      '<ul class="feature-list">' + feats + '</ul>' +
      '</div>' +
      '<div class="tab-panel" data-panel="specs"><table class="spec-table">' + specs + '</table></div>' +
      '<div class="tab-panel" data-panel="reviews">' + reviewsHTML +
      '<div class="review-form"><h4>دیدگاه خود را ثبت کنید</h4>' +
      '<div class="star-input" id="starInput" role="radiogroup" aria-label="امتیاز">' +
      [1, 2, 3, 4, 5].map(function (v) { return '<button type="button" data-action="star" data-v="' + v + '" aria-label="' + ui.fa(v) + ' ستاره">' + ui.icon('star', 24) + '</button>'; }).join('') +
      '</div>' +
      '<form data-form="review"><div class="form-grid">' +
      '<div class="field"><label class="label" for="rvName">نام شما</label><input class="input" id="rvName" required placeholder="مثلا سارا محمدی" value="' + (auth.isLoggedIn() ? ui.esc(auth.user().name) : '') + '"></div>' +
      '<div class="field"><label class="label" for="rvText">متن دیدگاه</label><input class="input" id="rvText" required placeholder="تجربه‌تان از این محصول را بنویسید…"></div>' +
      '</div><button class="btn btn-primary btn-sm" type="submit">ثبت دیدگاه</button></form>' +
      '</div></div>' +
      '<div class="tab-panel" data-panel="faq"><div>' + faqPart + '</div>' +
      '<div class="faq-cta"><b>جواب سوالتان را پیدا نکردید؟</b><p style="font-size:13px;color:var(--muted)">تیم پشتیبانی ما ۲۴ ساعته پاسخگوی شماست.</p>' +
      '<a class="btn btn-outline btn-sm" href="#/contact">' + ui.icon('message', 16) + 'تماس با پشتیبانی</a></div></div>' +
      '</div>' +

      '<div class="related"><div class="section-head"><div><h2 class="section-title">محصولات مشابه</h2></div></div>' +
      '<div class="prod-grid">' + DBX.related(p, 4).map(prodCard).join('') + '</div></div>' +
      '</div>';

    renderPdMain(p);
    bindProductPage(main, p);
    art.hydrate(main);
    bindForms(main);
  }

  function currentPlan(p) {
    var pl = null;
    for (var i = 0; i < p.plans.length; i++) if (p.plans[i].m === pdState.planM) pl = p.plans[i];
    return pl || p.plans[0];
  }

  /* به‌روزرسانی بخش قیمت و پیل‌ها بدون رندر کامل */
  function updatePriceBox(p) {
    var plan = currentPlan(p);
    $all('.plan-pill').forEach(function (b) {
      b.classList.toggle('active', parseInt(b.getAttribute('data-m'), 10) === pdState.planM);
    });
    var off = plan.old ? Math.round((1 - plan.price / plan.old) * 100) : 0;
    var box = document.querySelector('.price-box');
    if (!box) return;
    box.innerHTML =
      '<div>' +
      (plan.old ? '<div class="price-old">' + ui.money(plan.old) + '</div>' : '') +
      '<div class="price-now">' + ui.money(plan.price) + '</div></div>' +
      (off ? '<span class="price-off-tag">' + ui.fa(off) + '٪ تخفیف</span>' : '');
    var btn = document.querySelector('[data-action="pay"]');
    if (btn && btn.textContent.indexOf('پرداخت') !== -1) btn.innerHTML = ui.icon('lock', 17) + 'پرداخت ' + ui.money(cart.totals().total);
  }

  function renderPdMain(p) {
    var el = $('#pdMain');
    if (!el) return;
    if (pdState.mainIdx === 0) {
      el.innerHTML = '<canvas data-cover="product" data-id="' + p.id + '" style="width:100%"></canvas>';
      art.hydrate(el);
    } else {
      el.innerHTML = art.thumb(p, 640, 420, pdState.mainIdx);
      el.firstChild.style.width = '100%';
      el.firstChild.style.height = 'auto';
    }
    $all('.pd-thumb').forEach(function (t, i) { t.classList.toggle('active', i === pdState.mainIdx); });
  }

  function bindProductPage(root, p) {
    var form = $('form[data-form="review"]', root);
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = $('#rvName', root).value.trim();
        var text = $('#rvText', root).value.trim();
        var rating = parseInt($('#starInput', root).getAttribute('data-value') || '5', 10);
        if (!name || !text) return;
        saveAddedReviews(p.id, { name: name, rating: rating, text: text });
        ui.toast('دیدگاه شما ثبت شد. ممنون از همکاری‌تان!', 'success');
        render();
      });
    }
  }

  /* =========================================================
     سبد خرید
     ========================================================= */
  function viewCart(main) {
    var items = cart.items(), t = cart.totals();
    if (!items.length) {
      main.innerHTML = '<div class="container"><div class="err-wrap">' + ui.empty('cart', 'سبد خرید شما خالی است', 'هنوز چیزی انتخاب نکرده‌اید؛ از فروشگاه شروع کنید.',
        '<a class="btn btn-primary" href="#/shop">' + ui.icon('grid', 18) + 'رفتن به فروشگاه</a>') + '</div></div>';
      return;
    }
    var couponCode = cart.couponCode();
    main.innerHTML =
      '<div class="container"><div class="breadcrumb"><a href="#/">خانه</a><span class="sep">/</span><span>سبد خرید</span></div>' +
      '<h1 style="font-size:21px;padding-top:8px">سبد خرید (' + ui.fa(cart.count()) + ' مورد)</h1>' +
      '<div class="cart-layout">' +
      '<div class="cart-items" id="cartPageItems">' + items.map(cartItemRow).join('') + '</div>' +
      '<aside class="summary"><h3>' + ui.icon('creditCard', 18) + ' خلاصه سفارش</h3>' +
      '<div class="sum-row"><span>جمع کل</span><b>' + ui.money(t.subtotal) + '</b></div>' +
      (t.discount ? '<div class="sum-row sum-discount"><span>تخفیف (' + ui.esc(t.coupon.code) + ')</span><b>−' + ui.money(t.discount) + '</b></div>' : '') +
      '<div class="sum-row"><span>هزینه ارسال</span><b style="color:var(--success)">دیجیتال — رایگان</b></div>' +
      '<div class="sum-row sum-total"><span>مبلغ قابل پرداخت</span><b>' + ui.money(t.total) + '</b></div>' +
      (couponCode ?
        '<div class="coupon-applied">' + ui.icon('checkCircle', 16) + '<span>کد «' + ui.fa(couponCode) + '» فعال است</span><button data-action="remove-coupon">حذف</button></div>' :
        '<div class="coupon-row"><input class="input" id="couponInput" placeholder="کد تخفیف دارید؟ (مثلا HLAR20)" aria-label="کد تخفیف">' +
        '<button class="btn btn-ghost" data-action="apply-coupon">اعمال</button></div>' +
        '<div class="coupon-hint">' + ui.icon('zap', 14) + ' کدهای تخفیف: HLAR20 (۲۰٪), WELCOME (۱۰٪), GIFT50 (۵۰ هزار تومان)</div>') +
      '<a class="btn btn-primary btn-block btn-lg" href="#/checkout" style="margin-top:14px">' + ui.icon('zap', 18) + 'ادامه و پرداخت</a>' +
      '<button class="btn btn-ghost btn-block" data-action="clear-cart" style="margin-top:8px">' + ui.icon('trash', 16) + 'خالی کردن سبد</button>' +
      '</aside></div></div>';
  }

  function cartItemRow(it) {
    var p = DBX.product(it.id);
    if (!p) return '';
    var plan = null;
    for (var i = 0; i < p.plans.length; i++) if (p.plans[i].m === it.months) plan = p.plans[i];
    return '<div class="cart-item" data-key="' + it.key + '">' +
      '<a class="ci-thumb" href="#/product/' + it.id + '">' + art.thumb(p, 160, 120) + '</a>' +
      '<div class="ci-info">' +
      '<a class="ci-name" href="#/product/' + it.id + '">' + ui.esc(p.name) + '</a>' +
      '<div class="ci-plan">' + ui.icon('clock', 13) + ui.esc(planLabel(p, plan)) + ' · ' + ui.money(it.price) + '</div>' +
      '<div class="ci-row">' +
      '<div class="qty-ctrl"><button class="qty-btn" data-action="cart-dec" aria-label="کاهش">−</button>' +
      '<span class="qty-num">' + ui.fa(it.qty) + '</span>' +
      '<button class="qty-btn" data-action="cart-inc" aria-label="افزایش">+</button></div>' +
      '<button class="ci-del" data-action="cart-del" aria-label="حذف">' + ui.icon('trash', 17) + '</button>' +
      '<div class="ci-price">' + ui.money(it.price * it.qty) + '</div>' +
      '</div></div></div>';
  }

  function viewCheckout(main) {
    var t = cart.totals();
    var items = cart.items();
    if (checkoutDone) {
      var o = checkoutDone;
      main.innerHTML =
        '<div class="container"><div class="success-box">' +
        '<div class="success-icon">' + ui.icon('check', 40) + '</div>' +
        '<h2>پرداخت با موفقیت انجام شد</h2>' +
        '<p>سفارش شما ثبت شد و در حال پردازش است. اطلاعات تحویل به‌صورت خودکار در پنل کاربری و با پیامک اطلاع داده می‌شود.</p>' +
        '<div class="order-id-box">کد سفارش: <span>' + ui.esc(o.id) + '</span>' +
        '<button data-action="copy" data-copy="' + ui.esc(o.id) + '" aria-label="کپی کد سفارش">' + ui.icon('copy', 17) + '</button></div>' +
        '<div class="success-meta"><span>' + ui.icon('calendar', 14) + o.date + '</span><span>' + ui.icon('creditCard', 14) + o.method + '</span><span>' + ui.icon('wallet', 14) + ui.money(o.total) + '</span></div>' +
        '<div class="success-actions">' +
        '<a class="btn btn-primary" href="#/dashboard/orders">' + ui.icon('package', 17) + 'سفارش‌های من</a>' +
        (auth.isLoggedIn() ? '<a class="btn btn-outline" href="#/dashboard/subs">' + ui.icon('clock', 17) + 'اشتراک‌های من</a>' : '') +
        '<a class="btn btn-ghost" href="#/shop">ادامه خرید</a>' +
        '</div></div></div>';
      return;
    }
    if (!items.length) {
      main.innerHTML = '<div class="container"><div class="err-wrap">' + ui.empty('cart', 'سبد خالی است', 'برای پرداخت ابتدا محصولی به سبد اضافه کنید.',
        '<a class="btn btn-primary" href="#/shop">' + ui.icon('grid', 18) + 'رفتن به فروشگاه</a>') + '</div></div>';
      return;
    }
    var user = auth.isLoggedIn() ? auth.user() : null;
    var methods = [
      { id: 'zarin', name: 'درگاه زرین‌پال', desc: 'پرداخت ریالی با همه کارت‌های شتاب', g: 'zarin' },
      { id: 'intl', name: 'درگاه بین‌المللی نمایشی', desc: 'پرداخت ارزی شبیه‌سازی‌شده', g: 'intl' },
      { id: 'wallet', name: 'کیف پول هلال', desc: 'موجودی فعلی: ' + ui.money(auth.isLoggedIn() ? auth.wallet() : 0), g: 'wallet' }
    ].map(function (m) {
      return '<label class="pay-card' + (payMethod === m.id ? ' active' : '') + '"><input type="radio" name="payMethod" value="' + m.id + '"' + (payMethod === m.id ? ' checked' : '') + '>' +
        art.gateway(m.g) + '<div><div class="pay-name">' + m.name + '</div><div class="pay-desc">' + m.desc + '</div></div>' +
        '<span class="pay-radio"></span></label>';
    }).join('');

    main.innerHTML =
      '<div class="container"><div class="breadcrumb"><a href="#/">خانه</a><span class="sep">/</span><a href="#/cart">سبد خرید</a><span class="sep">/</span><span>پرداخت</span></div>' +
      '<h1 style="font-size:21px;padding-top:8px">تکمیل پرداخت</h1>' +
      '<div class="checkout-grid">' +
      '<div>' +
      '<div class="panel"><h3>' + ui.icon('user', 18) + ' اطلاعات خریدار</h3>' +
      '<form data-form="checkout" id="checkoutForm">' +
      '<div class="form-grid">' +
      '<div class="field"><label class="label" for="coName">نام و نام خانوادگی *</label><input class="input" id="coName" required value="' + (user ? ui.esc(user.name) : '') + '" placeholder="مثلا امیرمحمد رضایی"></div>' +
      '<div class="field"><label class="label" for="coPhone">شماره موبایل *</label><input class="input" id="coPhone" required inputmode="tel" value="' + (user ? ui.esc(user.phone) : '') + '" placeholder="۰۹۱۲۳۴۵۶۷۸۹"></div>' +
      '<div class="field"><label class="label" for="coEmail">ایمیل (اختیاری)</label><input class="input" id="coEmail" type="email" value="' + (user ? ui.esc(user.email) : '') + '" placeholder="you@example.com"></div>' +
      '<div class="field"><label class="label" for="coNote">یادداشت سفارش (اختیاری)</label><input class="input" id="coNote" placeholder="مثلا ریجن دلخواه"></div>' +
      '</div>' +
      '<p class="form-note">' + ui.icon('info', 14) + ' اطلاعات در همین مرورگر باقی می‌ماند و به سرور ارسال نمی‌شود.</p>' +
      '</form></div>' +
      '<div class="panel"><h3>' + ui.icon('creditCard', 18) + ' روش پرداخت</h3><div class="pay-methods" id="payMethods">' + methods + '</div></div>' +
      '</div>' +
      '<aside class="summary"><h3>' + ui.icon('package', 18) + ' خلاصه سفارش</h3>' +
      items.map(function (it) {
        var p = DBX.product(it.id);
        var plan = null;
        for (var i = 0; i < p.plans.length; i++) if (p.plans[i].m === it.months) plan = p.plans[i];
        return '<div class="sum-row"><span style="max-width:60%">' + ui.esc(p.name) + '<small style="display:block;font-size:11px">(' + ui.esc(planLabel(p, plan)) + ' × ' + ui.fa(it.qty) + ')</small></span><b>' + ui.money(it.price * it.qty) + '</b></div>';
      }).join('') +
      '<div class="sum-row"><span>جمع کل</span><b>' + ui.money(t.subtotal) + '</b></div>' +
      (t.discount ? '<div class="sum-row sum-discount"><span>تخفیف (' + ui.esc(t.coupon.code) + ')</span><b>−' + ui.money(t.discount) + '</b></div>' : '') +
      '<div class="sum-row sum-total"><span>مبلغ قابل پرداخت</span><b>' + ui.money(t.total) + '</b></div>' +
      '<button class="btn btn-primary btn-block btn-lg" data-action="pay" style="margin-top:14px">' + ui.icon('lock', 17) + 'پرداخت ' + ui.money(t.total) + '</button>' +
      '<p class="form-note" style="text-align:center;margin-top:9px">' + ui.icon('shield', 13) + ' پرداخت نمایشی است؛ هیچ مبلغ واقعی کسر نمی‌شود.</p>' +
      '</aside></div></div>';

    $all('#payMethods .pay-card', main).forEach(function (card) {
      card.addEventListener('click', function () {
        payMethod = $('input', card).value;
        $all('#payMethods .pay-card', main).forEach(function (c) {
          c.classList.toggle('active', c === card);
          $('input', c).checked = (c === card);
        });
      });
    });
  }

  function doPay(btn) {
    var name = $('#coName'), phone = $('#coPhone');
    if (!name || !phone || !name.value.trim() || !/^0\d{10}$/.test(normalizeDigits(phone.value.trim()))) {
      ui.toast('نام و شماره موبایل معتبر را وارد کنید (مثلا ۰۹۱۲۳۴۵۶۷۸۹).', 'error');
      return;
    }
    var t = cart.totals();
    var items = cart.items();
    if (!items.length) { ui.toast('سبد خالی است.', 'error'); return; }

    if (payMethod === 'wallet') {
      if (!auth.isLoggedIn()) { ui.toast('برای پرداخت با کیف پول ابتدا وارد شوید.', 'error'); return; }
      if (auth.wallet() < t.total) {
        ui.toast('موجودی کیف پول کافی نیست (موجودی: ' + ui.money(auth.wallet()) + ').', 'error');
        return;
      }
    }

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner">' + ui.icon('spinner', 18) + '</span> در حال اتصال به درگاه…';
    setTimeout(function () {
      var oid = 'HL-' + String(241000 + Math.floor(Math.random() * 9000));
      var subItems = [];
      items.forEach(function (it) {
        var p = DBX.product(it.id);
        if (p && (p.type === 'subscription')) subItems.push({ productId: it.id, months: it.months });
      });
      var order = {
        id: oid, date: ui.jalali(new Date()),
        status: 'processing', method: payMethod === 'zarin' ? 'زرین‌پال' : (payMethod === 'intl' ? 'درگاه بین‌المللی' : 'کیف پول'),
        total: t.total,
        items: items.map(function (it) {
          var p = DBX.product(it.id);
          var plan = currentPlanOf(p, it.months);
          return { name: p.name + ' — ' + planLabel(p, plan), qty: it.qty };
        })
      };
      if (payMethod === 'wallet') {
        var acc = auth.ensureAccount();
        acc.wallet -= t.total;
        auth.addTx('پرداخت سفارش ' + oid, -t.total, 'pay');
      }
      if (auth.isLoggedIn()) {
        auth.addOrder(order, subItems);
        setTimeout(function () { auth.setOrderStatus(oid, 'delivered'); }, 4000);
      }
      cart.clear();
      checkoutDone = order;
      ui.toast('پرداخت نمایشی با موفقیت انجام شد!', 'success');
      renderRoute(document.getElementById('app')); /* render() کامل checkoutDone را پاک می‌کند */
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    }, 1500);
  }

  function currentPlanOf(p, m) {
    if (!p) return null;
    for (var i = 0; i < p.plans.length; i++) if (p.plans[i].m === m) return p.plans[i];
    return p.plans[0];
  }
  function normalizeDigits(s) {
    return String(s).replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }).replace(/\s/g, '');
  }

  /* =========================================================
     ورود / ثبت‌نام (OTP)
     ========================================================= */
  function viewAuth(main) {
    if (auth.isLoggedIn()) {
      var u = auth.user();
      main.innerHTML =
        '<div class="container"><div class="auth-wrap"><div class="auth-card logged-box">' +
        '<div class="auth-head"><div class="auth-logo">' + art.logo(56) + '</div>' +
        '<h2>شما وارد شده‌اید</h2><p>به پنل کاربری خوش آمدید</p></div>' +
        '<div class="logged-avatar">' + art.avatar(u.name, null, 74) + '</div>' +
        '<h3 style="font-size:16px">' + ui.esc(u.name) + '</h3>' +
        '<p style="color:var(--muted);font-size:13px">' + ui.fmtPhone(u.phone) + '</p>' +
        '<div style="display:flex;gap:9px;justify-content:center;margin-top:14px;flex-wrap:wrap">' +
        '<a class="btn btn-primary" href="#/dashboard">' + ui.icon('grid', 17) + 'پنل کاربری</a>' +
        '<button class="btn btn-outline" data-action="logout">' + ui.icon('logout', 17) + 'خروج از حساب</button>' +
        '</div></div></div></div>';
      return;
    }
    var pending = auth.pendingOTP();
    if (authStep === 2 && pending) return viewOtpStep(main, pending);
    main.innerHTML =
      '<div class="container"><div class="auth-wrap"><div class="auth-card">' +
      '<div class="auth-head"><div class="auth-logo">' + art.logo(56) + '</div>' +
      '<h2>ورود یا ثبت‌نام</h2><p>با شماره موبایل وارد شوید؛ رمز عبوری لازم نیست.</p></div>' +
      '<div class="auth-steps"><span class="auth-dot active">۱</span><span class="auth-line"></span><span class="auth-dot">۲</span></div>' +
      '<form data-form="otp-request">' +
      '<div class="field"><label class="label" for="phoneInput">شماره موبایل</label>' +
      '<input class="input" id="phoneInput" inputmode="tel" dir="ltr" style="text-align:center;font-size:17px;font-weight:700" placeholder="0912 345 6789" value="">' +
      '<span class="form-error" id="phoneError"></span></div>' +
      '<button class="btn btn-primary btn-block btn-lg" type="submit">دریافت کد تایید</button>' +
      '</form>' +
      '<p class="form-note" style="text-align:center;margin-top:12px">' + ui.icon('info', 13) + ' کد ورود روی صفحه نشان داده می‌شود؛ پیامکی ارسال نمی‌شود.</p>' +
      '</div></div></div>';
    var f = $('form[data-form="otp-request"]', main);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = $('#phoneInput', main).value;
      var res = auth.requestOTP(normalizeDigits(val));
      if (!res.ok) {
        var er = $('#phoneError', main);
        er.textContent = res.msg; er.classList.add('show');
        return;
      }
      authStep = 2;
      startOtpTimer();
      render();
    });
  }

  function viewOtpStep(main, pending) {
    main.innerHTML =
      '<div class="container"><div class="auth-wrap"><div class="auth-card">' +
      '<div class="auth-head"><div class="auth-logo">' + art.logo(56) + '</div>' +
      '<h2>کد تایید را وارد کنید</h2><p>کد ۴ رقمی به شماره ' + ui.fmtPhone(pending.phone) + ' ارسال شد.</p></div>' +
      '<div class="auth-steps"><span class="auth-dot done">' + ui.icon('check', 14) + '</span><span class="auth-line done"></span><span class="auth-dot active">۲</span></div>' +
      '<div class="demo-code">کد ورود: <b>1234</b></div>' +
      '<div class="otp-row">' +
      [0, 1, 2, 3].map(function (i) { return '<input class="otp-input" type="tel" maxlength="1" inputmode="numeric" data-otp="' + i + '" aria-label="رقم ' + (i + 1) + '">'; }).join('') +
      '</div>' +
      '<button class="btn btn-primary btn-block btn-lg" data-action="verify-otp">ورود به حساب</button>' +
      '<button class="btn btn-ghost btn-block" data-action="otp-back" style="margin-top:9px">ویرایش شماره</button>' +
      '<div class="resend-row">کد را دریافت نکردید؟ <button data-action="resend-otp" id="resendBtn">ارسال مجدد</button> <span id="otpTimer"></span></div>' +
      '</div></div></div>';

    var inputs = $all('.otp-input', main);
    inputs[0].focus();
    inputs.forEach(function (inp, i) {
      inp.addEventListener('input', function () {
        inp.value = normalizeDigits(inp.value).slice(-1);
        if (inp.value && i < 3) inputs[i + 1].focus();
        if (inputs.every(function (x) { return x.value; })) tryVerify();
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !inp.value && i > 0) inputs[i - 1].focus();
      });
      inp.addEventListener('paste', function (e) {
        e.preventDefault();
        var txt = normalizeDigits((e.clipboardData || window.clipboardData).getData('text') || '').slice(0, 4);
        txt.split('').forEach(function (ch, j) { if (inputs[j]) inputs[j].value = ch; });
        if (txt.length === 4) tryVerify();
      });
    });

    function tryVerify() {
      var code = inputs.map(function (x) { return x.value; }).join('');
      if (code.length === 4) {
        var res = auth.verifyOTP(code);
        if (res.ok) {
          ui.toast(res.msg, 'success');
          syncHeader();
          location.hash = route.query.next || '#/dashboard';
          if (location.hash === (route.query.next || '#/dashboard')) render();
        } else {
          ui.toast(res.msg, 'error');
          inputs.forEach(function (x) { x.value = ''; });
          inputs[0].focus();
        }
      }
    }
    bindOtpVerify(main, tryVerify);
  }

  function bindOtpVerify(main, tryVerify) {
    $('[data-action="verify-otp"]', main).addEventListener('click', tryVerify);
    main.querySelectorAll('.otp-input').forEach(function (x) {
      x.addEventListener('keydown', function (e) { if (e.key === 'Enter') tryVerify(); });
    });
  }

  function startOtpTimer() {
    otpLeft = 60;
    if (otpTimer) clearInterval(otpTimer);
    otpTimer = setInterval(function () {
      var el = document.getElementById('otpTimer'), btn = document.getElementById('resendBtn');
      if (!el) { clearInterval(otpTimer); otpTimer = null; return; }
      otpLeft--;
      btn.disabled = otpLeft > 0;
      el.textContent = otpLeft > 0 ? '(' + ui.fa(otpLeft) + ' ثانیه)' : '';
      if (otpLeft <= 0) { clearInterval(otpTimer); otpTimer = null; }
    }, 1000);
  }

  /* =========================================================
     پنل کاربری
     ========================================================= */
  var DASH_TABS = [
    ['overview', 'overview', 'نمای کلی'], ['subs', 'clock', 'اشتراک‌های من'],
    ['orders', 'package', 'سفارش‌ها'], ['wallet', 'wallet', 'کیف پول'],
    ['profile', 'user', 'پروفایل'], ['tickets', 'ticket', 'پشتیبانی']
  ];

  function viewDashboard(main) {
    if (!auth.isLoggedIn()) {
      location.hash = '#/auth?next=' + encodeURIComponent('#/dashboard');
      setTimeout(render, 0);
      return;
    }
    var tab = route.params[0] || 'overview';
    if (DASH_TABS.every(function (t) { return t[0] !== tab; })) tab = 'overview';
    var u = auth.user();

    var tabsHTML = DASH_TABS.map(function (t) {
      return '<a class="dash-tab' + (t[0] === tab ? ' active' : '') + '" href="#/dashboard/' + t[0] + '">' + ui.icon(t[1], 17) + t[2] + '</a>';
    }).join('') +
      '<a class="dash-tab" href="#/admin">' + ui.icon('settings', 17) + 'پیش‌نمایش مدیریت</a>' +
      '<button class="dash-tab" data-action="logout">' + ui.icon('logout', 17) + 'خروج</button>';

    main.innerHTML =
      '<div class="container"><div class="dash-layout">' +
      '<aside class="dash-side" aria-label="تب‌های پنل">' + tabsHTML + '</aside>' +
      '<div>' +
      '<div class="dash-welcome"><h2>سلام، ' + ui.esc(u.name.split(' ')[0]) + '</h2>' +
      '<p>به پنل کاربری هلال خوش آمدید. همه اشتراک‌ها و سفارش‌های شما اینجاست.</p></div>' +
      '<div id="dashContent">' + dashTabHTML(tab) + '</div>' +
      '</div></div></div>';
    bindDashTab(main, tab);
    art.hydrate(main);
  }

  function dashTabHTML(tab) {
    if (tab === 'overview') return dashOverview();
    if (tab === 'subs') return dashSubs();
    if (tab === 'orders') return dashOrders();
    if (tab === 'wallet') return dashWallet();
    if (tab === 'profile') return dashProfile();
    if (tab === 'tickets') return dashTickets();
    return '';
  }

  function dashOverview() {
    var subs = auth.subs();
    var active = subs.filter(function (s) { return s.status === 'active'; });
    var soon = active.filter(function (s) { return s.left <= 14; }).sort(function (a, b) { return a.left - b.left; });
    var orders = auth.orders();
    var soonHTML = soon.length ? soon.slice(0, 3).map(function (s) {
      return '<div class="sub-card"><div class="sub-head"><div class="sub-thumb">' + art.thumb(s.product, 100, 80) + '</div>' +
        '<div><div class="sub-name">' + ui.esc(s.product.name) + '</div><div class="sub-plan">' + ui.fa(s.planM) + ' ماهه</div></div>' +
        '<b class="left-tag ' + (s.left <= 3 ? 'warn' : '') + '" style="margin-inline-start:auto">' + ui.icon('clock', 14) + ui.leftLabel(s.left) + '</b></div>' +
        ui.progress(Math.max(4, 100 - (s.left / s.totalDays) * 100), s.left <= 7 ? 'warn' : '') +
        '<div class="sub-foot"><a class="btn btn-primary btn-sm" href="#/dashboard/subs">مدیریت اشتراک</a></div></div>';
    }).join('') : '<p class="form-note">' + ui.icon('check', 14) + ' در ۱۴ روز آینده اشتراکی به پایان نمی‌رسد.</p>';

    return '<div class="stats-grid">' +
      statCard('clock', 'v1', active.length, 'اشتراک فعال') +
      statCard('package', 'v2', orders.length, 'کل سفارش‌ها') +
      statCard('wallet', 'v3', null, 'موجودی کیف پول', ui.money(auth.wallet())) +
      statCard('alert', 'v4', soon.length, 'اشتراک در حال انقضا') +
      '</div>' +
      '<div class="panel chart-panel"><h3>' + ui.icon('chart', 17) + ' روند سفارش‌های ۶ ماه اخیر</h3>' +
      art.chart([4, 7, 9, 6, 11, 8], ['مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']) + '</div>' +
      '<div class="panel"><h3>' + ui.icon('clock', 17) + ' نزدیک به انقضا</h3>' + soonHTML + '</div>' +
      '<div class="panel"><h3>' + ui.icon('package', 17) + ' آخرین سفارش‌ها</h3>' + ordersMiniList(orders.slice(0, 3)) + '</div>';
  }

  function statCard(ic, v, num, label, custom) {
    return '<div class="stat-card"><div class="stat-ic ' + v + '">' + ui.icon(ic, 20) + '</div>' +
      '<div><b>' + (custom || ui.fa(num)) + '</b><span>' + label + '</span></div></div>';
  }

  function ordersMiniList(list) {
    if (!list.length) return '<p class="form-note">هنوز سفارشی ثبت نشده است.</p>';
    return '<div class="table-wrap"><table class="table"><thead><tr><th>کد سفارش</th><th>تاریخ</th><th>مبلغ</th><th>وضعیت</th></tr></thead><tbody>' +
      list.map(function (o) {
        return '<tr><td><b>' + ui.esc(o.id) + '</b></td><td>' + ui.esc(o.date) + '</td><td>' + ui.money(o.total) + '</td><td>' + ui.statusBadge(o.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function dashSubs() {
    var subs = auth.subs().slice().sort(function (a, b) { return b.left - a.left; });
    if (!subs.length) return ui.empty('clock', 'هنوز اشتراکی ندارید', 'بعد از اولین خرید اشتراکی، اینجا نمایش داده می‌شود.', '<a class="btn btn-primary" href="#/shop">رفتن به فروشگاه</a>');
    return subs.map(function (s) {
      var pct = Math.round((s.left / s.totalDays) * 100);
      var cls = s.left < 0 ? 'dead' : (s.left <= 7 ? 'warn' : '');
      return '<div class="sub-card"><div class="sub-head">' +
        '<div class="sub-thumb">' + art.thumb(s.product, 100, 80) + '</div>' +
        '<div><div class="sub-name">' + ui.esc(s.product.name) + '</div><div class="sub-plan">پلن ' + ui.fa(s.planM) + ' ماهه · ' + ui.esc(s.product.platform) + '</div></div>' +
        '<div style="margin-inline-start:auto">' + ui.statusBadge(s.status) + '</div></div>' +
        '<div class="sub-rows"><span>شروع: <b>' + ui.esc(s.startedLabel || ui.jalali(new Date(s.startedAt))) + '</b></span>' +
        '<span>پایان: <b>' + ui.jalali(new Date(s.expiresAt)) + '</b></span></div>' +
        ui.progress(s.left < 0 ? 100 : Math.max(3, 100 - pct), cls) +
        '<div class="sub-foot">' +
        '<b class="left-tag ' + cls + '">' + ui.icon(s.left < 0 ? 'clock' : 'zap', 14) + ui.leftLabel(s.left) + '</b>' +
        '<button class="btn btn-primary btn-sm" data-action="renew-open" data-id="' + s.id + '">' + ui.icon('refresh', 15) + 'تمدید اشتراک</button>' +
        '</div></div>';
    }).join('');
  }

  function dashOrders() {
    var orders = auth.orders();
    if (!orders.length) return ui.empty('package', 'سفارشی یافت نشد', 'اولین خرید خود را ثبت کنید.', '<a class="btn btn-primary" href="#/shop">رفتن به فروشگاه</a>');
    return orders.map(function (o) {
      return '<div class="panel"><div class="ticket-head"><span class="ticket-id">' + ui.icon('package', 12) + ' ' + ui.esc(o.id) + '</span>' +
        '<span class="ticket-date">' + ui.esc(o.date) + '</span>' + ui.statusBadge(o.status) + '</div>' +
        '<div style="margin-top:10px">' + o.items.map(function (it) {
          return '<div class="tx-row" style="border:none;padding:6px 0"><div class="tx-ic">' + ui.icon('download', 16) + '</div>' +
            '<div><div class="tx-title">' + ui.esc(it.name) + '</div><div class="tx-date">تعداد: ' + ui.fa(it.qty) + '</div></div></div>';
        }).join('') + '</div>' +
        '<div class="sum-row sum-total"><span>مبلغ پرداختی (' + ui.esc(o.method) + ')</span><b>' + ui.money(o.total) + '</b></div></div>';
    }).join('');
  }

  function dashWallet() {
    var tx = auth.user() ? auth.ensureAccount().tx : [];
    return '<div class="wallet-card"><div class="wallet-label">موجودی کیف پول هلال</div>' +
      '<div class="wallet-amount">' + ui.money(auth.wallet()) + '</div>' +
      '<div class="wallet-actions">' +
      '<button class="btn btn-solid" data-action="topup" data-amount="100000">' + ui.icon('plus', 16) + 'شارژ ۱۰۰ هزار</button>' +
      '<button class="btn" data-action="topup" data-amount="300000">' + ui.icon('plus', 16) + '۳۰۰ هزار</button>' +
      '<button class="btn" data-action="topup" data-amount="500000">' + ui.icon('plus', 16) + '۵۰۰ هزار</button>' +
      '</div></div>' +
      '<div class="panel"><h3>' + ui.icon('refresh', 17) + ' تاریخچه تراکنش‌ها</h3>' +
      (tx.length ? tx.map(function (t) {
        var plus = t.amount > 0;
        return '<div class="tx-row"><div class="tx-ic ' + (plus ? 'plus' : 'minus') + '">' + ui.icon(plus ? 'plus' : 'minus', 17) + '</div>' +
          '<div><div class="tx-title">' + ui.esc(t.title) + '</div><div class="tx-date">' + ui.esc(t.date) + ' · ' + ui.esc(t.id) + '</div></div>' +
          '<div class="tx-amount ' + (plus ? 'plus' : 'minus') + '">' + (plus ? '+' : '−') + ' ' + ui.money(Math.abs(t.amount)) + '</div></div>';
      }).join('') : '<p class="form-note">تراکنشی ثبت نشده است.</p>') + '</div>';
  }

  function dashProfile() {
    var u = auth.user();
    return '<div class="panel"><h3>' + ui.icon('edit', 17) + ' ویرایش پروفایل</h3>' +
      '<form data-form="profile">' +
      '<div class="form-grid">' +
      '<div class="field"><label class="label" for="pfName">نام و نام خانوادگی</label><input class="input" id="pfName" required value="' + ui.esc(u.name) + '"></div>' +
      '<div class="field"><label class="label" for="pfEmail">ایمیل</label><input class="input" id="pfEmail" type="email" value="' + ui.esc(u.email || '') + '" placeholder="you@example.com"></div>' +
      '<div class="field"><label class="label">شماره موبایل (غیرقابل تغییر)</label><input class="input" value="' + ui.fmtPhone(u.phone) + '" disabled style="opacity:.6"></div>' +
      '<div class="field"><label class="label">عضویت از</label><input class="input" value="' + ui.jalali(new Date(u.joined)) + '" disabled style="opacity:.6"></div>' +
      '</div>' +
      '<button class="btn btn-primary" type="submit">' + ui.icon('check', 16) + 'ذخیره تغییرات</button>' +
      '</form></div>' +
      '<div class="panel"><h3 style="color:var(--danger)">' + ui.icon('alert', 17) + ' خروج و پاک‌سازی اطلاعات</h3>' +
      '<p class="form-note">با پاک‌سازی اطلاعات محلی، داده‌های سبد، نشست و کیف پول حذف می‌شوند و صفحه دوباره بارگذاری می‌شود.</p>' +
      '<div style="display:flex;gap:9px;flex-wrap:wrap">' +
      '<button class="btn btn-outline" data-action="logout">' + ui.icon('logout', 16) + 'خروج از حساب</button>' +
      '<button class="btn btn-danger" data-action="reset-demo">' + ui.icon('refresh', 16) + 'پاک‌سازی اطلاعات محلی</button>' +
      '</div></div>';
  }

  function dashTickets() {
    var tickets = auth.tickets();
    var list = tickets.length ? tickets.map(function (t) {
      return '<div class="ticket-card"><div class="ticket-head"><span class="ticket-id">' + ui.esc(t.id) + '</span>' +
        '<span class="ticket-subject">' + ui.esc(t.subject) + '</span>' +
        '<span class="ticket-date">' + ui.esc(t.date) + '</span>' + ui.statusBadge(t.status) + '</div>' +
        '<div class="ticket-msgs">' + t.msgs.map(function (m) {
          return '<div class="msg-bubble ' + (m.me ? 'me' : 'them') + '">' + ui.esc(m.text) + '<div class="msg-time">' + ui.esc(m.time) + '</div></div>';
        }).join('') + '</div></div>';
    }).join('') : ui.empty('message', 'تیکتی ثبت نشده', 'هر سوالی دارید برای ما بنویسید؛ سریع پاسخ می‌دهیم.');

    return '<div class="panel"><h3>' + ui.icon('ticket', 17) + ' ثبت تیکت جدید</h3>' +
      '<form data-form="ticket">' +
      '<div class="form-grid">' +
      '<div class="field"><label class="label" for="tkSubject">موضوع</label><input class="input" id="tkSubject" required placeholder="خلاصه مشکل یا سوال"></div>' +
      '<div class="field"><label class="label" for="tkDept">بخش مربوطه</label><div class="select-wrap"><select class="input" id="tkDept"><option>پشتیبانی</option><option>فنی</option><option>مالی</option></select></div></div>' +
      '</div>' +
      '<div class="field"><label class="label" for="tkText">متن پیام</label><textarea class="input" id="tkText" required placeholder="توضیحات کامل، شماره سفارش و…"></textarea></div>' +
      '<button class="btn btn-primary" type="submit">' + ui.icon('send', 16) + 'ثبت تیکت</button>' +
      '</form></div>' +
      '<h3 style="font-size:15px;margin:16px 0 10px">تیکت‌های اخیر</h3>' + list;
  }

  function bindDashTab(root, tab) {
    if (tab === 'profile') {
      var form = $('form[data-form="profile"]', root);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var res = auth.updateProfile({ name: $('#pfName', root).value.trim(), email: $('#pfEmail', root).value.trim() });
        ui.toast(res.msg, res.ok ? 'success' : 'error');
        if (res.ok) render();
      });
    }
    if (tab === 'tickets') {
      var form2 = $('form[data-form="ticket"]', root);
      form2.addEventListener('submit', function (e) {
        e.preventDefault();
        var res = auth.addTicket($('#tkSubject', root).value.trim(), $('#tkDept', root).value, $('#tkText', root).value.trim());
        ui.toast(res.msg, res.ok ? 'success' : 'error');
        if (res.ok) render();
      });
    }
  }

  /* تمدید اشتراک */
  function openRenew(subId) {
    var sub = auth.subs().filter(function (s) { return s.id === subId; })[0];
    if (!sub) return;
    var p = sub.product;
    var pills = p.plans.map(function (pl) {
      return '<button class="plan-pill" data-action="renew-confirm" data-id="' + subId + '" data-m="' + pl.m + '" data-price="' + pl.price + '">' +
        ui.esc(planLabel(p, pl)) + '<small>' + ui.money(pl.price, false) + '</small></button>';
    }).join('');
    ui.modal(
      '<h3 style="margin-bottom:4px">' + ui.icon('refresh', 20) + ' تمدید اشتراک ' + ui.esc(p.name) + '</h3>' +
      '<p class="form-note">مبلغ از کیف پول شما کسر می‌شود (موجودی: ' + ui.money(auth.wallet()) + '). روزهای باقی‌مانده فعلی بدون افت به دوره جدید اضافه می‌شود.</p>' +
      '<div class="plan-pills" style="margin:14px 0">' + pills + '</div>' +
      '<button class="btn btn-ghost btn-block" data-action="close-modal">انصراف</button>', { cls: 'modal-sm' });
  }

  /* =========================================================
     پیش‌نمایش مدیریت
     ========================================================= */
  function viewAdmin(main) {
    if (!auth.isLoggedIn()) {
      location.hash = '#/auth?next=' + encodeURIComponent('#/admin');
      setTimeout(render, 0);
      return;
    }
    var orders = auth.orders();
    var subs = auth.subs();
    var alerts = subs.filter(function (s) { return s.left <= 7; }).sort(function (a, b) { return a.left - b.left; });
    var monthRevenue = orders.filter(function (o) { return o.status !== 'canceled'; }).reduce(function (a, o) { return a + o.total; }, 0);
    var openTickets = auth.tickets().filter(function (t) { return t.status === 'open'; }).length;

    main.innerHTML =
      '<div class="container">' +
      '<div class="breadcrumb"><a href="#/">خانه</a><span class="sep">/</span><span>پیش‌نمایش مدیریت</span></div>' +
      '<div class="dash-welcome"><h2>پیش‌نمایش پنل مدیریت</h2>' +
      '<p>نمای کلی سفارش‌ها، هشدار انقضای اشتراک‌ها و ابزارهای مدیریت فروشگاه.</p></div>' +
      '<div class="stats-grid">' +
      statCard('package', 'v1', orders.length, 'سفارش‌های ثبت‌شده') +
      statCard('wallet', 'v2', null, 'گردش مالی کل', ui.money(monthRevenue)) +
      statCard('clock', 'v3', subs.filter(function (s) { return s.status === 'active'; }).length, 'اشتراک‌های فعال') +
      statCard('message', 'v4', openTickets, 'تیکت باز') +
      '</div>' +
      '<div class="panel"><h3>' + ui.icon('alert', 17) + ' هشدار انقضای اشتراک‌ها (۷ روز آینده)</h3>' +
      (alerts.length ? alerts.map(function (s) {
        return '<div class="alert-row ' + (s.left < 0 ? 'danger' : '') + '">' + ui.icon(s.left < 0 ? 'alert' : 'clock', 17) +
          '<span>' + ui.esc(s.product.name) + ' — ' + (s.left < 0 ? 'منقضی شده' : ui.leftLabel(s.left)) + '</span>' +
          '<b>' + ui.fmtPhone(auth.user().phone) + '</b></div>';
      }).join('') : '<p class="form-note">' + ui.icon('check', 14) + ' هیچ اشتراکی در ۷ روز آینده منقضی نمی‌شود.</p>') +
      '<div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:12px">' +
      '<button class="btn btn-outline btn-sm" data-action="admin-telegram">' + ui.icon('telegram', 16) + 'ارسال گزارش به تلگرام</button>' +
      '<button class="btn btn-outline btn-sm" data-action="admin-sms">' + ui.icon('bell', 16) + 'یادآوری تمدید با پیامک</button>' +
      '</div></div>' +
      '<div class="panel"><h3>' + ui.icon('package', 17) + ' سفارش‌های اخیر</h3>' + ordersMiniList(orders.slice(0, 6)) + '</div>' +
      '<div class="panel"><h3>' + ui.icon('chart', 17) + ' فروش ماهانه</h3>' +
      art.chart([18, 24, 21, 30, 27, 34], ['مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']) + '</div>' +
      '</div>';
    art.hydrate(main);
  }

  /* =========================================================
     وبلاگ
     ========================================================= */
  function viewBlog(main) {
    main.innerHTML =
      '<div class="container">' +
      '<div class="page-hero"><h1>وبلاگ هلال</h1><p>راهنمای خرید، ترفندها و آموزش‌های دنیای اشتراک‌ها و سرویس‌های دیجیتال — هر هفته یک مقاله تازه.</p></div>' +
      '<div class="blog-grid section-tight">' + DB.posts.map(postCard).join('') + '</div>' +
      '</div>';
    art.hydrate(main);
  }

  function viewPost(main) {
    var post = DBX.post(route.params[0]);
    if (!post) return view404(main);
    var related = DB.posts.filter(function (p) { return p.id !== post.id; }).slice(0, 3);
    main.innerHTML =
      '<div class="container"><div class="article">' +
      '<div class="breadcrumb"><a href="#/">خانه</a><span class="sep">/</span><a href="#/blog">وبلاگ</a><span class="sep">/</span><span>' + ui.esc(post.cat) + '</span></div>' +
      '<h1>' + ui.esc(post.title) + '</h1>' +
      '<div class="post-meta"><span>' + ui.icon('calendar', 13) + post.date + '</span><span>' + ui.icon('clock', 13) + ui.fa(post.read) + ' دقیقه مطالعه</span><span>' + ui.icon('grid', 13) + ui.esc(post.cat) + '</span></div>' +
      '<div class="article-cover"><canvas data-cover="post" data-id="' + post.id + '"></canvas></div>' +
      '<div class="article-body">' + post.body.map(function (para) { return '<p>' + ui.esc(para) + '</p>'; }).join('') + '</div>' +
      '<div class="share-row"><span>اشتراک‌گذاری:</span>' +
      '<button class="share-btn" data-action="copy" data-copy="' + ui.esc(location.origin + location.pathname + '#/post/' + post.id) + '" aria-label="کپی لینک مقاله" title="کپی لینک">' + ui.icon('copy', 17) + '</button>' +
      '<button class="share-btn" data-action="copy" data-copy="' + ui.esc(location.origin + location.pathname + '#/post/' + post.id) + '" aria-label="اشتراک‌گذاری در تلگرام" title="کپی لینک برای تلگرام">' + ui.icon('telegram', 18) + '</button>' +
      '<button class="share-btn" data-action="copy" data-copy="' + ui.esc(location.origin + location.pathname + '#/post/' + post.id) + '" aria-label="اشتراک‌گذاری در واتس‌اپ" title="کپی لینک برای واتس‌اپ">' + ui.icon('whatsapp', 18) + '</button>' +
      '</div></div>' +
      '<div class="related section"><div class="section-head"><div><h2 class="section-title">مطالب مرتبط</h2></div></div>' +
      '<div class="blog-grid">' + related.map(postCard).join('') + '</div></div>' +
      '</div>';
    art.hydrate(main);
  }

  /* =========================================================
     صفحات ایستا و ۴۰۴
     ========================================================= */
  function viewAbout(main) {
    var values = [
      { ic: 'shield', t: 'ضمانت واقعی، نه شعاری', s: 'جایگزینی حساب یا کد در طول دوره، بدون چانه‌زنی؛ اگر مشکلی پیش بیاید مشکل ماست.' },
      { ic: 'zap', t: 'سرعت تحویل', s: 'بیش از ۹۰ درصد سفارش‌ها طی ۱۵ دقیقه تحویل داده می‌شوند؛ سیستم تحویل خودکار و پشتیبانی انسانی.' },
      { ic: 'wallet', t: 'قیمت شفاف', s: 'قیمت‌ها ریالی و نهایی است؛ هیچ هزینه پنهانی در وسط کار اضافه نمی‌شود.' },
      { ic: 'headset', t: 'پشتیبانی ۲۴/۷', s: 'تیکت، واتس‌اپ و تلگرام؛ میانگین زمان پاسخ زیر ۱۰ دقیقه در ساعات کاری.' }
    ].map(function (v) {
      return '<div class="value-item"><div class="trust-ic">' + ui.icon(v.ic, 21) + '</div><div><b>' + v.t + '</b><p>' + v.s + '</p></div></div>';
    }).join('');
    var team = DB.team.map(function (m) {
      return '<div class="team-card">' + art.avatar(m.name, m.seed, 64) + '<b>' + ui.esc(m.name) + '</b><span>' + ui.esc(m.role) + '</span></div>';
    }).join('');
    main.innerHTML =
      '<div class="container">' +
      '<div class="page-hero"><h1>درباره هلال</h1><p>هلال از سال ۱۴۰۲ با یک هدف ساده شروع شد: خرید سرویس‌های خارجی برای کاربران ایرانی، به‌سادگی و اطمینان خرید از یک فروشگاه داخلی.</p></div>' +
      '<div class="panel section-tight"><p style="font-size:14px;line-height:2.2;color:var(--text-2)">ما گروهی از مهندسین و علاقه‌مندان فناوری هستیم که تجربه چندساله کار با سرویس‌های بین‌المللی را در قالب یک فروشگاه منظم جمع کرده‌ایم. همه محصولات هلال از کانال‌های معتبر تأمین می‌شوند، پیش از عرضه تست می‌گردند و با ضمانت واقعی فروخته می‌شوند. بیش از ۱۲ هزار سفارش موفق و نرخ رضایت ۹۸ درصد، نتیجه همین وسواس است. در هلال هیچ محصولی را نمی‌فروشیم که خودمان حاضر نباشیم از آن استفاده کنیم.</p></div>' +
      '<section class="section-tight"><div class="section-head"><div><h2 class="section-title">ارزش‌های ما</h2></div></div><div class="about-grid">' + values + '</div></section>' +
      '<section class="section-tight"><div class="section-head"><div><h2 class="section-title">تیم هلال</h2><div class="section-sub">آدم‌هایی که پشت پشتیبانی واقعی نشسته‌اند</div></div></div>' +
      '<div class="team-grid">' + team + '</div></section>' +
      '<section class="section"><div class="trust-row">' +
      '<div class="trust-item"><div class="trust-ic">' + ui.icon('checkCircle', 20) + '</div><div><b>+۱۲٬۴۰۰ سفارش موفق</b><span>از سال ۱۴۰۲ تا امروز</span></div></div>' +
      '<div class="trust-item"><div class="trust-ic">' + ui.icon('star', 20) + '</div><div><b>۴٫۸ از ۵ امتیاز</b><span>میانگین رضایت خریداران</span></div></div>' +
      '<div class="trust-item"><div class="trust-ic">' + ui.icon('zap', 20) + '</div><div><b>۱۵ دقیقه تحویل</b><span>میانگین زمان تحویل</span></div></div>' +
      '<div class="trust-item"><div class="trust-ic">' + ui.icon('refresh', 20) + '</div><div><b>۹۸٪ جایگزینی موفق</b><span>در صورت هر اختلال</span></div></div>' +
      '</div></section></div>';
  }

  function viewContact(main) {
    main.innerHTML =
      '<div class="container">' +
      '<div class="page-hero"><h1>تماس با ما</h1><p>هر ساعت از شبانه‌روز از هر کانالی که راحت‌ترید؛ پاسخ می‌دهیم.</p></div>' +
      '<div class="contact-grid section-tight">' +
      '<div class="contact-card"><div class="trust-ic">' + ui.icon('headset', 21) + '</div><div><b>پشتیبانی تلفنی</b><a href="tel:+982191001234" dir="ltr">۰۲۱-۹۱۰۰۱۲۳۴</a><p style="text-align:end">هر روز ۹ صبح تا ۱۲ شب</p></div></div>' +
      '<div class="contact-card"><div class="trust-ic">' + ui.icon('whatsapp', 21) + '</div><div><b>واتس‌اپ و تلگرام</b><a href="#/contact" data-action="copy" data-copy="09121234567" dir="ltr">۰۹۱۲ ۱۲۳ ۴۵۶۷</a><p style="text-align:end">پاسخ معمولا زیر ۱۰ دقیقه</p></div></div>' +
      '<div class="contact-card"><div class="trust-ic">' + ui.icon('mail', 21) + '</div><div><b>ایمیل</b><a href="mailto:support@hlar.example" dir="ltr">support@hlar.example</a><p style="text-align:end">پاسخ حداکثر یک روز کاری</p></div></div>' +
      '<div class="contact-card"><div class="trust-ic">' + ui.icon('location', 21) + '</div><div><b>آدرس دفتر</b><p style="text-align:end;direction:rtl">تهران، خیابان ولیعصر، مجتمع فناوری، طبقه ۵</p></div></div>' +
      '</div>' +
      '<div class="contact-grid" style="margin-top:14px">' +
      '<div class="panel" style="margin:0"><h3>' + ui.icon('send', 17) + ' فرم تماس</h3>' +
      '<form data-form="contact">' +
      '<div class="field"><label class="label" for="ctName">نام شما</label><input class="input" id="ctName" required placeholder="نام و نام خانوادگی"></div>' +
      '<div class="field"><label class="label" for="ctEmail">ایمیل</label><input class="input" id="ctEmail" type="email" required placeholder="you@example.com"></div>' +
      '<div class="field"><label class="label" for="ctMsg">پیام شما</label><textarea class="input" id="ctMsg" required placeholder="متن پیام…"></textarea></div>' +
      '<button class="btn btn-primary" type="submit">' + ui.icon('send', 16) + 'ارسال پیام</button>' +
      '</form></div>' +
      '<div class="map-art">' + mapSVG() + '</div>' +
      '</div></div>';
    bindForms(main);
  }

  function mapSVG() {
    return '<svg viewBox="0 0 400 240" role="img" aria-label="نقشه موقعیت دفتر هلال">' +
      '<rect width="400" height="240" fill="#E8ECF7"/>' +
      '<path d="M0 60 L400 40" stroke="#D3DAEE" stroke-width="10"/><path d="M0 130 L400 110" stroke="#D3DAEE" stroke-width="14"/>' +
      '<path d="M0 200 L400 190" stroke="#D3DAEE" stroke-width="8"/><path d="M80 0 L100 240" stroke="#D3DAEE" stroke-width="9"/>' +
      '<path d="M220 0 L240 240" stroke="#D3DAEE" stroke-width="12"/><path d="M320 0 L340 240" stroke="#D3DAEE" stroke-width="7"/>' +
      '<rect x="120" y="70" width="60" height="36" rx="6" fill="#C7D0E8"/><rect x="260" y="130" width="52" height="40" rx="6" fill="#C7D0E8"/>' +
      '<rect x="130" y="140" width="46" height="34" rx="6" fill="#C7D0E8"/>' +
      '<circle cx="212" cy="112" r="26" fill="#7C3AED" opacity="0.16"/><circle cx="212" cy="112" r="14" fill="#7C3AED" opacity="0.3"/>' +
      '<path d="M212 92c-7 0-12.5 5.5-12.5 12.5 0 9 12.5 19.5 12.5 19.5s12.5-10.5 12.5-19.5c0-7-5.5-12.5-12.5-12.5z" fill="#7C3AED"/>' +
      '<circle cx="212" cy="105" r="4.5" fill="#fff"/></svg>';
  }

  function viewFaq(main) {
    var acc = DB.faqs.map(function (f) {
      return '<details class="acc-item"><summary class="acc-head">' + ui.esc(f.q) + ui.icon('chevronDown', 18) + '</summary><div class="acc-body">' + ui.esc(f.a) + '</div></details>';
    }).join('');
    main.innerHTML =
      '<div class="container">' +
      '<div class="page-hero"><h1>سوالات متداول</h1><p>هر چیزی که درباره خرید، تحویل و ضمانت می‌پرسند — بدون پیچ‌وتواب.</p></div>' +
      '<div class="panel section-tight" style="padding:6px 18px">' + acc + '</div>' +
      '<div class="faq-cta"><b>' + ui.icon('message', 18) + ' جواب سوالتان را پیدا نکردید؟</b>' +
      '<p style="font-size:13px;color:var(--muted)">تیم پشتیبانی ۲۴ ساعته آماده پاسخ‌گویی است؛ یا تیکت ثبت کنید یا در واتس‌اپ پیام بدهید.</p>' +
      '<div style="display:flex;gap:9px;justify-content:center;flex-wrap:wrap">' +
      '<a class="btn btn-primary btn-sm" href="#/dashboard/tickets">' + ui.icon('ticket', 16) + 'ثبت تیکت</a>' +
      '<a class="btn btn-outline btn-sm" href="#/contact">' + ui.icon('headset', 16) + 'راه‌های تماس</a>' +
      '</div></div></div>';
  }

  function view404(main) {
    main.innerHTML =
      '<div class="container"><div class="err-wrap">' +
      art.notFound() +
      '<h1>این صفحه پیدا نشد</h1>' +
      '<p>آدرس وارد شده وجود ندارد یا جابه‌جا شده است. از دکمه‌های زیر استفاده کنید یا از منو مسیر خود را پیدا کنید.</p>' +
      '<div class="err-actions">' +
      '<a class="btn btn-primary" href="#/">' + ui.icon('home', 17) + 'بازگشت به خانه</a>' +
      '<a class="btn btn-outline" href="#/shop">' + ui.icon('grid', 17) + 'فروشگاه</a>' +
      '</div></div></div>';
  }

  /* =========================================================
     جستجوی سراسری
     ========================================================= */
  function openSearch() {
    ui.modal(
      '<div class="search-modal"><div class="search-input-wrap">' + ui.icon('search', 19) + '</div>' +
      '<input class="input" id="globalSearch" placeholder="جستجو در محصولات و مقالات… مثلا نتفلیکس یا گیم پس" style="padding-inline-start:44px;margin-top:-34px" aria-label="جستجوی سراسری">' +
      '<div class="search-results" id="searchResults"></div></div>', { cls: '' });
    var input = $('#globalSearch');
    setTimeout(function () { input.focus(); }, 60);
    input.addEventListener('input', ui.debounce(function () {
      var res = DBX.search(input.value);
      var box = $('#searchResults');
      if (!input.value.trim()) { box.innerHTML = ''; return; }
      var html = '';
      if (res.products.length) {
        html += '<div class="sr-group-title">محصولات (' + ui.fa(res.products.length) + ')</div>' + res.products.slice(0, 6).map(function (p) {
          return '<a class="sr-item" href="#/product/' + p.id + '" data-action="sr-go"><span class="sr-thumb">' + art.thumb(p, 100, 80) + '</span>' +
            '<span><span class="sr-name">' + ui.esc(p.name) + '</span><br><span class="sr-sub">' + ui.esc(p.platform) + ' · ' + DBX.catName(p.cat) + '</span></span>' +
            '<span class="sr-price">از ' + ui.money(minPricePlan(p).price, false) + '</span></a>';
        }).join('');
      }
      if (res.posts.length) {
        html += '<div class="sr-group-title">مقالات (' + ui.fa(res.posts.length) + ')</div>' + res.posts.slice(0, 4).map(function (post) {
          return '<a class="sr-item" href="#/post/' + post.id + '" data-action="sr-go">' +
            '<span class="sr-thumb">' + ui.icon('blog', 20) + '</span>' +
            '<span><span class="sr-name">' + ui.esc(post.title) + '</span><br><span class="sr-sub">' + ui.esc(post.cat) + ' · ' + post.date + '</span></span></a>';
        }).join('');
      }
      box.innerHTML = html || ui.empty('search', 'نتیجه‌ای پیدا نشد', 'عبارت دیگری را امتحان کنید.');
    }, 180));
    $('#searchResults').addEventListener('click', function (e) {
      if (e.target.closest('a')) ui.closeModal();
    });
  }

  /* =========================================================
     هدر، تم و نصب PWA
     ========================================================= */
  function syncHeader() {
    var chip = document.getElementById('authArea');
    if (!chip) return;
    if (auth.isLoggedIn()) {
      var u = auth.user();
      chip.innerHTML = '<a href="#/dashboard" class="user-chip" title="پنل کاربری">' + art.avatar(u.name, null, 30) +
        '<span class="user-chip-name desktop-only">' + ui.esc(u.name.split(' ')[0]) + '</span></a>';
    } else {
      chip.innerHTML = '<a href="#/auth" class="btn btn-primary btn-sm">' + ui.icon('user', 16) + '<span class="desktop-only-inline">ورود / ثبت‌نام</span></a>';
    }
  }

  function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-theme') || 'light';
    var next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('hlar_theme', next); } catch (e) { /* — */ }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#141e1b' : '#19352e');
    ui.toast(next === 'dark' ? 'حالت تاریک فعال شد.' : 'حالت روشن فعال شد.', 'info');
  }

  function initInstallPrompt() {
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      $all('.btn-install').forEach(function (b) { b.style.display = 'inline-flex'; });
      var banner = document.getElementById('installBanner');
      if (banner) banner.style.display = 'block';
    });
    window.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      $all('.btn-install').forEach(function (b) { b.style.display = 'none'; });
      ui.toast('اپلیکیشن هلال نصب شد.', 'success');
    });
  }

  function tryInstall() {
    if (!deferredPrompt) {
      ui.toast('نصب در این مرورگر پشتیبانی نمی‌شود؛ از منوی مرورگر گزینه «Add to Home Screen» را انتخاب کنید.', 'warn');
      return;
    }
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function (choice) {
      if (choice && choice.outcome === 'accepted') ui.toast('در حال نصب اپلیکیشن…', 'info');
      deferredPrompt = null;
    });
  }

  /* =========================================================
     کنترلر رویدادها (delegation)
     ========================================================= */
  function onAction(action, el, e) {
    switch (action) {
      case 'open-cart': cart.openDrawer(); break;
      case 'open-menu':
        cart.closeAllDrawers();
        document.getElementById('mobileNav').classList.add('open');
        document.getElementById('drawerBackdrop').classList.add('show');
        document.body.classList.add('no-scroll');
        break;
      case 'close-drawers': cart.closeAllDrawers(); break;
      case 'toggle-theme': toggleTheme(); break;
      case 'open-search': openSearch(); break;
      case 'install': tryInstall(); break;
      case 'close-modal': ui.closeModal(); break;
      case 'sr-go': ui.closeModal(); break;

      case 'add-cart': {
        var res1 = cart.add(el.getAttribute('data-id'), parseInt(el.getAttribute('data-m'), 10) || 1, 1);
        ui.toast(res1.msg, res1.ok ? 'success' : 'error');
        break;
      }
      case 'add-cart-main': {
        var p1 = DBX.product(route.params[0]);
        var res2 = cart.add(p1.id, pdState.planM, 1);
        ui.toast(res2.msg, res2.ok ? 'success' : 'error');
        if (res2.ok) cart.openDrawer();
        break;
      }
      case 'buy-now': {
        var p2 = DBX.product(route.params[0]);
        var res3 = cart.add(p2.id, pdState.planM, 1);
        if (res3.ok) { ui.toast('محصول اضافه شد؛ به صفحه پرداخت می‌رویم.', 'info'); location.hash = '#/checkout'; }
        else ui.toast(res3.msg, 'error');
        break;
      }
      case 'plan-select': {
        pdState.planM = parseInt(el.getAttribute('data-m'), 10);
        var pps = DBX.product(route.params[0]);
        if (pps) updatePriceBox(pps);
        break;
      }
      case 'pd-view': {
        pdState.mainIdx = parseInt(el.getAttribute('data-idx'), 10);
        renderPdMain(DBX.product(route.params[0]));
        break;
      }
      case 'tab': {
        var name = el.getAttribute('data-tab');
        $all('.tab-btn').forEach(function (b) { b.classList.toggle('active', b === el); });
        $all('.tab-panel').forEach(function (pn) { pn.classList.toggle('active', pn.getAttribute('data-panel') === name); });
        break;
      }
      case 'star': {
        var v = parseInt(el.getAttribute('data-v'), 10);
        var wrap = document.getElementById('starInput');
        wrap.setAttribute('data-value', v);
        $all('button', wrap).forEach(function (b, i) { b.classList.toggle('on', i < v); });
        break;
      }

      case 'cart-inc': case 'cart-dec': case 'cart-del': {
        var row = el.closest('.cart-item');
        var key = row.getAttribute('data-key');
        var it = null;
        cart.items().forEach(function (x) { if (x.key === key) it = x; });
        if (action === 'cart-inc') cart.setQty(key, it.qty + 1);
        else if (action === 'cart-dec') {
          if (it.qty <= 1) { cart.remove(key); ui.toast('محصول از سبد حذف شد.', 'info'); }
          else cart.setQty(key, it.qty - 1);
        } else { cart.remove(key); ui.toast('محصول از سبد حذف شد.', 'info'); }
        if (route.name === 'cart') render(); else cart.renderDrawer();
        break;
      }
      case 'clear-cart':
        ui.confirmBox('همه اقلام سبد خرید حذف شوند؟', function () {
          cart.clear(); render();
          ui.toast('سبد خرید خالی شد.', 'info');
        }, { danger: true, yes: 'بله، خالی کن' });
        break;
      case 'apply-coupon': {
        var inp = document.getElementById('couponInput');
        var res4 = cart.applyCoupon(inp.value);
        ui.toast(res4.msg, res4.ok ? 'success' : 'error');
        if (res4.ok) render();
        break;
      }
      case 'remove-coupon':
        cart.removeCoupon();
        ui.toast('کد تخفیف حذف شد.', 'info');
        render();
        break;
      case 'pay': doPay(el); break;
      case 'copy': {
        var txt = el.getAttribute('data-copy') || '';
        if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(function () { /* — */ });
        ui.toast('کپی شد: ' + txt, 'success');
        break;
      }

      case 'send-otp': break;
      case 'verify-otp': break; /* در viewOtpStep بایند می‌شود */
      case 'otp-back': authStep = 1; render(); break;
      case 'resend-otp': {
        var pend = auth.pendingOTP();
        if (pend) {
          auth.requestOTP(pend.phone);
          ui.toast('کد دوباره ارسال شد (نمایشی): ۱۲۳۴', 'info');
          startOtpTimer();
        }
        break;
      }
      case 'logout':
        ui.confirmBox('از حساب خود خارج می‌شوید؟', function () {
          auth.logout();
          ui.toast('با موفقیت خارج شدید.', 'info');
          location.hash = '#/';
          render();
        });
        break;

      case 'renew-open': openRenew(el.getAttribute('data-id')); break;
      case 'renew-confirm': {
        var rid = el.getAttribute('data-id');
        var rm = parseInt(el.getAttribute('data-m'), 10);
        var rp = parseInt(el.getAttribute('data-price'), 10);
        var sub = auth.subs().filter(function (s) { return s.id === rid; })[0];
        var price = sub ? sub.product.plans.filter(function (pl) { return pl.m === rm; })[0].price : rp;
        var res5 = auth.renew(rid, rm, price);
        ui.closeModal();
        ui.toast(res5.msg, res5.ok ? 'success' : 'error');
        if (res5.ok) render();
        break;
      }
      case 'topup': {
        var res6 = auth.topUp(parseInt(el.getAttribute('data-amount'), 10));
        ui.toast(res6.msg, res6.ok ? 'success' : 'error');
        if (res6.ok) render();
        break;
      }
      case 'reset-demo':
        ui.confirmBox('همه اطلاعات محلی پاک شوند و صفحه دوباره بارگذاری شود؟', function () { auth.resetDemo(); }, { danger: true, yes: 'بله، پاک شود' });
        break;

      case 'admin-telegram': {
        el.disabled = true;
        el.innerHTML = '<span class="spinner">' + ui.icon('spinner', 15) + '</span> در حال ارسال…';
        setTimeout(function () {
          el.disabled = false;
          el.innerHTML = ui.icon('telegram', 16) + 'ارسال گزارش به تلگرام';
          ui.toast('گزارش فروش امروز به کانال تلگرام ارسال شد (نمایشی).', 'success');
        }, 1100);
        break;
      }
      case 'admin-sms':
        ui.toast('پیامک یادآوری تمدید برای مشتریان در حال انقضا ارسال شد (نمایشی).', 'success');
        break;

      case 'open-filters':
        document.getElementById('filtersPanel').classList.add('open');
        document.body.classList.add('no-scroll');
        break;
      case 'close-filters':
        var fp = document.getElementById('filtersPanel');
        if (fp) fp.classList.remove('open');
        document.body.classList.remove('no-scroll');
        break;
      case 'quick-price':
        shopState.priceMin = parseInt(el.getAttribute('data-min'), 10);
        shopState.priceMax = parseInt(el.getAttribute('data-max'), 10);
        shopState.page = 1;
        render();
        break;
      case 'page-go': {
        var pg = parseInt(el.getAttribute('data-p'), 10);
        if (pg >= 1) { shopState.page = pg; renderShopResults(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
        break;
      }
      case 'remove-filter': removeFilter(el.getAttribute('data-k'), el.getAttribute('data-v')); break;
      case 'clear-filters': clearFilters(); break;
      default: break;
    }
  }

  /* =========================================================
     راه‌اندازی
     ========================================================= */
  function init() {
    /* تم */
    var saved = null;
    try { saved = localStorage.getItem('hlar_theme'); } catch (e) { /* — */ }
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));

    cart.initDrawer();
    initInstallPrompt();

    /* رویدادهای کلیک سراسری */
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-action]');
      if (!el) return;
      var act = el.getAttribute('data-action');
      if (act === 'verify-otp' || act === 'send-otp') return; /* بایند اختصاصی دارند */
      onAction(act, el, e);
    });

    /* فرم‌های سراسری (checkout) */
    document.addEventListener('submit', function (e) {
      var f = e.target;
      if (f.getAttribute && f.getAttribute('data-form') === 'checkout') {
        e.preventDefault();
        var btn = $('[data-action="pay"]');
        if (btn) doPay(btn);
      }
    });

    /* سال شمسی فوتر */
    var yearEl = document.getElementById('footerYear');
    if (yearEl) yearEl.textContent = ui.fa(ui.toJalali(new Date()).jy);

    /* روتر */
    window.addEventListener('hashchange', render);
    render();

    /* هشدار آفلاین */
    window.addEventListener('offline', function () {
      ui.toast('اتصال اینترنت قطع شد؛ هلال در حالت آفلاین در دسترس است.', 'info');
    });
    window.addEventListener('online', function () {
      ui.toast('اتصال برقرار شد.', 'info');
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  return { render: render, onAction: onAction, route: function () { return route; } };
})();

