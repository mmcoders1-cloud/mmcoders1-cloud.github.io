/* کاتالوگ نمونه دمو — در پروژه واقعی از API/دیتابیس می‌آید */
const PRODUCTS = [
  { id: "cashew", name: "بادام هندی درجه یک", price: 485000, cat: "khoshkbar", img: "assets/img/cashew.webp", stock: true },
  { id: "pistachio", name: "پسته اکبری دامغان", price: 620000, cat: "khoshkbar", img: "assets/img/pistachio.webp", stock: true },
  { id: "saffron", name: "زعفران نگین قائنات", price: 890000, cat: "attari", img: "assets/img/saffron.webp", stock: true },
  { id: "barberry", name: "زرشک پفکی بیرجند", price: 195000, cat: "attari", img: "assets/img/barberry.webp", stock: true },
  { id: "spice", name: "ادویه کاری خانگی", price: 89000, cat: "spice", img: "assets/img/spice.webp", stock: true },
  { id: "walnut", name: "گردو کاغذی تویسرکان", price: 410000, cat: "khoshkbar", img: "assets/img/walnut.webp", stock: true },
  { id: "almond", name: "بادام درختی شور", price: 355000, cat: "khoshkbar", img: "assets/img/almond.webp", stock: true },
  { id: "tea", name: "چای سیاه لاهیجان", price: 165000, cat: "food", img: "assets/img/tea.webp", stock: true },
  { id: "honey", name: "عسل گون طبیعی", price: 275000, cat: "food", img: "assets/img/honey.webp", stock: false },
  { id: "raisin", name: "کشمش پلویی ملایر", price: 125000, cat: "khoshkbar", img: "assets/img/raisin.webp", stock: true }
];

const CART_KEY = "attarkhane_cart";

function formatPrice(n) {
  return n.toLocaleString("fa-IR") + " تومان";
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  updateBadge();
}

function cartCount() {
  return getCart().reduce((s, i) => s + i.qty, 0);
}

function cartTotal() {
  return getCart().reduce((s, i) => s + i.price * i.qty, 0);
}

function addToCart(id, qty = 1, weight = "500 گرم") {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product || !product.stock) return;
  const items = getCart();
  const key = id + "|" + weight;
  const found = items.find((i) => i.key === key);
  if (found) found.qty += qty;
  else {
    items.push({
      key,
      id,
      name: product.name,
      price: product.price,
      img: product.img,
      weight,
      qty
    });
  }
  saveCart(items);
  showToast("به سبد خرید اضافه شد");
}

function updateQty(key, qty) {
  const items = getCart();
  const item = items.find((i) => i.key === key);
  if (!item) return;
  item.qty = Math.max(1, qty);
  saveCart(items);
}

function removeItem(key) {
  saveCart(getCart().filter((i) => i.key !== key));
}

function updateBadge() {
  document.querySelectorAll("[data-cart-badge]").forEach((el) => {
    el.textContent = cartCount().toLocaleString("fa-IR");
  });
}

function showToast(msg) {
  let t = document.querySelector(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1800);
}

function productCard(p) {
  return `
    <article class="product-card reveal">
      <a class="thumb" href="product.html?id=${p.id}">
        <img src="${p.img}" alt="${p.name}">
        ${p.stock ? '<span class="pill">موجود</span>' : '<span class="pill pill-off">ناموجود</span>'}
      </a>
      <div class="body">
        <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
        <p class="price">${formatPrice(p.price)}</p>
        <div class="card-actions">
          <button class="btn btn-accent" data-add="${p.id}" ${p.stock ? "" : "disabled"}>افزودن به سبد</button>
          <button class="btn btn-ghost" data-quick="${p.id}">مشاهده سریع</button>
        </div>
      </div>
    </article>`;
}

function mountGrid(selector, list) {
  const el = document.querySelector(selector);
  if (!el) return;
  el.innerHTML = list.map(productCard).join("");
}

function openQuick(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return;
  const modal = document.querySelector("#quick-modal");
  modal.querySelector("[data-q-img]").src = p.img;
  modal.querySelector("[data-q-name]").textContent = p.name;
  modal.querySelector("[data-q-price]").textContent = formatPrice(p.price);
  modal.querySelector("[data-q-add]").dataset.add = p.id;
  modal.classList.add("open");
}

function initReveal() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
}

function initHeader() {
  const searchBtn = document.querySelector("[data-search-toggle]");
  const panel = document.querySelector(".search-panel");
  searchBtn?.addEventListener("click", () => panel.classList.toggle("open"));

  document.querySelector("[data-menu-toggle]")?.addEventListener("click", () => {
    document.querySelector(".nav-mobile")?.classList.toggle("open");
  });

  document.querySelector("[data-search-form]")?.addEventListener("submit", (e) => {
    e.preventDefault();
    location.href = "category.html";
  });
}

function initGlobalClicks() {
  document.body.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) addToCart(add.dataset.add);

    const quick = e.target.closest("[data-quick]");
    if (quick) openQuick(quick.dataset.quick);

    if (e.target.closest("[data-modal-close]") || e.target.id === "quick-modal") {
      document.querySelector("#quick-modal")?.classList.remove("open");
    }
  });
}

