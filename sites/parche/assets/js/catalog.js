(function () {
  "use strict";

  const catalog = window.PARCHE_CATALOG || { categories: [], products: [] };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function asset(path) {
    return "assets/" + String(path || "").replace(/^\//, "");
  }

  function toman(amount) {
    return Number(amount).toLocaleString("en-US") + " تومان";
  }

  function findProductBySlug(slug) {
    return catalog.products.find((item) => item.slug === slug) || null;
  }

  function findCategory(slug) {
    return catalog.categories.find((item) => item.slug === slug) || null;
  }

  function filterProducts(category, query) {
    let products = catalog.products.slice();

    if (category) {
      products = products.filter((item) => item.category === category);
    }

    if (query) {
      const q = query.toLowerCase();
      products = products.filter((item) =>
        (item.name + " " + item.desc).toLowerCase().includes(q)
      );
    }

    return products;
  }

  function renderProductCard(product) {
    const badgeClass = !product.stock || product.badge === "ناموجود" ? " out" : "";
    const badge = product.badge
      ? `<span class="badge${badgeClass}">${escapeHtml(product.badge)}</span>`
      : "";
    const oldPrice = product.old_price
      ? `<s>${escapeHtml(toman(product.old_price))}</s>`
      : "";
    const disabled = product.stock ? "" : " disabled";

    return `
    <article class="product reveal">
        <a class="product-media" href="product.html?slug=${encodeURIComponent(product.slug)}">
            ${badge}
            <img src="${escapeHtml(asset(product.image))}" alt="${escapeHtml(product.name)}" loading="lazy" width="450" height="560">
        </a>
        <div class="product-body">
            <h3><a href="product.html?slug=${encodeURIComponent(product.slug)}">${escapeHtml(product.name)}</a></h3>
            <div class="meta">
                <span>${escapeHtml(product.width)}</span>
                <span>·</span>
                <span>قیمت هر ${escapeHtml(product.unit)}</span>
            </div>
            <div class="price-row">
                <div class="price">
                    ${escapeHtml(toman(product.price))}
                    ${oldPrice}
                </div>
                <button
                    type="button"
                    class="add-btn"
                    aria-label="افزودن به سبد"
                    data-add-cart
                    data-id="${product.id}"
                    data-name="${escapeHtml(product.name)}"
                    data-price="${product.price}"
                    data-image="${escapeHtml(asset(product.image))}"
                    ${disabled}
                >+</button>
            </div>
        </div>
    </article>`;
  }

  const featuredGrid = document.querySelector("[data-featured-products]");
  if (featuredGrid) {
    featuredGrid.innerHTML = catalog.products.slice(0, 8).map(renderProductCard).join("");
  }

  const catGrid = document.querySelector("[data-category-grid]");
  if (catGrid) {
    catGrid.innerHTML = catalog.categories
      .map(
        (cat) => `
            <a class="cat-item reveal" href="shop.html?cat=${encodeURIComponent(cat.slug)}">
                <img src="${escapeHtml(asset(cat.image))}" alt="${escapeHtml(cat.name)}" loading="lazy" width="600" height="400">
                <div class="cat-body">
                    <h3>${escapeHtml(cat.name)}</h3>
                    <span>${escapeHtml(cat.desc)}</span>
                </div>
            </a>`
      )
      .join("");
  }

  const shopGrid = document.querySelector("[data-shop-grid]");
  if (shopGrid) {
    const params = new URLSearchParams(window.location.search);
    const cat = (params.get("cat") || "").trim();
    const q = (params.get("q") || "").trim();
    const products = filterProducts(cat || null, q || null);
    const activeCat = cat ? findCategory(cat) : null;

    const titleEl = document.querySelector("[data-shop-title]");
    const descEl = document.querySelector("[data-shop-desc]");
    if (titleEl) titleEl.textContent = activeCat ? activeCat.name : "فروشگاه پارچه";
    if (descEl) {
      if (q) {
        descEl.textContent = "نتایج جستجو برای «" + q + "»";
      } else if (activeCat) {
        descEl.textContent = activeCat.desc;
      } else {
        descEl.textContent = "همه پارچه‌ها را ببینید، فیلتر کنید و به سبد اضافه کنید.";
      }
    }

    const catSelect = document.querySelector('select[name="cat"]');
    const qInput = document.querySelector('input[name="q"]');
    if (catSelect) catSelect.value = cat;
    if (qInput) qInput.value = q;

    if (!products.length) {
      shopGrid.outerHTML =
        '<div class="cart-empty"><p>محصولی با این فیلتر پیدا نشد.</p><a class="btn btn-outline" href="shop.html">پاک کردن فیلتر</a></div>';
    } else {
      shopGrid.innerHTML = products.map(renderProductCard).join("");
    }
  }

  const productRoot = document.querySelector("[data-product-root]");
  if (productRoot) {
    const slug = (new URLSearchParams(window.location.search).get("slug") || "").trim();
    const product = slug ? findProductBySlug(slug) : null;

    if (!product) {
      document.title = "محصول یافت نشد | نگین پارچه";
      productRoot.innerHTML =
        '<section class="page-hero"><h1>محصول یافت نشد</h1><p>این پارچه در دمو موجود نیست.</p><p><a class="btn btn-solid" href="shop.html">بازگشت به فروشگاه</a></p></section>';
    } else {
      const category = findCategory(product.category);
      const related = catalog.products
        .filter((item) => item.category === product.category && item.id !== product.id)
        .slice(0, 4);

      document.title = product.name + " | نگین پارچه";
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) descMeta.setAttribute("content", product.desc);

      const oldPrice = product.old_price
        ? `<s style="display:block;font-size:1rem;color:#8a968e;font-weight:500">${escapeHtml(toman(product.old_price))}</s>`
        : "";
      const badgeSpec = product.badge
        ? `<div><span>وضعیت</span><span>${escapeHtml(product.badge)}</span></div>`
        : "";
      const catLink = category
        ? `<div class="meta"><a href="shop.html?cat=${encodeURIComponent(category.slug)}">${escapeHtml(category.name)}</a></div>`
        : "";

      productRoot.innerHTML = `
<section class="detail">
    <div class="detail-media reveal">
        <img src="${escapeHtml(asset(product.image))}" alt="${escapeHtml(product.name)}" width="900" height="900">
    </div>
    <div class="detail-info reveal">
        ${catLink}
        <h1>${escapeHtml(product.name)}</h1>
        <div class="detail-price">
            ${escapeHtml(toman(product.price))}
            <small style="font-size:.85rem;font-weight:500;color:var(--sage)"> / ${escapeHtml(product.unit)}</small>
            ${oldPrice}
        </div>
        <p>${escapeHtml(product.desc)}</p>

        <div class="specs">
            <div><span>عرض پارچه</span><span>${escapeHtml(product.width)}</span></div>
            <div><span>واحد فروش</span><span>${escapeHtml(product.unit)}</span></div>
            <div><span>موجودی</span><span>${product.stock ? "موجود" : "ناموجود"}</span></div>
            ${badgeSpec}
        </div>

        <div class="qty-row">
            <div class="qty" aria-label="تعداد متر">
                <button type="button" data-qty-change="-1">−</button>
                <input type="text" value="1" data-qty-input readonly>
                <button type="button" data-qty-change="1">+</button>
            </div>
            <button
                type="button"
                class="btn btn-solid"
                data-add-cart
                data-add-cart-detail
                data-id="${product.id}"
                data-name="${escapeHtml(product.name)}"
                data-price="${product.price}"
                data-image="${escapeHtml(asset(product.image))}"
                data-qty="1"
                ${product.stock ? "" : "disabled"}
            >
                ${product.stock ? "افزودن به سبد" : "ناموجود"}
            </button>
        </div>
    </div>
</section>
${
  related.length
    ? `<section class="section">
    <div class="section-head">
        <div>
            <h2>محصولات مرتبط</h2>
            <p>پارچه‌های هم‌دسته برای مقایسه سریع‌تر.</p>
        </div>
    </div>
    <div class="product-grid">
        ${related.map(renderProductCard).join("")}
    </div>
</section>`
    : ""
}`;
    }
  }
})();
