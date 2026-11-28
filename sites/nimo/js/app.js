const CART_KEY = "nimo_demo_cart";

const PRODUCTS = {
  born: {
    id: "born",
    title: "کراپ شلوار دخترانه مدل BORN",
    price: 1160000,
    image: "assets/product-born.webp",
    category: "girls",
    ages: "۳ تا ۱۰ سال",
    colors: ["سدری", "سرخابی", "سورمه‌ای"],
  },
  letters: {
    id: "letters",
    title: "تیشرت شلوارک پسرانه مدل حروف",
    price: 1290000,
    image: "assets/product-letters.webp",
    category: "boys",
    ages: "۴ تا ۱۳ سال",
    colors: ["سورمه‌ای", "قهوه‌ای", "طوسی", "سفید"],
  },
  linen: {
    id: "linen",
    title: "شومیز لینن دخترانه سایز بزرگ",
    price: 895000,
    oldPrice: 1090000,
    image: "assets/product-linen.webp",
    category: "girls",
    ages: "۸ سال تا بزرگسال",
    colors: ["مشکی", "کرم", "سفید"],
    sale: true,
  },
  lv: {
    id: "lv",
    title: "کراپ فشن دخترانه مدل LV",
    price: 769000,
    image: "assets/product-lv.webp",
    category: "girls",
    ages: "۴ تا ۱۳ سال",
    colors: ["سدری", "مشکی", "سفید", "کالباسی"],
  },
  butterfly: {
    id: "butterfly",
    title: "تیشرت شلوارک دخترانه مدل پروانه",
    price: 1340000,
    image: "assets/product-butterfly.webp",
    category: "girls",
    ages: "۴ تا ۱۳ سال",
    colors: ["مشکی", "سرخابی", "قهوه‌ای"],
  },
  ninja: {
    id: "ninja",
    title: "تیشرت شلوارک پسرانه مدل نینجا",
    price: 1290000,
    image: "assets/product-ninja.webp",
    category: "boys",
    ages: "۴ تا ۱۳ سال",
    colors: ["سدری", "مشکی", "کرم", "کله‌غازی"],
  },
  west: {
    id: "west",
    title: "ست شلوارک ووست پسرانه",
    price: 1180000,
    image: "assets/product-west.webp",
    category: "boys",
    ages: "۴ تا ۱۲ سال",
    colors: ["آبی", "خاکستری"],
  },
  boxed: {
    id: "boxed",
    title: "تیشرت باکسی پسرانه مدل ۰۱",
    price: 829000,
    image: "assets/product-box-type.webp",
    category: "boys",
    ages: "۸ تا ۱۴ سال",
    colors: ["سبز پاستلی", "مشکی", "طوسی روشن"],
  },
  three: {
    id: "three",
    title: "ست سه‌تیکه دخترانه",
    price: 1490000,
    image: "assets/product-three.webp",
    category: "girls",
    ages: "۲ تا ۱۰ سال",
    colors: ["صورتی", "سفید"],
  },
  crop: {
    id: "crop",
    title: "کراپ شلوار دخترانه",
    price: 980000,
    image: "assets/product-crop-pants.webp",
    category: "girls",
    ages: "۳ تا ۱۲ سال",
    colors: ["سبز", "صورتی"],
  },
  cat: {
    id: "cat",
    title: "تیشرت زنانه طرح گربه",
    price: 549000,
    image: "assets/product-cat.webp",
    category: "girls",
    ages: "۱۴ سال تا بزرگسال",
    colors: ["سفید", "مشکی"],
  },
  baby1: {
    id: "baby1",
    title: "ست نخی نوزادی مدل خرگوش",
    price: 550000,
    oldPrice: 650000,
    image: "assets/cat-baby.webp",
    category: "baby",
    ages: "۰ تا ۱۲ ماه",
    colors: ["کرم", "صورتی"],
    sale: true,
  },
  baby2: {
    id: "baby2",
    title: "سرهمی نخی نوزادی",
    price: 445000,
    image: "assets/cat-girl-acc.webp",
    category: "baby",
    ages: "۰ تا ۹ ماه",
    colors: ["آبی", "سفید"],
  },
  jacket: {
    id: "jacket",
    title: "ژاکت بافتنی نوزادی",
    price: 450000,
    image: "assets/cat-boy-acc.webp",
    category: "baby",
    ages: "۰ تا ۳ ماه",
    colors: ["صورتی"],
  },
};

function toPersianDigits(value) {
  return String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
}

function formatPrice(n) {
  return toPersianDigits(n.toLocaleString("en-US")) + " تومان";
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function cartCount(cart = getCart()) {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function cartTotal(cart = getCart()) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function updateCartBadge() {
  const count = cartCount();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = toPersianDigits(count);
  });
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2200);
}

