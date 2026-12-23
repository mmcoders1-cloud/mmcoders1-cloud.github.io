/* =========================================================
   هلال | سبد خرید — cart.js
   ذخیره در localStorage + کشوی سبد + کد تخفیف
   ========================================================= */
window.HLAR = window.HLAR || {};

HLAR.cart = (function () {
  'use strict';

  var KEY = 'hlar_cart_v1';
  var ui = HLAR.ui;
  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && Array.isArray(s.items)) return s;
      }
    } catch (e) { /* داده خراب → پاک می‌کنیم */ }
    return { items: [], coupon: null };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* حافظه پر */ }
    document.dispatchEvent(new CustomEvent('cart:change'));
  }

  function items() { return state.items.slice(); }
  function count() {
    return state.items.reduce(function (a, it) { return a + it.qty; }, 0);
  }
  function find(key) {
    for (var i = 0; i < state.items.length; i++) if (state.items[i].key === key) return state.items[i];
    return null;
  }

  function add(productId, months, qty) {
    var p = HLAR.DBX.product(productId);
    if (!p) return { ok: false, msg: 'محصول یافت نشد.' };
    if (!p.stock) return { ok: false, msg: 'این محصول فعلا ناموجود است.' };
    qty = qty || 1;
    var plan = null;
    for (var i = 0; i < p.plans.length; i++) if (p.plans[i].m === months) plan = p.plans[i];
    if (!plan) return { ok: false, msg: 'پلن انتخابی معتبر نیست.' };
    var key = productId + ':' + months;
    var ex = find(key);
    if (ex) ex.qty += qty;
    else state.items.push({ key: key, id: productId, months: months, price: plan.price, qty: qty });
    save();
    return { ok: true, msg: '«' + p.name + '» به سبد اضافه شد.' };
  }

  function setQty(key, qty) {
    var it = find(key);
    if (!it) return;
    qty = Math.max(1, Math.min(9, qty));
    it.qty = qty;
    save();
  }
  function remove(key) {
    state.items = state.items.filter(function (it) { return it.key !== key; });
    if (state.coupon) { /* اعتبارسنجی مجدد کد پس از تغییر سبد */
      var t = computeTotals();
      if (t.couponError) state.coupon = null;
    }
    save();
  }
  function clear() {
    state.items = [];
    state.coupon = null;
    save();
  }

  /* ---------- تخفیف ---------- */
  function couponInfo() {
    if (!state.coupon) return null;
    for (var i = 0; i < HLAR.DB.coupons.length; i++) {
      if (HLAR.DB.coupons[i].code === state.coupon) return HLAR.DB.coupons[i];
    }
    return null;
  }
  function computeTotals() {
    var subtotal = state.items.reduce(function (a, it) { return a + it.price * it.qty; }, 0);
    var discount = 0, couponError = null;
    var c = couponInfo();
    if (c) {
      if (subtotal < c.min) {
        couponError = 'حداقل مبلغ خرید برای کد ' + c.code + ' ' + ui.money(c.min) + ' است.';
      } else {
        discount = c.type === 'percent' ? Math.round(subtotal * c.value / 100) : c.value;
        discount = Math.min(discount, subtotal);
      }
    }
    return { subtotal: subtotal, discount: discount, total: Math.max(0, subtotal - discount), coupon: c, couponError: couponError };
  }
  function applyCoupon(code) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return { ok: false, msg: 'کد تخفیف را وارد کنید.' };
    var c = null;
    for (var i = 0; i < HLAR.DB.coupons.length; i++) {
      if (HLAR.DB.coupons[i].code === code) c = HLAR.DB.coupons[i];
    }
    if (!c) return { ok: false, msg: 'کد تخفیف نامعتبر است.' };
    var subtotal = state.items.reduce(function (a, it) { return a + it.price * it.qty; }, 0);
    if (subtotal < c.min) return { ok: false, msg: 'حداقل مبلغ خرید این کد ' + ui.money(c.min) + ' است.' };
    state.coupon = code;
    save();
    return { ok: true, msg: 'کد تخفیف «' + faCode(code) + '» اعمال شد.' };
  }
  function faCode(code) { return ui.fa(code); }
  function removeCoupon() {
    state.coupon = null;
    save();
  }

  /* ---------- کشوی سبد ---------- */
  var drawer, backdrop, body, badge;
  function initDrawer() {
    drawer = document.getElementById('cartDrawer');
    backdrop = document.getElementById('drawerBackdrop');
    body = document.getElementById('cartDrawerBody');
    badge = document.getElementById('cartCount');
    document.querySelectorAll('[data-action="open-cart"]').forEach(function (b) {
      b.addEventListener('click', function () { openDrawer(); });
    });
    drawer.querySelector('.drawer-close').addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeAllDrawers);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAllDrawers();
    });
    renderDrawer();
    updateBadge();
    document.addEventListener('cart:change', function () {
      renderDrawer();
      updateBadge();
    });
  }
  function openDrawer() {
    closeAllDrawers();
    drawer.classList.add('open');
    backdrop.classList.add('show');
    document.body.classList.add('no-scroll');
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    if (!document.getElementById('mobileNav').classList.contains('open')) {
      backdrop.classList.remove('show');
      document.body.classList.remove('no-scroll');
    }
  }
  function closeAllDrawers() {
    drawer.classList.remove('open');
    document.getElementById('mobileNav').classList.remove('open');
    backdrop.classList.remove('show');
    document.body.classList.remove('no-scroll');
  }
  function updateBadge() {
    if (!badge) return;
    var n = count();
    badge.textContent = ui.fa(n);
    badge.style.display = n > 0 ? 'flex' : 'none';
  }

  function itemRow(it) {
    var p = HLAR.DBX.product(it.id);
    if (!p) return '';
    var plan = null;
    for (var i = 0; i < p.plans.length; i++) if (p.plans[i].m === it.months) plan = p.plans[i];
    var unit = plan && plan.label ? plan.label : ui.fa(it.months) + ' ' + (p.planUnit || 'ماهه');
    return '<div class="cart-item" data-key="' + it.key + '">' +
      '<a class="ci-thumb" href="#/product/' + it.id + '">' + HLAR.art.thumb(p, 160, 120) + '</a>' +
      '<div class="ci-info">' +
      '<a class="ci-name" href="#/product/' + it.id + '">' + ui.esc(p.name) + '</a>' +
      '<div class="ci-plan">' + ui.icon('clock', 14) + ui.esc(unit) + '</div>' +
      '<div class="ci-row">' +
      '<div class="qty-ctrl"><button class="qty-btn" data-cact="dec" aria-label="کاهش">−</button>' +
      '<span class="qty-num">' + ui.fa(it.qty) + '</span>' +
      '<button class="qty-btn" data-cact="inc" aria-label="افزایش">+</button></div>' +
      '<div class="ci-price">' + ui.money(it.price * it.qty) + '</div>' +
      '<button class="ci-del" data-cact="del" aria-label="حذف">' + ui.icon('trash', 17) + '</button>' +
      '</div></div></div>';
  }

  function renderDrawer() {
    if (!body) return;
    var its = items();
    var t = computeTotals();
    if (!its.length) {
      body.innerHTML = ui.empty('cart', 'سبد خرید شما خالی است', 'از فروشگاه شروع کنید و اولین اشتراک‌تان را انتخاب کنید.',
        '<a class="btn btn-primary" href="#/shop">' + ui.icon('grid', 18) + 'رفتن به فروشگاه</a>');
      return;
    }
    body.innerHTML =
      '<div class="drawer-items">' + its.map(itemRow).join('') + '</div>' +
      '<div class="drawer-summary">' +
      '<div class="sum-row"><span>جمع کل</span><b>' + ui.money(t.subtotal) + '</b></div>' +
      (t.discount ? '<div class="sum-row sum-discount"><span>تخفیف (' + ui.esc(t.coupon.code) + ')</span><b>−' + ui.money(t.discount) + '</b></div>' : '') +
      '<div class="sum-row sum-total"><span>مبلغ قابل پرداخت</span><b>' + ui.money(t.total) + '</b></div>' +
      '<a class="btn btn-primary btn-block" href="#/checkout" data-cact="goto">' + ui.icon('creditCard', 18) + 'ادامه و پرداخت</a>' +
      '<a class="btn btn-ghost btn-block" href="#/cart" data-cact="goto">مشاهده سبد خرید</a>' +
      '</div>';

    body.querySelectorAll('[data-cact]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        var act = b.getAttribute('data-cact');
        if (act === 'goto') { closeAllDrawers(); return; }
        var row = b.closest('.cart-item');
        var key = row ? row.getAttribute('data-key') : null;
        if (act === 'inc') setQty(key, find(key).qty + 1);
        else if (act === 'dec') {
          var it = find(key);
          if (it.qty <= 1) { remove(key); ui.toast('محصول از سبد حذف شد.', 'info'); }
          else setQty(key, it.qty - 1);
        } else if (act === 'del') {
          remove(key);
          ui.toast('محصول از سبد حذف شد.', 'info');
        }
        e.stopPropagation();
      });
    });
  }

  return {
    items: items, count: count, add: add, setQty: setQty, remove: remove, clear: clear,
    totals: computeTotals, applyCoupon: applyCoupon, removeCoupon: removeCoupon, couponCode: function () { return state.coupon; },
    initDrawer: initDrawer, openDrawer: openDrawer, closeAllDrawers: closeAllDrawers,
    renderDrawer: renderDrawer, updateBadge: updateBadge
  };
})();
