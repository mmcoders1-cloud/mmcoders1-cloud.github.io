/* ===== منطق دموی آکادمی رشدانه ===== */
'use strict';

/* ---------- ابزارها ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const toFa = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const money = n => toFa(Number(n).toLocaleString('en-US')).replace(/,/g, '٬');
const qparam = k => new URLSearchParams(location.search).get(k);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

/* ---------- آیکون‌ها (SVG داخلی) ---------- */
const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 4h2l2.6 12h10.8L21 8H6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5"/>',
  phone: '<path d="M5 4h4l1.5 4.5-2.2 1.6a13 13 0 0 0 5.6 5.6l1.6-2.2L20 15v4a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3 6.2 2 2 0 0 1 5 4z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M4.5 12.5l5 5 10-11"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  star: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor" stroke="none"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  chat: '<path d="M21 12a8.5 8.5 0 0 1-12.4 7.5L3 21l1.6-5.4A8.5 8.5 0 1 1 21 12z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  arrow: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13M10 11v6M14 11v6"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
  pin: '<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/>',
  telegram: '<path d="M21 4L3 11.2l5.3 1.9L10 19.5l3.1-3.4 4.4 3.2L21 4z"/>',
  whatsapp: '<path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3z"/><path d="M9 8.5c0 4 2.5 6.5 6.5 6.5l1.1-2.1-2.4-1-.9.9a5.4 5.4 0 0 1-2.1-2.1l.9-.9-1-2.4z"/>',
  linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5v6M8 7.5v.2M12 16.5v-3.5c0-1.4 3-1.7 3 .5v3"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4.5"/>',
  users: '<circle cx="9" cy="9" r="3.5"/><path d="M3 20c1-3.5 3.5-5 6-5s5 1.5 6 5M16 6.5a3 3 0 0 1 0 5M17.5 15.5c2 .5 3.3 2 4 4.5"/>',
  book: '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0-2 2.5zM19 17H6a2 2 0 0 0 0 4h13z"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5L7 21l5-3 5 3-1.5-7.5"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>',
  bars: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  briefcase: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
};
const ico = (n, cls) => `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

/* ---------- توست ---------- */
let toastTimer;
function toast(msg, type) {
  let w = $('.toast-wrap');
  if (!w) { w = document.createElement('div'); w.className = 'toast-wrap'; document.body.appendChild(w); }
  const t = document.createElement('div');
  t.className = 'toast ' + (type || 'ok');
  t.innerHTML = ico(type === 'err' ? 'x' : 'check') + esc(msg);
  w.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 320); }, 2600);
}

/* ---------- مودال‌ها و کشو ---------- */
function openModal(id) { $('#overlay')?.classList.add('show'); $('#' + id)?.classList.add('show'); document.body.style.overflow = 'hidden'; }
function closeAll() {
  $$('.modal.show,.drawer.show').forEach(el => el.classList.remove('show'));
  $('#overlay')?.classList.remove('show');
  document.body.style.overflow = '';
}
function demoModal(title, text) {
  const m = $('#demo-modal');
  if (!m) return;
  $('#demo-title').textContent = title || 'قابلیت نمونه';
  $('#demo-text').textContent = text || 'در این نسخه نمایشی فعال نیست و در سایت اصلی (وردپرس) به‌صورت واقعی متصل می‌شود.';
  openModal('demo-modal');
}

/* ---------- سبد خرید ---------- */
const Cart = {
  ids() { return store.get('rd_cart', []); },
  items() { return this.ids().map(id => COURSES.find(c => c.id === id)).filter(Boolean); },
  add(id) {
    const ids = this.ids();
    if (ids.includes(id)) { toast('این دوره قبلاً به سبد اضافه شده است', 'err'); return; }
    ids.push(id); store.set('rd_cart', ids); this.sync(); toast('دوره به سبد خرید اضافه شد');
    renderCartDrawer();
  },
  remove(id) {
    store.set('rd_cart', this.ids().filter(x => x !== id)); this.sync(); renderCartDrawer();
  },
  clear() { store.set('rd_cart', []); this.sync(); },
  sync() {
    const n = this.ids().length;
    const b = $('#cart-badge');
    if (b) { b.textContent = toFa(n); b.style.display = n ? 'flex' : 'none'; }
    $$('.cc-add[data-id]').forEach(btn => { const has = this.ids().includes(btn.dataset.id); btn.innerHTML = ico(has ? 'check' : 'plus'); btn.title = has ? 'در سبد خرید' : 'افزودن به سبد'; });
  },
  total() { return this.items().reduce((s, c) => s + c.price, 0); },
};

function renderCartDrawer() {
  const box = $('#drawer-items'); if (!box) return;
  const items = Cart.items();
  if (!items.length) {
    box.innerHTML = '<div style="text-align:center;padding:40px 10px;color:var(--muted)">' + ico('cart', 'ico-lg') + '<p style="margin-top:10px">سبد خرید شما خالی است.</p><a class="btn btn-primary btn-sm" style="margin-top:12px" href="courses.html">مشاهده دوره‌ها</a></div>';
    $('#drawer-total').textContent = '۰ تومان';
    $('#drawer-go').disabled = true;
    return;
  }
  box.innerHTML = items.map(c => `
    <div class="cart-row">
      <img src="${c.img}" alt="${esc(c.title)}">
      <div><span class="cat">${esc(c.cat)}</span><b>${esc(c.title)}</b>
        <div style="font-size:12px;color:var(--muted);margin-top:3px">${c.price ? money(c.price) + ' تومان' : 'رایگان'}</div>
      </div>
      <button class="rm" data-rm="${c.id}" title="حذف">${ico('trash')}</button>
    </div>`).join('');
  $('#drawer-total').textContent = money(Cart.total()) + ' تومان';
  $('#drawer-go').disabled = false;
}

/* ---------- هدر و فوتر ---------- */
const NAV = [
  ['index.html', 'خانه', 'index'],
  ['courses.html', 'دوره‌ها', 'courses'],
  ['consulting.html', 'مشاوره', 'consulting'],
  ['blog.html', 'بلاگ', 'blog'],
  ['about.html', 'درباره ما', 'about'],
  ['contact.html', 'تماس', 'contact'],
];
const LOGO_SVG = `<svg class="logo-mark" viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="11" fill="#155e42"/><path d="M13 31c0-8 4-13 12-15" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M25 16c-4.5.4-7.5-1.5-8.6-5 4.6-1.3 8-.1 8.6 5z" fill="#c2872e"/><path d="M25 16c.6-4.8 3.8-7.2 8.4-6.4-1 4.7-4 6.9-8.4 6.4z" fill="#e8f1ec"/><path d="M25 16v15" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`;

