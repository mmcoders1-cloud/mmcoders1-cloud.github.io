/* ==========================================================================
   Royal AutoLand — shared app shell
   Header / footer / cart / assistant / reveal / counters
   ========================================================================== */
(function () {
  "use strict";

  var D = window.RAL_DATA || {};
  var RAL = (window.RAL = window.RAL || {});

  /* ---------------- 1. Utilities ---------------- */
  var FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function toFa(value) {
    return String(value).replace(/\d/g, function (d) { return FA_DIGITS[+d]; });
  }

  function group(value) {
    var s = String(Math.round(value));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
  }

  function fmt(value) { return toFa(group(value)); }

  function money(value) { return fmt(value) + " تومان"; }

  function shortMoney(value) {
    var units = [
      { v: 1e9, label: "میلیارد" },
      { v: 1e6, label: "میلیون" },
      { v: 1e3, label: "هزار" }
    ];
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      if (value >= u.v) {
        var n = value / u.v;
        var txt = n >= 100 ? String(Math.round(n)) : n.toFixed(n % 1 === 0 ? 0 : 1);
        return toFa(txt.replace(".", "٫")) + " " + u.label + " تومان";
      }
    }
    return money(value);
  }

  function pct(value) {
    var n = Math.abs(value);
    var txt = n % 1 === 0 ? String(n) : n.toFixed(1);
    return toFa(txt.replace(".", "٫")) + "٪";
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function icon(name, cls) {
    return '<svg class="ico ' + (cls || "") + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  function thumb(url, width) {
    if (!url) return "";
    return window.RAL_PHOTO_THUMB ? window.RAL_PHOTO_THUMB(url, width) : url;
  }

  /* Brand mark is inlined (not an <img>) so it can never fail to load or be
     shown from a stale cache. Solid fills only — no gradient references. */
  function brandMark() {
    return (
      '<svg class="brand-mark" viewBox="0 0 64 64" width="42" height="42" aria-hidden="true" focusable="false">' +
        '<rect x="1.5" y="1.5" width="61" height="61" rx="17" fill="#0b0c0f"/>' +
        '<rect x="1.5" y="1.5" width="61" height="61" rx="17" fill="none" stroke="#d9b877" stroke-opacity=".55" stroke-width="1.3"/>' +
        '<path fill="#e6c98e" fill-rule="evenodd" d="M32 12 50 50h-8.2l-3.1-7.6H25.3L22.2 50H14Zm0 9.6-3.9 15.6h7.8Z"/>' +
        '<path d="M32 7.2l2.1 2.4M32 7.2l-2.1 2.4" stroke="#e6c98e" stroke-width="1.6" stroke-linecap="round"/>' +
      "</svg>"
    );
  }

  RAL.$ = $;
  RAL.$$ = $$;
  RAL.toFa = toFa;
  RAL.fmt = fmt;
  RAL.money = money;
  RAL.shortMoney = shortMoney;
  RAL.pct = pct;
  RAL.esc = esc;
  RAL.icon = icon;
  RAL.thumb = thumb;

  /* ---------------- 2. Storage ---------------- */
  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    },
    remove: function (key) {
      try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
    }
  };
  RAL.store = store;

  /* ---------------- 3. Icons sprite ---------------- */
  var ICONS = {
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 8H6"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
    star: '<path d="M12 3.2l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.2 6.6 20l1-6.1L3.2 9.7l6.1-.9z" fill="currentColor" stroke="none"/>',
    check: '<path d="M5 12.5l4.4 4.4L19 7.5"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    arrow: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
    "arrow-up-right": '<path d="M7 17L17 7M9 7h8v8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l.9 13h9.2l.9-13M10 11v5.5M14 11v5.5"/>',
    phone: '<path d="M6.5 3.5l3 3-1.6 2.7c1.2 2.6 3.2 4.6 5.8 5.8l2.7-1.6 3 3-2 2.2c-1 1.1-2.6 1.4-4.1.9C8.2 17.4 5 13.7 3.6 8.7c-.5-1.5-.2-3.1.9-4.1z"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.4l3.4 2"/>',
    user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M7.5 15.5l3.5-4.5 3 3L20 7"/>',
    lock: '<rect x="4.5" y="10" width="15" height="10.5" rx="2.5"/><path d="M8 10V7.2a4 4 0 0 1 8 0V10"/>',
    shield: '<path d="M12 3l7.5 3v6.2c0 4.7-3.2 8.2-7.5 9.8-4.3-1.6-7.5-5.1-7.5-9.8V6z"/>',
    play: '<path d="M8.5 5.5l10 6.5-10 6.5z" fill="currentColor" stroke="none"/>',
    sparkle: '<path d="M12 3.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5L4.5 11l5.5-2z"/>',
    cog: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    brake: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/>',
    wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6M5.6 5.6l4.2 4.2M14.2 14.2l4.2 4.2M18.4 5.6l-4.2 4.2M9.8 14.2l-4.2 4.2"/>',
    droplet: '<path d="M12 3.2c3.2 3.9 6 6.8 6 9.8a6 6 0 0 1-12 0c0-3 2.8-5.9 6-9.8z"/>',
    light: '<path d="M4 8.5h8.5a4.5 4.5 0 0 1 0 9H4z"/><path d="M16 6.5l2.5-1.5M17.5 11h3M17 15l2.5 1.5"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    steering: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.6"/><path d="M3.2 10.5h6M14.8 10.5h6M12 14.6v6.4"/>',
    gauge: '<path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="M12 13l4-4"/><circle cx="12" cy="13.5" r="1.5"/>',
    battery: '<rect x="2.5" y="7.5" width="17" height="9" rx="2.5"/><path d="M21.5 11v2"/><path d="M6.5 10.5v3M9.5 10.5v3"/>',
    speaker: '<rect x="3" y="9" width="4.5" height="6" rx="1"/><path d="M7.5 15l6 4V5l-6 4"/><path d="M17 8.5a4.5 4.5 0 0 1 0 7"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2.5"/><path d="M9.5 9.5h5v5h-5z"/><path d="M9 2.5v3.5M15 2.5v3.5M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
    file: '<path d="M6 2.5h8l4.5 4.5v14.5H6z"/><path d="M14 2.5V7h4.5M9 12h6M9 16h6"/>',
    share: '<circle cx="18" cy="5.5" r="2.7"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="18.5" r="2.7"/><path d="M8.4 10.7l7.2-4M8.4 13.3l7.2 4"/>',
    compare: '<rect x="3" y="4" width="7.5" height="16" rx="2"/><rect x="13.5" y="4" width="7.5" height="16" rx="2"/>',
    bolt: '<path d="M13 2.5L4.5 13.5H11l-1 8 8.5-11H12z"/>',
    headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13.5" width="4" height="6" rx="1.5"/><rect x="17.5" y="13.5" width="4" height="6" rx="1.5"/><path d="M20 19.5c0 1.5-1.5 2.5-4 2.5"/>',
    send: '<path d="M3.5 11.5L20.5 4l-7 17-2.5-7.2z"/><path d="M11 13.8l9.5-9.8"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1" fill="currentColor" stroke="none"/>',
    telegram: '<path d="M21 4.5L2.8 11.4l5.4 2 1.9 5.6 3-3.7 4.6 3.3z"/><path d="M8.2 13.4l8-6.2"/>',
    whatsapp: '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.5-4.2a8.5 8.5 0 1 1 15.5-4.8z"/><path d="M8.6 8.7c0 3 2.4 5.4 5.4 5.4.6 0 1.1-.5 1.1-1.1l-1.6-.9-.8.8c-1.2-.3-2.1-1.2-2.4-2.4l.8-.8-.9-1.6c-.6 0-1.6.5-1.6 1.1z"/>',
    linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M7.5 10v7M7.5 7.2v.1M11.5 17v-4a2.5 2.5 0 0 1 5 0v4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/>',
    award: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M3.5 10h17M8 2.5v4M16 2.5v4"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
    download: '<path d="M12 3v12M7 10.5l5 5 5-5M4 20.5h16"/>',
    "credit-card": '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6 15h3"/>',
    truck: '<path d="M2.5 6.5h11v10h-11z"/><path d="M13.5 10h4l3 3v3.5h-7z"/><circle cx="7" cy="18.5" r="1.8"/><circle cx="17" cy="18.5" r="1.8"/>',
    home: '<path d="M3.5 10.5L12 3.5l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-6h4v6"/>',
    "map": '<path d="M9 3L3.5 5.5v15L9 18l6 3 5.5-2.5v-15L15 6z"/><path d="M9 3v15M15 6v15"/>',
    "grid": '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>'
  };

  function injectSprite() {
    if (document.getElementById("ral-sprite")) return;
    var parts = Object.keys(ICONS).map(function (key) {
      return '<symbol id="i-' + key + '" viewBox="0 0 24 24">' + ICONS[key] + "</symbol>";
    });
    var svg = document.createElement("div");
    svg.innerHTML = '<svg id="ral-sprite" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">' + parts.join("") + "</svg>";
    document.body.insertBefore(svg.firstChild, document.body.firstChild);
  }

  /* ---------------- 4. Toast ---------------- */
  function toast(message, type) {
    var wrap = $(".toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "toast-wrap";
      wrap.setAttribute("aria-live", "polite");
      wrap.setAttribute("aria-atomic", "false");
      document.body.appendChild(wrap);
    }
    var el = document.createElement("div");
    el.className = "toast" + (type === "error" ? " is-error" : "");
    el.innerHTML = icon(type === "error" ? "info" : "check") + "<span></span>";
    el.querySelector("span").textContent = message;
    wrap.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("is-in"); });
    setTimeout(function () {
      el.classList.remove("is-in");
      setTimeout(function () { el.remove(); }, 340);
    }, 3800);
  }
  RAL.toast = toast;

  /* ---------------- 5. Cart ---------------- */
  var CART_KEY = "ral_cart_v1";
  var cartRaw = store.get(CART_KEY, []);
  var cartSubs = [];

  function persistCart() { store.set(CART_KEY, cartRaw); }
  function emitCart() {
    persistCart();
    renderCartCount();
    renderCartDrawer();
    cartSubs.forEach(function (fn) { try { fn(); } catch (e) { /* noop */ } });
  }

  var cart = {
    items: function () {
      return cartRaw.map(function (line) {
        var product = (D.products || []).filter(function (p) { return p.id === line.id; })[0];
        return product ? { id: line.id, qty: line.qty, product: product } : null;
      }).filter(Boolean);
    },
    add: function (id, qty) {
      var found = cartRaw.filter(function (l) { return l.id === id; })[0];
      if (found) { found.qty += qty || 1; }
      else { cartRaw.push({ id: id, qty: qty || 1 }); }
      emitCart();
    },
    setQty: function (id, qty) {
      cartRaw = cartRaw.map(function (l) {
        if (l.id !== id) return l;
        return { id: l.id, qty: Math.max(1, qty) };
      });
      emitCart();
    },
    remove: function (id) {
      cartRaw = cartRaw.filter(function (l) { return l.id !== id; });
      emitCart();
    },
    clear: function () { cartRaw = []; emitCart(); },
    count: function () { return cartRaw.reduce(function (sum, l) { return sum + l.qty; }, 0); },
    subtotal: function () {
      return cart.items().reduce(function (sum, l) { return sum + l.product.price * l.qty; }, 0);
    },
    savings: function () {
      return cart.items().reduce(function (sum, l) {
        return sum + (l.product.old ? (l.product.old - l.product.price) * l.qty : 0);
      }, 0);
    },
    onChange: function (fn) { cartSubs.push(fn); }
  };
  RAL.cart = cart;

  function renderCartCount() {
    var count = cart.count();
    $$("[data-cart-count]").forEach(function (el) {
      el.textContent = toFa(count);
      el.classList.toggle("has-items", count > 0);
    });
  }

  /* ---------------- 6. Shell markup ---------------- */
  var NAV = [
    { page: "home", href: "index.html", label: "خانه" },
    { page: "services", href: "services.html", label: "مارکت‌پلیس خدمات" },
    { page: "cars", href: "cars.html", label: "فروش خودرو" },
    { page: "shop", href: "shop.html", label: "فروشگاه" },
    { page: "academy", href: "academy.html", label: "آکادمی" },
    { page: "dashboard", href: "dashboard.html", label: "داشبورد" },
    { page: "contact", href: "contact.html", label: "تماس" }
  ];

  function navLinks(className) {
    var current = document.body.getAttribute("data-page") || "";
    return NAV.map(function (item) {
      var active = item.page === current || (current === "car" && item.page === "cars");
      return '<a href="' + item.href + '" class="' + (className || "") + (active ? " is-active" : "") + '"' +
        (active ? ' aria-current="page"' : "") + ">" + item.label + "</a>";
    }).join("");
  }

  function renderHeader() {
    var host = document.getElementById("site-header");
    if (!host) return;
    host.innerHTML =
      '<header class="site-header" id="siteHeader">' +
        '<div class="header-inner">' +
          '<a class="brand" href="index.html" aria-label="رویال اتولند — صفحه اصلی">' +
            brandMark() +
            '<span class="brand-text"><strong>رویال اتولند</strong><small>Royal AutoLand</small></span>' +
          "</a>" +
          '<nav class="nav" aria-label="ناوبری اصلی">' + navLinks() + "</nav>" +
          '<div class="header-actions">' +
            '<a class="btn btn-ghost btn-sm" href="services.html#request">ثبت درخواست</a>' +
            '<button class="icon-btn cart-btn" type="button" data-cart-open aria-label="سبد خرید">' +
              icon("cart") + '<span class="cart-count" data-cart-count>۰</span>' +
            "</button>" +
            '<button class="icon-btn menu-btn" type="button" data-menu-open aria-label="باز کردن منو">' + icon("menu") + "</button>" +
          "</div>" +
        "</div>" +
      "</header>";
  }

  function renderFooter() {
    var host = document.getElementById("site-footer");
    if (!host) return;
    host.innerHTML =
      '<footer class="site-footer">' +
        '<div class="container">' +
          '<div class="footer-top">' +
            '<div class="footer-brand">' +
              '<a class="brand" href="index.html">' +
                brandMark() +
                '<span class="brand-text"><strong>رویال اتولند</strong><small>Royal AutoLand</small></span>' +
              "</a>" +
              "<p>اکوسیستم یکپارچه خودروهای لوکس؛ از مناقصه معکوس خدمات و قطعات اورجینال تا آکادمی تخصصی و پلتفرم خرید و فروش خودرو.</p>" +
              '<div class="footer-social">' +
                '<a href="tel:02191004455" aria-label="تماس تلفنی">' + icon("phone") + "</a>" +
                '<a href="mailto:hello@royalautoland.ir" aria-label="ارسال ایمیل">' + icon("mail") + "</a>" +
                '<a href="https://www.openstreetmap.org/?mlat=35.7442&amp;mlon=51.4094#map=16/35.7442/51.4094" target="_blank" rel="noopener" aria-label="موقعیت روی نقشه">' + icon("pin") + "</a>" +
              "</div>" +
            "</div>" +
            '<div class="footer-col">' +
              "<h4>دسترسی سریع</h4>" +
              '<ul><li><a href="index.html">خانه</a></li><li><a href="services.html">مارکت‌پلیس خدمات</a></li><li><a href="cars.html">فروش خودرو</a></li><li><a href="shop.html">فروشگاه قطعات</a></li><li><a href="academy.html">آکادمی</a></li></ul>' +
            "</div>" +
            '<div class="footer-col">' +
              "<h4>خدمات</h4>" +
              '<ul><li><a href="services.html#request">ثبت درخواست تعمیر</a></li><li><a href="cars.html">کارشناسی خودرو</a></li><li><a href="shop.html">خرید قطعات اورجینال</a></li><li><a href="academy.html">دوره‌های آموزشی</a></li><li><a href="contact.html">مشاوره خرید</a></li></ul>' +
            "</div>" +
            '<div class="footer-col footer-news">' +
              "<h4>خبرنامه رویال</h4>" +
              "<p>جدیدترین خودروهای موجود، تخفیف قطعات و دوره‌های تازه را اول از همه دریافت کنید.</p>" +
              '<form class="news-form" data-news-form novalidate>' +
                '<input class="input" type="email" name="email" placeholder="ایمیل شما" aria-label="ایمیل برای خبرنامه" required>' +
                '<button class="btn btn-gold" type="submit">عضویت</button>' +
              "</form>" +
              '<p class="form-note mt-16">' + icon("lock") + " شماره و ایمیل شما محفوظ می‌ماند.</p>" +
            "</div>" +
          "</div>" +
          '<div class="footer-bottom">' +
            '<span>© ۱۴۰۵ رویال اتولند — کلیه حقوق محفوظ است. این سایت یک نمونهٔ نمایشی است.</span>' +
            '<span>تصاویر از <a href="https://commons.wikimedia.org" target="_blank" rel="noopener" style="color:var(--gold)">ویکی‌مدیا کامانز</a> · مجوزهای آزاد</span>' +
            '<div class="footer-badges">' +
              "<span>" + icon("shield") + " پرداخت امن</span>" +
              "<span>" + icon("award") + " نماد اعتماد</span>" +
              "<span>" + icon("headset") + " پشتیبانی ۲۴/۷</span>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</footer>";
  }

  function buildDrawers() {
    var scrim = document.createElement("div");
    scrim.className = "scrim";
    scrim.setAttribute("data-close-drawers", "");
    scrim.setAttribute("aria-hidden", "true");
    document.body.appendChild(scrim);

    var menu = document.createElement("aside");
    menu.className = "mobile-drawer";
    menu.id = "menuDrawer";
    menu.setAttribute("aria-hidden", "true");
    menu.setAttribute("aria-label", "منوی موبایل");
    menu.innerHTML =
      '<div class="drawer-top">' +
        '<span class="brand-text"><strong>رویال اتولند</strong><small>Royal AutoLand</small></span>' +
        '<button class="icon-btn" type="button" data-close-drawers aria-label="بستن منو">' + icon("close") + "</button>" +
      "</div>" +
      "<nav>" + navLinks() + "</nav>" +
      '<div class="drawer-cta">' +
        '<a class="btn btn-gold btn-block" href="services.html#request">ثبت درخواست تعمیر</a>' +
        '<a class="btn btn-ghost btn-block" href="cars.html">مشاهده خودروهای موجود</a>' +
      "</div>";
    document.body.appendChild(menu);

    var drawer = document.createElement("aside");
    drawer.className = "drawer";
    drawer.id = "cartDrawer";
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("aria-label", "سبد خرید");
    drawer.innerHTML =
      '<div class="drawer-head">' +
        "<div><h3>سبد خرید</h3><p class=\"small muted-2\" data-cart-summary>۰ کالا</p></div>" +
        '<button class="icon-btn" type="button" data-close-drawers aria-label="بستن سبد">' + icon("close") + "</button>" +
      "</div>" +
      '<div class="drawer-body" data-cart-body></div>' +
      '<div class="drawer-foot">' +
        '<div class="summary-row"><span>جمع کالاها</span><span data-cart-subtotal>۰ تومان</span></div>' +
        '<div class="summary-row"><span>سود شما از تخفیف‌ها</span><span class="green" data-cart-saving>۰ تومان</span></div>' +
        '<div class="summary-row total"><span>مبلغ قابل پرداخت</span><b data-cart-total>۰ تومان</b></div>' +
        '<button class="btn btn-gold btn-block" type="button" data-checkout>ادامه فرآیند خرید</button>' +
        '<p class="form-note">' + icon("shield") + " پرداخت امن، گارانتی اصالت و فاکتور رسمی</p>" +
      "</div>";
    document.body.appendChild(drawer);
  }

  function renderCartDrawer() {
    var body = $("[data-cart-body]");
    if (!body) return;
    var items = cart.items();
    var count = cart.count();

    var summary = $("[data-cart-summary]");
    if (summary) summary.textContent = toFa(count) + " کالا";

    if (!items.length) {
      body.innerHTML =
        '<div class="empty-state" style="margin-top:24px">' + icon("cart") +
        "<div><b>سبد خرید خالی است</b><p class=\"small muted-2\">قطعات و محصولات مورد نیاز خود را از فروشگاه انتخاب کنید.</p></div>" +
        '<a class="btn btn-ghost btn-sm" href="shop.html">رفتن به فروشگاه</a></div>';
    } else {
      body.innerHTML = items.map(function (line) {
        return (
          '<div class="cart-item">' +
            '<div class="cart-thumb">' + icon(line.product.icon) + "</div>" +
            '<div class="cart-info"><b>' + esc(line.product.name) + "</b><span>" + esc(line.product.brand) + " · " + shortMoney(line.product.price) + "</span></div>" +
            '<div class="stack" style="align-items:flex-end;gap:6px">' +
              '<div class="qty">' +
                '<button type="button" data-qty="-" data-id="' + line.id + '" aria-label="کاهش">' + icon("minus") + "</button>" +
                "<span>" + toFa(line.qty) + "</span>" +
                '<button type="button" data-qty="+" data-id="' + line.id + '" aria-label="افزایش">' + icon("plus") + "</button>" +
              "</div>" +
              '<button type="button" data-remove="' + line.id + '" aria-label="حذف" style="color:var(--muted-2)">' + icon("trash", "sm") + "</button>" +
            "</div>" +
          "</div>"
        );
      }).join("");
    }

    var subtotal = cart.subtotal();
    var savings = cart.savings();
    var setText = function (sel, value) { var el = $(sel); if (el) el.textContent = value; };
    setText("[data-cart-subtotal]", money(subtotal));
    setText("[data-cart-saving]", savings > 0 ? money(savings) : "—");
    setText("[data-cart-total]", money(subtotal));
  }

  /* ---------------- 7. Overlay controls ---------------- */
  function openOverlay(el) {
    if (!el) return;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    var scrim = $(".scrim");
    if (scrim) scrim.classList.add("is-open");
    document.body.classList.add("no-scroll");
  }

  function closeOverlays() {
    $$(".mobile-drawer, .drawer, .chat-panel").forEach(function (el) {
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
    });
    var scrim = $(".scrim");
    if (scrim) scrim.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
  }
  RAL.closeOverlays = closeOverlays;

  /* ---------------- 8. Assistant ---------------- */
  var CHAT_KEY = "ral_chat_v1";
  var chatHistory = store.get(CHAT_KEY, []);
  var chatTyping = false;

  var KB = [
    {
      keys: ["سلام", "درود", "وقت بخیر", "هی", "hi", "hello"],
      reply: "سلام و وقت بخیر 👋 من دستیار هوشمند رویال اتولند هستم. درباره خدمات، قطعات، دوره‌ها، خرید خودرو یا پیگیری درخواست بپرسید."
    },
    {
      keys: ["تعمیر", "سرویس", "خراب", "مشکل", "پیشنهاد", "مناقصه", "قیمت تعمیر"],
      reply: "برای دریافت پیشنهاد قیمت، کافی است درخواست تعمیر را ثبت کنید: مدل خودرو، نوع خدمت، عکس و موقعیت مکانی. سیستم درخواست را به سرویس‌دهندگان تأییدشده می‌فرستد و سه پیشنهاد کم‌هزینه را برای شما پیامک می‌کند. <a href=\"services.html#request\">ثبت درخواست تعمیر</a>"
    },
    {
      keys: ["قطعه", "قطعات", "فروشگاه", "خرید قطعه", "لنت", "روغن", "رینگ", "توربو"],
      reply: "فروشگاه رویال، قطعات اورجینال و پرفورمنس را با گارانتی اصالت ارائه می‌کند؛ امکان مقایسه قیمت، سبد خرید و ارسال به سراسر کشور. <a href=\"shop.html\">مشاهده فروشگاه</a>"
    },
    {
      keys: ["دوره", "آموزش", "آکادمی", "کلاس", "لرن", "ویدیو"],
      reply: "آکادمی رویال دوره‌های تخصصی تیونینگ، دیتیلینگ، عیب‌یابی و کارشناسی خودرو را با پلیر امن و واترمارک کاربر ارائه می‌کند. <a href=\"academy.html\">مشاهده دوره‌ها</a>"
    },
    {
      keys: ["خرید خودرو", "ماشین", "خودرو", "فروش خودرو", "قیمت خودرو", "موجود"],
      reply: "در پلتفرم فروش خودرو می‌توانید خودروهای موجود را با فیلتر برند، سال، کارکرد و قیمت ببینید، نمودار تغییرات قیمت را بررسی کنید و درخواست خرید با کد پیگیری ثبت کنید. <a href=\"cars.html\">مشاهده خودروها</a>"
    },
    {
      keys: ["پیگیری", "کد پیگیری", "وضعیت", "درخواست من"],
      reply: "کد پیگیری شما با فرمت RA-XXXXX است. وضعیت درخواست‌ها را می‌توانید در داشبورد نمونه ببینید. <a href=\"dashboard.html\">مشاهده داشبورد</a>"
    },
    {
      keys: ["ضمانت", "گارانتی", "اصالت", "اورجینال"],
      reply: "همه قطعات اورجینال حداقل ۱۲ ماه گارانتی اصالت دارند و فاکتور رسمی صادر می‌شود. برای قطعات پرفورمنس، شرایط گارانتی تولیدکننده اعمال می‌شود."
    },
    {
      keys: ["پرداخت", "قسط", "درگاه", "کارت"],
      reply: "پرداخت آنلاین از طریق درگاه امن بانکی انجام می‌شود. در پلتفرم فروش خودرو، فرآیند خرید آفلاین و با هماهنگی کارشناس فروش است."
    },
    {
      keys: ["تماس", "شماره", "آدرس", "پشتیبان", "پشتیبانی"],
      reply: "تیم پشتیبانی هر روز ۹ تا ۲۱ در دسترس است: ۰۲۱-۹۱۰۰۴۴۵۵ · آدرس: تهران، خیابان ولیعصر، برج رویال، طبقه ۱۲. <a href=\"contact.html\">صفحه تماس</a>"
    },
    {
      keys: ["ممنون", "مرسی", "سپاس", "تشکر"],
      reply: "خواهش می‌کنم 🌿 هر زمان سوال دیگری داشتید، همین‌جا در خدمتم."
    }
  ];

  function botAnswer(text) {
    var q = text.toLowerCase();
    for (var i = 0; i < KB.length; i++) {
      for (var j = 0; j < KB[i].keys.length; j++) {
        if (q.indexOf(KB[i].keys[j]) !== -1) return KB[i].reply;
      }
    }
    return "سوال شما را ثبت کردم. برای پاسخ دقیق‌تر می‌توانید با پشتیبانی تماس بگیرید یا یکی از گزینه‌های زیر را انتخاب کنید:<br><a href=\"services.html#request\">ثبت درخواست تعمیر</a> · <a href=\"cars.html\">خرید خودرو</a> · <a href=\"shop.html\">فروشگاه</a> · <a href=\"academy.html\">آکادمی</a>";
  }

  function timeNow() {
    var d = new Date();
    var h = d.getHours();
    var m = d.getMinutes();
    return toFa((h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m);
  }

  function chatBubble(role, html, withTime) {
    var el = document.createElement("div");
    el.className = "msg msg--" + role;
    el.innerHTML = html + (withTime ? '<div class="msg-time">' + timeNow() + "</div>" : "");
    return el;
  }

  function saveChat() {
    chatHistory = chatHistory.slice(-40);
    store.set(CHAT_KEY, chatHistory);
  }

  function pushChat(role, html) {
    chatHistory.push({ role: role, html: html, t: Date.now() });
    saveChat();
    var body = $("[data-chat-body]");
    if (!body) return;
    body.appendChild(chatBubble(role, html, true));
    body.scrollTop = body.scrollHeight;
  }

  function renderChatHistory() {
    var body = $("[data-chat-body]");
    if (!body) return;
    body.innerHTML = "";
    if (!chatHistory.length) {
      chatHistory.push({
        role: "bot",
        html: "سلام 👋 من دستیار هوشمند <b>رویال اتولند</b> هستم. ۲۴ ساعته آماده‌ام تا درباره خدمات، قطعات، دوره‌ها و خرید خودرو راهنمایی‌تان کنم.",
        t: Date.now()
      });
      saveChat();
    }
    chatHistory.forEach(function (m) {
      body.appendChild(chatBubble(m.role, m.html, false));
    });
    body.scrollTop = body.scrollHeight;
  }

  function sendChat(text) {
    if (!text || !text.trim() || chatTyping) return;
    var value = text.trim();
    pushChat("user", esc(value));
    var body = $("[data-chat-body]");
    chatTyping = true;

    var typing = document.createElement("div");
    typing.className = "msg msg--bot typing";
    typing.innerHTML = "<i></i><i></i><i></i>";
    if (body) { body.appendChild(typing); body.scrollTop = body.scrollHeight; }

    setTimeout(function () {
      if (typing.parentNode) typing.parentNode.removeChild(typing);
      chatTyping = false;
      pushChat("bot", botAnswer(value));
    }, 750 + Math.random() * 550);
  }

  function initChat() {
    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "chat-fab";
    fab.setAttribute("data-chat-toggle", "");
    fab.setAttribute("aria-label", "گفتگو با دستیار هوشمند");
    fab.innerHTML = icon("headset");
    document.body.appendChild(fab);

    var panel = document.createElement("section");
    panel.className = "chat-panel";
    panel.id = "chatPanel";
    panel.setAttribute("aria-hidden", "true");
    panel.setAttribute("aria-label", "دستیار هوشمند رویال اتولند");
    panel.innerHTML =
      '<div class="chat-head">' +
        '<div class="avatar">RA</div>' +
        "<div><b>دستیار هوشمند رویال</b><span><i></i> آنلاین · پاسخ فوری</span></div>" +
        '<button class="icon-btn" type="button" data-chat-close aria-label="بستن گفتگو" style="margin-inline-start:auto;width:36px;height:36px">' + icon("close") + "</button>" +
      "</div>" +
      '<div class="chat-body" data-chat-body></div>' +
      '<div class="chat-quick">' +
        '<button type="button" data-quick="هزینه تعمیر چقدر است؟">هزینه تعمیر</button>' +
        '<button type="button" data-quick="دوره‌های آموزشی">دوره‌ها</button>' +
        '<button type="button" data-quick="خرید خودرو">خرید خودرو</button>' +
        '<button type="button" data-quick="پیگیری درخواست">پیگیری درخواست</button>' +
      "</div>" +
      '<form class="chat-form" data-chat-form>' +
        '<input class="input" type="text" name="message" placeholder="سوال خود را بنویسید…" autocomplete="off" aria-label="پیام">' +
        '<button class="chat-send" type="submit" aria-label="ارسال">' + icon("send") + "</button>" +
      "</form>";
    document.body.appendChild(panel);

    renderChatHistory();

    document.addEventListener("click", function (e) {
      var toggle = e.target.closest("[data-chat-toggle]");
      if (toggle) {
        var open = panel.classList.toggle("is-open");
        panel.setAttribute("aria-hidden", open ? "false" : "true");
        if (open) {
          var body = $("[data-chat-body]");
          if (body) body.scrollTop = body.scrollHeight;
        }
        return;
      }
      if (e.target.closest("[data-chat-close]")) {
        panel.classList.remove("is-open");
        panel.setAttribute("aria-hidden", "true");
      }
      var quick = e.target.closest("[data-quick]");
      if (quick) sendChat(quick.getAttribute("data-quick"));
    });

    var form = $("[data-chat-form]");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = form.querySelector("input");
        sendChat(input.value);
        input.value = "";
      });
    }
  }

  /* ---------------- 9. Global events ---------------- */
  function bindGlobal() {
    document.addEventListener("click", function (e) {
      var placeholder = e.target.closest('a[href="#"]');
      if (placeholder) {
        e.preventDefault();
        toast("این بخش در نسخهٔ نمایشی فعال نیست.");
        return;
      }
      if (e.target.closest("[data-menu-open]")) {
        closeOverlays();
        openOverlay($("#menuDrawer"));
        return;
      }
      if (e.target.closest("[data-cart-open]")) {
        closeOverlays();
        openOverlay($("#cartDrawer"));
        return;
      }
      if (e.target.closest("[data-close-drawers]")) {
        closeOverlays();
        return;
      }
      if (e.target.closest("[data-checkout]")) {
        if (!cart.count()) { toast("سبد خرید شما خالی است.", "error"); return; }
        toast("این نسخه نمایشی است؛ سفارش شما ثبت نشد.");
        return;
      }
      var addBtn = e.target.closest("[data-add]");
      if (addBtn) {
        var pid = addBtn.getAttribute("data-add");
        var product = (D.products || []).filter(function (p) { return p.id === pid; })[0];
        cart.add(pid, 1);
        toast((product ? product.name : "محصول") + " به سبد خرید اضافه شد.");
        addBtn.classList.add("is-added");
        setTimeout(function () { addBtn.classList.remove("is-added"); }, 1500);
        return;
      }
      var qtyBtn = e.target.closest("[data-qty]");
      if (qtyBtn) {
        var id = qtyBtn.getAttribute("data-id");
        var line = cart.items().filter(function (l) { return l.id === id; })[0];
        if (!line) return;
        var next = qtyBtn.getAttribute("data-qty") === "+" ? line.qty + 1 : line.qty - 1;
        if (next <= 0) cart.remove(id); else cart.setQty(id, next);
        return;
      }
      var rm = e.target.closest("[data-remove]");
      if (rm) { cart.remove(rm.getAttribute("data-remove")); return; }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeOverlays();
    });

    document.addEventListener("submit", function (e) {
      var news = e.target.closest("[data-news-form]");
      if (news) {
        e.preventDefault();
        var email = news.querySelector("input");
        if (!email.value || email.value.indexOf("@") === -1) {
          toast("ایمیل معتبر وارد کنید.", "error");
          return;
        }
        toast("عضویت شما در خبرنامه ثبت شد.");
        news.reset();
      }
    });
  }

  /* ---------------- 10. Motion ---------------- */
  function initReveal() {
    var items = $$("[data-reveal]");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    items.forEach(function (el, i) {
      if (el.classList.contains("is-in") || el.hasAttribute("data-reveal-ready")) return;
      el.setAttribute("data-reveal-ready", "");
      if (!el.style.getPropertyValue("--d")) {
        el.style.setProperty("--d", ((i % 4) * 0.08).toFixed(2) + "s");
      }
      io.observe(el);
    });
  }
  RAL.reveal = initReveal;

  function initCounters() {
    var nodes = $$("[data-count]");
    if (!nodes.length) return;

    function run(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      var suffix = el.getAttribute("data-suffix") || "";
      var prefix = el.getAttribute("data-prefix") || "";
      var start = performance.now();
      var duration = 1500;

      function tick(now) {
        var p = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - p, 3);
        var value = target * eased;
        var text = decimals ? value.toFixed(decimals).replace(".", "٫") : group(Math.round(value));
        el.textContent = prefix + toFa(text) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(run);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    nodes.forEach(function (el) { io.observe(el); });
  }

  function initHeaderScroll() {
    var header = $("#siteHeader");
    if (!header) return;
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    document.body.appendChild(bar);

    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 16);
      var height = document.documentElement.scrollHeight - window.innerHeight;
      var progress = height > 0 ? (window.scrollY / height) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, progress)) + "%";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }

  /* ---------------- 10b. Shared card renderers ---------------- */
  function ratingStars(rating, reviews) {
    return (
      '<span class="prod-rating">' + icon("star") + "<span>" + toFa(Number(rating).toFixed(1).replace(".", "٫")) + "</span>" +
      (reviews ? '<span class="muted-2 small">(' + toFa(reviews) + ")</span>" : "") +
      "</span>"
    );
  }
  RAL.ratingStars = ratingStars;

  RAL.cardCar = function (car, opts) {
    opts = opts || {};
    var up = (car.change || 0) >= 0;
    var href = "car.html?id=" + encodeURIComponent(car.id);
    var set = (window.RAL_PHOTOS && window.RAL_PHOTOS.cars && window.RAL_PHOTOS.cars[car.id]) || null;
    var photo = set && set.photos && set.photos.length ? thumb(set.photos[0], 700) : "";
    var badges = (car.badges || []).slice(0, 2).map(function (b) {
      return '<span class="badge badge-dark">' + esc(b) + "</span>";
    }).join("");
    var compareBtn = opts.compare
      ? '<button class="icon-btn" type="button" data-compare="' + car.id + '" aria-label="افزودن به مقایسه" style="width:40px;height:40px">' + icon("compare") + "</button>"
      : "";
    return (
      '<article class="card car-card" data-reveal>' +
        '<a class="car-media ' + car.art + '" href="' + href + '" aria-label="' + esc(car.title) + '">' +
          '<img class="car-line" src="assets/img/car-line.svg" alt="" width="1200" height="440" loading="lazy">' +
          (photo ? '<img class="car-photo" src="' + photo + '" alt="' + esc(car.title) + '" loading="lazy" decoding="async" onerror="this.remove()">' : "") +
          '<div class="badges-top">' + badges + "</div>" +
          '<span class="change ' + (up ? "up" : "down") + '">' + icon("chart") + (up ? "+" : "−") + pct(car.change) + "</span>" +
        "</a>" +
        '<div class="car-body">' +
          '<div class="car-title"><b>' + esc(car.title) + "</b><span>" + toFa(car.year) + " · " + fmt(car.km) + " کیلومتر</span></div>" +
          '<div class="car-specs">' +
            "<span>" + icon("gauge") + esc(car.engine) + "</span>" +
            "<span>" + icon("bolt") + toFa(car.power) + " اسب</span>" +
            "<span>" + icon("pin") + esc(car.city) + "</span>" +
          "</div>" +
          '<div class="car-price">' +
            "<div><small>قیمت</small><b>" + shortMoney(car.price) + "</b></div>" +
            '<div class="row" style="gap:8px">' + compareBtn +
              '<a class="btn btn-soft btn-sm" href="' + href + '">جزئیات</a>' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  };

  var ART_BY_CAT = {
    "قطعات موتور": "art--ember",
    "سیستم ترمز": "art--steel",
    "چرخ و لاستیک": "art--violet",
    "روغن و مایعات": "art--sand",
    "برق و الکترونیک": "art--steel",
    "اکسسوری": "art--emerald",
    "مراقبت و دیتیلینگ": "art--sand"
  };

  RAL.cardProduct = function (product) {
    var off = product.old ? Math.round((1 - product.price / product.old) * 100) : 0;
    var art = product.art || ART_BY_CAT[product.cat] || "art--sand";
    var photo = window.RAL_PHOTOS && window.RAL_PHOTOS.products && window.RAL_PHOTOS.products[product.id];
    return (
      '<article class="card prod-card" data-reveal>' +
        '<div class="prod-media ' + art + '">' +
          (off ? '<span class="badge badge-gold">٪' + toFa(off) + " تخفیف</span>" : "") +
          icon(product.icon) +
          (photo ? '<img class="prod-photo" src="' + photo + '" alt="' + esc(product.name) + '" loading="lazy" decoding="async" onerror="this.remove()">' : "") +
        "</div>" +
        '<div class="prod-body">' +
          '<div class="prod-meta">' + esc(product.brand) + '<span class="dot"></span>' + esc(product.cat) + "</div>" +
          "<h3>" + esc(product.name) + "</h3>" +
          ratingStars(product.rating, product.reviews) +
          '<div class="prod-foot">' +
            '<div class="prod-price"><b>' + shortMoney(product.price) + "</b>" +
              (product.old ? "<small>" + shortMoney(product.old) + "</small>" : "") +
            "</div>" +
            '<button class="add-btn" type="button" data-add="' + product.id + '" aria-label="افزودن ' + esc(product.name) + ' به سبد">' + icon("plus") + "</button>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  };

  RAL.cardCourse = function (course) {
    var photo = window.RAL_PHOTOS && window.RAL_PHOTOS.courses && window.RAL_PHOTOS.courses[course.id];
    return (
      '<article class="card course-card" data-reveal>' +
        '<div class="course-media ' + course.art + '">' +
          (photo ? '<img class="course-photo" src="' + thumb(photo, 700) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">' : "") +
          '<span class="badge badge-dark level">' + esc(course.level) + "</span>" +
          '<span class="play">' + icon("play") + "</span>" +
          '<span class="duration">' + icon("clock") + toFa(course.hours) + " ساعت</span>" +
        "</div>" +
        '<div class="course-body">' +
          "<h3>" + esc(course.title) + "</h3>" +
          '<div class="course-meta">' +
            "<span>" + icon("user") + esc(course.instructor) + "</span>" +
            "<span>" + icon("play") + toFa(course.lessons) + " درس</span>" +
          "</div>" +
          '<div class="course-foot">' +
            '<div class="course-price"><b>' + shortMoney(course.price) + "</b>" +
              (course.old ? "<small>" + shortMoney(course.old) + "</small>" : "") +
            "</div>" +
            '<a class="btn btn-ghost btn-sm" href="academy.html#course-' + course.id + '">مشاهده</a>' +
          "</div>" +
        "</div>" +
      "</article>"
    );
  };

  RAL.cardProvider = function (provider) {
    return (
      '<article class="card provider-card" data-reveal>' +
        '<div class="provider-top">' +
          '<div class="avatar' + (provider.verified ? "" : " avatar--dark") + '">' + esc(provider.initials) + "</div>" +
          "<div><b>" + esc(provider.name) + "</b><span>" + icon("pin") + esc(provider.city) + " · " + esc(provider.specialty) + "</span></div>" +
          (provider.verified ? '<span class="badge badge-green" style="margin-inline-start:auto">تأییدشده</span>' : "") +
        "</div>" +
        '<div class="provider-stats">' +
          "<div><b>" + toFa(provider.rating.toFixed(1).replace(".", "٫")) + "</b>امتیاز</div>" +
          "<div><b>" + toFa(provider.jobs) + "</b>پروژه</div>" +
          "<div><b>" + esc(provider.response) + "</b>پاسخ</div>" +
        "</div>" +
        '<div class="provider-tags">' + provider.tags.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" +
        '<div class="provider-foot">' +
          '<a class="btn btn-soft btn-sm btn-block" href="services.html#request">درخواست قیمت</a>' +
        "</div>" +
      "</article>"
    );
  };

  RAL.cardCategory = function (cat) {
    return (
      '<a class="feature" href="services.html#cat-' + cat.id + '" data-reveal>' +
        '<div class="ficon">' + icon(cat.icon) + "</div>" +
        "<h3>" + esc(cat.name) + "</h3>" +
        "<p>" + esc(cat.desc) + "</p>" +
        '<span class="badge" style="margin-top:14px">' + toFa(cat.count) + " سرویس‌دهنده</span>" +
      "</a>"
    );
  };

  /* ---------------- 11. Page helpers ---------------- */
  RAL.share = function (title, text) {
    var payload = { title: title || document.title, text: text || "", url: location.href };
    if (navigator.share) {
      navigator.share(payload).catch(function () { /* cancelled */ });
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href).then(function () {
        toast("لینک صفحه کپی شد.");
      }).catch(function () { toast("لینک: " + location.href); });
    } else {
      toast("لینک: " + location.href);
    }
  };

  RAL.saveRequest = function (entry) {
    var list = store.get("ral_requests_v1", []);
    list.unshift(entry);
    store.set("ral_requests_v1", list.slice(0, 40));
    return entry;
  };

  RAL.trackingCode = function () {
    var n = Math.floor(10000 + Math.random() * 89999);
    return "RA-" + toFa(n);
  };

  RAL.priceHistory = function (car, mode) {
    var points = mode === "month" ? 12 : 8;
    var labels = [];
    var values = [];
    var base = car.price;
    var drift = (car.change || 0) / 100;
    var seed = 0;
    for (var i = 0; i < car.id.length; i++) seed += car.id.charCodeAt(i);
    var trendStart = base / (1 + drift);

    var FA_MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
    var currentMonth = null;
    if (mode === "month") {
      try {
        var fmt = new Intl.DateTimeFormat("en-US-u-ca-persian", { month: "numeric" });
        currentMonth = parseInt(fmt.format(new Date()), 10) - 1;
      } catch (e) {
        currentMonth = 6;
      }
    }

    for (var j = 0; j < points; j++) {
      var t = j / (points - 1);
      var value = trendStart + (base - trendStart) * t;
      var wave = Math.sin((j + seed % 7) * 1.35) * base * 0.012;
      value = Math.round((value + wave) / 1000000) * 1000000;
      values.push(value);
      if (mode === "month") {
        var monthIndex = (currentMonth - (points - 1 - j) + 12) % 12;
        labels.push(FA_MONTHS[monthIndex]);
      } else {
        labels.push("هفته " + toFa(j + 1));
      }
    }
    values[values.length - 1] = car.price;
    return { labels: labels, values: values };
  };

  /* ---------------- 12. Boot ---------------- */
  function boot() {
    document.documentElement.classList.add("ral-ready");

    var steps = [
      ["sprite", injectSprite],
      ["header", renderHeader],
      ["footer", renderFooter],
      ["drawers", buildDrawers],
      ["cart-count", renderCartCount],
      ["cart-drawer", renderCartDrawer],
      ["chat", initChat],
      ["events", bindGlobal],
      ["scroll", initHeaderScroll],
      ["reveal", initReveal],
      ["counters", initCounters]
    ];

    steps.forEach(function (step) {
      try {
        step[1]();
      } catch (err) {
        if (window.console && console.error) console.error("RAL init failed:", step[0], err);
      }
    });

    if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
      window.addEventListener("load", function () {
        if (navigator.serviceWorker.controller) {
          var refreshing = false;
          navigator.serviceWorker.addEventListener("controllerchange", function () {
            if (refreshing) return;
            refreshing = true;
            location.reload();
          });
        }
        navigator.serviceWorker.register("sw.js").catch(function () { /* offline demo only */ });
      });
    }

    /* safety net: if reveal never engaged, keep the page fully visible */
    setTimeout(function () {
      if (!document.querySelector("[data-reveal].is-in")) {
        document.documentElement.classList.remove("ral-ready");
      }
    }, 1800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
