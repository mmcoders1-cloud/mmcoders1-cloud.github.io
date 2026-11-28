/* ============================================================
   غرفه‌آرا | layout.js — تزریق هدر، فوتر، مودال ورود (مشترک همه صفحات)
   ============================================================ */
(function(){
  const icon = GH.icon;
  const page = (location.pathname.split('/').pop() || 'index.html');

  const NAV = [
    {href:'index.html',        label:'خانه',       match:['index.html','']},
    {href:'services.html',     label:'خدمات',      match:['services.html'], drop:[
      {href:'services.html#design', ico:'pen',     t:'طراحی غرفه نمایشگاهی', d:'رندر سه‌بعدی سفارشی بر اساس بریف شما'},
      {href:'order-map.html',        ico:'ruler',   t:'ترسیم نقشه اجرایی', d:'از طرح تا نقشه ساخت قابل ارائه به سالن'},
      {href:'services.html#ready',   ico:'package', t:'خرید طرح آماده', d:'تحویل فوری، قیمت ثابت'},
      {href:'services.html#faq',     ico:'info',    t:'سوالات پرتکرار', d:'هر آنچه قبل از سفارش بدانید'}
    ]},
    {href:'designers.html',    label:'طراحان',     match:['designers.html']},
    {href:'articles.html',     label:'مقالات',     match:['articles.html','article.html']},
    {href:'about.html',        label:'درباره ما',  match:['about.html']},
    {href:'contact.html',      label:'تماس',       match:['contact.html']}
  ];
  const isActive = it => it.match.includes(page) || (page === '' ? it.match.includes('index.html') : false);

  const topbar = `
  <div class="topbar">
    <div class="container">
      <div class="topbar-links">
        <a href="tel:02188776655">${icon('phone')} ۰۲۱-۸۸۷۷۶۶۵۵</a>
        <a class="hide-m" href="mailto:info@ghofehara.ir">${icon('mail')} info@ghofehara.ir</a>
        <a class="hide-m" href="#">${icon('clock')} شنبه تا پنجشنبه ۹ تا ۱۸</a>
      </div>
      <div class="socials">
        <a href="#" aria-label="اینستاگرام">${icon('instagram')}</a>
        <a href="#" aria-label="لینکدین">${icon('linkedin')}</a>
        <a href="#" aria-label="تلگرام">${icon('telegram')}</a>
        <a href="#" aria-label="واتساپ">${icon('whatsapp')}</a>
      </div>
    </div>
  </div>`;

  const header = `
  <header class="site-header">
    <div class="container nav-wrap">
      <a class="brand" href="index.html">
        <img src="assets/img/logo.svg" alt="لوگو غرفه‌آرا" width="42" height="42">
        <span>غرفه‌آرا<small>استودیو طراحی غرفه نمایشگاهی</small></span>
      </a>
      <nav class="main-nav" aria-label="منوی اصلی">
        ${NAV.map(it => it.drop ? `
        <div><a class="nav-link ${isActive(it)?'active':''}" href="${it.href}">${it.label} ${icon('chevronDown')}</a>
          <div class="dropdown">
            ${it.drop.map(d => `<a href="${d.href}">${icon(d.ico)}<span>${d.t}<span class="dd-desc">${d.d}</span></span></a>`).join('')}
          </div>
        </div>` : `<div><a class="nav-link ${isActive(it)?'active':''}" href="${it.href}">${it.label}</a></div>`).join('')}
      </nav>
      <div class="nav-cta">
        <a class="cart-btn" href="dashboard.html" aria-label="کارتابل من" title="کارتابل من">${icon('cart')}<span class="cart-count" style="display:none">۰</span></a>
        <button class="btn btn-ghost btn-sm" data-auth-btn>ورود / ثبت‌نام</button>
        <a class="btn btn-primary btn-sm hide-m" href="order-design.html">${icon('zap')} سفارش طراحی</a>
        <button class="hamburger" data-mob-open aria-label="منو">${icon('menu')}</button>
      </div>
    </div>
  </header>`;

  const mobile = `
  <div class="mobile-nav" id="mobileNav">
    <div class="mobile-panel">
      <div class="m-head">
        <a class="brand" href="index.html"><img src="assets/img/logo.svg" alt="" width="38" height="38"><span>غرفه‌آرا</span></a>
        <button class="m-close" data-mob-close aria-label="بستن">${icon('x')}</button>
      </div>
      ${NAV.map(it => `<a class="m-link ${isActive(it)?'active':''}" href="${it.href}">${it.label}</a>`).join('')}
      <a class="m-link" href="order-design.html">سفارش طراحی آنلاین</a>
      <a class="m-link" href="order-map.html">سفارش نقشه اجرایی</a>
      <a class="m-link" href="dashboard.html">کارتابل من</a>
      <div class="m-cta">
        <a class="btn btn-primary btn-block" href="order-design.html">${icon('zap')} شروع سفارش طراحی</a>
        <button class="btn btn-ghost btn-block" data-auth-btn>ورود / ثبت‌نام</button>
      </div>
    </div>
  </div>`;

  const footer = `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="index.html"><img src="assets/img/logo.svg" alt="" width="42" height="42"><span>غرفه‌آرا<small>استودیو طراحی غرفه نمایشگاهی</small></span></a>
          <p>از ایده و رندر سه‌بعدی تا نقشه اجرایی ساخت؛ ما مسیر حضور برند شما در نمایشگاه را کوتاه، دقیق و بی‌دغدغه می‌کنیم. طراحان انسانی + ویرایش هوشمند = تحویل سریع.</p>
          <div class="footer-trust">
            <span class="badge badge-green">${icon('shield')} نماد اعتماد الکترونیکی</span>
            <span class="badge badge-violet">${icon('award')} +۸۵۰ غرفه تحویل‌شده</span>
          </div>
        </div>
        <div class="footer-col">
          <h4>دسترسی سریع</h4>
          <ul>
            <li><a href="index.html">صفحه اصلی</a></li>
            <li><a href="designers.html">معرفی طراحان</a></li>
            <li><a href="articles.html">مقالات و راهنما</a></li>
            <li><a href="about.html">درباره غرفه‌آرا</a></li>
            <li><a href="dashboard.html">کارتابل کاربران</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>خدمات</h4>
          <ul>
            <li><a href="order-design.html">سفارش طراحی آنلاین</a></li>
            <li><a href="order-map.html">سفارش نقشه اجرایی</a></li>
            <li><a href="services.html#ready">خرید طرح آماده</a></li>
            <li><a href="designers.html#contest">مسابقه طراحی غرفه</a></li>
            <li><a href="services.html#design">پکیج‌ها و تعرفه‌ها</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>در تماس باشیم</h4>
          <ul class="footer-contact">
            <li>${icon('mapPin')}<span>تهران، خیابان ولیعصر، بالاتر از پارک ساعی، برج نگین، طبقه ۹، واحد ۹۰۲</span></li>
            <li>${icon('phone')}<span dir="ltr">۰۲۱-۸۸۷۷۶۶۵۵ | ۰۹۱۲-۳۴۵-۶۷۸۹</span></li>
            <li>${icon('mail')}<span>info@ghofehara.ir</span></li>
          </ul>
          <form class="newsletter" data-newsletter>
            <input class="input" type="email" placeholder="ایمیل شما برای خبرنامه" required>
            <button class="btn btn-primary btn-sm" type="submit">عضویت</button>
          </form>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© <span data-year>۱۴۰۵</span> غرفه‌آرا — تمامی حقوق محفوظ است.</span>
        <span>طراحی و توسعه: استودیو غرفه‌آرا | نسخه دمو</span>
      </div>
    </div>
  </footer>`;

  const authModal = `
  <div class="modal" id="modal-auth">
    <div class="m-backdrop"></div>
    <div class="m-box">
      <div class="m-head"><h3>ورود / ثبت‌نام</h3><button class="m-close">${icon('x')}</button></div>
      <div id="authStep1">
        <p class="muted small mb-2">شماره موبایل خود را وارد کنید؛ کد تایید برایتان پیامک می‌شود.</p>
        <div class="field">
          <label>شماره موبایل</label>
          <input class="input" id="authPhone" type="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" dir="ltr" style="text-align:center" required>
        </div>
        <button class="btn btn-primary btn-block" id="authSend">دریافت کد تایید</button>
        <p class="small muted mt-2 center">با ورود، <a href="#" class="text-gradient" style="font-weight:700">قوانین سایت</a> را می‌پذیرید.</p>
      </div>
      <div id="authStep2" class="hide">
        <p class="muted small mb-2">کد ۴ رقمی پیامک‌شده را وارد کنید <b>(نسخه دمو: کد ۱۲۳۴)</b></p>
        <div class="otp-row mb-2">
          <input maxlength="1" inputmode="numeric"><input maxlength="1" inputmode="numeric"><input maxlength="1" inputmode="numeric"><input maxlength="1" inputmode="numeric">
        </div>
        <button class="btn btn-primary btn-block" id="authVerify">تایید و ورود</button>
      </div>
      <div id="authStep3" class="hide center">
        <span class="r-ico" style="width:64px;height:64px;border-radius:50%;background:rgba(52,211,153,.12);border:1.5px solid rgba(52,211,153,.5);display:inline-flex;align-items:center;justify-content:center">${icon('checkCircle')}</span>
        <h3 class="mt-2">خوش آمدید!</h3>
        <p class="muted small">ورود موفق بود. حالا به کارتابل سفارش‌های خود دسترسی دارید.</p>
        <a class="btn btn-primary btn-block mt-2" href="dashboard.html">${icon('user')} رفتن به کارتابل</a>
      </div>
    </div>
  </div>`;

  const toTop = `<button class="to-top" aria-label="بازگشت به بالا">${icon('chevronDown')}</button>`;

  /* تزریق */
  const headerHost = document.getElementById('site-header');
  const footerHost = document.getElementById('site-footer');
  if(headerHost) headerHost.innerHTML = topbar + header + mobile;
  if(footerHost) footerHost.innerHTML = footer;

  document.body.insertAdjacentHTML('beforeend', authModal + toTop);

  /* بازگشت به بالا */
  const tt = document.querySelector('.to-top');
  tt.onclick = () => window.scrollTo({top:0, behavior:'smooth'});
  tt.querySelector('svg').style.transform = 'rotate(180deg)';

  /* جریان ورود دمو */
  const modal = document.getElementById('modal-auth');
  const openAuth = () => GH.modal.open('auth');
  document.querySelectorAll('[data-auth-btn]').forEach(b => b.onclick = openAuth);
  const s1 = document.getElementById('authStep1'), s2 = document.getElementById('authStep2'), s3 = document.getElementById('authStep3');
  document.getElementById('authSend').onclick = () => {
    const ph = document.getElementById('authPhone');
    if(!ph.value.trim()){ ph.classList.add('invalid'); return; }
    ph.classList.remove('invalid');
    s1.classList.add('hide'); s2.classList.remove('hide');
    GH.toast('پیامک آزمایشی', 'کد تایید ارسال شد — در نسخه دمو کد ۱۲۳۴ است.', 'success');
  };
  const otps = s2.querySelectorAll('.otp-row input');
  otps.forEach((inp, i) => inp.addEventListener('input', () => { inp.value = inp.value.replace(/[^0-9۰-۹]/g,'').slice(0,1); if(inp.value && otps[i+1]) otps[i+1].focus(); }));
  document.getElementById('authVerify').onclick = () => {
    const code = Array.from(otps).map(i => i.value).join('');
    if(code.length < 4){ GH.toast('کد ناقص است', 'کد ۴ رقمی را کامل وارد کنید.', 'warn'); return; }
    const d = GH.db.get();
    d.user = {name:'کاربر عزیز', phone: document.getElementById('authPhone').value || '۰۹۱۲۰۰۰۰۰۰۰'};
    GH.db.save(d);
    s2.classList.add('hide'); s3.classList.remove('hide');
    GH.toast('ورود موفق', 'به غرفه‌آرا خوش آمدید.', 'success');
    setTimeout(() => GH.modal.close(modal), 1400);
  };

  /* خبرنامه فوتر */
  const nf = document.querySelector('[data-newsletter]');
  if(nf) nf.onsubmit = e => { e.preventDefault(); GH.toast('عضویت ثبت شد', 'اخبار نمایشگاهی برایتان ارسال می‌شود.', 'success'); nf.reset(); };
})();
