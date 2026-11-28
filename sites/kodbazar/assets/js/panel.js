/* ============================================================
   کدبازار — پنل کاربری و عضویت ویژه
   ============================================================ */

const TABS = [
  { id: 'overview', title: 'نمای کلی', icon: 'grid' },
  { id: 'claimed', title: 'محصولات من', icon: 'download' },
  { id: 'orders', title: 'سفارش‌های من', icon: 'package' },
  { id: 'sub', title: 'مدیریت اشتراک', icon: 'verified' },
  { id: 'profile', title: 'اطلاعات حساب', icon: 'user' }
];

/* ---------- حلقه سهمیه ---------- */
function ringSVG(pct) {
  const R = 52, C = 2 * Math.PI * R;
  return `
  <div class="ring-wrap">
    <svg width="118" height="118" viewBox="0 0 118 118">
      <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F59E0B"/><stop offset="1" stop-color="#FBBF24"/></linearGradient></defs>
      <circle class="ring-bg" cx="59" cy="59" r="${R}" fill="none" stroke-width="10"/>
      <circle class="ring-val" cx="59" cy="59" r="${R}" fill="none" stroke-width="10"
        stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pct / 100)).toFixed(1)}"/>
    </svg>
    <div class="ring-txt"><b>${fa(pct)}٪</b><small>سهمیه باقی‌مانده</small></div>
  </div>`;
}