function initCategoryPage() {
  const grid = document.querySelector("#category-grid");
  if (!grid) return;
  let list = PRODUCTS.slice();

  const apply = () => {
    const cat = document.querySelector("[name=cat]:checked")?.value || "all";
    const stock = document.querySelector("[name=stock]")?.checked;
    const max = Number(document.querySelector("[name=maxprice]")?.value || 1000000);
    const sort = document.querySelector("[name=sort]")?.value || "featured";
    list = PRODUCTS.filter((p) => (cat === "all" || p.cat === cat) && p.price <= max && (!stock || p.stock));
    if (sort === "cheap") list.sort((a, b) => a.price - b.price);
    if (sort === "exp") list.sort((a, b) => b.price - a.price);
    mountGrid("#category-grid", list);
    initReveal();
  };

  document.querySelector(".filters")?.addEventListener("change", apply);
  document.querySelector("[name=sort]")?.addEventListener("change", apply);
  document.querySelector("[data-load-more]")?.addEventListener("click", () => {
    showToast("در دمو همه محصولات همین‌جاست");
  });
  apply();
}

function initProductPage() {
  const wrap = document.querySelector("[data-product-page]");
  if (!wrap) return;
  const id = new URLSearchParams(location.search).get("id") || "cashew";
  const p = PRODUCTS.find((x) => x.id === id) || PRODUCTS[0];
  document.querySelector("[data-p-name]").textContent = p.name;
  document.querySelector("[data-p-price]").textContent = formatPrice(p.price);
  document.querySelector("[data-p-img]").src = p.img;
  document.querySelectorAll("[data-thumb]").forEach((btn, i) => {
    const imgs = [p.img, "assets/img/gallery-1.webp", "assets/img/gallery-2.webp"];
    btn.querySelector("img").src = imgs[i] || p.img;
    btn.addEventListener("click", () => {
      document.querySelector("[data-p-img]").src = imgs[i] || p.img;
      document.querySelectorAll("[data-thumb]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  let qty = 1;
  let weight = "500 گرم";
  document.querySelectorAll("[data-weight]").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("[data-weight]").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      weight = b.dataset.weight;
    });
  });
  document.querySelector("[data-qty-minus]")?.addEventListener("click", () => {
    qty = Math.max(1, qty - 1);
    document.querySelector("[data-qty-val]").value = qty;
  });
  document.querySelector("[data-qty-plus]")?.addEventListener("click", () => {
    qty += 1;
    document.querySelector("[data-qty-val]").value = qty;
  });
  document.querySelector("[data-p-add]")?.addEventListener("click", () => addToCart(p.id, qty, weight));

  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-tab]").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((pnel) => pnel.classList.remove("active"));
      btn.classList.add("active");
      document.querySelector("#" + btn.dataset.tab).classList.add("active");
    });
  });

  const related = PRODUCTS.filter((x) => x.id !== p.id).slice(0, 4);
  mountGrid("#related-grid", related);
}

function initCartPage() {
  const listEl = document.querySelector("#cart-list");
  if (!listEl) return;

  const render = () => {
    const items = getCart();
    if (!items.length) {
      listEl.innerHTML = `<div class="empty-cart"><p>سبد خرید شما خالی است.</p><a class="btn btn-accent" href="category.html">مشاهده محصولات</a></div>`;
    } else {
      listEl.innerHTML = items
        .map(
          (i) => `
        <div class="cart-item">
          <img src="${i.img}" alt="">
          <div>
            <strong>${i.name}</strong>
            <div class="muted">${i.weight} — ${formatPrice(i.price)}</div>
            <div class="qty" style="margin-top:.5rem">
              <button data-minus="${i.key}">−</button>
              <input value="${i.qty}" readonly>
              <button data-plus="${i.key}">+</button>
            </div>
          </div>
          <div>
            <div class="price">${formatPrice(i.price * i.qty)}</div>
            <button class="btn btn-ghost" data-remove="${i.key}" style="margin-top:.5rem">حذف</button>
          </div>
        </div>`
        )
        .join("");
    }
    const sub = cartTotal();
    const ship = items.length ? 45000 : 0;
    const disc = sub > 1500000 ? 80000 : 0;
    document.querySelector("[data-sub]").textContent = formatPrice(sub);
    document.querySelector("[data-ship]").textContent = formatPrice(ship);
    document.querySelector("[data-disc]").textContent = formatPrice(disc);
    document.querySelector("[data-total]").textContent = formatPrice(sub + ship - disc);
  };

  listEl.addEventListener("click", (e) => {
    const plus = e.target.closest("[data-plus]");
    const minus = e.target.closest("[data-minus]");
    const rem = e.target.closest("[data-remove]");
    if (plus) {
      const it = getCart().find((i) => i.key === plus.dataset.plus);
      updateQty(plus.dataset.plus, it.qty + 1);
      render();
    }
    if (minus) {
      const it = getCart().find((i) => i.key === minus.dataset.minus);
      updateQty(minus.dataset.minus, it.qty - 1);
      render();
    }
    if (rem) {
      removeItem(rem.dataset.remove);
      render();
    }
  });

  document.querySelector("[data-checkout]")?.addEventListener("click", () => {
    if (!getCart().length) {
      showToast("سبد خالی است");
      return;
    }
    alert("این یک دمو است؛ در نسخه واقعی به درگاه پرداخت و ثبت سفارش متصل می‌شود.");
  });

  render();
}

document.addEventListener("DOMContentLoaded", () => {
  updateBadge();
  initHeader();
  initGlobalClicks();
  mountGrid("#featured-grid", PRODUCTS.slice(0, 8));
  initCategoryPage();
  initProductPage();
  initCartPage();
  initReveal();

  document.querySelector("[data-newsletter]")?.addEventListener("submit", (e) => {
    e.preventDefault();
    showToast("ثبت شد — در دمو ایمیلی ارسال نمی‌شود");
  });
});