function renderChrome() {
  const page = document.body.dataset.page || '';
  const user = store.get('rd_user', null);
  const navLinks = NAV.map(([href, t, key]) => `<a href="${href}" class="${page === key ? 'active' : ''}">${t}</a>`).join('');
  const userHtml = user
    ? `<button class="user-chip" id="user-btn">${ico('user')}${esc(user.name)}</button>`
    : `<button class="btn btn-primary btn-sm btn-login" id="login-btn">${ico('user')}ورود / ثبت‌نام</button>`;

  $('#app-header').innerHTML = `
  <div class="topbar">
    <div class="container">
      <div class="topbar-group">
        <button data-demo="tel">${ico('phone')}<span class="hide-sm">${SITE.phoneFa}</span></button>
        <button data-demo="mail" class="hide-sm">${ico('mail')}${SITE.email}</button>
      </div>
      <div class="topbar-group">
        <span class="hide-sm" style="display:inline-flex;align-items:center;gap:6px">${ico('clock')}پاسخ‌گویی: شنبه تا چهارشنبه ۹ تا ۱۸</span>
        <a href="course.html?c=start-from-zero" style="font-weight:700;color:#f2d9a4">دوره رایگان شروع</a>
      </div>
    </div>
  </div>
  <div class="hdr" id="hdr">
    <div class="container">
      <button class="icon-btn hdr-burger" id="burger" aria-label="منو">${ico('menu')}</button>
      <a class="logo" href="index.html">${LOGO_SVG}<span>${SITE.name}<small>${SITE.tagline}</small></span></a>
      <nav class="nav" id="main-nav">${navLinks}</nav>
      <div class="hdr-actions">
        <button class="icon-btn" id="search-btn" aria-label="جستجو">${ico('search')}</button>
        <button class="icon-btn" id="cart-btn" aria-label="سبد خرید">${ico('cart')}<span class="cart-badge" id="cart-badge" style="display:none">۰</span></button>
        ${userHtml}
      </div>
    </div>
  </div>`;

  $('#app-footer').innerHTML = `
  <div class="ftr">
    <div class="container">
      <div class="ftr-main">
        <div>
          <a class="logo" href="index.html">${LOGO_SVG}<span>${SITE.name}<small>${SITE.tagline}</small></span></a>
          <p>${SITE.full} از سال ۱۳۹۶ همراه مدیران و صاحبان کسب‌وکار است؛ با دوره‌های ضبط‌شده کاربردی و مشاوره اختصاصی رشد.</p>
          <div class="socials">
            <button data-demo="instagram" aria-label="اینستاگرام">${ico('instagram')}</button>
            <button data-demo="telegram" aria-label="تلگرام">${ico('telegram')}</button>
            <button data-demo="whatsapp" aria-label="واتساپ">${ico('whatsapp')}</button>
            <button data-demo="linkedin" aria-label="لینکدین">${ico('linkedin')}</button>
          </div>
        </div>
        <div>
          <h4>دسترسی سریع</h4>
          <ul>${NAV.map(([h, t]) => `<li><a href="${h}">${ico('arrow')}${t}</a></li>`).join('')}</ul>
        </div>
        <div>
          <h4>خدمات ما</h4>
          <ul>
            <li><a href="consulting.html">${ico('arrow')}مشاوره حضوری</a></li>
            <li><a href="consulting.html">${ico('arrow')}مشاوره آنلاین ویدیویی</a></li>
            <li><a href="consulting.html">${ico('arrow')}مشاوره تلفنی کوتاه</a></li>
            <li><a href="course.html?c=start-from-zero">${ico('arrow')}دوره رایگان راه‌اندازی</a></li>
            <li><a href="courses.html">${ico('arrow')}همه دوره‌های ضبط‌شده</a></li>
          </ul>
        </div>
        <div>
          <h4>خبرنامه رشدانه</h4>
          <p>هر دو هفته یک نکته کاربردی رشد + اطلاع از دوره‌های جدید.</p>
          <form class="ftr-news" data-newsletter>
            <input type="text" name="email" placeholder="ایمیل شما" aria-label="ایمیل">
            <button class="btn btn-accent btn-sm" type="submit">عضویت</button>
          </form>
          <p style="margin-top:14px;display:flex;gap:7px;align-items:flex-start">${ico('pin')}${SITE.address}</p>
        </div>
      </div>
      <div class="ftr-bottom">
        <span>© ۱۴۰۵ ${SITE.full} — تمامی حقوق محفوظ است.</span>
        <span class="demo-note">${ico('shield')}نسخه دموی نمایشی — داده‌ها و پرداخت، نمونه هستند</span>
      </div>
    </div>
  </div>`;

  /* مودال‌ها، کشو سبد، چت و توست */
  const wrap = document.createElement('div');
  wrap.innerHTML = `
  <div class="overlay" id="overlay"></div>
  <aside class="drawer" id="cart-drawer" aria-label="سبد خرید">
    <div class="drawer-head"><b>سبد خرید</b><button class="modal-x" data-close>${ico('x')}</button></div>
    <div class="drawer-body" id="drawer-items"></div>
    <div class="drawer-foot">
      <div class="total"><span class="lbl">جمع سبد</span><b id="drawer-total">۰ تومان</b></div>
      <button class="btn btn-primary btn-block" id="drawer-go" style="margin-top:12px">تکمیل خرید و پرداخت</button>
    </div>
  </aside>

  <div class="modal" id="demo-modal" role="dialog" aria-modal="true">
    <div class="modal-head"><b id="demo-title">قابلیت نمونه</b><button class="modal-x" data-close>${ico('x')}</button></div>
    <div class="modal-body">
      <div class="modal-note">${ico('shield')} این بخش در دموی فعلی نمونه است.</div>
      <p id="demo-text" style="font-size:14px;color:var(--muted);line-height:2"></p>
      <button class="btn btn-outline btn-block" data-close style="margin-top:16px">متوجه شدم</button>
    </div>
  </div>

  <div class="modal" id="login-modal" role="dialog" aria-modal="true">
    <div class="modal-head"><b>ورود / ثبت‌نام</b><button class="modal-x" data-close>${ico('x')}</button></div>
    <div class="modal-body">
      <p style="font-size:13.5px;color:var(--muted);margin-bottom:16px">با شماره موبایل وارد شوید؛ کد تایید پیامک می‌شود. (در دمو، بدون پیامک)</p>
      <form id="login-form" novalidate>
        <div class="field"><label>شماره موبایل <span class="req">*</span></label>
          <input type="tel" name="mobile" placeholder="۰۹۱۲ ــ ــ ــ" style="direction:ltr;text-align:left">
          <div class="err-msg">شماره موبایل معتبر وارد کنید (مثل 09123456789)</div>
        </div>
        <div class="field"><label>نام و نام خانوادگی <span class="req">*</span></label><input type="text" name="name" placeholder="مثلاً: علی محمدی"><div class="err-msg">نام را وارد کنید</div></div>
        <button class="btn btn-primary btn-block" type="submit">دریافت کد و ورود</button>
        <p style="font-size:12px;color:var(--muted);margin-top:12px;line-height:1.9">ورود شما به معنای پذیرش <button type="button" class="link-more" data-demo="terms" style="font-size:12px">قوانین سایت</button> است.</p>
      </form>
    </div>
  </div>

  <div class="modal" id="user-modal" role="dialog" aria-modal="true">
    <div class="modal-head"><b>حساب کاربری</b><button class="modal-x" data-close>${ico('x')}</button></div>
    <div class="modal-body" style="text-align:center">
      <div class="ok-mark" style="width:60px;height:60px;margin-bottom:12px">${ico('user')}</div>
      <p style="font-weight:800;font-size:16px" id="user-modal-name"></p>
      <p style="font-size:13px;color:var(--muted);margin:6px 0 18px">در نسخه اصلی، پنل کاربری شامل دوره‌های خریداری‌شده، گواهی‌ها و نوبت‌های مشاوره است.</p>
      <button class="btn btn-danger btn-block" id="logout-btn">خروج از حساب</button>
    </div>
  </div>

  <div class="modal" id="search-modal" role="dialog" aria-modal="true">
    <div class="modal-head"><b>جستجو در رشدانه</b><button class="modal-x" data-close>${ico('x')}</button></div>
    <div class="modal-body">
      <form id="search-form">
        <div class="field"><input type="search" name="q" placeholder="مثلاً: بازاریابی، قیمت‌گذاری، رهبری تیم..." autofocus></div>
        <button class="btn btn-primary btn-block" type="submit">${ico('search')}جستجوی دوره‌ها و مقالات</button>
      </form>
    </div>
  </div>

  <div class="modal" id="video-modal" role="dialog" aria-modal="true">
    <div class="modal-head"><b id="video-title">پیش‌نمایش درس</b><button class="modal-x" data-close>${ico('x')}</button></div>
    <div class="modal-body">
      <div style="position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--line)">
        <img id="video-poster" src="" alt="" style="width:100%;aspect-ratio:16/9;object-fit:cover">
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,25,18,.45)">
          <div style="width:64px;height:64px;border-radius:99px;background:#fff;display:flex;align-items:center;justify-content:center;color:var(--brand)">${ico('play', 'ico-lg')}</div>
        </div>
      </div>
      <p style="font-size:13px;color:var(--muted);margin-top:12px;line-height:2">در نسخه اصلی سایت، ویدیوی این درس در همین پخش‌کننده اجرا می‌شود. پیش‌نمایش درس‌های مشخص‌شده، رایگان است.</p>
    </div>
  </div>

  <button class="chat-fab" id="chat-fab" aria-label="چت آنلاین">${ico('chat')}<span class="dot"></span></button>
  <div class="chat-panel" id="chat-panel" aria-label="چت آنلاین">
    <div class="chat-head"><div class="av">ر</div><div><b>پشتیبانی رشدانه</b><span>آنلاین — پاسخ‌گویی فوری</span></div><button class="modal-x" id="chat-close" style="color:#fff;margin-inline-start:auto">${ico('x')}</button></div>
    <div class="chat-body" id="chat-body"></div>
    <div class="quick" id="chat-quick"></div>
    <form class="chat-foot" id="chat-form"><input type="text" id="chat-input" placeholder="پیام شما..."><button class="chat-send" type="submit" aria-label="ارسال">${ico('send')}</button></form>
  </div>`;
  document.body.appendChild(wrap);

  bindChrome(page);
  Cart.sync();
  renderCartDrawer();
}

