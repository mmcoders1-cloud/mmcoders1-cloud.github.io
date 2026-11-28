/* ============================================================
   کدبازار — صفحه جزئیات محصول
   ============================================================ */

/* ---------- نظرات پایه (قطعی برای هر محصول) ---------- */
function seededReviews(p) {
  const idx = KB.products.indexOf(p);
  const n = 2 + (idx % 2);
  const out = [];
  for (let k = 0; k < n; k++) {
    const ni = (idx * 2 + k * 5) % KB.reviewNames.length;
    const ti = (idx * 3 + k * 2) % KB.reviewTexts.length;
    const r = (k === n - 1 && idx % 3 === 0) ? 4 : 5;
    const ts = Date.now() - ((idx * 7 + k * 13 + 3) % 40 + 3) * 864e5;
    out.push({ n: KB.reviewNames[ni], r, t: KB.reviewTexts[ti], ts });
  }
  return out;
}
function productReviews(p) {
  const user = (store.get(K.reviews, {}) || {})[p.id] || [];
  return [...user, ...seededReviews(p)];
}

/* ---------- مشخصات فنی ---------- */
function specsRows(p) {
  return [
    ['دسته‌بندی', catById(p.cat).title],
    ['نسخه فعلی', fa(p.ver)],
    ['حجم فایل', fa(p.size) + ' مگابایت'],
    ['فناوری‌ها', p.techs.join('، ')],
    ['آخرین بروزرسانی', faDate(new Date(p.updated).getTime())],
    ['نوع لایسنس', 'دائمی با بروزرسانی رایگان'],
    ['مدت پشتیبانی', '۱۲ ماه پشتیبانی فنی رایگان']
  ];
}