/* ---------- دانلود لایسنس ---------- */
function downloadLicense(p) {
  const u = getUser() || {};
  const line = '─'.repeat(44);
  const content =
`کدبازار — سند لایسنس محصول
${line}
محصول: ${p.title}
شناسه محصول: ${p.id}
دارنده لایسنس: ${u.name || 'کاربر کدبازار'}
ایمیل: ${u.email || '-'}
کلید لایسنس: ${licenseKey(p.id)}
تاریخ صدور: ${faDate(Date.now())}
نوع لایسنس: دائمی، شامل بروزرسانی‌های رایگان
${line}
این کلید صرفاً برای محصول ثبت‌شده در همین سند معتبر است و
استفاده تجاری از محصول مطابق قوانین کدبازار مجاز است.
پشتیبانی فنی: tech@kodbazar.ir | تماس: ۰۲۱-۹۱۰۰۸۸۰۰`;
  const blob = new Blob(['\uFEFF' + content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'kodbazar-license-' + p.id + '.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('فایل لایسنس «' + esc(p.title) + '» دانلود شد');
}

/* ---------- ورود / ثبت‌نام ---------- */
function renderAuth() {
  $('#panelTitle').textContent = 'ورود به پنل کاربری';
  $('#panelSub').textContent = 'برای مشاهده اشتراک، محصولات دریافتی و سفارش‌ها وارد حساب خود شوید.';
  const root = $('#panelRoot');
  root.innerHTML = `
  <div class="auth-wrap">
    <div class="auth-card reveal">
      <div class="auth-icon">${icon('user', 34)}</div>
      <h2>ورود یا ثبت‌نام</h2>
      <p>اطلاعات خود را وارد کنید؛ در صورت نداشتن حساب، به‌صورت خودکار ساخته می‌شود.</p>
      <form id="authForm" novalidate>
        <div class="field"><label for="auName">نام و نام خانوادگی</label><input class="input" id="auName" autocomplete="name"></div>
        <div class="field"><label for="auPhone">شماره موبایل</label><input class="input" id="auPhone" inputmode="tel" autocomplete="tel" dir="ltr"></div>
        <div class="field"><label for="auEmail">ایمیل</label><input class="input" id="auEmail" inputmode="email" autocomplete="email" dir="ltr"></div>
        <button class="btn btn-primary btn-lg btn-block" type="submit">ورود به پنل کاربری</button>
      </form>
      <p style="font-size:.74rem; color:var(--muted); margin-top:18px; display:flex; align-items:center; justify-content:center; gap:7px">
        ${icon('shield', 14)} اطلاعات شما فقط روی همین دستگاه ذخیره می‌شود.
      </p>
    </div>
  </div>`;
  $('#authForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = en($('#auName').value.trim());
    const phone = en($('#auPhone').value.trim());
    const email = en($('#auEmail').value.trim());
    if (name.length < 3) { toast('نام و نام خانوادگی را کامل وارد کنید', 'error'); return; }
    if (!validPhone(phone)) { toast('شماره موبایل معتبر نیست', 'error'); return; }
    if (!validEmail(email)) { toast('ایمیل معتبر نیست', 'error'); return; }
    setUser({ name, phone, email, joined: Date.now() });
    refreshUserChip();
    toast('خوش آمدید، ' + esc(name.split(' ')[0]) + ' جان');
    renderPanel();
  });
  scanReveal();
}

/* ---------- پنل ---------- */
function renderPanel(tab = 'overview') {
  const u = getUser();
  if (!u) { renderAuth(); return; }

  $('#panelTitle').textContent = 'سلام، ' + u.name.split(' ')[0] + ' جان';
  $('#panelSub').textContent = 'وضعیت اشتراک ویژه، محصولات دریافتی و سفارش‌های شما در یک نگاه.';

  const root = $('#panelRoot');
  const m = getMembership();
  const active = membershipActive();
  const claims = claimedList();
  const orders = getOrders();
  const savings = claims.reduce((s, c) => {
    const p = productById(c.id);
    return s + (p ? p.price - p.mprice : 0);
  }, 0);
  const plan = active ? planById(m.plan) : null;

  root.innerHTML = `
  <div class="panel-layout">
    <aside class="panel-side">
      <div class="panel-user">
        ${avatar(u.name, hash(u.name) % 6, 64)}
        <b>${esc(u.name)}</b>
        <small>${active ? 'عضو ویژه — پلن ' + m.title : 'کاربر عادی کدبازار'}</small>
      </div>
      <nav class="panel-nav" aria-label="بخش‌های پنل">
        ${TABS.map(t => `<button class="pn-link${t.id === tab ? ' on' : ''}" type="button" data-tab="${t.id}">${icon(t.icon, 18)} ${t.title}</button>`).join('')}
        <button class="pn-link danger" type="button" id="logoutBtn">${icon('logout', 18)} خروج از حساب</button>
      </nav>
    </aside>
    <div class="panel-content">
      <div id="tabPane-overview"></div>
      <div id="tabPane-claimed"></div>
      <div id="tabPane-orders"></div>
      <div id="tabPane-sub"></div>
      <div id="tabPane-profile"></div>
    </div>
  </div>`;

  $$('.pn-link[data-tab]').forEach(b => b.addEventListener('click', () => {
    $$('.pn-link[data-tab]').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    showTab(b.dataset.tab);
  }));
  $('#logoutBtn').addEventListener('click', () => {
    openModal(`
      <div class="order-success">
        <div class="es-icon" style="margin:0 auto 18px; width:72px; height:72px; border-radius:22px">${icon('logout', 30)}</div>
        <h3 style="font-size:1.15rem; font-weight:800">از حساب خود خارج می‌شوید؟</h3>
        <p>اشتراک و سفارش‌های شما حفظ می‌شود و با ورود مجدد در دسترس است.</p>
        <div style="display:flex; gap:12px; justify-content:center; margin-top:20px">
          <button class="btn btn-primary" type="button" id="confirmLogout">بله، خروج</button>
          <button class="btn btn-outline" type="button" onclick="closeModal()">انصراف</button>
        </div>
      </div>`, { small: true });
    $('#confirmLogout').addEventListener('click', () => {
      store.del(K.user);
      closeModal();
      refreshUserChip();
      renderAuth();
    });
  });

  renderOverview(active, m, plan, claims, orders, savings);
  renderClaimed(active, claims);
  renderOrders(orders);
  renderSub(active, m);
  renderProfile(u);
  showTab(tab);
}

function showTab(id) {
  TABS.forEach(t => {
    const pane = $('#tabPane-' + t.id);
    if (pane) pane.style.display = t.id === id ? 'block' : 'none';
  });
}

/* ---------- نمای کلی ---------- */
function renderOverview(active, m, plan, claims, orders, savings) {
  const pane = $('#tabPane-overview');
  const daysLeft = active ? Math.max(0, Math.ceil((m.end - Date.now()) / 864e5)) : 0;
  const totalDays = active ? Math.round((m.end - m.start) / 864e5) : 0;
  const usedPct = active ? Math.min(100, Math.round(m.quotaUsed / m.quotaTotal * 100)) : 0;
  const remainPct = 100 - usedPct;

  pane.innerHTML = `
  ${active ? `
  <div class="mem-card">
    <div>
      <span class="kicker gold">${icon('verified', 14)} اشتراک فعال</span>
      <div class="mem-name">${icon('sparkles', 22)} پلن ${m.title}</div>
      <p class="mem-exp">اعتبار تا <b>${faDate(m.end)}</b> — <b>${fa(daysLeft)}</b> روز باقی‌مانده</p>
      <div style="margin-top:16px; max-width:360px">
        <div class="pbar dark"><span style="width:${100 - Math.min(100, Math.round(daysLeft / totalDays * 100))}%"></span></div>
        <div class="pb-meta"><span>شروع: ${faDate(m.start)}</span><b>پایان: ${faDate(m.end)}</b></div>
      </div>
    </div>
    ${ringSVG(remainPct)}
  </div>` : `
  <div class="mem-card">
    <div>
      <span class="kicker">${icon('info', 14)} بدون اشتراک فعال</span>
      <div class="mem-name">عضویت ویژه ندارید</div>
      <p class="mem-exp">با فعال‌سازی یکی از پلن‌ها، قیمت ویژه اعضا روی همه محصولات برای شما فعال می‌شود و میانگین صرفه‌جویی هر محصول از ۵۰۰ هزار تومان گذر می‌کند.</p>
    </div>
    <div style="display:flex; flex-direction:column; gap:10px; position:relative; z-index:1">
      <button class="btn btn-gold" type="button" data-buy-plan="gold">پلن طلایی — ${money(500000)} تومان</button>
      <button class="btn btn-white" type="button" data-buy-plan="silver">پلن نقره‌ای — ${money(300000)} تومان</button>
    </div>
  </div>`}

  <div class="panel-stats">
    <div class="pstat green"><span class="ic">${icon('download', 22)}</span><div><b>${fa(claims.length)} محصول</b><small>دریافت‌شده با عضویت</small></div></div>
    <div class="pstat gold"><span class="ic">${icon('percent', 22)}</span><div><b>${money(savings)}</b><small>تومان صرفه‌جویی شما</small></div></div>
    <div class="pstat"><span class="ic">${icon('package', 22)}</span><div><b>${fa(orders.length)} سفارش</b><small>ثبت‌شده در کدبازار</small></div></div>
  </div>

  ${active ? `
  <div class="pc-block">
    <div class="pc-block-head"><h3>${icon('layers', 20)} وضعیت سهمیه دریافت محصول</h3></div>
    <div class="pbar gold"><span style="width:${usedPct}%"></span></div>
    <div class="pb-meta"><span><b>${fa(m.quotaUsed)}</b> از <b>${fa(m.quotaTotal)}</b> محصول دریافت شده</span><b>${fa(m.quotaTotal - m.quotaUsed)} سهمیه باقی‌مانده</b></div>
  </div>` : ''}

  <div class="pc-block">
    <div class="pc-block-head">
      <h3>${icon('package', 20)} آخرین سفارش‌ها</h3>
      ${orders.length ? '<a class="side-link" href="#" data-goto="orders">مشاهده همه</a>' : ''}
    </div>
    ${orders.length ? orders.slice(0, 3).map(orderCardHTML).join('') : `
    <p style="color:var(--muted); font-size:.88rem; padding:14px 4px">هنوز سفارشی ثبت نکرده‌اید. <a href="products.html" style="color:var(--primary); font-weight:700">فروشگاه را ببینید</a></p>`}
  </div>`;

  const goto = $('[data-goto="orders"]', pane);
  if (goto) goto.addEventListener('click', e => { e.preventDefault(); $('.pn-link[data-tab="orders"]').click(); });
}

/* ---------- محصولات من ---------- */
function renderClaimed(active, claims) {
  const pane = $('#tabPane-claimed');
  const items = claims.map(c => ({ ...c, p: productById(c.id) })).filter(c => c.p);
  pane.innerHTML = `
  <div class="pc-block">
    <div class="pc-block-head"><h3>${icon('download', 20)} محصولات دریافتی با عضویت ویژه</h3></div>
    ${items.length ? `
    <div class="claimed-grid">
      ${items.map(c => `
      <div class="claimed-card">
        <div class="cc-cover">${cover(c.p)}</div>
        <div class="cc-body">
          <b>${c.p.title}</b>
          <small>${c.ts ? 'دریافت: ' + faDate(c.ts) : catById(c.p.cat).title}</small>
          <span class="cc-key">${licenseKey(c.p.id)}</span>
          <button class="btn btn-outline btn-sm" type="button" data-license="${c.p.id}">
            ${icon('download', 15)} دانلود فایل و لایسنس
          </button>
        </div>
      </div>`).join('')}
    </div>` : `
    ${emptyState('download', 'هنوز محصولی دریافت نکرده‌اید',
      'با سهمیه عضویت ویژه، محصولاتی که تهیه می‌کنید به‌همراه لایسنس دائمی، اینجا قرار می‌گیرند.',
      '<a class="btn btn-primary" href="products.html">انتخاب محصول از فروشگاه</a>')}`}
  </div>`;
  $$('[data-license]', pane).forEach(b => b.addEventListener('click', () => {
    const p = productById(b.dataset.license);
    if (p) downloadLicense(p);
  }));
}

/* ---------- سفارش‌ها ---------- */
function orderCardHTML(o) {
  return `
  <div class="order-card">
    <div class="oc-head">
      <span class="oc-code">${o.code}</span>
      <span class="oc-date">${faDateTime(o.ts)}</span>
      <span class="oc-status">${icon('check', 13)} ${o.plan ? 'اشتراک فعال شد' : 'تکمیل‌شده'}</span>
      <span class="oc-total">${money(o.total)} تومان</span>
    </div>
    <div class="oc-items">
      ${o.items.map(it => `
      <div class="oc-item">
        ${it.id ? `<span class="oi-thumb">${cover(productById(it.id) || { id: it.id || 'x', c: ['#94A3B8', '#64748B'], icon: 'package' })}</span>` : `<span class="oi-thumb">${icon('verified', 18)}</span>`}
        <span>${it.title}${it.qty > 1 ? ' × ' + fa(it.qty) : ''}</span>
        <b>${money(it.unit * it.qty)} تومان</b>
      </div>`).join('')}
      <div class="oc-item" style="color:var(--muted); font-size:.76rem">
        <span>روش پرداخت: ${o.method || '-'}${o.memberDiscount > 0 ? ' · تخفیف عضویت: ' + money(o.memberDiscount) + ' تومان' : ''}${o.coupon > 0 ? ' · کد تخفیف: ' + money(o.coupon) + ' تومان' : ''}</span>
      </div>
    </div>
  </div>`;
}

function renderOrders(orders) {
  const pane = $('#tabPane-orders');
  pane.innerHTML = `
  <div class="pc-block">
    <div class="pc-block-head"><h3>${icon('package', 20)} تاریخچه سفارش‌ها</h3></div>
    ${orders.length ? orders.map(orderCardHTML).join('') :
    emptyState('package', 'سفارشی ثبت نشده است', 'پس از اولین خرید، سفارش‌های شما با جزئیات کامل اینجا نمایش داده می‌شوند.',
      '<a class="btn btn-primary" href="products.html">شروع خرید</a>')}
  </div>`;
}

/* ---------- مدیریت اشتراک ---------- */
function renderSub(active, m) {
  const pane = $('#tabPane-sub');
  const plans = KB.plans;
  pane.innerHTML = `
  ${active ? `
  <div class="pc-block">
    <div class="pc-block-head"><h3>${icon('verified', 20)} اشتراک جاری شما</h3></div>
    <div class="mem-card" style="grid-template-columns:1fr">
      <div>
        <span class="kicker gold">${icon('sparkles', 14)} پلن ${m.title}</span>
        <p class="mem-exp" style="margin-top:10px">
          سهمیه: <b>${fa(m.quotaUsed)} از ${fa(m.quotaTotal)} محصول</b> ·
          اعتبار: <b>${fa(Math.max(0, Math.ceil((m.end - Date.now()) / 864e5)))} روز</b> تا ${faDate(m.end)}
        </p>
        <div style="margin-top:14px; max-width:420px">
          <div class="pbar gold"><span style="width:${Math.min(100, Math.round(m.quotaUsed / m.quotaTotal * 100))}%"></span></div>
          <div class="pb-meta"><span>مصرف سهمیه</span><b>${fa(m.quotaTotal - m.quotaUsed)} باقی‌مانده</b></div>
        </div>
      </div>
    </div>
    <div style="display:flex; gap:12px; margin-top:18px; flex-wrap:wrap">
      <button class="btn btn-primary" type="button" data-buy-plan="${m.plan}">${icon('refresh', 17)} تمدید پلن ${m.title}</button>
      ${m.plan === 'silver' ? `<button class="btn btn-gold" type="button" data-buy-plan="gold">${icon('trend', 17)} ارتقا به پلن طلایی</button>` : ''}
    </div>
  </div>` : `
  <div class="pc-block">
    <div class="pc-block-head"><h3>${icon('verified', 20)} فعال‌سازی عضویت ویژه</h3></div>
    <p style="color:var(--ink-2); font-size:.9rem; margin-bottom:20px">یکی از پلن‌های زیر را انتخاب کنید؛ بلافاصله پس از پرداخت فعال می‌شود.</p>
    <div class="grid g-2">${plans.map(pl => planCardHTML(pl)).join('')}</div>
  </div>`}

  <div class="pc-block">
    <div class="pc-block-head"><h3>${icon('info', 20)} قواعد اشتراک</h3></div>
    <ul class="feat-list">
      <li>${icon('check', 16)} هر محصول دریافتی با قیمت ویژه، یک واحد از سهمیه مصرف می‌کند.</li>
      <li>${icon('check', 16)} لایسنس محصولات دائمی است؛ پس از پایان اشتراک هم مال شماست.</li>
      <li>${icon('check', 16)} تمدید پلن، سهمیه و مدت اعتبار جدید به حساب شما اضافه می‌کند.</li>
      <li>${icon('check', 16)} ارتقا در هر زمان ممکن است و سهمیه باقی‌مانده از بین نمی‌رود.</li>
    </ul>
  </div>`;
}

/* ---------- اطلاعات حساب ---------- */
function renderProfile(u) {
  const pane = $('#tabPane-profile');
  pane.innerHTML = `
  <div class="pc-block" style="max-width:640px">
    <div class="pc-block-head"><h3>${icon('user', 20)} اطلاعات حساب کاربری</h3></div>
    <form id="profileForm" novalidate>
      <div class="field"><label for="prName">نام و نام خانوادگی</label><input class="input" id="prName" value="${esc(u.name)}"></div>
      <div class="f-row">
        <div class="field"><label for="prPhone">شماره موبایل</label><input class="input" id="prPhone" value="${esc(u.phone)}" inputmode="tel" dir="ltr"></div>
        <div class="field"><label for="prEmail">ایمیل</label><input class="input" id="prEmail" value="${esc(u.email)}" inputmode="email" dir="ltr"></div>
      </div>
      <div class="field"><label>تاریخ عضویت</label><input class="input" value="${faDate(u.joined || Date.now())}" disabled style="background:var(--bg); color:var(--muted)"></div>
      <button class="btn btn-primary" type="submit">${icon('check', 17)} ذخیره تغییرات</button>
    </form>
  </div>`;
  $('#profileForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = en($('#prName').value.trim());
    const phone = en($('#prPhone').value.trim());
    const email = en($('#prEmail').value.trim());
    if (name.length < 3) { toast('نام را کامل وارد کنید', 'error'); return; }
    if (!validPhone(phone)) { toast('شماره موبایل معتبر نیست', 'error'); return; }
    if (!validEmail(email)) { toast('ایمیل معتبر نیست', 'error'); return; }
    setUser({ ...u, name, phone, email });
    refreshUserChip();
    renderPanel('profile');
    toast('اطلاعات حساب به‌روزرسانی شد');
  });
}

/* ---------- اجرا ---------- */
renderPanel();