function bindChrome(page) {
  /* هدر چسبان */
  const hdr = $('#hdr');
  addEventListener('scroll', () => hdr.classList.toggle('scrolled', scrollY > 8), { passive: true });

  /* هم‌پوشانی و بستن */
  $('#overlay').addEventListener('click', closeAll);
  document.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeAll(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeAll(); $('#chat-panel')?.classList.remove('show'); } });

  /* دکمه‌های نمونه (تماس، ایمیل، شبکه‌های اجتماعی...) */
  document.addEventListener('click', e => {
    const d = e.target.closest('[data-demo]');
    if (!d) return;
    e.preventDefault();
    const map = {
      tel: ['تماس تلفنی', 'در نسخه اصلی، شماره ' + SITE.phoneFa + ' مستقیماً تماس برقرار می‌کند.'],
      mail: ['ارسال ایمیل', 'در نسخه اصلی، کلیک روی ایمیل برنامه ارسال‌کننده را باز می‌کند: ' + SITE.email],
      instagram: ['اینستاگرام رشدانه', 'در نسخه اصلی، این دکمه به صفحه اینستاگرام آکادمی متصل می‌شود.'],
      telegram: ['کانال تلگرام', 'در نسخه اصلی، این دکمه به کانال تلگرام اطلاع‌رسانی متصل می‌شود.'],
      whatsapp: ['واتساپ پشتیبانی', 'در نسخه اصلی، گفت‌وگوی واتساپ با کارشناس باز می‌شود.'],
      linkedin: ['لینکدین', 'در نسخه اصلی، این دکمه به صفحه لینکدین آکادمی متصل می‌شود.'],
      terms: ['قوانین و مقررات', 'صفحه کامل قوانین در نسخه اصلی سایت در دسترس خواهد بود.'],
    };
    const v = map[d.dataset.demo] || [];
    demoModal(v[0], v[1]);
  });

  /* منوی موبایل */
  $('#burger').addEventListener('click', () => { $('#main-nav').classList.add('show'); $('#overlay').classList.add('show'); document.body.style.overflow = 'hidden'; });
  $('#main-nav').addEventListener('click', e => { if (e.target.closest('a')) { $('#main-nav').classList.remove('show'); closeAll(); } });

  /* سبد */
  $('#cart-btn').addEventListener('click', () => { renderCartDrawer(); $('#cart-drawer').classList.add('show'); $('#overlay').classList.add('show'); document.body.style.overflow = 'hidden'; });
  $('#drawer-items').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) Cart.remove(b.dataset.rm); });
  $('#drawer-go').addEventListener('click', () => { closeAll(); location.href = 'checkout.html'; });

  /* ورود / حساب */
  const loginBtn = $('#login-btn');
  if (loginBtn) loginBtn.addEventListener('click', () => openModal('login-modal'));
  const userBtn = $('#user-btn');
  if (userBtn) userBtn.addEventListener('click', () => { $('#user-modal-name').textContent = 'سلام ' + store.get('rd_user', {}).name + ' 👋'; openModal('user-modal'); });
  $('#logout-btn')?.addEventListener('click', () => { localStorage.removeItem('rd_user'); toast('از حساب خارج شدید'); setTimeout(() => location.reload(), 600); });
  $('#login-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, mob = f.mobile.value.trim(), name = f.name.value.trim();
    let ok = true;
    setErr(f.mobile, !/^09\d{9}$/.test(mob.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))));
    setErr(f.name, name.length < 3);
    if (f.mobile.parentElement.classList.contains('error') || f.name.parentElement.classList.contains('error')) ok = false;
    if (!ok) return;
    store.set('rd_user', { name, mobile: mob });
    closeAll(); toast('خوش آمدید ' + name + '!');
    setTimeout(() => location.reload(), 700);
  });

  /* جستجو */
  $('#search-btn').addEventListener('click', () => openModal('search-modal'));
  $('#search-form').addEventListener('submit', e => { e.preventDefault(); const q = e.target.q.value.trim(); if (q) location.href = 'courses.html?q=' + encodeURIComponent(q); });

  /* خبرنامه */
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-newsletter]');
    if (!f) return;
    e.preventDefault();
    const v = f.email.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { toast('یک ایمیل معتبر وارد کنید', 'err'); return; }
    f.reset(); toast('عضویت شما در خبرنامه ثبت شد ✓');
  });

  /* چت آنلاین */
  initChat();

  /* افزودن به سبد (در همه صفحات) */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (b) { Cart.add(b.dataset.add); return; }
    const vb = e.target.closest('[data-video]');
    if (vb) { $('#video-title').textContent = 'پیش‌نمایش: ' + vb.dataset.video; $('#video-poster').src = vb.dataset.poster; openModal('video-modal'); }
  });
}

