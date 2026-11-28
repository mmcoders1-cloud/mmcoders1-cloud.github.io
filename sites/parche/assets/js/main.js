(function () {
  "use strict";

  const CART_KEY = "negin_parche_cart";

  function readCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch (_) {
      return [];
    }
  }

  function writeCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartCount();
  }

  function updateCartCount() {
    const count = readCart().reduce((sum, item) => sum + (item.qty || 0), 0);
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = String(count);
    });
  }

  function showToast(message) {
    const toast = document.querySelector("[data-toast]");
    if (!toast) return;
    toast.hidden = false;
    toast.textContent = message;
    requestAnimationFrame(() => toast.classList.add("is-show"));
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      toast.classList.remove("is-show");
      setTimeout(() => {
        toast.hidden = true;
      }, 300);
    }, 2200);
  }

  function addToCart(product) {
    const cart = readCart();
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      existing.qty += product.qty || 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        qty: product.qty || 1,
      });
    }
    writeCart(cart);
    showToast("به سبد خرید اضافه شد");
  }

  /* Header scroll */
  const header = document.getElementById("site-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile menu */
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
  }

  /* Search overlay */
  const searchOpen = document.querySelector("[data-search-open]");
  const searchOverlay = document.querySelector("[data-search-overlay]");
  if (searchOpen && searchOverlay) {
    searchOpen.addEventListener("click", () => {
      searchOverlay.hidden = false;
      const input = searchOverlay.querySelector("input");
      if (input) input.focus();
    });
    searchOverlay.addEventListener("click", (e) => {
      if (e.target === searchOverlay) searchOverlay.hidden = true;
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") searchOverlay.hidden = true;
    });
  }

  /* Add to cart buttons */
  document.querySelectorAll("[data-add-cart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      addToCart({
        id: Number(btn.dataset.id),
        name: btn.dataset.name,
        price: Number(btn.dataset.price),
        image: btn.dataset.image,
        qty: Number(btn.dataset.qty || 1),
      });
    });
  });

  /* Product detail qty */
  const qtyInput = document.querySelector("[data-qty-input]");
  if (qtyInput) {
    document.querySelectorAll("[data-qty-change]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const delta = Number(btn.dataset.qtyChange);
        const next = Math.max(1, Number(qtyInput.value || 1) + delta);
        qtyInput.value = String(next);
        const addBtn = document.querySelector("[data-add-cart-detail]");
        if (addBtn) addBtn.dataset.qty = String(next);
      });
    });
  }

  /* Cart page */
  const cartRoot = document.querySelector("[data-cart-root]");
  if (cartRoot) {
    renderCart(cartRoot);
  }

  function formatToman(n) {
    return new Intl.NumberFormat("fa-IR").format(n) + " تومان";
  }

  function renderCart(root) {
    const cart = readCart();
    if (!cart.length) {
      root.innerHTML =
        '<div class="cart-empty"><p>سبد خرید شما خالی است.</p><a class="btn btn-solid" href="shop.html">مشاهده فروشگاه</a></div>';
      return;
    }

    let total = 0;
    const itemsHtml = cart
      .map((item) => {
        total += item.price * item.qty;
        return `
        <div class="cart-item" data-id="${item.id}">
          <img src="${item.image}" alt="${item.name}">
          <div>
            <strong>${item.name}</strong>
            <div class="meta">${formatToman(item.price)} × ${item.qty}</div>
            <div class="qty">
              <button type="button" data-cart-qty="-1">−</button>
              <input type="text" value="${item.qty}" readonly>
              <button type="button" data-cart-qty="1">+</button>
            </div>
          </div>
          <div>
            <div>${formatToman(item.price * item.qty)}</div>
            <button type="button" class="add-btn" data-cart-remove aria-label="حذف" style="margin-top:.5rem">×</button>
          </div>
        </div>`;
      })
      .join("");

    root.innerHTML = `
      ${itemsHtml}
      <div class="cart-total">
        <span>جمع کل</span>
        <span>${formatToman(total)}</span>
      </div>
      <div style="margin-top:1.25rem;display:flex;gap:.75rem;flex-wrap:wrap">
        <button type="button" class="btn btn-solid" data-checkout>ادامه خرید (دمو)</button>
        <button type="button" class="btn btn-outline" data-clear-cart>خالی کردن سبد</button>
      </div>
      <p class="note">این نسخه دمو است؛ در نسخه نهایی وردپرس، درگاه پرداخت، موجودی انبار و ارسال متصل می‌شود.</p>
    `;

    root.querySelectorAll(".cart-item").forEach((row) => {
      const id = Number(row.dataset.id);
      row.querySelectorAll("[data-cart-qty]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const delta = Number(btn.dataset.cartQty);
          const cart = readCart();
          const item = cart.find((x) => x.id === id);
          if (!item) return;
          item.qty = Math.max(1, item.qty + delta);
          writeCart(cart);
          renderCart(root);
        });
      });
      const removeBtn = row.querySelector("[data-cart-remove]");
      if (removeBtn) {
        removeBtn.addEventListener("click", () => {
          writeCart(readCart().filter((x) => x.id !== id));
          renderCart(root);
        });
      }
    });

    const clearBtn = root.querySelector("[data-clear-cart]");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        writeCart([]);
        renderCart(root);
      });
    }

    const checkout = root.querySelector("[data-checkout]");
    if (checkout) {
      checkout.addEventListener("click", () => {
        showToast("در نسخه نهایی به درگاه پرداخت متصل می‌شود");
      });
    }
  }

  /* Reveal on scroll */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* Contact form demo */
  const contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      showToast("پیام شما ثبت شد (دمو)");
      contactForm.reset();
    });
  }

  updateCartCount();
})();
