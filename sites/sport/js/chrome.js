(function () {
  "use strict";

  const S = window.SportStore;
  const M = S.meta;
  const page = document.body.dataset.page || "";
  const prefix = document.body.dataset.prefix || "";
  const flash = S.consumeFlash();

  function nav(href, label, key) {
    return `<a href="${prefix}${href}" class="${page === key ? "active" : ""}">${label}</a>`;
  }

  const header = `
<div class="page-bg" aria-hidden="true"></div>
<div class="noise" aria-hidden="true"></div>
<div class="topbar">
    <div class="container topbar-inner">
        <span>ارسال سریع به سراسر ایران</span>
        <span class="topbar-dot"></span>
        <span>ضمانت اصالت کالا</span>
        <span class="topbar-dot"></span>
        <a href="tel:02191098765">${M.phone}</a>
    </div>
</div>
<header class="site-header" id="siteHeader">
    <div class="container header-inner">
        <a class="brand" href="${prefix}index.html">
            <span class="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 48 48" width="36" height="36"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 28c4-10 16-10 20 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="18" r="4" fill="currentColor"/></svg>
            </span>
            <span class="brand-text">
                <strong>${M.name}</strong>
                <small>${M.tagline}</small>
            </span>
        </a>
        <button class="nav-toggle" id="navToggle" aria-label="منو" type="button">
            <span></span><span></span><span></span>
        </button>
        <nav class="main-nav" id="mainNav">
            <form class="header-search" action="${prefix}products.html" method="get">
                <input type="search" name="q" placeholder="جستجوی محصول..." aria-label="جستجو">
            </form>
            ${nav("index.html", "خانه", "home")}
            ${nav("products.html", "فروشگاه", "products")}
            ${nav("about.html", "درباره ما", "about")}
            ${nav("contact.html", "تماس با ما", "contact")}
            <a href="${prefix}cart.html" class="cart-link ${page === "cart" ? "active" : ""}">
                سبد خرید
                <span class="badge" id="cartBadge">${S.cartCount()}</span>
            </a>
        </nav>
    </div>
</header>`;

  const footer = `
<footer class="site-footer">
    <div class="container footer-grid">
        <div>
            <h3>${M.name}</h3>
            <p>فروشگاه تخصصی لوازم ورزشی — از دویدن و باشگاه تا شنا، یوگا و ورزش‌های تیمی. خرید آسان، ارسال سریع و پشتیبانی واقعی.</p>
            <div class="footer-social">
                <span>اینستاگرام</span>
                <span>تلگرام</span>
                <span>واتساپ</span>
            </div>
        </div>
        <div>
            <h4>دسترسی سریع</h4>
            <a href="${prefix}products.html">فروشگاه</a>
            <a href="${prefix}about.html">درباره ما</a>
            <a href="${prefix}contact.html">تماس و پشتیبانی</a>
            <a href="${prefix}cart.html">سبد خرید</a>
        </div>
        <div>
            <h4>ارتباط با ما</h4>
            <p>${M.address}</p>
            <p>${M.phone}</p>
            <p>${M.mobile}</p>
            <p>${M.email}</p>
            <p>${M.hours}</p>
        </div>
    </div>
    <div class="footer-bottom">
        <div class="container footer-bottom-inner">
            <span>© ۱۴۰۴ ${M.name} — همه حقوق محفوظ است.</span>
            <a class="staff-link" href="${prefix}admin/login.html">ورود کارکنان</a>
        </div>
    </div>
</footer>`;

  const flashHtml = flash ? `<div class="container"><div class="alert alert-${flash.type} reveal" role="alert">${flash.message}</div></div>` : "";

  const h = document.getElementById("site-header");
  const f = document.getElementById("site-footer");
  if (h) h.outerHTML = header;
  if (f) f.outerHTML = footer;
  const main = document.querySelector("main.site-main");
  if (main && flashHtml) main.insertAdjacentHTML("afterbegin", flashHtml);
})();