function setErr(input, on) { const f = input.closest('.field'); if (f) f.classList.toggle('error', !!on); }

/* ---------- چت آنلاین ---------- */
let chatOpened = false;
function chatPush(html, who) {
  const b = $('#chat-body');
  const d = document.createElement('div');
  d.className = 'msg ' + (who || 'bot');
  if (who === 'bot') { d.innerHTML = html; } else { d.textContent = html; }
  b.appendChild(d); b.scrollTop = b.scrollHeight;
}
function botReply(key) {
  const body = $('#chat-body');
  const t = document.createElement('div'); t.className = 'msg bot typing'; t.innerHTML = '<i></i><i></i><i></i>';
  body.appendChild(t); body.scrollTop = body.scrollHeight;
  setTimeout(() => {
    t.remove();
    const a = CHAT.answers[key] || CHAT.answers.fallback;
    let html = esc(a.text);
    if (a.links && a.links.length) html += '<div class="chat-links">' + a.links.map(([txt, href]) => `<a href="${href}">${esc(txt)} ←</a>`).join('') + '</div>';
    chatPush(html, 'bot');
  }, 900);
}
function initChat() {
  const panel = $('#chat-panel'), fab = $('#chat-fab');
  fab.addEventListener('click', () => {
    const show = !panel.classList.contains('show');
    panel.classList.toggle('show', show);
    if (show && !chatOpened) { chatOpened = true; fab.querySelector('.dot')?.remove(); chatPush(esc(CHAT.welcome)); }
    if (show) $('#chat-input').focus();
  });
  $('#chat-close').addEventListener('click', () => panel.classList.remove('show'));
  const qw = $('#chat-quick');
  qw.innerHTML = CHAT.quick.map(q => `<button type="button" data-qa="${q.a}">${esc(q.t)}</button>`).join('');
  qw.addEventListener('click', e => {
    const b = e.target.closest('[data-qa]'); if (!b) return;
    chatPush(b.textContent, 'me'); botReply(b.dataset.qa);
  });
  $('#chat-form').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#chat-input').value.trim(); if (!v) return;
    chatPush(v, 'me'); $('#chat-input').value = '';
    let key = 'fallback';
    if (/قیمت|هزینه|تومان|چند/.test(v)) key = 'prices';
    else if (/مشاور|نوبت|رزرو|وقت/.test(v)) key = 'booking';
    else if (/دوره|کلاس|آموزش/.test(v)) key = 'course-list';
    else if (/گواهی|مدرک|شناسنامه/.test(v)) key = 'cert';
    else if (/سلام|درود|وقت بخیر/.test(v)) { setTimeout(() => chatPush('سلام! خوش آمدید 🌱 برای شروع، از دکمه‌های سریع زیر استفاده کنید.', 'bot'), 800); return; }
    botReply(key);
  });
}

