/* ===========================================================
   گالری‌خانه — هسته اپلیکیشن
   سبد خرید، علاقه‌مندی‌ها، هدر/فوتر، ابزارهای عمومی
   =========================================================== */
(function (global) {
  "use strict";

  var DATA = global.DATA;

  var KEY_CART = "galerikhane_cart_v1";
  var KEY_FAV = "galerikhane_fav_v1";
  var KEY_ORDERS = "galerikhane_orders_v1";

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var val = JSON.parse(raw);
      return val == null ? fallback : val;
    } catch (e) { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  var FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

  function toFa(input) {
    return String(input).replace(/[0-9]/g, function (d) { return FA_DIGITS[+d]; });
  }
  function toEn(input) {
    return String(input)
      .replace(/[۰-۹]/g, function (d) { return String(FA_DIGITS.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); });
  }
  function group(num) {
    var s = String(Math.round(Math.abs(num)));
    var out = "";
    for (var i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) out += ",";
      out += s[i];
    }
    return (num < 0 ? "-" : "") + out;
  }
  function price(n) { return toFa(group(n)); }
  function priceFull(n) { return toFa(group(n)) + " تومان"; }
  function faNum(n) { return toFa(group(n)); }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function attr(s) { return esc(s); }

  function initials(name) {
    var parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "؟";
    if (parts.length === 1) return parts[0].slice(0, 2);
    return parts[0][0] + " " + parts[1][0];
  }

  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function artwork(id) { return byId(DATA.artworks, id); }
  function artist(id) { return byId(DATA.artists, id); }
  function category(id) { return byId(DATA.categories, id); }
  function size(id) { return byId(DATA.sizes, id) || DATA.sizes[1]; }
  function frame(id) { return byId(DATA.frames, id) || DATA.frames[0]; }
  function artworksByArtist(artistId) {
    return DATA.artworks.filter(function (w) { return w.artistId === artistId; });
  }
  function imageFor(w) { return "assets/img/art/" + w.code + ".jpg"; }
  function artistPhoto(a) { return a && a.photo ? a.photo : ""; }

  function unitPrice(w, sizeId, frameId) {
    return Math.round(w.price * size(sizeId).multiplier + frame(frameId).price);
  }
  function oldUnitPrice(w, sizeId, frameId) {
    if (!w.old) return 0;
    return Math.round(w.old * size(sizeId).multiplier + frame(frameId).price);
  }

  var cart = read(KEY_CART, []);

  function cartPersist() {
    write(KEY_CART, cart);
    global.dispatchEvent(new CustomEvent("cart:change", { detail: { cart: cart } }));
    paintCartCount();
  }
  function cartLineKey(w, s, f, custom) {
    return w.id + "__" + s + "__" + f + "__" + (custom || "");
  }
  function cartAdd(w, sizeId, frameId, qty, custom) {
    qty = Math.max(1, Math.min(20, Number(qty) || 1));
    var key = cartLineKey(w, sizeId, frameId, custom);
    var found = null;
    for (var i = 0; i < cart.length; i++) if (cart[i].key === key) { found = cart[i]; break; }
    if (found) found.qty = Math.min(20, found.qty + qty);
    else cart.push({ key: key, id: w.id, size: sizeId, frame: frameId, qty: qty, custom: custom || "", added: Date.now() });
    cartPersist();
    return key;
  }
  function cartRemove(key) {
    cart = cart.filter(function (l) { return l.key !== key; });
    cartPersist();
  }
  function cartSetQty(key, qty) {
    qty = Math.max(1, Math.min(20, Number(qty) || 1));
    for (var i = 0; i < cart.length; i++) if (cart[i].key === key) { cart[i].qty = qty; break; }
    cartPersist();
  }
  function cartClear() { cart = []; cartPersist(); }

  function cartItems() {
    return cart.map(function (l) {
      var w = artwork(l.id);
      if (!w) return null;
      var unit = unitPrice(w, l.size, l.frame);
      return {
        line: l, art: w, size: size(l.size), frame: frame(l.frame),
        unit: unit, total: unit * l.qty,
        oldUnit: oldUnitPrice(w, l.size, l.frame)
      };
    }).filter(Boolean);
  }
  function cartCount() { return cart.reduce(function (n, l) { return n + l.qty; }, 0); }
  function cartSubtotal() { return cartItems().reduce(function (n, it) { return n + it.total; }, 0); }
  function cartSavings() {
    return cartItems().reduce(function (n, it) {
      return n + (it.oldUnit ? (it.oldUnit - it.unit) * it.line.qty : 0);
    }, 0);
  }

  var FREE_SHIP_OVER = 5000000;
  var SHIP_COST = 320000;
  function shippingFor(subtotal) {
    if (subtotal <= 0) return 0;
    return subtotal >= FREE_SHIP_OVER ? 0 : SHIP_COST;
  }

  var COUPONS = {
    "GALLERY10": { type: "percent", value: 10, label: "۱۰٪ تخفیف" },
    "ART20": { type: "percent", value: 20, label: "۲۰٪ تخفیف" },
    "WELCOME50": { type: "amount", value: 500000, label: "۵۰۰٬۰۰۰ تومان تخفیف" }
  };

  var favs = read(KEY_FAV, []);
  function favHas(id) { return favs.indexOf(id) > -1; }
  function favToggle(id) {
    var i = favs.indexOf(id);
    if (i > -1) favs.splice(i, 1); else favs.push(id);
    write(KEY_FAV, favs);
    global.dispatchEvent(new CustomEvent("fav:change", { detail: { favs: favs.slice() } }));
    return favHas(id);
  }
  function favList() { return favs.slice(); }

  function orders() { return read(KEY_ORDERS, []); }
  function orderAdd(o) {
    var all = orders();
    all.unshift(o);
    write(KEY_ORDERS, all);
    return o;
  }

  function toast(msg, iconName) {
    var wrap = document.querySelector(".toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "toast-wrap";
      wrap.setAttribute("role", "status");
      wrap.setAttribute("aria-live", "polite");
      document.body.appendChild(wrap);
    }
    var el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = global.icon(iconName || "checkCircle") + "<span>" + esc(msg) + "</span>";
    wrap.appendChild(el);
    setTimeout(function () {
      el.classList.add("out");
      setTimeout(function () { el.remove(); }, 300);
    }, 2800);
  }

  var NAV = [
    { href: "index.html", label: "خانه", key: "home" },
    { href: "gallery.html", label: "گالری آثار", key: "gallery" },
    { href: "artists.html", label: "هنرمندان", key: "artists" },
    { href: "sell.html", label: "فروش آثار", key: "sell" },
    { href: "dashboard.html", label: "پنل هنرمند", key: "dashboard" },
    { href: "about.html", label: "درباره ما", key: "about" }
  ];

  function paintCartCount() {
    var el = document.querySelector("[data-cart-count]");
    if (!el) return;
    var n = cartCount();
    el.textContent = toFa(n);
    if (n > 0) el.removeAttribute("hidden"); else el.setAttribute("hidden", "");
  }

  function renderHeader() {
    var mount = document.querySelector("[data-header]");
    if (!mount) return;
    var page = document.body.getAttribute("data-page") || "";
    var links = NAV.map(function (n) {
      return '<a href="' + n.href + '"' + (n.key === page ? ' class="active"' : "") + ">" + n.label + "</a>";
    }).join("");

    mount.className = "site-header";
    mount.innerHTML =
      '<div class="wrap header-inner">' +
        '<a class="brand" href="index.html" aria-label="گالری‌خانه، صفحه اصلی">' +
          '<span class="brand-mark">گ</span>' +
          '<span class="brand-text">' +
            '<span class="brand-name">گالری‌خانه</span>' +
            '<span class="brand-sub">MARKETPLACE</span>' +
          "</span>" +
        "</a>" +
        '<nav class="main-nav" aria-label="ناوبری اصلی">' + links + "</nav>" +
        '<div class="header-search">' +
          '<input type="search" placeholder="جستجوی اثر، هنرمند یا دسته…" autocomplete="off" aria-label="جستجو" data-header-search>' +
          global.icon("search") +
        "</div>" +
        '<div class="header-actions">' +
          '<a class="icon-btn" href="artists.html" title="هنرمندان" aria-label="هنرمندان">' + global.icon("palette") + "</a>" +
          '<a class="icon-btn" href="cart.html" title="سبد خرید" aria-label="سبد خرید">' +
            global.icon("cart") +
            '<span class="cart-count" data-cart-count hidden>۰</span>' +
          "</a>" +
          '<button class="icon-btn nav-toggle" type="button" aria-label="منو" data-open-drawer>' + global.icon("menu") + "</button>" +
        "</div>" +
      "</div>";

    var search = mount.querySelector("[data-header-search]");
    if (search) search.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && search.value.trim()) {
        location.href = "gallery.html?q=" + encodeURIComponent(search.value.trim());
      }
    });

    var onScroll = function () {
      if (global.scrollY > 8) mount.classList.add("is-stuck");
      else mount.classList.remove("is-stuck");
    };
    global.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var drawer = document.createElement("div");
    drawer.className = "drawer";
    drawer.innerHTML =
      '<div class="drawer-panel" role="dialog" aria-modal="true" aria-label="منوی موبایل">' +
        '<div class="drawer-head">' +
          '<span class="brand-name">منو</span>' +
          '<button class="icon-btn" type="button" aria-label="بستن" data-close-drawer>' + global.icon("close") + "</button>" +
        "</div>" +
        '<div class="header-search" style="max-width:none;margin-bottom:10px">' +
          '<input type="search" placeholder="جستجو…" aria-label="جستجو" data-drawer-search>' + global.icon("search") +
        "</div>" +
        '<nav class="drawer-links">' + links + "</nav>" +
        '<div class="drawer-sep"></div>' +
        '<nav class="drawer-links">' +
          '<a href="cart.html">سبد خرید</a>' +
          '<a href="checkout.html">تسویه حساب</a>' +
          '<a href="faq.html">سوالات متداول</a>' +
          '<a href="contact.html">تماس با ما</a>' +
        "</nav>" +
        '<div class="drawer-sep"></div>' +
        '<a class="btn btn-accent btn-block" href="sell.html">شروع فروش آثارت</a>' +
      "</div>";
    document.body.appendChild(drawer);

    function openDrawer() { drawer.classList.add("is-open"); document.body.style.overflow = "hidden"; }
    function closeDrawer() { drawer.classList.remove("is-open"); document.body.style.overflow = ""; }
    mount.querySelector("[data-open-drawer]").addEventListener("click", openDrawer);
    drawer.querySelector("[data-close-drawer]").addEventListener("click", closeDrawer);
    drawer.addEventListener("click", function (e) { if (e.target === drawer) closeDrawer(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
    Array.prototype.forEach.call(drawer.querySelectorAll("a"), function (a) {
      a.addEventListener("click", closeDrawer);
    });

    var ds = drawer.querySelector("[data-drawer-search]");
    if (ds) ds.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && ds.value.trim()) location.href = "gallery.html?q=" + encodeURIComponent(ds.value.trim());
    });
  }

  function renderFooter() {
    var mount = document.querySelector("[data-footer]");
    if (!mount) return;
    mount.className = "site-footer";
    mount.innerHTML =
      '<div class="wrap footer-top">' +
        '<div class="footer-grid">' +
          '<div class="footer-col footer-brand">' +
            '<a class="brand" href="index.html">' +
              '<span class="brand-mark">گ</span>' +
              '<span class="brand-text"><span class="brand-name">گالری‌خانه</span><span class="brand-sub">MARKETPLACE</span></span>' +
            "</a>" +
            '<p class="footer-about">مارکت‌پلیس تخصصی تابلو و wall art؛ فضایی که هنرمندان آثارشان را مستقیم می‌فروشند و شما اثری با ضمانت کیفیت چاپ تحویل می‌گیرید.</p>' +
            '<div class="social-row">' +
              '<a href="#" aria-label="اینستاگرام">' + global.icon("instagram") + "</a>" +
              '<a href="#" aria-label="تلگرام">' + global.icon("telegram") + "</a>" +
              '<a href="#" aria-label="واتس‌اپ">' + global.icon("whatsapp") + "</a>" +
              '<a href="#" aria-label="لینکدین">' + global.icon("linkedin") + "</a>" +
            "</div>" +
          "</div>" +
          '<div class="footer-col"><h4>خرید</h4><ul>' +
            '<li><a href="gallery.html">همه آثار</a></li>' +
            '<li><a href="gallery.html?sort=new">تازه‌ها</a></li>' +
            '<li><a href="gallery.html?sort=popular">محبوب‌ترین‌ها</a></li>' +
            '<li><a href="gallery.html?off=1">تخفیف‌دار</a></li>' +
          "</ul></div>" +
          '<div class="footer-col"><h4>هنرمندان</h4><ul>' +
            '<li><a href="sell.html">فروش آثار</a></li>' +
            '<li><a href="dashboard.html">پنل هنرمند</a></li>' +
            '<li><a href="artists.html">همه هنرمندان</a></li>' +
            '<li><a href="about.html">درباره ما</a></li>' +
          "</ul></div>" +
          '<div class="footer-col"><h4>خبرنامه</h4>' +
            '<p class="small" style="color:#a8a49d;margin-bottom:0">آثار تازه و تخفیف‌های ویژه را اول از همه بگیرید.</p>' +
            '<form class="footer-news" data-newsletter>' +
              '<input class="input" type="email" placeholder="ایمیل شما" required aria-label="ایمیل">' +
              '<button class="btn btn-sm" type="submit">عضویت</button>' +
            "</form>" +
            '<p class="footer-note">با عضویت، با شرایط استفاده و سیاست حریم خصوصی موافقت می‌کنید.</p>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="wrap"><div class="footer-bottom">' +
        '<span>© ۱۴۰۴ گالری‌خانه — نمونه نمایشی (دمو). تمام حقوق محفوظ است.</span>' +
        '<span class="small">تصاویر این دمو از آثار مالکیت عمومی موزه‌ها و Wikimedia Commons است.</span>' +
      "</div></div>";

    var news = mount.querySelector("[data-newsletter]");
    if (news) news.addEventListener("submit", function (e) {
      e.preventDefault();
      toast("ایمیل شما ثبت شد. ممنون!", "check");
      news.reset();
    });
  }

  function qs(name, def) {
    var m = new RegExp("[?&]" + name + "=([^&]*)").exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : (def === undefined ? "" : def);
  }

  function starRow(rating) {
    var out = '<span class="stars" aria-label="امتیاز ' + toFa(rating) + ' از ۵">';
    for (var i = 1; i <= 5; i++) {
      out += '<span class="' + (i <= rating ? "" : "off") + '">' + global.icon("star") + "</span>";
    }
    return out + "</span>";
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms || 200);
    };
  }

  function imgTag(src, alt, cls, extra) {
    return '<img src="' + attr(src) + '" alt="' + attr(alt) + '"' +
      (cls ? ' class="' + attr(cls) + '"' : "") +
      (extra || "") +
      ' loading="lazy" decoding="async" onerror="window.__imgFallback&&window.__imgFallback(this)">';
  }

  global.__imgFallback = function (img) {
    img.onerror = null;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000">' +
      '<rect width="100%" height="100%" fill="#f4f1ec"/>' +
      '<text x="50%" y="50%" font-family="sans-serif" font-size="30" fill="#a5a5ad" text-anchor="middle">تصویر موجود نیست</text></svg>';
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };

  function artCard(w, opts) {
    opts = opts || {};
    var a = artist(w.artistId);
    var off = w.old ? Math.round((1 - w.price / w.old) * 100) : 0;
    var badges = "";
    if (off) badges += '<span class="badge badge-off">' + toFa(off) + "٪ تخفیف</span>";
    if (w.featured && !off) badges += '<span class="badge badge-new">ویژه</span>';
    var isFav = favHas(w.id);
    var cat = category(w.cat);

    var out = '<article class="art-card" data-art="' + attr(w.id) + '">';
    out += '<div class="art-frame">';
    if (badges) out += '<div class="art-badges">' + badges + "</div>";
    out += '<button class="art-fav' + (isFav ? " is-on" : "") + '" type="button" data-fav="' + attr(w.id) + '" aria-label="افزودن به علاقه‌مندی‌ها" aria-pressed="' + (isFav ? "true" : "false") + '">' + global.icon("heart") + "</button>";
    out += '<a href="product.html?id=' + attr(w.id) + '" aria-label="' + attr(w.title) + '">';
    out += imgTag(imageFor(w), w.title + " — " + (a ? a.name : ""), "", ' sizes="(max-width:720px) 50vw, 25vw"');
    out += "</a>";
    out += '<div class="art-overlay"><button class="btn btn-sm" type="button" data-quickadd="' + attr(w.id) + '">' + global.icon("cart", "ico-sm") + "افزودن سریع</button></div>";
    out += "</div>";
    out += '<div class="art-body">';
    out += '<h3 class="art-title"><a href="product.html?id=' + attr(w.id) + '">' + esc(w.title) + "</a></h3>";
    out += '<div class="art-artist">';
    out += a ? '<a href="artist.html?id=' + attr(a.id) + '">' + esc(a.name) + "</a>" : "هنرمند ناشناس";
    out += " · " + esc(w.year) + "</div>";
    out += '<div class="art-price-row"><span class="art-price">' + priceFull(w.price) + "</span>";
    if (w.old) out += '<span class="art-price-old">' + priceFull(w.old) + "</span>";
    out += "</div>";
    out += '<div class="art-meta">';
    out += "<span>" + global.icon("palette", "ico-sm") + esc(cat ? cat.title : "") + "</span>";
    out += "<span>" + global.icon("box", "ico-sm") + toFa(w.sold) + " فروش</span>";
    out += "</div></div></article>";
    return out;
  }

  function bindGlobalDelegates() {
    document.addEventListener("click", function (e) {
      var fav = e.target.closest("[data-fav]");
      if (fav) {
        e.preventDefault();
        var on = favToggle(fav.getAttribute("data-fav"));
        fav.classList.toggle("is-on", on);
        fav.setAttribute("aria-pressed", on ? "true" : "false");
        toast(on ? "به علاقه‌مندی‌ها اضافه شد" : "از علاقه‌مندی‌ها حذف شد", "heart");
        return;
      }
      var qa = e.target.closest("[data-quickadd]");
      if (qa) {
        e.preventDefault();
        var w = artwork(qa.getAttribute("data-quickadd"));
        if (!w) return;
        cartAdd(w, "m", "none", 1, "");
        toast("«" + w.title + "» به سبد اضافه شد", "checkCircle");
      }
    });
  }

  /* جایگزینی نشانه‌های آیکون در HTML با SVG */
  function hydrateIcons(root) {
    var scope = root || document;
    Array.prototype.forEach.call(scope.querySelectorAll("[data-icon]"), function (el) {
      if (el.hasAttribute("data-icon-done")) return;
      el.innerHTML = global.icon(el.getAttribute("data-icon"), el.getAttribute("data-icon-class") || "");
      el.setAttribute("data-icon-done", "");
    });
    Array.prototype.forEach.call(scope.querySelectorAll("[data-icon-inline]"), function (el) {
      if (el.hasAttribute("data-icon-done")) return;
      el.innerHTML = global.icon(el.getAttribute("data-icon-inline"), "ico-sm");
      el.setAttribute("data-icon-done", "");
    });
    Array.prototype.forEach.call(scope.querySelectorAll("[data-icon-slot]"), function (el) {
      if (el.hasAttribute("data-icon-done")) return;
      el.insertAdjacentHTML("afterbegin", global.icon(el.getAttribute("data-icon-slot"), "ico-lg"));
      el.setAttribute("data-icon-done", "");
    });
  }

  function boot() {
    hydrateIcons();
    renderHeader();
    renderFooter();
    bindGlobalDelegates();
    paintCartCount();
    global.addEventListener("cart:change", paintCartCount);
    global.addEventListener("storage", function (e) {
      if (e.key === KEY_CART) { cart = read(KEY_CART, []); paintCartCount(); }
      if (e.key === KEY_FAV) favs = read(KEY_FAV, []);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  global.APP = {
    toFa: toFa, toEn: toEn, group: group, price: price, priceFull: priceFull,
    faNum: faNum, esc: esc, attr: attr, initials: initials,
    artwork: artwork, artist: artist, category: category, size: size, frame: frame,
    artworksByArtist: artworksByArtist, imageFor: imageFor, artistPhoto: artistPhoto,
    unitPrice: unitPrice, oldUnitPrice: oldUnitPrice,
    cart: {
      add: cartAdd, remove: cartRemove, setQty: cartSetQty, clear: cartClear,
      items: cartItems, count: cartCount, subtotal: cartSubtotal, savings: cartSavings,
      raw: function () { return cart.slice(); }
    },
    shipping: { cost: shippingFor, freeOver: FREE_SHIP_OVER, flat: SHIP_COST },
    coupons: COUPONS,
    fav: { has: favHas, toggle: favToggle, list: favList },
    orders: { all: orders, add: orderAdd },
    toast: toast, qs: qs, starRow: starRow, debounce: debounce,
    imgTag: imgTag, artCard: artCard, hydrateIcons: hydrateIcons
  };
})(window);
