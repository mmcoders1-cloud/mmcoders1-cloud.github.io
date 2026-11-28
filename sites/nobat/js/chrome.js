(function () {
  "use strict";

  const S = window.NobatStore;
  const user = S.currentUser();
  const page = (document.body.dataset.page || "").replace(".html", "");

  function navLink(href, label, key) {
    return `<a href="${href}" class="${page === key ? "active" : ""}">${label}</a>`;
  }

  const header = `
<header class="navbar" id="navbar">
    <div class="container nav-inner">
        <a href="index.html" class="brand">
            <span class="brand-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M7 2v20M17 2v20M3 6h4M3 18h4M17 6h4M17 18h4M9 4l3 4 3-4M9 20l3-4 3 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </span>
            <span class="brand-text">نوبـت</span>
        </a>
        <nav class="nav-links" id="navLinks">
            ${navLink("index.html", "خانه", "index")}
            ${navLink("salons.html", "سالن‌ها", "salons")}
            <a href="index.html#how">نحوه کار</a>
            <a href="index.html#features">امکانات</a>
            ${user && user.role === "salon" ? navLink("dashboard.html", "پنل سالن", "dashboard") : ""}
            ${user && user.role === "admin" ? navLink("admin.html", "پنل مدیریت", "admin") : ""}
            ${user && user.role === "user" ? navLink("account.html", "نوبت‌های من", "account") : ""}
        </nav>
        <div class="nav-actions">
            ${user ? `
                <div class="user-chip">
                    <span class="user-avatar">${user.name.slice(0, 1)}</span>
                    <span class="user-name">${user.name}</span>
                </div>
                <a href="#" class="btn btn-ghost btn-sm" id="logoutBtn">خروج</a>
            ` : `
                <a href="login.html" class="btn btn-ghost btn-sm">ورود</a>
                <a href="register.html" class="btn btn-primary btn-sm">ثبت‌نام سالن</a>
            `}
            <button class="nav-toggle" id="navToggle" aria-label="منو">
                <span></span><span></span><span></span>
            </button>
        </div>
    </div>
</header>`;

  const footer = `
<footer class="footer">
    <div class="container footer-grid">
        <div class="footer-brand">
            <a href="index.html" class="brand">
                <span class="brand-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M7 2v20M17 2v20M3 6h4M3 18h4M17 6h4M17 18h4M9 4l3 4 3-4M9 20l3-4 3 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </span>
                <span class="brand-text">نوبـت</span>
            </a>
            <p>سامانه هوشمند رزرو نوبت<br>آرایشگاه و سالن‌های زیبایی</p>
        </div>
        <div class="footer-col">
            <h4>دسترسی سریع</h4>
            <a href="index.html">خانه</a>
            <a href="salons.html">لیست سالن‌ها</a>
            <a href="register.html">ثبت‌نام سالن</a>
            <a href="login.html">ورود</a>
        </div>
        <div class="footer-col">
            <h4>امکانات</h4>
            <a href="index.html#features">رزرو آنلاین</a>
            <a href="index.html#features">پنل سالن</a>
            <a href="index.html#features">پنل مدیریت</a>
            <a href="index.html#features">درگاه پرداخت</a>
        </div>
        <div class="footer-col">
            <h4>تماس</h4>
            <a href="tel:+982100000000">۰۲۱-۰۰۰۰۰۰۰۰</a>
            <a href="mailto:info@nobat.ir">info@nobat.ir</a>
            <p class="footer-addr">تهران، ایران</p>
        </div>
    </div>
    <div class="footer-bottom">
        <div class="container">
            <p>© ۱۴۰۴ نوبـت — تمامی حقوق محفوظ است.</p>
            <p class="footer-credit">طراحی و توسعه با ❤ توسط MM Coders</p>
        </div>
    </div>
</footer>`;

  const flashes = S.consumeFlash();
  const flashHtml = flashes.length ? `<div class="flash-container">${flashes.map((f) => `
        <div class="flash flash-${f.type}">
            <span>${f.msg}</span>
            <button class="flash-close" onclick="this.parentElement.remove()">×</button>
        </div>`).join("")}</div>` : "";

  const mountHead = document.getElementById("site-header");
  const mountFoot = document.getElementById("site-footer");
  if (mountHead) mountHead.outerHTML = header + flashHtml;
  else document.body.insertAdjacentHTML("afterbegin", header + flashHtml);
  if (mountFoot) mountFoot.outerHTML = footer;
  else document.body.insertAdjacentHTML("beforeend", footer);

  document.getElementById("logoutBtn")?.addEventListener("click", (e) => {
    e.preventDefault();
    S.logout();
    S.flash("success", "خروج انجام شد.");
    location.href = "index.html";
  });
})();
