/* ============================================================
   نکست‌لِوِل — سبد خرید و ثبت سفارش
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const wrap = document.getElementById('cartView');
  if (!wrap) return;
  const FREE_SHIP = 5000000;
  const SHIP_COST = 89000;

  const itemsBox = document.getElementById('cartItems');
  const emptyBox = document.getElementById('cartEmpty');
  const summaryBox = document.getElementById('cartSummary');
  const checkoutBox = document.getElementById('checkoutBox');
  const successBox = document.getElementById('orderSuccess');

  let coupon = null; /* {code, percent} */

  function render() {
    const items = Cart.get();
    const has = items.length > 0;
    emptyBox.classList.toggle('hide', has);
    itemsBox.classList.toggle('hide', !has);
    summaryBox.classList.toggle('hide', !has);
    checkoutBox.classList.toggle('hide', !has || checkoutBox.classList.contains('done'));

    if (!has) return;

    itemsBox.innerHTML = `
      <div class="cart-head-row">
        <span>محصول</span><span>تعداد</span><span>قیمت کل</span><span></span>
      </div>` + items.map(it => {
      const p = NL.product(it.id);
      if (!p) return '';
      return `<div class="cart-item">
        <div class="ci-product">
          <img src="${p.img}" alt="${p.name}" width="74" height="74" loading="lazy">
          <div>
            <a class="ci-name" href="product.html?id=${p.id}">${p.name}</a>
            <span class="ci-cat">${NL.catName(p.cat)}</span>
            <span class="ci-unit">واحد: ${NL.price(p.price)}</span>
          </div>
        </div>
        <div class="qty">
          <button type="button" data-inc="${p.id}" aria-label="افزایش">+</button>
          <input type="text" value="${NL.faNum(it.qty)}" readonly aria-label="تعداد">
          <button type="button" data-dec="${p.id}" aria-label="کاهش">−</button>
        </div>
        <span class="ci-total">${NL.faNum(p.price * it.qty)} <small>تومان</small></span>
        <button type="button" class="ci-remove" data-rm="${p.id}" aria-label="حذف">${NL.icons.trash}</button>
      </div>`;
    }).join('');

    updateSummary();
  }

  function totals() {
    const sub = Cart.total();
    const discountAmount = coupon ? Math.round(sub * coupon.percent / 100) : 0;
    const afterDiscount = sub - discountAmount;
    const ship = afterDiscount >= FREE_SHIP ? 0 : SHIP_COST;
    return { sub, discountAmount, afterDiscount, ship, grand: afterDiscount + ship };
  }

  function updateSummary() {
    const t = totals();
    document.getElementById('sumSub').textContent = NL.price(t.sub);
    const dRow = document.getElementById('sumDiscountRow');
    dRow.classList.toggle('hide', !coupon);
    if (coupon) {
      document.getElementById('sumDiscountVal').textContent = '−' + NL.price(t.discountAmount);
      document.getElementById('sumDiscountLbl').textContent = 'تخفیف (' + coupon.code + ' — ' + NL.faNum(coupon.percent) + '٪)';
    }
    document.getElementById('sumShip').innerHTML = t.ship === 0
      ? '<span style="color:var(--success)">ارسال رایگان</span>'
      : NL.price(t.ship);
    document.getElementById('sumGrand').innerHTML = NL.faNum(t.grand) + ' <small>تومان</small>';

    /* نوار پیشرفت ارسال رایگان */
    const progress = document.getElementById('shipProgress');
    if (t.ship === 0) {
      progress.innerHTML = '<p class="free">' + NL.icons.check + ' سفارش شما مشمول ارسال رایگان شد!</p>';
    } else {
      const remain = FREE_SHIP - t.afterDiscount;
      const pct = Math.min(100, Math.round(t.afterDiscount / FREE_SHIP * 100));
      progress.innerHTML = `<p>${NL.price(remain)} دیگر تا ارسال رایگان</p><div class="bar"><i style="width:${pct}%"></i></div>`;
    }
  }

  /* تعاملات فهرست سبد */
  itemsBox.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    const rm = e.target.closest('[data-rm]');
    if (inc) {
      const it = Cart.get().find(x => x.id === inc.dataset.inc);
      if (it) Cart.setQty(it.id, it.qty + 1);
      render();
    } else if (dec) {
      const it = Cart.get().find(x => x.id === dec.dataset.dec);
      if (it) {
        if (it.qty <= 1) { Cart.remove(it.id); toast('محصول از سبد حذف شد', 'info'); }
        else Cart.setQty(it.id, it.qty - 1);
      }
      render();
    } else if (rm) {
      Cart.remove(rm.dataset.rm);
      toast('محصول از سبد حذف شد', 'info');
      render();
    }
  });

  /* کد تخفیف */
  const couponBtn = document.getElementById('couponBtn');
  const couponInput = document.getElementById('couponInput');
  if (couponBtn) {
    couponBtn.addEventListener('click', () => {
      const code = (couponInput.value || '').trim().toUpperCase();
      if (!code) { toast('کد تخفیف را وارد کنید', 'error'); return; }
      if (NL_COUPONS[code]) {
        coupon = { code, percent: NL_COUPONS[code] };
        couponBtn.textContent = 'اعمال شد';
        couponBtn.disabled = true;
        couponInput.disabled = true;
        toast('کد تخفیف ' + NL.faNum(NL_COUPONS[code]) + ' درصدی اعمال شد');
        updateSummary();
      } else {
        toast('کد تخفیف نامعتبر است', 'error');
      }
    });
  }

  /* تکمیل خرید */
  const toCheckout = document.getElementById('toCheckoutBtn');
  if (toCheckout) {
    toCheckout.addEventListener('click', () => {
      const f = checkoutBox;
      f.classList.remove('hide');
      f.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const checkoutForm = document.getElementById('checkoutForm');
  const coMsg = document.getElementById('coMsg');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = checkoutForm.coName.value.trim();
      const phone = checkoutForm.coPhone.value.trim();
      const city = checkoutForm.coCity.value.trim();
      const address = checkoutForm.coAddress.value.trim();
      const pay = checkoutForm.querySelector('input[name="pay"]:checked');

      const err = (t) => { coMsg.className = 'form-msg err show'; coMsg.textContent = t; };
      if (name.length < 3) return err('نام و نام خانوادگی گیرنده را کامل وارد کنید.');
      if (!/^09\d{9}$/.test(phone)) return err('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');
      if (city.length < 2) return err('نام شهر را وارد کنید.');
      if (address.length < 10) return err('نشانی کامل پستی را وارد کنید (حداقل ۱۰ کاراکتر).');
      if (!pay) return err('روش پرداخت را انتخاب کنید.');
      coMsg.className = 'form-msg';

      /* ثبت سفارش در حافظه مرورگر */
      const t = totals();
      const order = {
        code: NL.code('NL'),
        at: Date.now(),
        items: Cart.get().map(it => {
          const p = NL.product(it.id);
          return { name: p.name, qty: it.qty, price: p.price };
        }),
        sub: t.sub,
        discount: t.discountAmount,
        ship: t.ship,
        grand: t.grand,
        pay: pay.value,
        name, phone, city, address
      };
      const orders = NL.store.get('nl_orders', []);
      orders.unshift(order);
      NL.store.set('nl_orders', orders);
      Cart.clear();

      /* نمایش صفحه موفقیت */
      checkoutBox.classList.add('done', 'hide');
      itemsBox.classList.add('hide');
      summaryBox.classList.add('hide');
      emptyBox.classList.add('hide');
      successBox.classList.remove('hide');
      document.getElementById('orderCode').textContent = order.code;
      document.getElementById('orderPay').textContent = order.pay;
      successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      toast('سفارش شما با موفقیت ثبت شد');
    });
  }

  render();
});
