(function () {
  "use strict";
  const S = window.SportStore;
  const page = document.body.dataset.page;

  function productCard(p, i) {
    const stock = Number(p.stock);
    const stockClass = stock === 0 ? "out" : stock <= 10 ? "low" : "";
    const stockText = stock < 1 ? "ناموجود" : stock <= 5 ? "تنها " + stock + " عدد" : "موجود";
    const old = Number(p.old_price || 0);
    const badge = p.badge ? `<span class="p-badge">${p.badge}</span>` : "";
    const priceHtml = old > p.sell_price
      ? `<div class="price"><s class="old-price">${S.money(old)}</s>${S.money(p.sell_price)}</div>`
      : `<div class="price">${S.money(p.sell_price)}</div>`;
    return `<article class="product-card reveal" style="transition-delay:${Math.min(i * 0.05, 0.3)}s">
      <a class="product-media" href="product.html?id=${p.id}">
        ${badge}
        <img src="${S.imageUrl(p.image)}" alt="${p.name}">
      </a>
      <div class="product-body">
        <div class="product-cat">${p.category}</div>
        <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
        <div class="product-meta">
          ${priceHtml}
          <div class="stock ${stockClass}">${stockText}</div>
        </div>
        <button class="btn btn-primary btn-sm btn-block" data-add="${p.id}" ${stock < 1 ? "disabled" : ""} style="margin-top:.8rem">
          ${stock < 1 ? "ناموجود" : "افزودن به سبد"}
        </button>
      </div>
    </article>`;
  }

  function toast(msg) {
    let t = document.getElementById("sport-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "sport-toast";
      t.className = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function refreshBadge() {
    const b = document.getElementById("cartBadge");
    if (b) b.textContent = S.cartCount();
  }

  function bindAdd(root) {
    (root || document).querySelectorAll("[data-add]").forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", () => {
        if (S.addToCart(Number(btn.dataset.add), 1)) {
          refreshBadge();
          toast("به سبد خرید اضافه شد");
        } else {
          toast("موجودی کافی نیست");
        }
      });
    });
  }

  if (page === "home") {
    const cats = document.getElementById("home-cats");
    const icons = window.SPORT_CAT_ICONS || {};
    if (cats) {
      cats.innerHTML = S.categories().map((c) => `
        <a class="category-card reveal" href="products.html?cat=${encodeURIComponent(c.category)}">
          <img src="${S.imageUrl(icons[c.category] || "default.svg")}" alt="">
          <strong>${c.category}</strong><span>${c.cnt} محصول</span>
        </a>`).join("");
    }
    const featured = document.getElementById("home-products");
    if (featured) {
      const list = S.products({ featured: 1 }).slice(0, 8);
      featured.innerHTML = (list.length ? list : S.products().slice(0, 8)).map(productCard).join("");
      bindAdd(featured);
    }
    const latest = document.getElementById("home-latest");
    if (latest) {
      latest.innerHTML = S.products().slice(0, 4).map(productCard).join("");
      bindAdd(latest);
    }
  }

  if (page === "products") {
    const q = S.query();
    const list = S.products({ cat: q.cat || "", q: q.q || "" });
    const chips = document.getElementById("filter-chips");
    chips.innerHTML = `<a class="chip ${!q.cat ? "active" : ""}" href="products.html">همه</a>` +
      S.categories().map((c) => `<a class="chip ${q.cat === c.category ? "active" : ""}" href="products.html?cat=${encodeURIComponent(c.category)}">${c.category}</a>`).join("");
    document.querySelector('[name="q"]').value = q.q || "";
    if (q.cat) {
      const hidden = document.createElement("input");
      hidden.type = "hidden"; hidden.name = "cat"; hidden.value = q.cat;
      document.getElementById("filter-form").appendChild(hidden);
    }
    const grid = document.getElementById("products-grid");
    const count = document.getElementById("products-count");
    if (count) count.textContent = list.length ? list.length + " کالا" : "نتیجه‌ای نیست";
    grid.innerHTML = list.length ? list.map(productCard).join("") : '<div class="empty panel">محصولی پیدا نشد.</div>';
    bindAdd();
  }

  if (page === "product") {
    const p = S.product(Number(S.query().id || 0));
    if (!p) { S.flash("error", "محصول یافت نشد."); location.href = "products.html"; return; }
    const stock = Number(p.stock);
    const stockClass = stock === 0 ? "out" : stock <= 10 ? "low" : "";
    document.title = p.name + " | " + S.meta.name;
    document.getElementById("product-root").innerHTML = `
      <div class="detail-media reveal"><img src="${S.imageUrl(p.image)}" alt="${p.name}"></div>
      <div class="reveal">
        <div class="product-cat">${p.category}</div>
        <h1 style="margin:.3rem 0 .6rem;font-size:clamp(1.6rem,3vw,2.3rem)">${p.name}</h1>
        <p class="product-sku">کد محصول: <strong>${p.sku}</strong></p>
        <p style="color:var(--muted)">${p.description}</p>
        <div class="product-meta" style="justify-content:flex-start;gap:1.5rem;margin:1.2rem 0">
          <div class="price" style="font-size:1.5rem">${Number(p.old_price) > p.sell_price ? `<s class="old-price">${S.money(p.old_price)}</s>` : ""}${S.money(p.sell_price)}</div>
          <div class="stock ${stockClass}">${stock < 1 ? "ناموجود" : stock + " عدد آماده ارسال"}</div>
        </div>
        <ul class="check-list" style="margin:1rem 0 1.4rem">
          <li>ارسال سریع به سراسر ایران</li>
          <li>ضمانت اصالت و سلامت کالا</li>
          <li>امکان مشاوره قبل از خرید</li>
        </ul>
        <form id="addForm" class="form-grid" style="max-width:320px">
          <label>تعداد<input type="number" name="qty" min="1" max="${Math.max(stock, 1)}" value="1" ${stock < 1 ? "disabled" : ""}></label>
          <button class="btn btn-primary" type="submit" ${stock < 1 ? "disabled" : ""}>${stock < 1 ? "ناموجود" : "افزودن به سبد خرید"}</button>
        </form>
      </div>`;
    const related = S.products({ cat: p.category }).filter((x) => x.id !== p.id).slice(0, 4);
    const rel = document.getElementById("related-products");
    if (rel) rel.innerHTML = related.map(productCard).join("");
    bindAdd(rel);
    document.getElementById("addForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const qty = Number(new FormData(e.target).get("qty") || 1);
      if (S.addToCart(p.id, qty)) { S.flash("success", "به سبد اضافه شد."); location.href = "cart.html"; }
      else { S.flash("error", "موجودی کافی نیست."); location.reload(); }
    });
  }

  if (page === "cart") {
    const items = S.cartList();
    const root = document.getElementById("cart-root");
    if (!items.length) {
      root.innerHTML = `<div class="panel empty reveal"><p>سبد خرید خالی است.</p><a class="btn btn-primary" href="products.html">رفتن به فروشگاه</a></div>`;
    } else {
    root.innerHTML = `<div class="panel reveal table-wrap">
      <table><thead><tr><th>کالا</th><th>شناسه</th><th>قیمت</th><th>تعداد</th><th>جمع</th><th></th></tr></thead>
      <tbody>${items.map((i) => `<tr>
        <td><div style="display:flex;gap:.7rem;align-items:center"><img src="${S.imageUrl(i.image)}" width="48" height="48" style="border-radius:10px;background:#123142;padding:4px"><strong>${i.name}</strong></div></td>
        <td>${i.sku}</td><td>${S.money(i.price)}</td>
        <td><form class="qty-form" data-id="${i.id}" style="display:flex;gap:.4rem;align-items:center">
          <input class="qty-input" type="number" name="qty" min="0" max="${i.stock}" value="${i.qty}">
          <button class="btn btn-secondary btn-sm" type="submit">بروز</button>
        </form></td>
        <td>${S.money(i.price * i.qty)}</td>
        <td><button class="btn btn-secondary btn-sm" data-remove="${i.id}">حذف</button></td>
      </tr>`).join("")}</tbody></table>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-top:1.2rem">
        <button class="btn btn-secondary" id="clearCart">خالی کردن سبد</button>
        <div style="text-align:left"><div style="color:var(--muted)">جمع کل</div><div class="price" style="font-size:1.4rem">${S.money(S.cartTotal())}</div>
          <a class="btn btn-primary" href="checkout.html" style="margin-top:.7rem">ادامه و ثبت سفارش</a></div>
      </div>
    </div>`;
    document.querySelectorAll(".qty-form").forEach((f) => f.addEventListener("submit", (e) => {
      e.preventDefault();
      S.updateCart(Number(f.dataset.id), Number(new FormData(f).get("qty")));
      location.reload();
    }));
    document.querySelectorAll("[data-remove]").forEach((b) => b.addEventListener("click", () => { S.removeFromCart(Number(b.dataset.remove)); location.reload(); }));
    document.getElementById("clearCart")?.addEventListener("click", () => { S.clearCart(); location.reload(); });
    }
  }

  if (page === "checkout") {
    const items = S.cartList();
    if (!items.length) { S.flash("error", "سبد خرید خالی است."); location.href = "products.html"; return; }
    document.getElementById("checkout-summary").innerHTML = items.map((i) => `
      <div style="display:flex;justify-content:space-between;gap:1rem;padding:.55rem 0;border-bottom:1px solid var(--line)">
        <span>${i.name} × ${i.qty}</span><strong>${S.money(i.price * i.qty)}</strong>
      </div>`).join("") + `<div style="display:flex;justify-content:space-between;margin-top:1rem;font-size:1.15rem"><span>جمع کل</span><strong class="price">${S.money(S.cartTotal())}</strong></div>`;
    document.getElementById("checkoutForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = S.checkout({
        customer_name: fd.get("customer_name"),
        customer_phone: fd.get("customer_phone"),
        customer_address: fd.get("customer_address"),
      });
      if (!res.ok) { document.getElementById("checkout-error").textContent = res.message; document.getElementById("checkout-error").style.display = "block"; return; }
      S.flash("success", "سفارش #" + res.order.id + " ثبت شد.");
      location.href = "order-success.html?id=" + res.order.id;
    });
  }

  if (page === "order-success") {
    const o = S.order(Number(S.query().id || 0));
    if (!o) { location.href = "index.html"; return; }
    document.getElementById("ok-id").textContent = "#" + o.id;
    document.getElementById("ok-items").innerHTML = (o.items || []).map((it) => `<tr><td>${it.product_name}</td><td>${it.quantity}</td><td>${S.money(it.line_total)}</td></tr>`).join("");
    document.getElementById("ok-total").textContent = S.money(o.total_amount);
  }

  if (page === "contact") {
    document.getElementById("contactForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      if (!fd.get("name") || !fd.get("phone") || !fd.get("body")) {
        document.getElementById("contact-error").textContent = "نام، تلفن و متن پیام الزامی است.";
        document.getElementById("contact-error").style.display = "block";
        return;
      }
      S.addMessage({ name: fd.get("name"), phone: fd.get("phone"), email: fd.get("email"), subject: fd.get("subject"), body: fd.get("body") });
      S.flash("success", "پیام شما دریافت شد. به‌زودی با شما تماس می‌گیریم.");
      location.href = "contact.html";
    });
  }

  if (page === "admin-dash") {
    const products = S.allProducts();
    const orders = S.orders();
    const msgs = S.messages();
    const stock = products.reduce((s, p) => s + Number(p.stock), 0);
    document.getElementById("ad-sales").textContent = S.money(orders.reduce((s, o) => s + Number(o.total_amount), 0));
    document.getElementById("ad-orders").textContent = orders.length;
    document.getElementById("ad-stock").textContent = stock;
    document.getElementById("ad-unread").textContent = msgs.filter((m) => !m.is_read).length;
    const low = products.filter((p) => p.stock <= 10 && p.is_active).sort((a, b) => a.stock - b.stock).slice(0, 6);
    document.getElementById("ad-low").innerHTML = low.length ? low.map((p) => `<tr><td>${p.sku}</td><td>${p.name}</td><td class="stock ${p.stock === 0 ? "out" : "low"}">${p.stock}</td></tr>`).join("") : "<tr><td colspan='3'>همه کالاها موجودی مناسب دارند.</td></tr>";
    document.getElementById("ad-recent").innerHTML = orders.slice(0, 5).map((o) => `<tr><td>${o.id}</td><td>${o.customer_name}</td><td>${S.money(o.total_amount)}</td><td>${o.created_at}</td></tr>`).join("");
  }

  if (page === "admin-products") {
    const rows = S.allProducts();
    document.getElementById("ap-rows").innerHTML = rows.map((p) => `<tr>
      <td>${p.sku}</td><td>${p.name}</td><td>${p.category}</td>
      <td>${S.money(p.sell_price)}</td><td class="stock ${p.stock <= 10 ? "low" : ""}">${p.stock}</td>
    </tr>`).join("");
    document.getElementById("productAdd")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      S.upsertProduct({
        sku: fd.get("sku"), name: fd.get("name"), category: fd.get("category"),
        description: fd.get("description"), sell_price: fd.get("sell_price"), stock: fd.get("stock"), image: "default.svg",
      });
      S.flash("success", "محصول ذخیره شد.");
      location.reload();
    });
  }

  if (page === "admin-orders") {
    document.getElementById("ao-rows").innerHTML = S.orders().map((o) => `<tr>
      <td>${o.id}</td><td>${o.customer_name}</td><td>${o.customer_phone}</td>
      <td>${S.money(o.total_amount)}</td><td>${o.status}</td><td>${o.created_at}</td>
    </tr>`).join("");
  }

  if (page === "admin-messages") {
    document.getElementById("am-rows").innerHTML = S.messages().map((m) => `<tr>
      <td>${m.name}</td><td>${m.phone}</td><td>${m.subject}</td><td>${m.body}</td>
      <td>${m.is_read ? "خوانده" : "جدید"}</td>
      <td>${m.is_read ? "" : `<button class="btn btn-secondary btn-sm" data-read="${m.id}">علامت خوانده</button>`}</td>
    </tr>`).join("");
    document.querySelectorAll("[data-read]").forEach((b) => b.addEventListener("click", () => { S.markRead(b.dataset.read); location.reload(); }));
  }

  if (typeof window.SportInitReveal === "function") window.SportInitReveal();
})();