/* ---------- رندر کارت‌ها ---------- */
function priceHtml(c) {
  if (!c.price) return '<span class="price price-free">رایگان</span>';
  let h = `<span class="price">${money(c.price)}<span class="unit">تومان</span></span>`;
  if (c.old) h += `<del class="price-old">${money(c.old)}</del>`;
  return h;
}
function starsHtml(r) {
  const full = Math.round(r);
  let h = '<span class="stars">' + Array.from({ length: 5 }, (_, i) => ico('star')).join('') + '</span>';
  return h;
}
function courseCard(c) {
  const off = c.old ? Math.round((1 - c.price / c.old) * 100) : 0;
  return `
  <article class="course-card">
    <div class="media">
      <a href="course.html?c=${c.id}"><img src="${c.img}" alt="${esc(c.title)}" loading="lazy"></a>
      <span class="chip">${esc(c.cat)}</span>
      ${off ? `<span class="off">${toFa(off)}٪ تخفیف</span>` : ''}
    </div>
    <div class="cc-body">
      <div class="cc-rate">${starsHtml(c.rating)}<b>${toFa(c.rating)}</b><span>(${toFa(c.reviews)} نظر)</span></div>
      <h3 class="cc-title"><a href="course.html?c=${c.id}">${esc(c.title)}</a></h3>
      <div class="cc-meta">
        <span>${ico('video')}${toFa(c.lessons)} درس</span>
        <span>${ico('clock')}${toFa(c.hours)} ساعت</span>
        <span>${ico('users')}${toFa(c.students.toLocaleString('en-US'))} دانش‌پذیر</span>
      </div>
    </div>
    <div class="cc-foot">
      <div>${priceHtml(c)}</div>
      <button class="cc-add" data-add="${c.id}" title="افزودن به سبد">${ico('plus')}</button>
    </div>
  </article>`;
}
function instructorCard(k) {
  const i = INSTRUCTORS[k];
  return `<div class="inst-card"><img src="${i.img}" alt="${esc(i.name)}" loading="lazy"><div class="body"><b>${esc(i.name)}</b><span>${esc(i.role)}</span><p>${esc(i.bio)}</p></div></div>`;
}
function postCard(p) {
  return `
  <article class="post-card">
    <a class="media" href="post.html?p=${p.id}"><img src="${p.img}" alt="${esc(p.title)}" loading="lazy"></a>
    <div class="body">
      <div class="post-meta"><span>${ico('doc')}${esc(p.cat)}</span><span>${ico('calendar')}${esc(p.date)}</span><span>${ico('clock')}${toFa(p.read)} دقیقه</span></div>
      <h3><a href="post.html?p=${p.id}">${esc(p.title)}</a></h3>
      <p>${esc(p.excerpt)}</p>
      <a class="link-more" href="post.html?p=${p.id}">ادامه مطلب ${ico('arrow')}</a>
    </div>
  </article>`;
}
