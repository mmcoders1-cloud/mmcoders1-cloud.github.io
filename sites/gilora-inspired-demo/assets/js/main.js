/* ==========================================================================
   سبزخانه گیلان — اسکریپت اصلی (جاوااسکریپت خالص، بدون هیچ وابستگی)
   قابلیت‌ها: رندر محصولات، فیلتر و جستجو، سبد خرید با localStorage،
   منوی موبایل، تب‌ها، آکاردئون، اسکرول نرم، انیمیشن ظهور و شمارنده‌ها
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- ابزارهای کوچک ---------- */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /** نمایش عدد با ارقام و جداکنندهٔ فارسی */
  function faNum(n) {
    return Number(n).toLocaleString("fa-IR");
  }

  /** قیمت با پسوند تومان */
  function faPrice(n) {
    return faNum(n) + " تومان";
  }

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ==========================================================
     ۱) دادهٔ محصولات (نمونهٔ دمو؛ تصاویر کاملاً محلی)
     ========================================================== */
  var PRODUCTS = [
    {
      id: "hashemi",
      name: "برنج هاشمی درجه یک",
      cat: "rice",
      catName: "برنج گیلان",
      desc: "دانه‌های بلند و معطر از شالیزارهای خلخال‌رود؛ چسبندگی متعادل و ته‌دیگ طلایی.",
      price: 1980000,
      oldPrice: 2250000,
      weight: "کیسه ۱۰ کیلوگرمی",
      rating: 4.9,
      reviews: 128,
      img: "assets/images/product-hashemi.jpg",
      alt: "برنج هاشمی در کیسه کنفی با قاشق چوبی",
      badge: "پرفروش",
      badgeSale: false
    },
    {
      id: "sadri",
      name: "برنج صدری دانه‌دراز",
      cat: "rice",
      catName: "برنج گیلان",
      desc: "صدری خوش‌عطر برداشت پاییز؛ مناسب سفره‌های مهمانی و چلوهای مجلسی.",
      price: 1120000,
      oldPrice: null,
      weight: "پاکت ۵ کیلوگرمی",
      rating: 4.7,
      reviews: 86,
      img: "assets/images/product-sadri.jpg",
      alt: "برنج صدری در پاکت کاغذی کرافت",
      badge: "برداشت پاییز",
      badgeSale: true
    },
    {
      id: "doodi",
      name: "برنج دودی سنتی گیلان",
      cat: "rice",
      catName: "برنج گیلان",
      desc: "دود داده‌شده روی هیزم اوک؛ عطر آتش و خاکِ شمال در هر قاشق.",
      price: 1350000,
      oldPrice: null,
      weight: "پاکت ۵ کیلوگرمی",
      rating: 4.8,
      reviews: 64,
      img: "assets/images/product-doodi.jpg",
      alt: "برنج دودی در کاسه سفالی تیره",
      badge: "سنتی",
      badgeSale: true
    },
    {
      id: "black-tea",
      name: "چای سیاه بهارهٔ لاهیجان",
      cat: "tea",
      catName: "چای لاهیجان",
      desc: "دو برگی و یک غنچه از ارتفاعات لنگرود؛ رنگ کهربایی بدون هیچ اسانس.",
      price: 385000,
      oldPrice: 420000,
      weight: "بستهٔ ۵۰۰ گرمی",
      rating: 4.9,
      reviews: 172,
      img: "assets/images/product-black-tea.jpg",
      alt: "قوطی چای سیاه با برگ‌های خشک",
      badge: "برداشت بهاره",
      badgeSale: true
    },
    {
      id: "green-tea",
      name: "چای سبز لاهیجان",
      cat: "tea",
      catName: "چای لاهیجان",
      desc: "خشک‌شدهٔ سریع برای حفظ سبزی برگ؛ ملایم، گیاهی و بدون تلخیِ سوخته.",
      price: 290000,
      oldPrice: null,
      weight: "بستهٔ ۵۰۰ گرمی",
      rating: 4.6,
      reviews: 59,
      img: "assets/images/product-green-tea.jpg",
      alt: "چای سبز در کاسه سفالی کنار پاکت کرم",
      badge: null,
      badgeSale: false
    },
    {
      id: "aromatic",
      name: "چای معطر گل محمدی و پرتقال",
      cat: "tea",
      catName: "چای لاهیجان",
      desc: "ترکیب چای سیاه با گل‌های خشک محلی و پوست پرتقال کوهستان.",
      price: 320000,
      oldPrice: null,
      weight: "بستهٔ ۵۰۰ گرمی",
      rating: 4.7,
      reviews: 43,
      img: "assets/images/product-aromatic.jpg",
      alt: "چای معطر با گل محمدی و دارچین در شیشه",
      badge: "ویژه",
      badgeSale: false
    },
    {
      id: "combo-gift",
      name: "پک هدیهٔ ترکیبی برنج و چای",
      cat: "combo",
      catName: "بسته‌های ترکیبی",
      desc: "دو کیلو برنج هاشمی + ۵۰۰ گرم چای بهاره در جعبهٔ کتانی با روبان سبز.",
      price: 890000,
      oldPrice: 980000,
      weight: "جعبهٔ هدیه",
      rating: 5.0,
      reviews: 91,
      img: "assets/images/product-combo.jpg",
      alt: "جعبه هدیه ترکیبی برنج و چای با روبان",
      badge: "هدیه",
      badgeSale: true
    },
    {
      id: "olive-oil",
      name: "روغن زیتون گیله‌ده",
      cat: "special",
      catName: "محصولات ویژه",
      desc: "فشار سرد زیتون‌های رودبار؛ سبزِ خالص با اسیدیتهٔ زیر ۰٫۸ درصد.",
      price: 495000,
      oldPrice: null,
      weight: "بطری ۱ لیتری",
      rating: 4.8,
      reviews: 37,
      img: "assets/images/product-oliveoil.jpg",
      alt: "بطری روغن زیتون با شاخه زیتون",
      badge: "محلی",
      badgeSale: false
    }
  ];

  /* ==========================================================
     ۲) وضعیت: فیلترها و سبد خرید (ذخیره در localStorage)
     ========================================================== */
  var state = {
    cat: "all",
    query: ""
  };

  var CART_KEY = "sabzkhanegilan_cart_v1";
  var FREE_SHIPPING_LIMIT = 500000; // تومان
  var cart = loadCart();
  var cartMemoryFallback = null;

  /** خواندن سبد از localStorage (با مقاومت در برابر خطای دسترسی) */
  function loadCart() {
    try {
      var raw = window.localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      // در برخی مرورگرها/محیط‌های sandbox دسترسی localStorage ممکن نیست
      return cartMemoryFallback ? cartMemoryFallback : {};
    }
  }

  /** نوشتن سبد در localStorage */
  function saveCart() {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {
      cartMemoryFallback = cart; // نگه‌داری در حافظه برای همین نشست
    }
  }

  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function cartCount() {
    var total = 0;
    for (var id in cart) {
      if (Object.prototype.hasOwnProperty.call(cart, id)) total += cart[id];
    }
    return total;
  }

  function cartTotal() {
    var sum = 0;
    for (var id in cart) {
      if (Object.prototype.hasOwnProperty.call(cart, id)) {
        var p = findProduct(id);
        if (p) sum += p.price * cart[id];
      }
    }
    return sum;
  }

  /* ==========================================================
     ۳) رندر محصولات + فیلتر و جستجو
     ========================================================== */
  var grid = $("#products-grid");
  var emptyMsg = $("#products-empty");

  function starIcon(filled) {
    return '<svg class="icon" aria-hidden="true"><use href="#i-star' + (filled ? "" : "-outline") + '"></use></svg>';
  }

  /** ساخت کارت محصول به‌صورت HTML */
  function productCardHTML(p) {
    var badge = p.badge
      ? '<span class="p-card__badge' + (p.badgeSale ? " p-card__badge--sale" : "") + '">' + p.badge + "</span>"
      : "";
    var oldPrice = p.oldPrice
      ? '<del class="p-card__price-old">' + faPrice(p.oldPrice) + "</del>"
      : "";
    return (
      '<article class="p-card" data-id="' + p.id + '">' +
        '<div class="p-card__media">' +
          '<img src="' + p.img + '" alt="' + p.alt + '" width="1024" height="1024" loading="lazy">' +
          badge +
        "</div>" +
        '<div class="p-card__body">' +
          '<p class="p-card__cat">' + p.catName + "</p>" +
          '<h3 class="p-card__name">' + p.name + "</h3>" +
          '<p class="p-card__desc">' + p.desc + "</p>" +
          '<div class="p-card__meta">' +
            '<span class="p-card__rating" aria-label="امتیاز ' + faNum(p.rating) + ' از ۵ بر اساس ' + faNum(p.reviews) + ' دیدگاه">' +
              starIcon(true) + "<b>" + faNum(p.rating) + "</b> (" + faNum(p.reviews) + " دیدگاه)" +
            "</span>" +
            '<span class="p-card__weight">' + p.weight + "</span>" +
          "</div>" +
          '<div class="p-card__price-row">' +
            '<span class="p-card__price">' + faPrice(p.price) + "</span>" +
            oldPrice +
          "</div>" +
          '<button type="button" class="p-card__add" data-add="' + p.id + '" aria-label="افزودن ' + p.name + ' به سبد خرید">' +
            '<svg class="icon" aria-hidden="true"><use href="#i-cart"></use></svg> افزودن به سبد' +
          "</button>" +
        "</div>" +
      "</article>"
    );
  }

  /** اعمال فیلتر دسته + جستجو و رندر گرید */
  function renderProducts() {
    if (!grid) return;
    var q = state.query.trim();
    var list = PRODUCTS.filter(function (p) {
      var okCat = state.cat === "all" || p.cat === state.cat;
      var okQuery = !q || (p.name + " " + p.desc + " " + p.catName).indexOf(q) !== -1;
      return okCat && okQuery;
    });
    grid.innerHTML = list.map(productCardHTML).join("");
    if (emptyMsg) emptyMsg.hidden = list.length > 0;
  }

  /** تغییر دستهٔ فیلتر و همگام‌سازی چیپ‌ها */
  function setCategory(cat) {
    state.cat = cat;
    $$(".chip[data-filter]").forEach(function (chip) {
      var active = chip.getAttribute("data-filter") === cat;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
    renderProducts();
  }

  /* کلیک چیپ‌های فیلتر */
  $$(".chip[data-filter]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      setCategory(chip.getAttribute("data-filter"));
    });
  });

  /* جستجو با debounce کوچک برای جلوگیری از رندر بی‌مورد */
  var searchTimer = null;
  function setQuery(value) {
    state.query = value;
    // همگام‌سازی دو فیلد جستجو (هدر و بخش محصولات)
    $$('[data-sync="product-search"]').forEach(function (input) {
      if (input.value !== value) input.value = value;
    });
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderProducts, 120);
  }

  $$('[data-sync="product-search"]').forEach(function (input) {
    input.addEventListener("input", function () { setQuery(input.value); });
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault();
        scrollToSection("products");
        closeHeaderSearch();
      }
    });
  });

  /* ==========================================================
     ۴) سبد خرید: افزودن، تغییر تعداد، حذف، رندر کشو
     ========================================================== */
  var cartDrawer = $("#cart-drawer");
  var cartItemsBox = $("#cart-items");
  var cartTotalEl = $("#cart-total");
  var cartCountEl = $("#cart-count");
  var cartFabCount = $("#cart-fab-count");
  var cartCountLive = $("#cart-count-live");
  var shipBox = $("#cart-ship");
  var shipText = $("#cart-ship-text");
  var shipBar = $("#cart-ship-bar");
  var shipFill = $("#cart-ship-fill");
  var checkoutBtn = $("#cart-checkout");

  function addToCart(id, qty) {
    cart[id] = (cart[id] || 0) + (qty || 1);
    saveCart();
    refreshCartUI(true);
    toast(findProduct(id).name + " به سبد اضافه شد");
  }

  function changeQty(id, delta) {
    if (!cart[id]) return;
    cart[id] += delta;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
    refreshCartUI(false);
  }

  function removeFromCart(id) {
    delete cart[id];
    saveCart();
    refreshCartUI(false);
  }

  /** رندر آیتم‌های داخل کشو */
  function renderCartItems() {
    if (!cartItemsBox) return;
    var ids = Object.keys(cart);
    if (!ids.length) {
      cartItemsBox.innerHTML =
        '<div class="cart-empty">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-cart"></use></svg>' +
          "<p>سبد خرید شما خالی است.<br>یک استکان چای بهاره را امتحان کنید!</p>" +
        "</div>";
      return;
    }
    cartItemsBox.innerHTML = ids.map(function (id) {
      var p = findProduct(id);
      if (!p) return "";
      return (
        '<div class="cart-item" data-id="' + id + '">' +
          '<img class="cart-item__img" src="' + p.img + '" alt="' + p.alt + '" width="1024" height="1024" loading="lazy">' +
          '<div>' +
            '<p class="cart-item__name">' + p.name + "</p>" +
            '<p class="cart-item__price">' + faPrice(p.price) + "</p>" +
            '<span class="cart-item__qty">' +
              '<button type="button" data-inc="' + id + '" aria-label="افزایش تعداد ' + p.name + '"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg></button>' +
              '<span class="cart-item__qty-value">' + faNum(cart[id]) + "</span>" +
              '<button type="button" data-dec="' + id + '" aria-label="کاهش تعداد ' + p.name + '"><svg class="icon" aria-hidden="true"><use href="#i-minus"></use></svg></button>' +
            "</span>" +
          "</div>" +
          '<button type="button" class="icon-btn cart-item__remove" data-remove="' + id + '" aria-label="حذف ' + p.name + ' از سبد">' +
            '<svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>' +
          "</button>" +
        "</div>"
      );
    }).join("");
  }

  /** به‌روزرسانی نوار ارسال رایگان */
  function renderShipping(total) {
    if (!shipBox || !shipText) return;
    shipBox.hidden = total >= FREE_SHIPPING_LIMIT;
    var remain = Math.max(FREE_SHIPPING_LIMIT - total, 0);
    if (total > 0 && remain > 0) {
      shipText.textContent = "تا ارسال رایگان " + faPrice(remain) + " باقی مانده";
    }
    var pct = Math.min(Math.round((total / FREE_SHIPPING_LIMIT) * 100), 100);
    if (shipFill) shipFill.style.width = pct + "%";
    if (shipBar) shipBar.setAttribute("aria-valuenow", String(pct));
  }

  /** ر hiệu گرید شمارندهٔ سبد + جمع کل */
  function refreshCartUI(bump) {
    var total = cartTotal();
    var count = cartCount();
    if (cartTotalEl) cartTotalEl.textContent = faPrice(total);
    if (cartCountEl) {
      cartCountEl.textContent = faNum(count);
      if (bump) {
        cartCountEl.classList.add("is-bumped");
        setTimeout(function () { cartCountEl.classList.remove("is-bumped"); }, 300);
      }
    }
    if (cartFabCount) cartFabCount.textContent = faNum(count);
    if (cartCountLive) {
      cartCountLive.textContent = count
        ? faNum(count) + " قلم کالا در سبد خرید"
        : "سبد خرید خالی است";
    }
    if (checkoutBtn) checkoutBtn.disabled = count === 0;
    var fab = $("#cart-fab");
    if (fab) fab.classList.toggle("is-visible", count > 0);
    renderCartItems();
    renderShipping(total);
  }

  /* کلیک روی دکمه‌های «افزودن» داخل گرید محصولات */
  document.addEventListener("click", function (ev) {
    var addBtn = ev.target.closest("[data-add]");
    if (addBtn) {
      addToCart(addBtn.getAttribute("data-add"), 1);
      return;
    }
    var incBtn = ev.target.closest("[data-inc]");
    if (incBtn) { changeQty(incBtn.getAttribute("data-inc"), +1); return; }
    var decBtn = ev.target.closest("[data-dec]");
    if (decBtn) { changeQty(decBtn.getAttribute("data-dec"), -1); return; }
    var rmBtn = ev.target.closest("[data-remove]");
    if (rmBtn) { removeFromCart(rmBtn.getAttribute("data-remove")); return; }

    // لینک‌های فیلتر دسته (کارت‌های دسته‌بندی و فوتر)
    var catLink = ev.target.closest("[data-cat-filter]");
    if (catLink) {
      setCategory(catLink.getAttribute("data-cat-filter"));
      // اسکرول نرم ادامه می‌یابد؛ مقدار پیش‌فرض لنگر را برنمی‌داریم
    }
  });

  /* ==========================================================
     ۵) کشوها: سبد خرید، منوی موبایل، جستجوی هدر
     ========================================================== */
  var overlay = $("#overlay");
  var menuToggle = $("#menu-toggle");
  var mobileNav = $("#mobile-nav");
  var cartToggle = $("#cart-toggle");
  var body = document.body;

  function openOverlay() {
    if (!overlay) return;
    overlay.hidden = false;
    requestAnimationFrame(function () { overlay.classList.add("is-visible"); });
  }

  function closeOverlay() {
    if (!overlay) return;
    overlay.classList.remove("is-visible");
    setTimeout(function () { overlay.hidden = true; }, 280);
  }

  function lockScroll(lock) {
    body.classList.toggle("no-scroll", lock);
    body.style.overflow = lock ? "hidden" : "";
  }

  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.hidden = false;
    requestAnimationFrame(function () { cartDrawer.classList.add("is-open"); });
    openOverlay();
    lockScroll(true);
    if (cartToggle) cartToggle.setAttribute("aria-expanded", "true");
    var closeBtn = $("#cart-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeCart() {
    if (!cartDrawer || cartDrawer.hidden) return;
    cartDrawer.classList.remove("is-open");
    closeOverlay();
    lockScroll(false);
    if (cartToggle) {
      cartToggle.setAttribute("aria-expanded", "false");
      cartToggle.focus();
    }
    setTimeout(function () { cartDrawer.hidden = true; }, 350);
  }

  function openMenu() {
    if (!mobileNav) return;
    mobileNav.hidden = false;
    requestAnimationFrame(function () { mobileNav.classList.add("is-open"); });
    openOverlay();
    lockScroll(true);
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "true");
    var closeBtn = $("#menu-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeMenu() {
    if (!mobileNav || mobileNav.hidden) return;
    mobileNav.classList.remove("is-open");
    closeOverlay();
    lockScroll(false);
    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.focus();
    }
    setTimeout(function () { mobileNav.hidden = true; }, 350);
  }

  if (cartToggle) cartToggle.addEventListener("click", openCart);
  if (menuToggle) menuToggle.addEventListener("click", openMenu);

  var cartClose = $("#cart-close");
  if (cartClose) cartClose.addEventListener("click", closeCart);
  var menuClose = $("#menu-close");
  if (menuClose) menuClose.addEventListener("click", closeMenu);

  if (overlay) {
    overlay.addEventListener("click", function () {
      closeCart();
      closeMenu();
    });
  }

  /* بستن با کلید Escape */
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      closeCart();
      closeMenu();
      closeHeaderSearch();
    }
  });

  /* جستجوی هدر */
  var searchToggle = $("#search-toggle");
  var searchBox = $("#search-box");
  var searchInput = $("#search-input");

  function openHeaderSearch() {
    if (!searchBox) return;
    searchBox.hidden = false;
    if (searchToggle) searchToggle.setAttribute("aria-expanded", "true");
    if (searchInput) searchInput.focus();
  }

  function closeHeaderSearch() {
    if (!searchBox || searchBox.hidden) return;
    searchBox.hidden = true;
    if (searchToggle) searchToggle.setAttribute("aria-expanded", "false");
  }

  if (searchToggle) {
    searchToggle.addEventListener("click", function () {
      if (searchBox && searchBox.hidden) openHeaderSearch();
      else closeHeaderSearch();
    });
  }
  var searchClose = $("#search-close");
  if (searchClose) searchClose.addEventListener("click", closeHeaderSearch);

  if (searchInput) {
    searchInput.setAttribute("data-sync", "product-search");
    searchInput.addEventListener("input", function () { setQuery(searchInput.value); });
  }

  /* ==========================================================
     ۶) اسکرول نرم با احتساب ارتفاع هدر
     ========================================================== */
  function scrollToSection(id) {
    var target = document.getElementById(id);
    if (!target) return;
    var header = $("#site-header");
    var offset = header ? header.offsetHeight + 12 : 0;
    var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({
      top: top,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
  }

  /* همهٔ لینک‌های داخلی (#…) با اسکرول نرم و بستن منو */
  document.addEventListener("click", function (ev) {
    var link = ev.target.closest('a[href^="#"]');
    if (!link) return;
    var hash = link.getAttribute("href");
    if (hash.length < 2) {
      ev.preventDefault();
      return;
    }
    ev.preventDefault();
    closeMenu();
    closeCart();
    scrollToSection(hash.slice(1));
  });

  /* ==========================================================
     ۷) تب‌های راهنما (چای / برنج)
     ========================================================== */
  var tabs = $$(".tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () { activateTab(tab); });
  });

  function activateTab(activeTab) {
    tabs.forEach(function (tab) {
      var isActive = tab === activeTab;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
      tab.tabIndex = isActive ? 0 : -1;
      var panel = document.getElementById(tab.getAttribute("aria-controls"));
      if (panel) panel.hidden = !isActive;
    });
  }

  /* پیمایش تب‌ها با کلیدهای جهت */
  var tablist = $(".tabs");
  if (tablist) {
    tablist.addEventListener("keydown", function (ev) {
      if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
      var current = tabs.findIndex(function (t) { return t.classList.contains("is-active"); });
      if (current === -1) return;
      var dir = ev.key === "ArrowLeft" ? 1 : -1; // در RTL، چپ یعنی جلو
      var next = (current + dir + tabs.length) % tabs.length;
      activateTab(tabs[next]);
      tabs[next].focus();
    });
  }

  /* ==========================================================
     ۸) آکاردئون سوالات متداول
     ========================================================== */
  $$(".acc-item").forEach(function (item) {
    var btn = $(".acc-item__btn", item);
    var panel = $(".acc-item__panel", item);
    if (!btn || !panel) return;

    btn.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      // فقط یک آیتم باز بماند
      $$(".acc-item.is-open").forEach(function (openItem) {
        if (openItem !== item) collapse(openItem);
      });
      if (isOpen) collapse(item);
      else expand(item);
    });

    function expand(targetItem) {
      var b = $(".acc-item__btn", targetItem);
      var p = $(".acc-item__panel", targetItem);
      targetItem.classList.add("is-open");
      if (b) b.setAttribute("aria-expanded", "true");
      if (p) {
        p.hidden = false;
        p.style.maxHeight = p.scrollHeight + "px";
      }
    }

    function collapse(targetItem) {
      var b = $(".acc-item__btn", targetItem);
      var p = $(".acc-item__panel", targetItem);
      targetItem.classList.remove("is-open");
      if (b) b.setAttribute("aria-expanded", "false");
      if (p) {
        p.style.maxHeight = "0px";
        // پس از پایان انیمیشن مخفی شود تا در پیمایش کیبورد ظاهر نشود
        window.setTimeout(function () {
          if (!targetItem.classList.contains("is-open")) p.hidden = true;
        }, 360);
      }
    }
  });

  /* ==========================================================
     ۹) انیمیشن ظهور + شمارنده‌های آماری (IntersectionObserver)
     ========================================================== */
  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (prefersReducedMotion) {
      el.textContent = faNum(target);
      return;
    }
    var duration = 1400;
    var start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = faNum(Math.round(target * eased));
      if (progress < 1) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        // شمارنده‌های داخل بلوک قابل‌مشاهده
        $$("[data-count]", entry.target.parentNode).forEach(function (c) {
          if (!c.dataset.done) {
            c.dataset.done = "1";
            animateCounter(c);
          }
        });
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    $$(".reveal").forEach(function (el) { revealObserver.observe(el); });
    $$(".story__stats").forEach(function (el) { revealObserver.observe(el); });
  } else {
    // مرورگرهای قدیمی: همه‌چیز بدون انیمیشن نمایش داده شود
    $$(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
    $$("[data-count]").forEach(animateCounter);
  }

  /* ==========================================================
     ۱۰) هدر چسبان + اسکرول‌اسپای منو
     ========================================================== */
  var header = $("#site-header");
  var navLinks = $$(".nav__link");

  function onScroll() {
    if (header) header.classList.toggle("header--scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window) {
    var sections = ["hero", "categories", "products", "story", "guide", "blog", "faq"];
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spyObserver.observe(sec);
    });
  }

  /* ==========================================================
     ۱۱) خبرنامه (دمو) + Toast + چرخش پیام تاپ‌بار
     ========================================================== */
  var newsForm = $("#newsletter-form");
  var newsMsg = $("#newsletter-msg");
  if (newsForm && newsMsg) {
    newsForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = $("#newsletter-email");
      var value = email ? email.value.trim() : "";
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      if (!ok) {
        newsMsg.textContent = "لطفاً یک نشانی ایمیل معتبر وارد کنید.";
        if (email) email.focus();
        return;
      }
      newsMsg.textContent = "عضویت شما ثبت شد! اولین خبرِ برداشت به خدمتتان.";
      newsForm.reset();
      toast("به خانوادهٔ سبزخانه خوش آمدید");
    });
  }

  var toastEl = $("#toast");
  var toastText = $("#toast-text");
  var toastTimer = null;
  function toast(message) {
    if (!toastEl || !toastText) return;
    toastText.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(function () { toastEl.classList.add("is-visible"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
      setTimeout(function () { toastEl.hidden = true; }, 350);
    }, 2600);
  }

  /* چرخش پیام‌های تاپ‌بار */
  var topbarMsg = $("#topbar-msg");
  var topbarMessages = [
    { icon: "i-truck", text: "ارسال رایگان برای سفارش‌های بالای ۵۰۰ هزار تومان" },
    { icon: "i-shield", text: "تاریخ برداشت روی هر پاکت؛ نه تاریخ بسته‌بندی" },
    { icon: "i-pin", text: "ارسال هم‌روز برای تمام شهرهای گیلان" }
  ];
  var topbarIndex = 0;
  if (topbarMsg) {
    setInterval(function () {
      topbarIndex = (topbarIndex + 1) % topbarMessages.length;
      var msg = topbarMessages[topbarIndex];
      topbarMsg.classList.add("is-fading");
      setTimeout(function () {
        topbarMsg.innerHTML =
          '<svg class="icon" aria-hidden="true"><use href="#' + msg.icon + '"></use></svg>' + msg.text;
        topbarMsg.classList.remove("is-fading");
      }, 400);
    }, 6000);
  }

  /* دکمهٔ شناور سبد خرید در موبایل */
  var fab = $("#cart-fab");
  if (fab) {
    fab.addEventListener("click", function (ev) {
      ev.preventDefault();
      openCart();
    });
  }

  /* دکمهٔ پرداخت: چون دمو است، پیام می‌دهد */
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function () {
      toast("این یک دموی نمایشی است؛ پرداخت واقعی انجام نمی‌شود");
    });
  }

  /* ---------- راه‌اندازی اولیه ---------- */
  renderProducts();
  refreshCartUI(false);
})();