/* ---------- رندر صفحه ---------- */
function renderProduct() {
  const p = productById(param('id'));
  if (!p) { $('#pdErrIcon') && ($('#pdErrIcon').innerHTML = icon('package', 40)); return; }
  document.title = p.title + ' | کدبازار';
  const main = $('#pdMain');
  const cat = catById(p.cat);
  const disc = discountPct(p);
  const diff = p.price - p.mprice;
  const active = membershipActive();
  const claimed = claimedIds().includes(p.id);
  const badge = p.badge === 'hot' ? '<span class="badge b-hot">پرفروش</span>' : p.badge === 'new' ? '<span class="badge b-new">جدید</span>' : '';
  const revs = productReviews(p);
  const avg = p.rating;
  const dist = [5, 4, 3, 2, 1].map(st => {
    const c = revs.filter(r => r.r === st).length;
    return { st, pct: Math.round(c / Math.max(1, revs.length) * 100), c };
  });

  main.innerHTML = `
  <section style="padding-block:26px 8px">
    <div class="container">
      <nav class="breadcrumb" aria-label="مسیر صفحه">
        <a href="index.html">خانه</a><span class="sep">/</span>
        <a href="products.html">فروشگاه</a><span class="sep">/</span>
        <a href="products.html?cat=${p.cat}">${cat.title}</a><span class="sep">/</span>
        <span class="cur">${p.title}</span>
      </nav>
    </div>
  </section>

  <div class="container pd-layout">
    <div class="pd-gallery reveal">
      <div class="pd-main-img" id="pdMainImg">${cover(p, 'a')}</div>
      <div class="pd-thumbs">
        ${['a', 'b', 'c', 'd'].map((m, i) => `<button class="pd-thumb ${i === 0 ? 'on' : ''}" type="button" data-mode="${m}" aria-label="نمایش تصویر ${fa(i + 1)}">${cover(p, m)}</button>`).join('')}
      </div>
    </div>

    <div class="pd-info reveal" style="--d:.1s">
      <a class="pc-cat" href="products.html?cat=${p.cat}">${cat.title}</a>
      <h1 class="pd-title">${p.title} ${badge}</h1>
      <div class="pd-meta">
        ${stars(p.rating)}<span class="pc-rate">${fa(p.rating)}</span>
        <span class="dot">·</span><span>${fa(p.votes)} دیدگاه ثبت‌شده</span>
        <span class="dot">·</span><span>${fa(p.sales)} فروش موفق</span>
        <span class="dot">·</span><span>نسخه ${fa(p.ver)}</span>
      </div>
      <p class="pd-desc">${p.desc}</p>

      <div class="pd-pricebox">
        <div class="pd-price-old"><small>بدون عضویت ویژه</small><del>${money(p.price)}</del></div>
        <div class="pd-price-now"><b>${money(p.mprice)}</b><small>تومان</small></div>
        <span class="pd-save">${icon('percent', 14)} ${fa(disc)}٪ سود اعضا (${money(diff)} تومان)</span>
      </div>

      <div class="pd-actions">
        <div class="qty">
          <button type="button" id="qMinus" aria-label="کاهش تعداد">${icon('minus', 17)}</button>
          <input id="qtyInput" value="۱" inputmode="numeric" aria-label="تعداد">
          <button type="button" id="qPlus" aria-label="افزایش تعداد">${icon('plus', 17)}</button>
        </div>
        <button class="btn btn-primary btn-lg" type="button" id="pdAdd">${icon('cart', 19)} افزودن به سبد خرید</button>
        <a class="btn btn-outline btn-lg" href="cart.html" id="pdBuy">خرید سریع</a>
      </div>

      <div class="pd-pitch" id="pdPitch"></div>

      <div class="pd-trust">
        <div>${icon('download', 18)} دانلود فوری پس از پرداخت</div>
        <div>${icon('refresh', 18)} بروزرسانی رایگان همیشگی</div>
        <div>${icon('headset', 18)} پشتیبانی فنی ۱۲ماهه</div>
      </div>
    </div>
  </div>

  <section class="container pd-tabs">
    <div class="tab-btns" role="tablist">
      <button class="tab-btn on" type="button" data-tab="desc">توضیحات</button>
      <button class="tab-btn" type="button" data-tab="feats">ویژگی‌ها</button>
      <button class="tab-btn" type="button" data-tab="specs">مشخصات فنی</button>
      <button class="tab-btn" type="button" data-tab="reviews">نظرات خریداران (${fa(revs.length)})</button>
    </div>

    <div class="tab-panel on" id="tab-desc">
      <p>${p.long}</p>
      <p>خرید این محصول شامل فایل‌های کامل سورس، مستندات فارسی گام‌به‌گام و یک سال پشتیبانی فنی رایگان است. پس از پرداخت، لینک دانلود به‌صورت خودکار در پنل کاربری شما فعال می‌شود و بروزرسانی‌های آتی محصول نیز بدون هزینه اضافه در همین بخش قرار می‌گیرند.</p>
      <div class="tech-chips" style="margin-top:18px">${p.techs.map(t => `<span>${t}</span>`).join('')}</div>
    </div>

    <div class="tab-panel" id="tab-feats">
      <ul class="feat-list">${p.features.map(f => `<li>${icon('check', 16)} ${f}</li>`).join('')}</ul>
    </div>

    <div class="tab-panel" id="tab-specs">
      <table class="specs-table">${specsRows(p).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>
    </div>

    <div class="tab-panel" id="tab-reviews">
      <div class="rv-summary">
        <div class="rv-score"><b>${fa(avg)}</b><small>از ۵</small>${stars(avg, 16)}</div>
        <div class="rv-stats">
          ${dist.map(d => `<div class="rv-row"><span>${fa(d.st)} ستاره</span><span class="rv-bar"><span style="width:${d.pct}%"></span></span><span>${fa(d.c)}</span></div>`).join('')}
        </div>
        <div class="rv-cta">
          <small style="color:var(--muted); font-size:.8rem">تجربه استفاده از این محصول را داشته‌اید؟</small>
          <button class="btn btn-outline" type="button" id="rvOpen">ثبت دیدگاه شما</button>
        </div>
      </div>
      <div id="rvList">${revs.map(r => `
        <article class="review">
          <div class="rv-head">${avatar(r.n, hash(r.n) % 6, 40)}<div><b>${esc(r.n)}</b><div>${stars(r.r, 12)}</div></div><small>${faDate(r.ts)}</small></div>
          <p class="rv-txt">${esc(r.t)}</p>
        </article>`).join('')}</div>

      <form class="rv-form" id="rvForm" hidden novalidate>
        <h4>ثبت دیدگاه جدید</h4>
        <div class="f-row">
          <div class="field"><label for="rvName">نام شما</label><input class="input" id="rvName" autocomplete="name"></div>
          <div class="field"><label>امتیاز شما</label>
            <div class="stars-input" id="rvStars">
              ${[1, 2, 3, 4, 5].map(i => `<button type="button" data-s="${i}" class="${i <= 5 ? '' : ''}" aria-label="${fa(i)} ستاره">${icon('star', 26, i <= 5)}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="field"><label for="rvText">دیدگاه شما</label><textarea class="textarea" id="rvText" style="min-height:110px"></textarea></div>
        <button class="btn btn-primary" type="submit">ارسال دیدگاه</button>
      </form>
    </div>
  </section>

  <section class="container related">
    <div class="section-head side" style="margin-bottom:28px">
      <span class="kicker">محصولات مرتبط</span>
      <h2 class="title" style="font-size:1.35rem">پیشنهاد مشابه برای شما</h2>
    </div>
    <div class="grid g-4" id="relatedGrid"></div>
  </section>`;

  /* گالری */
  const mainImg = $('#pdMainImg');
  $$('.pd-thumb').forEach(t => t.addEventListener('click', () => {
    $$('.pd-thumb').forEach(x => x.classList.remove('on'));
    t.classList.add('on');
    mainImg.innerHTML = cover(p, t.dataset.mode);
    mainImg.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 300 });
  }));

  /* تعداد */
  const qtyIn = $('#qtyInput');
  const setQty = v => { qtyIn.value = fa(Math.max(1, Math.min(10, v))); };
  setQty(1);
  $('#qMinus').addEventListener('click', () => setQty(+en(qtyIn.value) - 1));
  $('#qPlus').addEventListener('click', () => setQty(+en(qtyIn.value) + 1));
  qtyIn.addEventListener('change', () => setQty(+en(qtyIn.value) || 1));

  /* افزودن به سبد */
  $('#pdAdd').addEventListener('click', () => addToCart(p.id, +en(qtyIn.value)));
  $('#pdBuy').addEventListener('click', e => { e.preventDefault(); addToCart(p.id, +en(qtyIn.value)); location.href = 'cart.html'; });

  /* پیچ عضویت */
  const pitch = $('#pdPitch');
  if (claimed) {
    pitch.innerHTML = `${icon('check', 20)}<p>شما این محصول را پیش‌تر با عضویت ویژه تهیه کرده‌اید؛ فایل‌ها و کلید لایسنس آن همیشه از <a href="panel.html">پنل کاربری</a> در دسترس شماست.</p>`;
    pitch.style.background = 'var(--success-soft)';
    pitch.style.borderColor = '#C8EBDD';
    pitch.querySelector('p').style.color = '#065F46';
    pitch.querySelector('.ic').style.color = 'var(--success)';
  } else if (active) {
    pitch.innerHTML = `${icon('verified', 20)}<p>قیمت ویژه اعضا برای شما فعال است؛ با افزودن این محصول به سبد، ${money(diff)} تومان کمتر پرداخت می‌کنید و یک واحد از سهمیه اشتراک شما مصرف می‌شود.</p>`;
  } else {
    pitch.innerHTML = `${icon('sparkles', 20)}<p>با <a href="membership.html">عضویت ویژه کدبازار</a> این محصول را ${money(p.mprice)} تومان تهیه می‌کنید و ${money(diff)} تومان صرفه‌جویی می‌کنید؛ تقریباً هم‌اندازه هزینه پلن نقره‌ای.</p>`;
  }

  /* تب‌ها */
  $$('.tab-btn').forEach(b => b.addEventListener('click', () => {
    $$('.tab-btn').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    $$('.tab-panel').forEach(x => x.classList.remove('on'));
    $('#tab-' + b.dataset.tab).classList.add('on');
  }));

  /* نظرات */
  const form = $('#rvForm');
  let picked = 5;
  const paintStars = n => $$('#rvStars button').forEach((b, i) => {
    b.classList.toggle('on', i < n);
    b.innerHTML = icon('star', 26, i < n);
  });
  $$('#rvStars button').forEach((b, i) => b.addEventListener('click', () => { picked = i + 1; paintStars(picked); }));
  $('#rvOpen').addEventListener('click', () => {
    form.hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = en($('#rvName').value.trim());
    const text = $('#rvText').value.trim();
    if (name.length < 2) { toast('نام خود را وارد کنید', 'error'); return; }
    if (text.length < 10) { toast('متن دیدگاه باید حداقل ۱۰ نویسه باشد', 'error'); return; }
    const all = store.get(K.reviews, {});
    (all[p.id] = all[p.id] || []).unshift({ n: name, r: picked, t: text, ts: Date.now() });
    store.set(K.reviews, all);
    toast('دیدگاه شما ثبت شد؛ سپاس از همراهی');
    setTimeout(() => location.reload(), 900);
  });

  /* مرتبط‌ها */
  const rel = KB.products.filter(x => x.cat === p.cat && x.id !== p.id)
    .sort((a, b) => b.sales - a.sales).slice(0, 4);
  $('#relatedGrid').innerHTML = rel.map((x, i) => productCard(x, i)).join('');

  scanReveal();
}

renderProduct();
