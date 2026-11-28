/* ============================================================
   کدبازار — سبد خرید و پرداخت
   ============================================================ */

let coupon = null;

/* ---------- قیمت‌گذاری اقلام (منطق دو قیمت) ---------- */
function pricedItems() {
  const items = getCart()
    .map(it => ({ ...it, p: productById(it.id) }))
    .filter(it => it.p);
  const active = membershipActive();
  const claimed = new Set(claimedIds());
  let slots = active ? remainingQuota() : 0;
  items.forEach(it => {
    it.member = false;
    if (active && slots > 0 && !claimed.has(it.id)) { it.member = true; slots--; }
    it.unit = it.member ? it.p.mprice : it.p.price;
  });
  return items;
}

function calcTotals(items) {
  const subtotalNormal = items.reduce((s, it) => s + it.p.price * it.qty, 0);
  const subtotal = items.reduce((s, it) => s + it.unit * it.qty, 0);
  const memberDiscount = subtotalNormal - subtotal;
  const couponAmount = coupon ? Math.round(subtotal * coupon.percent / 100) : 0;
  return { subtotalNormal, subtotal, memberDiscount, couponAmount, total: subtotal - couponAmount };
}

/* ---------- رندر اقلام ---------- */
function renderItems(items) {
  const box = $('#cartItems'); if (!box) return;
  $('#itemsCount').textContent = items.length
    ? `${fa(items.reduce((s, i) => s + i.qty, 0))} قلم — ${fa(items.length)} محصول`
    : '';
  box.innerHTML = items.map(it => `
    <div class="cart-item">
      <a class="ci-thumb" href="product.html?id=${it.id}">${cover(it.p)}</a>
      <div class="ci-info">
        <b>${it.p.title}</b>
        <small>${catById(it.p.cat).title} · واحد ${money(it.unit)} تومان</small>
        ${it.member
          ? `<span class="ci-member-tag">${icon('verified', 12)} قیمت ویژه اعضا فعال شد</span>`
          : `<span class="ci-member-tag" style="background:var(--bg); color:var(--muted)">قیمت عادی — بدون کسر سهمیه</span>`}
      </div>
      <div class="qty">
        <button type="button" data-q="-1" data-id="${it.id}" aria-label="کاهش">${icon('minus', 15)}</button>
        <input value="${fa(it.qty)}" data-qty="${it.id}" inputmode="numeric" aria-label="تعداد">
        <button type="button" data-q="1" data-id="${it.id}" aria-label="افزایش">${icon('plus', 15)}</button>
      </div>
      <div class="ci-price"><b>${money(it.unit * it.qty)}</b><small>تومان</small></div>
      <button class="ci-x" type="button" data-del="${it.id}" aria-label="حذف از سبد">${icon('trash', 18)}</button>
    </div>`).join('');

  $$('[data-q]', box).forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id;
    const cart = getCart();
    const it = cart.find(x => x.id === id);
    if (it) { it.qty = Math.max(1, Math.min(99, it.qty + +b.dataset.q)); setCart(cart); }
    renderCart();
  }));
  $$('[data-qty]', box).forEach(inp => inp.addEventListener('change', () => {
    const id = inp.dataset.qty;
    const cart = getCart();
    const it = cart.find(x => x.id === id);
    if (it) { it.qty = Math.max(1, Math.min(99, +en(inp.value) || 1)); setCart(cart); }
    renderCart();
  }));
  $$('[data-del]', box).forEach(b => b.addEventListener('click', () => {
    setCart(getCart().filter(x => x.id !== b.dataset.del));
    toast('محصول از سبد خرید حذف شد', 'info');
    renderCart();
  }));
}

/* ---------- رندر خلاصه ---------- */
function renderSummary(items, t) {
  $('#sumRows').innerHTML = `
    <div class="sum-row"><span>ارزش اقلام (${fa(items.reduce((s, i) => s + i.qty, 0))} قلم)</span><b>${money(t.subtotalNormal)} تومان</b></div>
    ${t.memberDiscount > 0 ? `<div class="sum-row off"><span>${icon('verified', 15)} تخفیف عضویت ویژه</span><b>${money(t.memberDiscount)}− تومان</b></div>` : ''}
    ${t.couponAmount > 0 ? `<div class="sum-row off"><span>${icon('percent', 15)} کد تخفیف (${fa(coupon.percent)}٪)</span><b>${money(t.couponAmount)}− تومان</b></div>` : ''}
    <div class="sum-row"><span>مالیات و هزینه ارسال</span><b>ندارد — تحویل آنی</b></div>`;
  $('#grandTotal').textContent = money(t.total);
  $('#payBtn').innerHTML = `${icon('lock', 17)} پرداخت ${money(t.total)} تومان`;
  const applied = $('#couponApplied');
  applied.innerHTML = coupon
    ? `<div class="coupon-applied">${icon('percent', 15)} «${coupon.label}» اعمال شد <button type="button" id="couponRemove" aria-label="حذف کد تخفیف">${icon('close', 14)}</button></div>`
    : '';
  if (coupon) $('#couponRemove').addEventListener('click', () => { coupon = null; renderCart(); });
}

