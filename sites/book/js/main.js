/* =========================================================================
   نشر باران  —  main.js
   Vanilla JS interactivity for the Persian bookstore website.
   - Mobile menu toggle
   - Smooth scroll for anchor links
   - Sticky header shadow on scroll
   - Lazy-load images via IntersectionObserver
   - Cart badge counter (localStorage-backed)
   - Books page: search, filter, sort, view-toggle, pagination
   - Book detail: tabs, quantity, add-to-cart
   - Generic toast notifications
   - Admin: simple static interactions (no backend)
   - Persian numeral helper
   ========================================================================= */

(function () {
  'use strict';

  /* ---------- Utilities ---------- */

  // Convert ASCII digits in a string to Persian digits
  function toPersianDigits(s) {
    return String(s).replace(/[0-9]/g, function (d) {
      return '۰۱۲۳۴۵۶۷۸۹'[+d];
    });
  }
  function toEnglishDigits(s) {
    return String(s).replace(/[۰-۹]/g, function (d) {
      return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString();
    });
  }
  // Format number with thousands separator (Persian style)
  function formatToman(n) {
    n = parseInt(n, 10) || 0;
    var s = n.toLocaleString('en-US');
    return toPersianDigits(s) + ' تومان';
  }

  // Debounce
  function debounce(fn, wait) {
    var t;
    return function () {
      var ctx = this, args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  // Toast notification
  var toastEl = null;
  var toastTimer = null;
  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">' +
        '<polyline points="20 6 9 17 4 12"></polyline></svg>' +
        '<span class="text"></span>';
      document.body.appendChild(toastEl);
    }
    toastEl.querySelector('.text').textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2600);
  }

  /* ---------- Sticky header shadow ---------- */
  function initHeaderShadow() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    var onScroll = function () {
      if (window.scrollY > 8) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    var toggle = document.querySelector('.menu-toggle');
    var nav = document.querySelector('.main-nav');
    if (!toggle || !nav) return;

    var closeNav = function () {
      toggle.classList.remove('open');
      nav.classList.remove('open');
      document.body.style.overflow = '';
    };

    toggle.addEventListener('click', function () {
      var isOpen = toggle.classList.toggle('open');
      nav.classList.toggle('open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on nav link click (mobile)
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        if (window.innerWidth <= 860) closeNav();
      });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      closeNav();
    });

    // Close on resize to desktop
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) closeNav();
    });
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href');
        if (!href || href === '#' || href.length < 2) return;
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        var headerH = parseInt(getComputedStyle(document.documentElement)
          .getPropertyValue('--header-h'), 10) || 80;
        var top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
        window.scrollTo({ top: top, behavior: 'smooth' });
      });
    });
  }

  /* ---------- Lazy-load images ---------- */
  function initLazyImages() {
    var images = document.querySelectorAll('img[data-src]');
    if (!images.length) return;

    if (!('IntersectionObserver' in window)) {
      // Fallback: just load them all
      images.forEach(function (img) {
        img.src = img.dataset.src;
        img.classList.add('loaded');
      });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var img = entry.target;
        var src = img.dataset.src;
        if (!src) return;
        var tmp = new Image();
        tmp.onload = function () {
          img.src = src;
          img.classList.add('loaded');
          img.removeAttribute('data-src');
        };
        tmp.onerror = function () {
          img.classList.add('loaded');
          img.removeAttribute('data-src');
        };
        tmp.src = src;
        io.unobserve(img);
      });
    }, { rootMargin: '200px 0px', threshold: 0.01 });

    images.forEach(function (img) { io.observe(img); });
  }

  /* ---------- Cart (localStorage) ---------- */
  var CART_KEY = 'bookstore_cart';
  var CHECKOUT_KEY = 'bookstore_checkout';
  var LAST_ORDER_KEY = 'bookstore_last_order';
  var SHIPPING_FEE = 35000;
  var FREE_SHIPPING_MIN = 200000;

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) { return []; }
  }
  function saveCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
    updateCartBadge(false);
    renderCartDrawer();
    document.dispatchEvent(new CustomEvent('cart:updated'));
  }
  function getCartCount() {
    return getCart().reduce(function (sum, item) { return sum + item.qty; }, 0);
  }
  function getCartSubtotal() {
    return getCart().reduce(function (sum, item) {
      return sum + (item.price * item.qty);
    }, 0);
  }
  function getShippingFee(subtotal) {
    if (!subtotal) return 0;
    return subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
  }
  function getCartTotal() {
    var sub = getCartSubtotal();
    return sub + getShippingFee(sub);
  }

  function addToCart(id, title, price, cover, qty, options) {
    options = options || {};
    qty = Math.max(1, parseInt(qty, 10) || 1);
    var cart = getCart();
    var existing = cart.find(function (i) { return String(i.id) === String(id); });
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        id: String(id),
        title: title,
        price: parseInt(price, 10) || 0,
        cover: cover || '',
        qty: qty
      });
    }
    saveCart(cart);
    updateCartBadge(true);
    if (!options.silent) {
      showToast(qty > 1
        ? toPersianDigits(qty) + ' نسخه به سبد اضافه شد'
        : 'کتاب به سبد خرید اضافه شد');
    }
    if (options.openDrawer) openCartDrawer();
  }

  function setCartQty(id, qty) {
    qty = parseInt(qty, 10) || 0;
    var cart = getCart();
    var item = cart.find(function (i) { return String(i.id) === String(id); });
    if (!item) return;
    if (qty <= 0) {
      cart = cart.filter(function (i) { return String(i.id) !== String(id); });
    } else {
      item.qty = qty;
    }
    saveCart(cart);
  }

  function removeFromCart(id) {
    saveCart(getCart().filter(function (i) { return String(i.id) !== String(id); }));
    showToast('کتاب از سبد حذف شد');
  }

  function clearCart() {
    saveCart([]);
  }

  function updateCartBadge(pulse) {
    var badges = document.querySelectorAll('.cart-badge');
    var count = getCartCount();
    badges.forEach(function (b) {
      b.textContent = toPersianDigits(count);
      if (count > 0) b.classList.add('visible');
      else b.classList.remove('visible');
      if (pulse) {
        b.classList.remove('pulse');
        void b.offsetWidth;
        b.classList.add('pulse');
      }
    });
  }

  function ensureCartDrawer() {
    if (document.querySelector('[data-cart-drawer]')) return;
    var backdrop = document.createElement('div');
    backdrop.className = 'cart-backdrop';
    backdrop.setAttribute('data-cart-close', '');
    backdrop.setAttribute('aria-hidden', 'true');

    var drawer = document.createElement('aside');
    drawer.className = 'cart-drawer';
    drawer.setAttribute('data-cart-drawer', '');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('aria-label', 'سبد خرید');
    drawer.innerHTML =
      '<div class="cart-drawer-head">' +
        '<div>' +
          '<h2>سبد خرید</h2>' +
          '<p class="cart-drawer-count" data-cart-count-label></p>' +
        '</div>' +
        '<button type="button" class="cart-close" data-cart-close aria-label="بستن">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
            '<line x1="18" y1="6" x2="6" y2="18"></line>' +
            '<line x1="6" y1="6" x2="18" y2="18"></line>' +
          '</svg>' +
        '</button>' +
      '</div>' +
      '<div class="cart-drawer-body" data-cart-items></div>' +
      '<div class="cart-drawer-foot" data-cart-footer hidden>' +
        '<div class="cart-summary">' +
          '<div class="cart-summary-row"><span>جمع جزء</span><strong data-cart-subtotal></strong></div>' +
          '<div class="cart-summary-row"><span>هزینه ارسال</span><strong data-cart-shipping></strong></div>' +
          '<div class="cart-summary-row total"><span>مبلغ قابل پرداخت</span><strong data-cart-total></strong></div>' +
          '<p class="cart-shipping-hint" data-cart-shipping-hint></p>' +
        '</div>' +
        '<a href="checkout.html" class="btn btn-primary btn-block">ادامه و تسویه حساب</a>' +
        '<button type="button" class="btn btn-ghost btn-block" data-cart-close>ادامه خرید</button>' +
      '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);
  }

  function renderCartDrawer() {
    var itemsEl = document.querySelector('[data-cart-items]');
    if (!itemsEl) return;
    var cart = getCart();
    var footer = document.querySelector('[data-cart-footer]');
    var countLabel = document.querySelector('[data-cart-count-label]');
    var count = getCartCount();

    if (countLabel) {
      countLabel.textContent = count
        ? toPersianDigits(count) + ' کتاب در سبد شما'
        : 'سبد خرید خالی است';
    }

    if (!cart.length) {
      itemsEl.innerHTML =
        '<div class="cart-empty">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">' +
            '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path>' +
            '<path d="M3 6h18"></path><path d="M16 10a4 4 0 0 1-8 0"></path>' +
          '</svg>' +
          '<h3>سبد خرید خالی است</h3>' +
          '<p>کتاب‌های مورد علاقه‌تان را اضافه کنید و خرید را شروع کنید.</p>' +
          '<a href="books.html" class="btn btn-primary" data-cart-close>مشاهده کتاب‌ها</a>' +
        '</div>';
      if (footer) footer.hidden = true;
      return;
    }

    itemsEl.innerHTML = cart.map(function (item) {
      var line = item.price * item.qty;
      return (
        '<article class="cart-item" data-cart-item="' + item.id + '">' +
          '<a href="book-detail.html" class="cart-item-cover">' +
            '<img src="' + item.cover + '" alt="' + item.title + '">' +
          '</a>' +
          '<div class="cart-item-info">' +
            '<h3 class="cart-item-title">' + item.title + '</h3>' +
            '<p class="cart-item-price">' + formatToman(item.price) + '</p>' +
            '<div class="cart-item-actions">' +
              '<div class="cart-qty">' +
                '<button type="button" data-cart-qty-minus="' + item.id + '" aria-label="کاهش">−</button>' +
                '<span>' + toPersianDigits(item.qty) + '</span>' +
                '<button type="button" data-cart-qty-plus="' + item.id + '" aria-label="افزایش">+</button>' +
              '</div>' +
              '<button type="button" class="cart-item-remove" data-cart-remove="' + item.id + '">حذف</button>' +
            '</div>' +
            '<p class="cart-item-line">' + formatToman(line) + '</p>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    var sub = getCartSubtotal();
    var ship = getShippingFee(sub);
    var total = sub + ship;
    var subEl = document.querySelector('[data-cart-subtotal]');
    var shipEl = document.querySelector('[data-cart-shipping]');
    var totalEl = document.querySelector('[data-cart-total]');
    var hintEl = document.querySelector('[data-cart-shipping-hint]');
    if (subEl) subEl.textContent = formatToman(sub);
    if (shipEl) shipEl.textContent = ship === 0 ? 'رایگان' : formatToman(ship);
    if (totalEl) totalEl.textContent = formatToman(total);
    if (hintEl) {
      if (ship === 0) {
        hintEl.textContent = 'ارسال این سفارش رایگان است.';
      } else {
        var remain = FREE_SHIPPING_MIN - sub;
        hintEl.textContent = 'با ' + formatToman(remain) + ' خرید بیشتر، ارسال رایگان می‌شود.';
      }
    }
    if (footer) footer.hidden = false;
  }

  function openCartDrawer() {
    ensureCartDrawer();
    renderCartDrawer();
    var drawer = document.querySelector('[data-cart-drawer]');
    var backdrop = document.querySelector('.cart-backdrop');
    if (!drawer) return;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    if (backdrop) {
      backdrop.classList.add('show');
      backdrop.setAttribute('aria-hidden', 'false');
    }
    document.body.classList.add('cart-open');
  }

  function closeCartDrawer() {
    var drawer = document.querySelector('[data-cart-drawer]');
    var backdrop = document.querySelector('.cart-backdrop');
    if (drawer) {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    }
    if (backdrop) {
      backdrop.classList.remove('show');
      backdrop.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('cart-open');
  }

  function initCartDrawer() {
    ensureCartDrawer();
    renderCartDrawer();
    updateCartBadge(false);

    document.querySelectorAll('[data-cart-open], a.icon-btn[aria-label="سبد خرید"]').forEach(function (btn) {
      btn.setAttribute('href', '#cart');
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openCartDrawer();
      });
    });

    document.body.addEventListener('click', function (e) {
      var closeBtn = e.target.closest('[data-cart-close]');
      if (closeBtn) {
        if (closeBtn.tagName === 'A' && closeBtn.getAttribute('href') && closeBtn.getAttribute('href') !== '#') {
          closeCartDrawer();
          return;
        }
        e.preventDefault();
        closeCartDrawer();
        return;
      }
      var minus = e.target.closest('[data-cart-qty-minus]');
      if (minus) {
        var idM = minus.getAttribute('data-cart-qty-minus');
        var itemM = getCart().find(function (i) { return String(i.id) === String(idM); });
        if (itemM) setCartQty(idM, itemM.qty - 1);
        return;
      }
      var plus = e.target.closest('[data-cart-qty-plus]');
      if (plus) {
        var idP = plus.getAttribute('data-cart-qty-plus');
        var itemP = getCart().find(function (i) { return String(i.id) === String(idP); });
        if (itemP) setCartQty(idP, itemP.qty + 1);
        return;
      }
      var remove = e.target.closest('[data-cart-remove]');
      if (remove) {
        removeFromCart(remove.getAttribute('data-cart-remove'));
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeCartDrawer();
    });
  }

  function initAddToCartButtons() {
    document.querySelectorAll('[data-add-to-cart]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        addToCart(
          btn.dataset.addToCart,
          btn.dataset.title || 'کتاب',
          btn.dataset.price || '0',
          btn.dataset.cover || '',
          1,
          { openDrawer: true }
        );
      });
    });
  }

  function renderOrderSummary(root) {
    if (!root) return;
    var cart = getCart();
    var itemsEl = root.querySelector('[data-order-items]');
    var subEl = root.querySelector('[data-order-subtotal]');
    var shipEl = root.querySelector('[data-order-shipping]');
    var totalEl = root.querySelector('[data-order-total]');
    var hintEl = root.querySelector('[data-order-shipping-hint]');
    var countEl = root.querySelector('[data-order-count]');

    if (!cart.length) {
      if (itemsEl) {
        itemsEl.innerHTML = '<p class="checkout-empty-msg">سبد خرید خالی است. <a href="books.html">بازگشت به فروشگاه</a></p>';
      }
      return false;
    }

    if (countEl) countEl.textContent = toPersianDigits(getCartCount()) + ' کتاب';
    if (itemsEl) {
      itemsEl.innerHTML = cart.map(function (item) {
        return (
          '<div class="order-line">' +
            '<img src="' + item.cover + '" alt="">' +
            '<div class="order-line-info">' +
              '<strong>' + item.title + '</strong>' +
              '<span>' + toPersianDigits(item.qty) + ' × ' + formatToman(item.price) + '</span>' +
            '</div>' +
            '<span class="order-line-total">' + formatToman(item.price * item.qty) + '</span>' +
          '</div>'
        );
      }).join('');
    }

    var sub = getCartSubtotal();
    var ship = getShippingFee(sub);
    if (subEl) subEl.textContent = formatToman(sub);
    if (shipEl) shipEl.textContent = ship === 0 ? 'رایگان' : formatToman(ship);
    if (totalEl) totalEl.textContent = formatToman(sub + ship);
    if (hintEl) {
      hintEl.textContent = ship === 0
        ? 'ارسال رایگان برای این سفارش'
        : 'ارسال رایگان برای خرید بالای ' + formatToman(FREE_SHIPPING_MIN);
    }
    return true;
  }

  function initCheckoutPage() {
    var form = document.querySelector('[data-checkout-form]');
    if (!form) return;
    var summary = document.querySelector('[data-checkout-summary]');
    if (!renderOrderSummary(summary)) {
      setTimeout(function () { window.location.href = 'books.html'; }, 1200);
      return;
    }

    try {
      var saved = JSON.parse(sessionStorage.getItem(CHECKOUT_KEY) || 'null');
      if (saved) {
        Object.keys(saved).forEach(function (key) {
          var field = form.elements[key];
          if (field && typeof saved[key] === 'string') field.value = saved[key];
        });
      }
    } catch (e) {}

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var shippingMethod = (form.elements.shipping && form.elements.shipping.value) || 'tipax';
      var sub = getCartSubtotal();
      var shipFee = shippingMethod === 'pickup' ? 0 : getShippingFee(sub);
      var data = {
        name: (form.elements.name && form.elements.name.value || '').trim(),
        phone: (form.elements.phone && form.elements.phone.value || '').trim(),
        city: (form.elements.city && form.elements.city.value || '').trim(),
        address: (form.elements.address && form.elements.address.value || '').trim(),
        postal: (form.elements.postal && form.elements.postal.value || '').trim(),
        note: (form.elements.note && form.elements.note.value || '').trim(),
        shipping: shippingMethod,
        shippingFee: shipFee,
        subtotal: sub,
        total: sub + shipFee
      };
      if (!data.name || !data.phone || !data.city || !data.address) {
        showToast('لطفاً فیلدهای ضروری را کامل کنید');
        return;
      }
      try { sessionStorage.setItem(CHECKOUT_KEY, JSON.stringify(data)); } catch (err) {}
      window.location.href = 'payment.html';
    });

    function refreshCheckoutTotals() {
      var shippingMethod = (form.elements.shipping && form.elements.shipping.value) || 'tipax';
      var sub = getCartSubtotal();
      var ship = shippingMethod === 'pickup' ? 0 : getShippingFee(sub);
      var shipEl = summary && summary.querySelector('[data-order-shipping]');
      var totalEl = summary && summary.querySelector('[data-order-total]');
      var hintEl = summary && summary.querySelector('[data-order-shipping-hint]');
      if (shipEl) shipEl.textContent = ship === 0 ? 'رایگان' : formatToman(ship);
      if (totalEl) totalEl.textContent = formatToman(sub + ship);
      if (hintEl) {
        hintEl.textContent = shippingMethod === 'pickup'
          ? 'تحویل حضوری — بدون هزینه ارسال'
          : (ship === 0
            ? 'ارسال رایگان برای این سفارش'
            : 'ارسال رایگان برای خرید بالای ' + formatToman(FREE_SHIPPING_MIN));
      }
      form.querySelectorAll('.shipping-option').forEach(function (opt) {
        var input = opt.querySelector('input');
        opt.classList.toggle('selected', !!(input && input.checked));
      });
    }
    form.querySelectorAll('[name="shipping"]').forEach(function (r) {
      r.addEventListener('change', refreshCheckoutTotals);
    });
    refreshCheckoutTotals();
  }

  function initPaymentPage() {
    var form = document.querySelector('[data-payment-form]');
    if (!form) return;
    var summary = document.querySelector('[data-checkout-summary]');
    if (!getCart().length) {
      window.location.href = 'books.html';
      return;
    }

    var checkout;
    try { checkout = JSON.parse(sessionStorage.getItem(CHECKOUT_KEY) || 'null'); } catch (e) { checkout = null; }
    if (!checkout) {
      window.location.href = 'checkout.html';
      return;
    }

    renderOrderSummary(summary);
    if (checkout.shippingFee != null) {
      var shipEl = summary && summary.querySelector('[data-order-shipping]');
      var totalEl = summary && summary.querySelector('[data-order-total]');
      var hintEl = summary && summary.querySelector('[data-order-shipping-hint]');
      if (shipEl) shipEl.textContent = checkout.shippingFee === 0 ? 'رایگان' : formatToman(checkout.shippingFee);
      if (totalEl) totalEl.textContent = formatToman((checkout.subtotal != null ? checkout.subtotal : getCartSubtotal()) + checkout.shippingFee);
      if (hintEl && checkout.shipping === 'pickup') {
        hintEl.textContent = 'تحویل حضوری — بدون هزینه ارسال';
      }
    }

    var infoEl = document.querySelector('[data-payment-customer]');
    if (infoEl) {
      infoEl.innerHTML =
        '<strong>' + checkout.name + '</strong>' +
        '<span>' + checkout.phone + '</span>' +
        '<span>' + checkout.city + ' — ' + checkout.address + '</span>';
    }

    var cardNumber = form.querySelector('[name="card"]');
    var cardExpiry = form.querySelector('[name="expiry"]');
    var cardCvv = form.querySelector('[name="cvv"]');
    var cardPreview = document.querySelector('[data-card-preview]');

    function updateCardPreview() {
      if (!cardPreview) return;
      var num = toEnglishDigits((cardNumber && cardNumber.value) || '').replace(/\D/g, '');
      var formatted = (num + '••••••••••••••••').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
      cardPreview.querySelector('[data-card-number]').textContent = toPersianDigits(formatted);
      var exp = (cardExpiry && cardExpiry.value) || '۰۰ / ۰۰';
      cardPreview.querySelector('[data-card-expiry]').textContent = toPersianDigits(exp || '۰۰ / ۰۰');
      cardPreview.querySelector('[data-card-name]').textContent = checkout.name || 'دارنده کارت';
    }

    if (cardNumber) {
      cardNumber.addEventListener('input', function () {
        var digits = toEnglishDigits(cardNumber.value).replace(/\D/g, '').slice(0, 16);
        cardNumber.value = toPersianDigits(digits.replace(/(.{4})/g, '$1 ').trim());
        updateCardPreview();
      });
    }
    if (cardExpiry) {
      cardExpiry.addEventListener('input', function () {
        var digits = toEnglishDigits(cardExpiry.value).replace(/\D/g, '').slice(0, 4);
        if (digits.length >= 3) {
          cardExpiry.value = toPersianDigits(digits.slice(0, 2) + ' / ' + digits.slice(2));
        } else {
          cardExpiry.value = toPersianDigits(digits);
        }
        updateCardPreview();
      });
    }
    if (cardCvv) {
      cardCvv.addEventListener('input', function () {
        var digits = toEnglishDigits(cardCvv.value).replace(/\D/g, '').slice(0, 4);
        cardCvv.value = toPersianDigits(digits);
      });
    }
    updateCardPreview();

    form.querySelectorAll('.pay-method').forEach(function (opt) {
      var input = opt.querySelector('input');
      var sync = function () {
        form.querySelectorAll('.pay-method').forEach(function (o) {
          var i = o.querySelector('input');
          o.classList.toggle('selected', !!(i && i.checked));
        });
      };
      if (input) input.addEventListener('change', sync);
      sync();
    });

    // Demo fill button
    var demoBtn = document.querySelector('[data-fill-demo-card]');
    if (demoBtn) {
      demoBtn.addEventListener('click', function () {
        if (cardNumber) cardNumber.value = toPersianDigits('6037 9918 1234 5678');
        if (cardExpiry) cardExpiry.value = toPersianDigits('12 / 08');
        if (cardCvv) cardCvv.value = toPersianDigits('123');
        updateCardPreview();
        showToast('کارت آزمایشی پر شد');
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var num = toEnglishDigits((cardNumber && cardNumber.value) || '').replace(/\D/g, '');
      var exp = toEnglishDigits((cardExpiry && cardExpiry.value) || '').replace(/\D/g, '');
      var cvv = toEnglishDigits((cardCvv && cardCvv.value) || '').replace(/\D/g, '');
      if (num.length < 16 || exp.length < 4 || cvv.length < 3) {
        showToast('اطلاعات کارت را کامل وارد کنید');
        return;
      }

      var btn = form.querySelector('[type="submit"]');
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="pay-spinner"></span> در حال اتصال به درگاه...';
      }

      var cartSnapshot = getCart().slice();
      var sub = checkout.subtotal != null ? checkout.subtotal : getCartSubtotal();
      var ship = checkout.shippingFee != null ? checkout.shippingFee : getShippingFee(sub);
      var order = {
        id: 'BR-' + Date.now().toString().slice(-8),
        createdAt: new Date().toISOString(),
        items: cartSnapshot,
        subtotal: sub,
        shipping: ship,
        total: sub + ship,
        customer: checkout,
        method: (form.elements.method && form.elements.method.value) || 'card'
      };

      setTimeout(function () {
        try {
          sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
          sessionStorage.removeItem(CHECKOUT_KEY);
        } catch (err) {}
        clearCart();
        window.location.href = 'order-success.html';
      }, 1600);
    });
  }

  function initOrderSuccessPage() {
    var root = document.querySelector('[data-order-success]');
    if (!root) return;
    var order;
    try { order = JSON.parse(sessionStorage.getItem(LAST_ORDER_KEY) || 'null'); } catch (e) { order = null; }
    if (!order) {
      root.innerHTML =
        '<div class="success-box">' +
          '<h1>سفارشی یافت نشد</h1>' +
          '<p>اگر خرید را تازه انجام داده‌اید، صفحه را رفرش کنید یا دوباره از فروشگاه شروع کنید.</p>' +
          '<a href="books.html" class="btn btn-primary">بازگشت به فروشگاه</a>' +
        '</div>';
      return;
    }

    var idEl = root.querySelector('[data-order-id]');
    var totalEl = root.querySelector('[data-order-total]');
    var nameEl = root.querySelector('[data-order-name]');
    var phoneEl = root.querySelector('[data-order-phone]');
    var addressEl = root.querySelector('[data-order-address]');
    var itemsEl = root.querySelector('[data-order-items]');
    var shipEl = root.querySelector('[data-order-shipping]');

    if (idEl) idEl.textContent = toPersianDigits(order.id);
    if (totalEl) totalEl.textContent = formatToman(order.total);
    if (nameEl) nameEl.textContent = order.customer.name;
    if (phoneEl) phoneEl.textContent = toPersianDigits(order.customer.phone);
    if (addressEl) {
      addressEl.textContent = order.customer.city + '، ' + order.customer.address;
    }
    if (shipEl) {
      shipEl.textContent = order.shipping === 0 ? 'رایگان' : formatToman(order.shipping);
    }
    if (itemsEl) {
      itemsEl.innerHTML = order.items.map(function (item) {
        return (
          '<li>' +
            '<img src="' + item.cover + '" alt="">' +
            '<div><strong>' + item.title + '</strong>' +
            '<span>' + toPersianDigits(item.qty) + ' نسخه</span></div>' +
            '<span>' + formatToman(item.price * item.qty) + '</span>' +
          '</li>'
        );
      }).join('');
    }
  }

  /* ---------- Books page: search/filter/sort/pagination ---------- */
  function initBooksListing() {
    var grid = document.querySelector('[data-books-grid]');
    if (!grid) return;

    var allCards = Array.prototype.slice.call(
      grid.querySelectorAll('[data-book-card]')
    );
    var infoEl = document.querySelector('[data-results-info]');
    var emptyEl = document.querySelector('[data-empty-state]');
    var searchInput = document.querySelector('[data-search-input]');
    var sortSelect = document.querySelector('[data-sort-select]');
    var filterForm = document.querySelector('[data-filters]');
    var paginationEl = document.querySelector('[data-pagination]');

    var PER_PAGE = 8;
    var currentPage = 1;

    function getActiveFilters() {
      var cats = Array.prototype.slice.call(
        document.querySelectorAll('[data-filter-cat]:checked')
      ).map(function (c) { return c.value; });
      var authors = Array.prototype.slice.call(
        document.querySelectorAll('[data-filter-author]:checked')
      ).map(function (c) { return c.value; });
      var minPrice = parseInt(toEnglishDigits(
        document.querySelector('[data-min-price]')?.value || '0'
      ), 10) || 0;
      var maxPrice = parseInt(toEnglishDigits(
        document.querySelector('[data-max-price]')?.value || '0'
      ), 10) || 999999999;
      return { cats: cats, authors: authors, minPrice: minPrice, maxPrice: maxPrice };
    }

    function filterCards(cards, filters) {
      return cards.filter(function (card) {
        var cat = card.dataset.category || '';
        var author = card.dataset.author || '';
        var price = parseInt(card.dataset.price || '0', 10);
        if (filters.cats.length && filters.cats.indexOf(cat) === -1) return false;
        if (filters.authors.length && filters.authors.indexOf(author) === -1) return false;
        if (price < filters.minPrice) return false;
        if (filters.maxPrice > 0 && price > filters.maxPrice) return false;
        return true;
      });
    }

    function searchCards(cards, query) {
      if (!query) return cards;
      query = query.trim().toLowerCase();
      if (!query) return cards;
      return cards.filter(function (card) {
        var title = (card.dataset.title || '').toLowerCase();
        var author = (card.dataset.authorName || '').toLowerCase();
        return title.indexOf(query) !== -1 || author.indexOf(query) !== -1;
      });
    }

    function sortCards(cards, mode) {
      var arr = cards.slice();
      switch (mode) {
        case 'newest':
          arr.sort(function (a, b) {
            return (parseInt(b.dataset.year || '0', 10)) - (parseInt(a.dataset.year || '0', 10));
          });
          break;
        case 'price-asc':
          arr.sort(function (a, b) {
            return (parseInt(a.dataset.price || '0', 10)) - (parseInt(b.dataset.price || '0', 10));
          });
          break;
        case 'price-desc':
          arr.sort(function (a, b) {
            return (parseInt(b.dataset.price || '0', 10)) - (parseInt(a.dataset.price || '0', 10));
          });
          break;
        case 'rating':
          arr.sort(function (a, b) {
            return (parseFloat(b.dataset.rating || '0')) - (parseFloat(a.dataset.rating || '0'));
          });
          break;
        case 'title':
        default:
          arr.sort(function (a, b) {
            return (a.dataset.title || '').localeCompare(b.dataset.title || '', 'fa');
          });
      }
      return arr;
    }

    function render() {
      var filters = getActiveFilters();
      var query = searchInput ? searchInput.value : '';
      var mode = sortSelect ? sortSelect.value : 'newest';

      var filtered = filterCards(allCards, filters);
      filtered = searchCards(filtered, query);
      filtered = sortCards(filtered, mode);

      var totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
      if (currentPage > totalPages) currentPage = totalPages;
      var start = (currentPage - 1) * PER_PAGE;
      var pageItems = filtered.slice(start, start + PER_PAGE);

      // Hide all cards
      allCards.forEach(function (card) { card.style.display = 'none'; });
      // Show paged items
      pageItems.forEach(function (card) { card.style.display = ''; });

      // Update info
      if (infoEl) {
        infoEl.innerHTML = 'نمایش <strong>' + toPersianDigits(pageItems.length) +
          '</strong> از <strong>' + toPersianDigits(filtered.length) +
          '</strong> کتاب';
      }

      // Empty state
      if (emptyEl) {
        emptyEl.style.display = filtered.length === 0 ? 'block' : 'none';
      }

      // Render pagination
      if (paginationEl) {
        renderPagination(paginationEl, totalPages);
      }
    }

    function renderPagination(el, totalPages) {
      if (totalPages <= 1) { el.innerHTML = ''; return; }
      var html = '';
      // Prev
      html += '<a href="#" class="nav-btn" data-page="' + (currentPage - 1) + '" ' +
        (currentPage === 1 ? 'aria-disabled="true" style="opacity:0.4;pointer-events:none;"' : '') + '>' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
        '<polyline points="9 18 15 12 9 6"></polyline></svg></a>';
      for (var i = 1; i <= totalPages; i++) {
        if (i === currentPage) {
          html += '<span class="current">' + toPersianDigits(i) + '</span>';
        } else {
          html += '<a href="#" data-page="' + i + '">' + toPersianDigits(i) + '</a>';
        }
      }
      // Next
      html += '<a href="#" class="nav-btn" data-page="' + (currentPage + 1) + '" ' +
        (currentPage === totalPages ? 'aria-disabled="true" style="opacity:0.4;pointer-events:none;"' : '') + '>' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
        '<polyline points="15 18 9 12 15 6"></polyline></svg></a>';
      el.innerHTML = html;
      el.querySelectorAll('[data-page]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var p = parseInt(a.dataset.page, 10);
          if (p >= 1 && p <= totalPages) {
            currentPage = p;
            render();
            // Scroll to top of grid
            var top = grid.getBoundingClientRect().top + window.scrollY - 120;
            window.scrollTo({ top: top, behavior: 'smooth' });
          }
        });
      });
    }

    // Wire events
    if (searchInput) {
      searchInput.addEventListener('input', debounce(function () {
        currentPage = 1;
        render();
      }, 200));
    }
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        currentPage = 1;
        render();
      });
    }
    if (filterForm) {
      filterForm.addEventListener('change', function () {
        currentPage = 1;
        render();
      });
      // Price inputs — also on input (debounced)
      filterForm.querySelectorAll('input[type="text"]').forEach(function (inp) {
        inp.addEventListener('input', debounce(function () {
          currentPage = 1;
          render();
        }, 350));
      });
      // Reset button
      var resetBtn = filterForm.querySelector('[data-reset-filters]');
      if (resetBtn) {
        resetBtn.addEventListener('click', function (e) {
          e.preventDefault();
          filterForm.querySelectorAll('input[type="checkbox"], input[type="radio"]')
            .forEach(function (c) { c.checked = false; });
          filterForm.querySelectorAll('input[type="text"]')
            .forEach(function (c) { c.value = ''; });
          currentPage = 1;
          render();
        });
      }
    }

    // Initial render
    render();
  }

  /* ---------- Mobile filters drawer ---------- */
  function initMobileFilters() {
    var toggle = document.querySelector('.mobile-filter-toggle');
    var drawer = document.querySelector('.filters');
    if (!toggle || !drawer) return;

    var backdrop = document.createElement('div');
    backdrop.className = 'filters-backdrop';
    document.body.appendChild(backdrop);

    var close = function () {
      drawer.classList.remove('open');
      backdrop.classList.remove('show');
      document.body.style.overflow = '';
    };
    toggle.addEventListener('click', function () {
      drawer.classList.add('open');
      backdrop.classList.add('show');
      document.body.style.overflow = 'hidden';
    });
    backdrop.addEventListener('click', close);
  }

  /* ---------- Book detail: tabs, quantity, add-to-cart ---------- */
  function initBookDetailTabs() {
    var tabBtns = document.querySelectorAll('.tab-btn');
    var tabPanels = document.querySelectorAll('.tab-panel');
    if (!tabBtns.length) return;

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.dataset.tab;
        tabBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        tabPanels.forEach(function (p) {
          p.classList.toggle('active', p.dataset.tab === target);
        });
      });
    });
  }

  function initQuantitySelector() {
    var wrap = document.querySelector('[data-quantity]');
    if (!wrap) return;
    var input = wrap.querySelector('input');
    var minus = wrap.querySelector('[data-qty-minus]');
    var plus = wrap.querySelector('[data-qty-plus]');
    if (!input) return;

    var set = function (v) {
      v = Math.max(1, parseInt(v, 10) || 1);
      input.value = toPersianDigits(v);
    };
    if (minus) minus.addEventListener('click', function () {
      set(parseInt(toEnglishDigits(input.value), 10) - 1);
    });
    if (plus) plus.addEventListener('click', function () {
      set(parseInt(toEnglishDigits(input.value), 10) + 1);
    });
    input.addEventListener('change', function () { set(input.value); });
  }

  function initBookDetailAddToCart() {
    var btn = document.querySelector('[data-detail-add]');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var qtyInput = document.querySelector('[data-quantity] input');
      var qty = 1;
      if (qtyInput) qty = parseInt(toEnglishDigits(qtyInput.value), 10) || 1;
      addToCart(
        btn.dataset.id,
        btn.dataset.title,
        btn.dataset.price,
        btn.dataset.cover,
        qty,
        { openDrawer: true }
      );
    });
  }

  /* ---------- View toggle (grid/list) ---------- */
  function initViewToggle() {
    var buttons = document.querySelectorAll('[data-view-toggle] button');
    var grid = document.querySelector('[data-books-grid]');
    if (!buttons.length || !grid) return;
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.classList.toggle('active', b === btn); });
        var view = btn.dataset.view;
        if (view === 'list') {
          grid.classList.add('list-view');
          // simpler: just make 2 cols
          grid.style.gridTemplateColumns = '1fr';
        } else {
          grid.classList.remove('list-view');
          grid.style.gridTemplateColumns = '';
        }
      });
    });
  }

  /* ---------- Newsletter form ---------- */
  function initNewsletterForms() {
    document.querySelectorAll('form[data-newsletter]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = form.querySelector('input[type="email"]').value;
        if (!email) { showToast('لطفاً ایمیل خود را وارد کنید'); return; }
        form.reset();
        showToast('عضویت شما در خبرنامه با موفقیت ثبت شد');
      });
    });
  }

  /* ---------- Contact form ---------- */
  function initContactForm() {
    var form = document.querySelector('[data-contact-form]');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('[name="name"]')?.value;
      if (!name) { showToast('لطفاً نام خود را وارد کنید'); return; }
      form.reset();
      showToast('پیام شما ارسال شد. به‌زودی پاسخ خواهیم داد.');
    });
  }

  /* ---------- Admin: simple static interactions ---------- */
  function initAdmin() {
    // Edit row -> fill form
    document.querySelectorAll('[data-edit-book]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.editBook;
        var row = btn.closest('tr');
        if (!row) return;
        var title = row.dataset.title;
        var author = row.dataset.author;
        var price = row.dataset.price;
        var cat = row.dataset.category;

        var form = document.querySelector('[data-admin-form]');
        if (!form) return;
        form.querySelector('[name="title"]').value = title;
        form.querySelector('[name="author"]').value = author;
        form.querySelector('[name="price"]').value = toPersianDigits(price);
        form.querySelector('[name="category"]').value = cat;
        form.querySelector('[name="id"]').value = id;
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast('ویرایش کتاب: ' + title);
      });
    });

    // Delete row (mockup)
    document.querySelectorAll('[data-delete-book]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var row = btn.closest('tr');
        if (!row) return;
        if (confirm('آیا از حذف این کتاب مطمئن هستید؟')) {
          row.style.transition = 'opacity 0.3s';
          row.style.opacity = '0';
          setTimeout(function () { row.remove(); showToast('کتاب حذف شد'); }, 300);
        }
      });
    });

    // Add new book button -> scroll to form
    document.querySelectorAll('[data-add-new-book]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var form = document.querySelector('[data-admin-form]');
        if (!form) return;
        form.reset();
        form.querySelector('[name="id"]').value = '';
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Form submit (mockup)
    var adminForm = document.querySelector('[data-admin-form]');
    if (adminForm) {
      adminForm.addEventListener('submit', function (e) {
        e.preventDefault();
        adminForm.reset();
        showToast('کتاب با موفقیت ذخیره شد');
      });
    }
  }

  /* ---------- Contact map (Leaflet) ---------- */
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (document.querySelector('script[src="' + src + '"]')) {
        resolve();
        return;
      }
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('script failed')); };
      document.head.appendChild(s);
    });
  }

  function loadStylesheet(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  function initContactMap() {
    var wrap = document.querySelector('[data-contact-map]');
    var canvas = document.getElementById('contact-map-canvas');
    if (!wrap || !canvas) return;

    var started = false;
    var start = function () {
      if (started) return;
      started = true;
      var lat = 35.7225;
      var lng = 51.4080;
      var cssHref = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      var jsSrc = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      loadStylesheet(cssHref);
      loadScript(jsSrc).then(function () {
        if (!window.L) return;
        var map = L.map(canvas, {
          scrollWheelZoom: false,
          zoomControl: true,
          attributionControl: true
        }).setView([lat, lng], 15);

        var tileSources = [
          {
            url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
            opts: {
              attribution: '&copy; OpenStreetMap &copy; CARTO',
              subdomains: 'abcd',
              maxZoom: 19
            }
          },
          {
            url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            opts: {
              attribution: '&copy; OpenStreetMap',
              maxZoom: 19
            }
          }
        ];

        var layerIndex = 0;
        function addTiles(index) {
          var src = tileSources[index];
          if (!src) return;
          var layer = L.tileLayer(src.url, src.opts);
          var settled = false;
          layer.on('load', function () {
            if (settled) return;
            settled = true;
            wrap.classList.add('is-ready');
          });
          layer.on('tileerror', function () {
            if (settled || index >= tileSources.length - 1) return;
            settled = true;
            map.removeLayer(layer);
            addTiles(index + 1);
          });
          layer.addTo(map);
        }
        addTiles(0);

        var icon = L.divIcon({
          className: '',
          html: '<div class="contact-map-pin"></div>',
          iconSize: [28, 28],
          iconAnchor: [14, 28]
        });
        L.marker([lat, lng], { icon: icon })
          .addTo(map)
          .bindPopup('<strong>دفتر نشر باران</strong><br>ولیعصر، کوچه باران، پلاک ۱۲');

        setTimeout(function () { map.invalidateSize(); }, 200);
        setTimeout(function () {
          if (!wrap.classList.contains('is-ready')) {
            wrap.classList.add('map-fallback-only');
          }
        }, 4500);
      }).catch(function () {
        wrap.classList.add('map-fallback-only');
      });
    };

    if (typeof IntersectionObserver === 'undefined') {
      start();
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          start();
          io.disconnect();
        }
      });
    }, { rootMargin: '120px' });
    io.observe(wrap);
  }

  /* ---------- Footer year ---------- */
  // IMPORTANT: only target elements explicitly marked for current-year injection,
  // to avoid colliding with `data-year` attributes used elsewhere (e.g. book cards).
  function initFooterYear() {
    document.querySelectorAll('[data-current-year]').forEach(function (el) {
      el.textContent = toPersianDigits(new Date().getFullYear());
    });
  }

  /* ---------- Init on DOM ready ---------- */
  function init() {
    initHeaderShadow();
    initMobileMenu();
    initSmoothScroll();
    initLazyImages();
    initCartDrawer();
    initAddToCartButtons();
    initBooksListing();
    initMobileFilters();
    initBookDetailTabs();
    initQuantitySelector();
    initBookDetailAddToCart();
    initViewToggle();
    initNewsletterForms();
    initContactForm();
    initContactMap();
    initCheckoutPage();
    initPaymentPage();
    initOrderSuccessPage();
    initAdmin();
    initFooterYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
