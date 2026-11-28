/* ============================================================
   کدبازار — صفحه اصلی
   ============================================================ */

/* ---------- ویژوال قهرمان ---------- */
function initHeroVisual() {
  const hv = $('#heroVisual'); if (!hv) return;
  const main = productById('p3'), back1 = productById('p1'), back2 = productById('p13');
  hv.innerHTML = `
    <div class="hv-back b1">${cover(back1)}</div>
    <div class="hv-back b2">${cover(back2)}</div>
    <div class="hv-main">
      <div class="cover-box">${cover(main)}</div>
      <div class="hv-info">
        <div><b>${main.title}</b><small>${catById(main.cat).title} · ${fa(main.rating)} از ۵ امتیاز</small></div>
        <div class="hv-price"><del>${money(main.price)}</del><span>${money(main.mprice)} تومان</span></div>
      </div>
    </div>
    <div class="hv-chip c1">${icon('verified', 16)} لایسنس رسمی و دائمی</div>
    <div class="hv-chip c2 gold">${icon('percent', 16)} تا ۴۶٪ تخفیف اعضا</div>
    <div class="hv-chip c3">${icon('refresh', 16)} بروزرسانی رایگان</div>
    <div class="hv-chip c4 gold">${icon('headset', 16)} پشتیبانی ۲۴/۷</div>`;
}

/* ---------- آواتارهای اعتماد ---------- */
function initTrustAvas() {
  const el = $('#trustAvas'); if (!el) return;
  el.innerHTML = KB.voices.slice(0, 4).map((t, i) => avatar(t.name, i, 42)).join('');
}

/* ---------- پیشنهاد ویژه هفته ---------- */
function initDeal() {
  const panel = $('#dealPanel'); if (!panel) return;
  const p = productById('p3');
  let end = store.get(K.deal, 0);
  if (!end || end < Date.now()) { end = Date.now() + 72 * 3600 * 1000; store.set(K.deal, end); }
  panel.innerHTML = `
    <div class="deal-cover">${cover(p)}</div>
    <div class="deal-info">
      <span class="kicker">${icon('gift', 15)} پیشنهاد ویژه این هفته</span>
      <h3 class="deal-title">${p.title}</h3>
      <p class="deal-desc">${p.desc}</p>
      <div class="deal-prices"><del>${money(p.price)}</del><b>${money(p.mprice)}</b><small>تومان برای اعضای ویژه</small></div>
      <div><span class="deal-save">${icon('percent', 14)} ${money(p.price - p.mprice)} تومان صرفه‌جویی برای اعضا</span></div>
      <div class="countdown" id="dealCountdown" aria-live="off"></div>
      <div class="deal-progress">
        <div class="pbar"><span style="width:72%"></span></div>
        <small>قیمت ویژه تا پایان هفته فعال است؛ از سهمیه فروش این دوره، ${fa(24)} نسخه باقی مانده است.</small>
      </div>
      <div style="display:flex; gap:12px; flex-wrap:wrap">
        <a class="btn btn-gold btn-lg" href="product.html?id=${p.id}">مشاهده و تهیه محصول</a>
        <a class="btn btn-outline btn-lg" style="background:transparent; color:#fff; border-color:rgba(255,255,255,.28)" href="membership.html">درباره عضویت ویژه</a>
      </div>
    </div>`;
  const cd = $('#dealCountdown');
  const box = (v, l) => `<div class="cd-box"><div class="cd-num">${fa(String(v).padStart(2, '0'))}</div><div class="cd-label">${l}</div></div>`;
  const tick = () => {
    let ms = end - Date.now();
    if (ms <= 0) { end = Date.now() + 72 * 3600 * 1000; store.set(K.deal, end); ms = end - Date.now(); }
    const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4), s = Math.floor(ms % 6e4 / 1000);
    cd.innerHTML = box(d, 'روز') + box(h, 'ساعت') + box(m, 'دقیقه') + box(s, 'ثانیه');
  };
  tick();
  setInterval(tick, 1000);
}

