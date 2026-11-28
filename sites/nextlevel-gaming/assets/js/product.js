/* ============================================================
   نکست‌لِوِل — صفحه جزئیات محصول
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('productRoot');
  if (!root) return;

  const id = NL.param('id');
  const p = id ? NL.product(id) : null;

  /* محصول نامعتبر → بازگشت به فروشگاه */
  if (!p) { location.replace('shop.html'); return; }

  document.title = p.name + ' | نکست‌لِوِل';
  const discount = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;

  /* مسیر راهنما */
  root.querySelector('.crumb').innerHTML = `
    <a href="index.html">خانه</a>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>
    <a href="shop.html">فروشگاه</a>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>
    <a href="shop.html?cat=${p.cat}">${NL.catName(p.cat)}</a>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>
    <span>${p.name}</span>`;

  /* رسانه و اطلاعات */
  root.querySelector('.pd-media').innerHTML = `
    <img src="${p.img}" alt="${p.name}" width="640" height="576">
    <span class="badges">${NL.badgeInfo(p.badge)}${discount ? `<span class="badge badge-danger">${NL.faNum(discount)}٪ تخفیف</span>` : ''}</span>`;

  root.querySelector('.pd-info').innerHTML = `
    <span class="brand chip">برند: ${p.brand}</span>
    <h1>${p.name}</h1>
    <div class="pd-meta">
      <span class="pd-rate">${NL.icons.star}<b>${p.rating.toLocaleString('fa-IR')}</b> از ۵</span>
      <span class="pd-rate">(${NL.faNum(p.reviews)} نظر ثبت‌شده)</span>
      <span class="pd-code">کد کالا: NL-${p.id.toUpperCase().replace(/-/g, '')}</span>
    </div>
    <div class="pd-price-box">
      <div class="pd-price-row">
        ${p.old ? `<s>${NL.faNum(p.old)} تومان</s><span class="off">${NL.faNum(discount)}٪ تخفیف</span>` : ''}
      </div>
      <div class="pd-price">${NL.faNum(p.price)} <small>تومان</small></div>
      <span class="pd-stock">
        <span class="dot" style="background:${p.stock > 0 ? 'var(--success)' : 'var(--danger)'};box-shadow:0 0 8px ${p.stock > 0 ? 'var(--success)' : 'var(--danger)'}"></span>
        ${p.stock > 0 ? 'موجود در انبار — فقط ' + NL.faNum(p.stock) + ' عدد باقی مانده' : 'فعلاً ناموجود'}
      </span>
    </div>
    <p class="pd-desc">${p.short}</p>
    <div class="buy-box">
      <div class="qty">
        <button type="button" id="qtyPlus" aria-label="افزایش">+</button>
        <input type="text" id="qtyInput" value="۱" inputmode="numeric" aria-label="تعداد">
        <button type="button" id="qtyMinus" aria-label="کاهش">−</button>
      </div>
      <button type="button" class="btn btn-primary btn-lg" id="addBtn" ${p.stock === 0 ? 'disabled' : ''}>
        ${NL.icons.cart} افزودن به سبد خرید
      </button>
      <button type="button" class="btn btn-ghost btn-lg" id="buyBtn" ${p.stock === 0 ? 'disabled' : ''}>خرید فوری</button>
    </div>
    <div class="pd-perks">
      <span class="perk">${NL.icons.check} ضمانت اصالت کالا و بازگشت ۷ روزه</span>
      <span class="perk">${NL.icons.check} ارسال سریع به سراسر کشور</span>
      <span class="perk">${NL.icons.check} ۱۸ ماه گارانتی معتبر شرکتی</span>
      <span class="perk">${NL.icons.check} پشتیبانی فنی تخصصی گیمینگ</span>
    </div>`;

  /* تب‌ها */
  root.querySelector('#tab-desc').innerHTML = `<h3>معرفی ${p.name}</h3><p>${p.desc}</p><p>این محصول به‌صورت اورجینال و با گارانتی معتبر از سوی نکست‌لِوِل عرضه می‌شود. در صورت مشاهده هرگونه ایراد فنی در حین گارانتی، کافی است از بخش خدمات نوبت بگیرید تا دستگاه در کوتاه‌ترین زمان بررسی و ترمیم شود.</p>`;
  root.querySelector('#tab-spec').innerHTML = `
    <h3>مشخصات فنی</h3>
    <table class="spec-table">
      ${Object.entries(p.specs).map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}
    </table>`;
  root.querySelector('#tab-support').innerHTML = `
    <h3>گارانتی و پشتیبانی</h3>
    <p>همه محصولات نکست‌لِوِل دارای گارانتی رسمی و خدمات پس از فروش هستند. تیم پشتیبانی فنی ما از شنبه تا پنجشنبه از ساعت ۱۰ تا ۲۰ پاسخگوی سؤالات شماست.</p>
    <div class="warranty-grid">
      <div class="warranty-item">${NL.icons.check}<b>گارانتی تعویض ۷ روزه</b><span>در صورت ایراد فنی، تعویض فوری دستگاه</span></div>
      <div class="warranty-item">${NL.icons.check}<b>خدمات تعمیر تخصصی</b><span>کارگاه مجهز با تکنسین‌های آموزش‌دیده</span></div>
      <div class="warranty-item">${NL.icons.check}<b>پشتیبانی تلفنی و آنلاین</b><span>پاسخ‌گویی در روزهای کاری ۱۰ تا ۲۰</span></div>
    </div>`;

  /* تعامل تب‌ها */
  const tabBtns = root.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => btn.addEventListener('click', () => {
    tabBtns.forEach(b => b.classList.toggle('active', b === btn));
    root.querySelectorAll('.tab-panel').forEach(pn => pn.classList.toggle('active', pn.id === 'tab-' + btn.dataset.tab));
  }));

  /* تعداد و افزودن به سبد */
  const qtyInput = root.querySelector('#qtyInput');
  const toEn = s => s.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[^0-9]/g, '') || '1';
  const toFa = n => n.toLocaleString('fa-IR');
  root.querySelector('#qtyPlus').addEventListener('click', () => { qtyInput.value = toFa(Math.min(parseInt(toEn(qtyInput.value), 10) + 1, p.stock)); });
  root.querySelector('#qtyMinus').addEventListener('click', () => { qtyInput.value = toFa(Math.max(parseInt(toEn(qtyInput.value), 10) - 1, 1)); });
  qtyInput.addEventListener('blur', () => {
    const v = Math.max(1, Math.min(parseInt(toEn(qtyInput.value), 10) || 1, p.stock));
    qtyInput.value = toFa(v);
  });

  root.querySelector('#addBtn').addEventListener('click', () => {
    const qty = parseInt(toEn(qtyInput.value), 10) || 1;
    addToCart(p.id, qty);
  });
  root.querySelector('#buyBtn').addEventListener('click', () => {
    const qty = parseInt(toEn(qtyInput.value), 10) || 1;
    addToCart(p.id, qty, true);
    location.href = 'cart.html';
  });

  /* محصولات مرتبط */
  const relGrid = document.getElementById('relatedGrid');
  if (relGrid) {
    const rel = NL_PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id)
      .concat(NL_PRODUCTS.filter(x => x.cat !== p.cat && x.rating >= 4.8))
      .slice(0, 4);
    relGrid.innerHTML = rel.map(productCard).join('');
    initReveal(relGrid);
  }
});
