(function () {
  "use strict";

  const S = window.SportStore;
  S.requireAdmin("");
  const page = document.body.dataset.page || "dashboard";
  const flash = S.consumeFlash();
  const title = document.body.dataset.title || "پنل مدیریت";

  function link(href, label, key) {
    return `<a href="${href}" class="${page === key ? "active" : ""}">${label}</a>`;
  }

  document.body.classList.add("admin-body");
  document.body.insertAdjacentHTML("afterbegin", `
<div class="page-bg" aria-hidden="true"></div>
<aside class="admin-sidebar" id="adminSidebar">
    <a class="brand admin-brand" href="../index.html">
        <span class="brand-mark"><svg viewBox="0 0 48 48" width="32" height="32"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 28c4-10 16-10 20 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="18" r="4" fill="currentColor"/></svg></span>
        <span><strong>${S.meta.name}</strong><small>مدیریت فروشگاه</small></span>
    </a>
    <nav>
        ${link("index.html", "داشبورد", "dashboard")}
        ${link("products.html", "محصولات و موجودی", "products")}
        ${link("orders.html", "سفارش‌ها", "orders")}
        ${link("messages.html", "پیام مشتریان", "messages")}
        <a href="../index.html">مشاهده فروشگاه</a>
        <a href="#" id="adminLogout">خروج</a>
    </nav>
</aside>
<div class="admin-main">
    <header class="admin-top">
        <button type="button" class="nav-toggle" id="adminToggle" aria-label="منو"><span></span><span></span><span></span></button>
        <h1>${title}</h1>
    </header>
    ${flash ? `<div class="alert alert-${flash.type}">${flash.message}</div>` : ""}
    <div id="admin-content-host"></div>
</div>`);

  const content = document.getElementById("admin-content");
  const host = document.getElementById("admin-content-host");
  if (content && host) host.appendChild(content);

  document.getElementById("adminLogout")?.addEventListener("click", (e) => {
    e.preventDefault();
    S.logoutAdmin();
    location.href = "login.html";
  });
})();