/* ---------- دسته‌بندی‌ها ---------- */
function initCats() {
  const g = $('#catsGrid'); if (!g) return;
  g.innerHTML = KB.categories.map((c, i) => {
    const n = KB.products.filter(p => p.cat === c.id).length;
    return `
    <a class="cat-card reveal" href="products.html?cat=${c.id}" style="--d:${i * .06}s">
      <span class="cat-count">${fa(n)} محصول</span>
      <span class="cat-ic">${icon(c.icon, 26)}</span>
      <h3>${c.title}</h3>
      <p>${c.desc}</p>
    </a>`;
  }).join('');
}

/* ---------- محصولات پرفروش ---------- */
function initFeatured() {
  const g = $('#featuredGrid'); if (!g) return;
  const list = [...KB.products].sort((a, b) => b.sales - a.sales).slice(0, 8);
  g.innerHTML = list.map((p, i) => productCard(p, i)).join('');
}

/* ---------- پلن‌ها ---------- */
function initPlans() {
  const g = $('#plansGrid'); if (!g) return;
  g.innerHTML = KB.plans.map(pl => planCardHTML(pl)).join('');
}

/* ---------- ویژگی‌ها ---------- */
function initFeatures() {
  const g = $('#featuresGrid'); if (!g) return;
  g.innerHTML = KB.features.map((f, i) => `
    <div class="feature-card reveal" style="--d:${i * .06}s">
      <span class="feat-ic">${icon(f.icon, 26)}</span>
      <h3>${f.title}</h3>
      <p>${f.desc}</p>
    </div>`).join('');
}

/* ---------- نظرات مشتریان ---------- */
function initVoices() {
  const track = $('#voicesTrack'); if (!track) return;
  track.innerHTML = KB.voices.map((t, i) => `
    <article class="voices-card">
      <span class="voices-qt">${icon('sparkles', 40)}</span>
      ${stars(t.rating)}
      <p class="voices-txt">${t.text}</p>
      <div class="voices-user">
        ${avatar(t.name, i, 46)}
        <div><b>${t.name}</b><small>${t.role}</small></div>
      </div>
    </article>`).join('');
  const prev = $('#voicesPrev'), next = $('#voicesNext');
  const step = () => Math.min(420, track.clientWidth * .8);
  if (prev) prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  if (next) next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
}

/* ---------- خبرنامه ---------- */
function initNewsletter() {
  const form = $('#newsForm'); if (!form) return;
  const saved = store.get(K.news, null);
  if (saved) {
    form.innerHTML = `<div style="display:flex; align-items:center; gap:11px; background:rgba(255,255,255,.14); border:1.5px solid rgba(255,255,255,.28); border-radius:15px; padding:15px 20px; color:#fff; font-size:.9rem; font-weight:600">${icon('check', 20)} شما در خبرنامه کدبازار عضو هستید؛ خوش آمدید!</div>`;
    return;
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const em = en($('#newsEmail').value.trim());
    if (!validEmail(em)) { toast('ایمیل واردشده معتبر نیست', 'error'); $('#newsEmail').focus(); return; }
    store.set(K.news, { email: em, ts: Date.now() });
    form.innerHTML = `<div style="display:flex; align-items:center; gap:11px; background:rgba(255,255,255,.14); border:1.5px solid rgba(255,255,255,.28); border-radius:15px; padding:15px 20px; color:#fff; font-size:.9rem; font-weight:600">${icon('check', 20)} عضویت شما در خبرنامه ثبت شد؛ به زودی از شما ایمیل می‌گیریم.</div>`;
    toast('عضویت در خبرنامه با موفقیت انجام شد');
  });
}

/* ---------- اجرا ---------- */
initHeroVisual();
initTrustAvas();
initDeal();
initCats();
initFeatured();
initPlans();
initFeatures();
initVoices();
initNewsletter();
scanReveal();