function addToCart(productId, qty = 1, extras = {}) {
  const product = PRODUCTS[productId];
  if (!product) return;

  const cart = getCart();
  const size = extras.size || product.ages;
  const color = extras.color || (product.colors && product.colors[0]) || "";
  const key = `${productId}|${size}|${color}`;
  const existing = cart.find((item) => item.key === key);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      key,
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      size,
      color,
      qty,
    });
  }

  saveCart(cart);
  showToast("به سبد خرید اضافه شد");
}

function removeFromCart(key) {
  saveCart(getCart().filter((item) => item.key !== key));
  renderCartPage();
}

function changeQty(key, delta) {
  const cart = getCart();
  const item = cart.find((i) => i.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty < 1) item.qty = 1;
  saveCart(cart);
  renderCartPage();
}

function renderProductCard(product) {
  const saleClass = product.sale ? " sale" : "";
  const priceHtml = product.oldPrice
    ? `<div class="price sale"><del>${formatPrice(product.oldPrice)}</del>${formatPrice(product.price)}</div>`
    : `<div class="price">${formatPrice(product.price)}</div>`;

  return `
    <article class="product-card">
      ${product.sale ? '<span class="sale-tag">آف ویژه</span>' : ""}
      <a class="product-media" href="product.html?id=${product.id}">
        <img src="${product.image}" alt="${product.title}" loading="lazy" />
      </a>
      <h3 class="product-title"><a href="product.html?id=${product.id}">${product.title}</a></h3>
      <div class="product-meta">
        ${priceHtml}
        <button class="add-btn${saleClass}" type="button" data-add="${product.id}" aria-label="افزودن به سبد">
          <span class="material-symbols-outlined">add_shopping_cart</span>
        </button>
      </div>
    </article>
  `;
}

function renderProducts(targetSelector, ids) {
  const el = document.querySelector(targetSelector);
  if (!el) return;
  const list = ids.map((id) => PRODUCTS[id]).filter(Boolean);
  el.innerHTML = list.map(renderProductCard).join("");
}