/* ---------- کد تخفیف ---------- */
function initCoupon() {
  $('#couponBtn').addEventListener('click', () => {
    const code = en($('#couponInput').value.trim()).toUpperCase();
    if (!code) { toast('کد تخفیف را وارد کنید', 'error'); return; }
    const c = KB.coupons[code];
    if (!c) { toast('چنین کد تخفیفی وجود ندارد', 'error'); return; }
    coupon = { ...c, code };
    toast('کد تخفیف با موفقیت اعمال شد');
    renderCart();
  });
  $('#couponInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#couponBtn').click(); } });
}

/* ---------- رندر کلی ---------- */
function renderCart() {
  const items = pricedItems();
  const layout = $('#cartLayout'), emptyBox = $('#cartEmpty');

  if (!items.length) {
    layout.hidden = true;
    emptyBox.hidden = false;
    emptyBox.innerHTML = emptyState('cart',
      'سبد خرید شما خالی است',
      'از فروشگاه محصولات، قالب‌ها و ابزارهای مورد نیازتان را انتخاب کنید؛ با عضویت ویژه تا ۴۶٪ ارزان‌تر خواهید خرید.',
      `<div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap"><a class="btn btn-primary" href="products.html">مشاهده فروشگاه</a><a class="btn btn-outline" href="membership.html">عضویت ویژه</a></div>`);
    $('#si1').classList.add('on'); $('#si1').classList.add('done');
    return;
  }

  layout.hidden = false;
  emptyBox.hidden = true;
  $('#si1').classList.add('on');
  $('#si2').classList.add('on');
  const t = calcTotals(items);
  renderItems(items);
  renderSummary(items, t);

  /* راهنمای عضویت در خلاصه برای غیراعضا */
  const hint = $('#couponHint');
  if (!membershipActive()) {
    hint.innerHTML = 'با عضویت ویژه، همین سبد برای شما <b>' + money(t.subtotalNormal - calcTotals(items.map(x => ({ ...x, unit: x.p.mprice }))).subtotal) + '</b> تومان ارزان‌تر می‌شود؛ کافیست پیش از پرداخت، <a href="membership.html" style="color:var(--gold-deep); font-weight:700">یکی از پلن‌ها را فعال کنید</a>.';
    hint.style.lineHeight = '2';
  } else {
    hint.textContent = 'کد تخفیف دارید؟ آن را وارد کنید و دکمه اعمال را بزنید.';
  }
}

/* ---------- تکمیل سفارش ---------- */
function initCheckout() {
  $('#payerFields').innerHTML = payerFieldsHTML();
  $('#payMethods').innerHTML = payMethodsHTML();

  $$('.pm-card input').forEach(r => r.addEventListener('change', () => {
    $$('.pm-card').forEach(c => c.classList.toggle('on', $('input', c).checked));
  }));
  $$('.pm-card')[0].classList.add('on');

  $('#checkoutForm').addEventListener('submit', e => {
    e.preventDefault();
    const res = collectPayer();
    if (!res.ok) { markErrors(res.errors); toast('لطفاً اطلاعات خریدار را کامل کنید', 'error'); return; }
    if (!$('#terms').checked) { toast('برای ادامه، قوانین را بپذیرید', 'error'); return; }

    const items = pricedItems();
    const t = calcTotals(items);
    const btn = $('#payBtn');
    simulatePay(btn, () => {
      savePayerAsUser(res.data);
      const memberIds = items.filter(i => i.member).map(i => i.id);
      consumeQuota(memberIds);
      addOrder({
        code: orderCode(), ts: Date.now(),
        title: 'سفارش محصولات',
        items: items.map(i => ({ id: i.id, title: i.p.title, qty: i.qty, unit: i.unit, member: i.member })),
        subtotal: t.subtotalNormal, memberDiscount: t.memberDiscount,
        coupon: t.couponAmount, total: t.total,
        payer: res.data, method: selectedPayMethod()
      });
      setCart([]);
      refreshUserChip();
      renderCart();
      $('#si2').classList.add('done'); $('#si3').classList.add('on');
      openModal(`
        <div class="order-success">
          <div class="os-check">${icon('check', 40)}</div>
          <h3 style="font-size:1.3rem; font-weight:800">پرداخت با موفقیت انجام شد</h3>
          <span class="os-code">${orderCode()}</span>
          <p>رسید پرداخت و لینک دانلود به ایمیل شما ارسال شد.<br>فایل‌ها همیشه از پنل کاربری نیز قابل دریافت هستند.</p>
          ${memberIds.length ? `<p style="color:var(--gold-deep); font-weight:700; margin-top:8px">${fa(memberIds.length)} محصول با قیمت ویژه اعضا تهیه و از سهمیه اشتراک کسر شد.</p>` : ''}
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-top:20px">
            <a class="btn btn-primary" href="panel.html">دریافت فایل‌ها از پنل</a>
            <a class="btn btn-outline" href="products.html">ادامه خرید</a>
          </div>
        </div>`, { small: true });
      toast('سفارش شما با موفقیت ثبت شد');
    });
  });
}

/* ---------- اجرا ---------- */
initCoupon();
initCheckout();
renderCart();