function renderCartPage() {
  const list = document.querySelector("[data-cart-list]");
  if (!list) return;

  const cart = getCart();
  const empty = document.querySelector("[data-cart-empty]");
  const content = document.querySelector("[data-cart-content]");

  if (!cart.length) {
    if (empty) empty.hidden = false;
    if (content) content.hidden = true;
    return;
  }

  if (empty) empty.hidden = true;
  if (content) content.hidden = false;

  list.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.title}" />
        <div>
          <div style="display:flex;justify-content:space-between;gap:1rem;align-items:start">
            <h3 style="margin:0 0 .5rem;font-size:1.05rem">${item.title}</h3>
            <button type="button" class="icon-btn" style="width:2.2rem;height:2.2rem" data-remove="${item.key}" aria-label="حذف">
              <span class="material-symbols-outlined">delete</span>
            </button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.85rem">
            <span class="chip-btn" style="cursor:default">سایز: ${item.size}</span>
            ${item.color ? `<span class="chip-btn" style="cursor:default;background:var(--primary-soft);color:var(--primary-deep);border-color:transparent">رنگ: ${item.color}</span>` : ""}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap">
            <div class="qty">
              <button type="button" data-qty="${item.key}" data-delta="-1">-</button>
              <span>${toPersianDigits(item.qty)}</span>
              <button type="button" data-qty="${item.key}" data-delta="1">+</button>
            </div>
            <strong style="color:var(--primary-deep)">${formatPrice(item.price * item.qty)}</strong>
          </div>
        </div>
      </div>`
    )
    .join("");

  const countEl = document.querySelector("[data-cart-items-label]");
  if (countEl) {
    countEl.textContent = `${toPersianDigits(cartCount())} کالا در سبد خرید شما وجود دارد.`;
  }

  const subtotal = cartTotal();
  const subtotalEl = document.querySelector("[data-subtotal]");
  const totalEl = document.querySelector("[data-total]");
  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (totalEl) totalEl.textContent = formatPrice(subtotal);
}

function initSlider() {
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dots = [...document.querySelectorAll(".hero-dots button")];
  if (slides.length < 2) return;

  let index = 0;
  const go = (i) => {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle("active", n === index));
    dots.forEach((d, n) => d.classList.toggle("active", n === index));
  };

  dots.forEach((dot, i) => dot.addEventListener("click", () => go(i)));
  setInterval(() => go(index + 1), 4500);
}

function initMobileNav() {
  const nav = document.querySelector(".mobile-nav");
  const openBtn = document.querySelector("[data-open-menu]");
  const closeBtn = document.querySelector("[data-close-menu]");
  if (!nav || !openBtn) return;

  const open = () => nav.classList.add("open");
  const close = () => nav.classList.remove("open");

  openBtn.addEventListener("click", open);
  closeBtn?.addEventListener("click", close);
  nav.querySelector(".mobile-nav-backdrop")?.addEventListener("click", close);
}

function initAuthTabs() {
  const tabs = document.querySelectorAll("[data-auth-tab]");
  const panels = document.querySelectorAll("[data-auth-panel]");
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const name = tab.dataset.authTab;
      tabs.forEach((t) => t.classList.toggle("active", t === tab));
      panels.forEach((p) => {
        p.hidden = p.dataset.authPanel !== name;
      });
    });
  });
}

function initProductPage() {
  const root = document.querySelector("[data-product-root]");
  if (!root) return;

  const params = new URLSearchParams(location.search);
  const id = params.get("id") || "born";
  const product = PRODUCTS[id] || PRODUCTS.born;

  root.querySelectorAll("[data-p-title]").forEach((el) => {
    el.textContent = product.title;
  });
  root.querySelector("[data-p-image]").src = product.image;
  root.querySelector("[data-p-image]").alt = product.title;
  root.querySelector("[data-p-price]").innerHTML = product.oldPrice
    ? `<del style="color:var(--muted);font-size:1rem;margin-left:.5rem">${formatPrice(product.oldPrice)}</del>${formatPrice(product.price)}`
    : formatPrice(product.price);
  root.querySelector("[data-p-ages]").textContent = `مناسب ${product.ages}`;
  root.querySelector("[data-p-desc]").textContent =
    `${product.title} با کیفیت تولید تهران، پارچه مناسب پوست کودک و رنگ‌بندی جذاب. این محصول بخشی از دموی فروشگاهی پوشاک کودک است.`;

  const colors = root.querySelector("[data-p-colors]");
  colors.innerHTML = (product.colors || [])
    .map((c, i) => `<button type="button" class="${i === 0 ? "active" : ""}">${c}</button>`)
    .join("");

  const sizes = ["۴۰", "۴۵", "۵۰", "۵۵", "۶۰", "۶۵"];
  const sizeBox = root.querySelector("[data-p-sizes]");
  sizeBox.innerHTML = sizes
    .map((s, i) => `<button type="button" class="${i === 1 ? "active" : ""}">${s}</button>`)
    .join("");

  colors.addEventListener("click", (e) => {
    if (e.target.tagName === "BUTTON") {
      colors.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
      e.target.classList.add("active");
    }
  });

  sizeBox.addEventListener("click", (e) => {
    if (e.target.tagName === "BUTTON") {
      sizeBox.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
      e.target.classList.add("active");
    }
  });

  root.querySelector("[data-p-add]")?.addEventListener("click", () => {
    const color = colors.querySelector("button.active")?.textContent || "";
    const size = sizeBox.querySelector("button.active")?.textContent || product.ages;
    addToCart(product.id, 1, { color, size });
  });
}

document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  if (add) {
    addToCart(add.dataset.add);
    return;
  }

  const remove = e.target.closest("[data-remove]");
  if (remove) {
    removeFromCart(remove.dataset.remove);
    return;
  }

  const qtyBtn = e.target.closest("[data-qty]");
  if (qtyBtn) {
    changeQty(qtyBtn.dataset.qty, Number(qtyBtn.dataset.delta));
  }
});

function revealIcons() {
  document.documentElement.classList.add("icons-ready");
}

function waitForIconFont() {
  const show = () => revealIcons();
  const timeout = setTimeout(show, 2000);

  if (!document.fonts || !document.fonts.load) {
    clearTimeout(timeout);
    show();
    return;
  }

  document.fonts
    .load('24px "Material Symbols Outlined"')
    .then(() => document.fonts.ready)
    .then(() => {
      clearTimeout(timeout);
      show();
    })
    .catch(() => {
      clearTimeout(timeout);
      show();
    });
}

waitForIconFont();

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  initSlider();
  initMobileNav();
  initAuthTabs();
  initProductPage();
  renderCartPage();

  document.querySelectorAll("[data-products]").forEach((el) => {
    const ids = el.dataset.products.split(",").map((s) => s.trim()).filter(Boolean);
    el.innerHTML = ids.map((id) => PRODUCTS[id]).filter(Boolean).map(renderProductCard).join("");
  });

  document.querySelectorAll("[data-products-category]").forEach((el) => {
    const category = el.dataset.productsCategory;
    const ids = Object.values(PRODUCTS)
      .filter((p) => p.category === category)
      .map((p) => p.id);
    el.innerHTML = ids.map((id) => PRODUCTS[id]).map(renderProductCard).join("");
  });
});

window.NimoDemo = { PRODUCTS, addToCart, formatPrice, getCart };
