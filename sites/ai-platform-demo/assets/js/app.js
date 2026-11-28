/*
 * نئورا — دموی استاتیک پلتفرم هوش مصنوعی کسب‌وکار
 * این فایل عمداً بدون وابستگی خارجی نوشته شده و تمام داده‌ها ساختگی هستند.
 */
(() => {
  'use strict';

  const app = document.getElementById('app');
  const toastRoot = document.getElementById('toast-root');
  const modalRoot = document.getElementById('modal-root');
  const faDigits = '۰۱۲۳۴۵۶۷۸۹';

  const state = {
    consultantStep: 1,
    consultantResult: null,
    consultantResultTab: 'summary',
    consultantDraftSaved: false,
    consultantCompletedActions: [],
    consultantData: {
      problem: '',
      area: 'بازاریابی و فروش',
      urgency: 'در ۳۰ روز آینده',
      team: '۱ تا ۱۰ نفر',
      stage: 'در حال رشد',
      goal: '',
      timeline: '۹۰ روز',
      constraint: '',
      output: 'نقشه‌ی اقدام ۳۰ روزه',
      tone: 'مدیریتی و خلاصه',
      detail: 'استاندارد'
    },
    mediaMode: 'image',
    mediaResults: [
      { image: 'assets/images/ai-neural-network.webp', title: 'چشم‌انداز شبکه عصبی', meta: 'تصویر · 4K' },
      { image: 'assets/images/data-wave.webp', title: 'سیگنال رشد کسب‌وکار', meta: 'تصویر · 16:9' },
      { image: 'assets/images/network-flow.webp', title: 'اتصال داده‌ها', meta: 'ویدیو · 00:12' },
      { image: 'assets/images/ai-office-2.webp', title: 'تیم آینده‌ساز', meta: 'تصویر · 4K' }
    ],
    chatMessages: [
      { from: 'ai', text: 'سلام آرمان، من نوا هستم؛ دستیار هوشمند نئورا. امروز روی کدام بخش کسب‌وکارتان کار کنیم؟', time: '۱۰:۲۴' },
      { from: 'user', text: 'می‌خواهم نرخ تبدیل صفحه فرود محصول جدیدمان را بهتر کنم.', time: '۱۰:۲۵' },
      { from: 'ai', text: 'عالیه. بر اساس داده‌های کمپین قبلی، سه اهرم سریع پیشنهاد می‌کنم: پیام ارزش شفاف‌تر، تست اجتماعی بالاتر از fold و CTA با اصطکاک کمتر. اگر موافق باشید، یک برنامه هفت‌روزه برایتان آماده می‌کنم.', time: '۱۰:۲۵' }
    ],
    messageType: 'sms',
    messageAudience: 'active',
    messageSchedule: 'now',
    messageHistoryFilter: 'all',
    messageHistorySearch: '',
    messageDraft: { title: '', body: '' },
    sentMessages: [
      { id: 'msg-1', body: 'وبینار رشد فروش فردا ساعت ۱۸ برگزار می‌شود. لینک ورود: {{لینک}}', title: 'یادآوری وبینار رشد فروش', audience: 'مشتریان فعال · ۱٬۲۸۰ نفر', type: 'پیامک', status: 'success', statusText: 'ارسال شد', date: 'امروز، ۰۹:۴۰' },
      { id: 'msg-2', body: 'نسخه جدید داشبورد شما آماده‌ی استفاده است.', title: 'نسخه جدید داشبورد آماده است', audience: 'کاربران آزمایشی · ۳۴۰ نفر', type: 'نوتیفیکیشن', status: 'success', statusText: 'ارسال شد', date: 'دیروز، ۱۸:۱۲' },
      { id: 'msg-3', body: 'با پلن حرفه‌ای، ظرفیت تیم خود را بیشتر کنید.', title: 'پیشنهاد ویژه پلن حرفه‌ای', audience: 'سرنخ‌های گرم · ۶۸۰ نفر', type: 'پیامک', status: 'pending', statusText: 'در صف', date: '۲۸ مهر، ۱۴:۰۶' }
    ],
    billing: 'monthly',
    discountApplied: false,
    modules: {
      consultant: true,
      regulations: true,
      training: true,
      design: true,
      media: true,
      chat: true,
      messaging: false,
      ads: true
    }
  };

  const routeMeta = {
    dashboard: { title: 'نمای کلی', desc: 'تصویر زنده‌ای از عملکرد و فعالیت‌های هوشمند شما' },
    consultant: { title: 'مشاوره کسب‌وکار', desc: 'برای تصمیم‌های مهم، یک هم‌فکر داده‌محور کنار شماست' },
    regulations: { title: 'قوانین و بخش‌نامه‌ها', desc: 'دانشنامه‌ی به‌روز و خلاصه‌شده برای تیم شما' },
    training: { title: 'آموزش‌های کاربردی', desc: 'یادگیری کوتاه، کاربردی و متناسب با هدف کسب‌وکار' },
    design: { title: 'طراحی گرافیکی', desc: 'قالب‌های آماده را با یک پرامپت به هویت برندتان نزدیک کنید' },
    media: { title: 'تولید تصویر و ویدیو', desc: 'استودیوی خلاقیت هوشمند نئورا برای ایده‌های شما' },
    chat: { title: 'گفت‌وگو با نوا', desc: 'دستیار هوشمند کسب‌وکار، همیشه آماده‌ی همکاری' },
    messaging: { title: 'ارسال پیام', desc: 'ارتباط هدفمند با مخاطبان، از یک پنل ساده و دقیق' },
    ads: { title: 'مرکز تبلیغات', desc: 'کمپین‌ها را بسازید، تحلیل کنید و هوشمندانه رشد دهید' },
    profile: { title: 'پروفایل و حساب کاربری', desc: 'اطلاعات، اعتبار مصرفی و دسترسی‌های حساب شما' },
    pricing: { title: 'پلن‌ها و قیمت‌گذاری', desc: 'پلنی را انتخاب کنید که با سرعت رشد شما هماهنگ است' },
    admin: { title: 'مرکز کنترل مدیر', desc: 'فعال‌سازی ماژول‌ها و مدیریت تجربه‌ی کاربران' }
  };

  const messageAudienceData = {
    active: { label: 'مشتریان فعال', count: '۱٬۲۸۰', detail: 'تعامل در ۳۰ روز اخیر', color: 'purple', icon: 'user' },
    trial: { label: 'کاربران آزمایشی', count: '۳۴۰', detail: 'در حال تجربه‌ی محصول', color: 'cyan', icon: 'sparkles' },
    warm: { label: 'سرنخ‌های گرم', count: '۶۸۰', detail: 'امتیاز لید بالاتر از ۷۰', color: 'green', icon: 'trending-up' },
    custom: { label: 'سگمنت اختصاصی', count: '۲٬۴۶۰', detail: 'فیلترهای دلخواه تیم', color: 'yellow', icon: 'filter' }
  };

  function icon(name, cls = '') {
    return `<svg class="icon ${cls}" aria-hidden="true"><use href="assets/icons/icons.svg#${name}"></use></svg>`;
  }

  function fa(value) {
    return String(value).replace(/[0-9]/g, d => faDigits[d]);
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[char]));
  }

  function downloadText(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  function getRoute() {
    const route = (window.location.hash || '#home').slice(1).split('?')[0];
    return route || 'home';
  }

  function go(route) {
    if (getRoute() === route) {
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.hash = route;
  }

  function toast(message, type = 'info') {
    const node = document.createElement('div');
    node.className = `toast ${type === 'success' ? 'success' : ''}`;
    node.innerHTML = `<span class="toast-icon">${icon(type === 'success' ? 'check' : 'sparkles', 'icon-sm')}</span><span>${escapeHtml(message)}</span>`;
    toastRoot.appendChild(node);
    window.setTimeout(() => {
      node.style.opacity = '0';
      node.style.transform = 'translateY(8px)';
      window.setTimeout(() => node.remove(), 250);
    }, 3400);
  }

  function openModal(title, subtitle, body, footer = '') {
    modalRoot.innerHTML = `<div class="modal-backdrop" data-close-modal>
      <div class="modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
        <div class="modal-head"><div><h3>${title}</h3>${subtitle ? `<p>${subtitle}</p>` : ''}</div><button class="modal-close" data-close-modal>${icon('x', 'icon-sm')}</button></div>
        ${body}
        ${footer ? `<div class="form-actions">${footer}</div>` : ''}
      </div>
    </div>`;
    const backdrop = modalRoot.querySelector('.modal-backdrop');
    backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
    document.body.classList.add('no-scroll');
  }

  function closeModal() {
    modalRoot.innerHTML = '';
    document.body.classList.remove('no-scroll');
  }

  function brand(markClass = '') {
    return `<a class="brand" href="#home"><span class="brand-mark ${markClass}">${icon('sparkles')}</span><span class="brand-name">نئورا<small>NEURA AI PLATFORM</small></span></a>`;
  }

  function renderLanding() {
    app.innerHTML = `<div class="landing-page">
      <nav class="landing-nav">
        ${brand()}
        <div class="nav-links" id="landing-nav-links">
          <a href="#home">خانه</a>
          <a href="#dashboard">محصول</a>
          <a href="#pricing">پلن‌ها</a>
          <a href="#regulations">کتابخانه دانش</a>
          <a href="#chat">درباره نئورا</a>
        </div>
        <div class="nav-actions">
          <a class="btn btn-ghost btn-sm" href="#login">ورود به حساب</a>
          <a class="btn btn-primary btn-sm" href="#login">شروع رایگان ${icon('arrow-left', 'icon-sm')}</a>
          <button class="mobile-nav-toggle" id="landing-menu" aria-label="باز کردن منو">${icon('menu')}</button>
        </div>
      </nav>

      <main>
        <section class="landing-hero">
          <div class="hero-copy reveal">
            <div class="eyebrow"><span class="pulse-dot"></span> نسل بعدی هوش مصنوعی برای کسب‌وکار</div>
            <h1>تصمیم‌های بزرگ را با <span class="gradient-text">هوش‌مندتر شدن</span> شروع کنید.</h1>
            <p>نئورا، فضای کاری یکپارچه‌ی تیم شما برای تحلیل، خلق و رشد است؛ از یک مشاوره‌ی دقیق تا ساخت کمپین بعدی، همه‌چیز در یک تجربه‌ی روان و فارسی.</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="#login">ساخت حساب رایگان ${icon('arrow-left', 'icon-sm')}</a>
              <a class="btn btn-ghost" href="#pricing">مشاهده‌ی پلن‌ها ${icon('chevron-left', 'icon-sm')}</a>
            </div>
            <div class="hero-meta"><span class="avatar-stack"><span>م</span><span>س</span><span>ر</span><span>+۹</span></span><span>اعتماد بیش از ۲٬۴۰۰ تیم آینده‌نگر</span><span class="text-green">● فعال</span></div>
          </div>
          <div class="hero-visual reveal reveal-delay-1">
            <img class="hero-photo" src="assets/images/neura-hero.webp" alt="تیم محصول نئورا در فضای کاری" width="1100" height="620" fetchpriority="high">
            <div class="hero-photo-caption"><small>مرکز فرماندهی زنده</small><strong>گزارش رشد هفتگی تیم</strong></div>
          </div>
        </section>

        <section class="landing-section" id="product">
          <div class="section-heading"><div><div class="section-kicker">یک اکوسیستم، بی‌نهایت امکان</div><h2>همه‌ی ابزارهای رشد،<br><span class="gradient-text">در یک مسیر هوشمند.</span></h2></div><p>به جای کنار هم چیدن چند ابزار پراکنده، یک مرکز فرماندهی بسازید که زبان کسب‌وکار شما را می‌فهمد و هر روز بهتر می‌شود.</p></div>
          <div class="features-grid">
            <article class="feature-card photo-feature reveal"><img src="assets/images/neura-meet.webp" alt="مشاوره کسب‌وکار" loading="lazy"><h3>مشاور هم‌فکر شما</h3><p>از مسئله‌یابی تا برنامه‌ی اقدام، پاسخ‌هایی متناسب با زمینه و داده‌های شما.</p></article>
            <article class="feature-card photo-feature reveal reveal-delay-1"><img src="assets/images/neura-studio.webp" alt="استودیو خلاقیت" loading="lazy"><h3>خلق در چند ثانیه</h3><p>تصویر، ویدیو و طراحی‌های کمپین را با پرامپت‌های فارسی و حرفه‌ای بسازید.</p></article>
            <article class="feature-card photo-feature reveal reveal-delay-2"><img src="assets/images/neura-city.webp" alt="رشد با داده" loading="lazy"><h3>رشد با داده‌ی زنده</h3><p>شاخص‌های کلیدی و کمپین‌ها را یک‌جا ببینید و سریع‌تر از بازار تصمیم بگیرید.</p></article>
            <article class="feature-card photo-feature reveal reveal-delay-3"><img src="assets/images/ai-office-1.webp" alt="دانش تیمی" loading="lazy"><h3>دانش امن و اختصاصی</h3><p>منابع، قوانین و چت‌های تیم شما در یک فضای کنترل‌شده و قابل مدیریت.</p></article>
          </div>
          <div class="integration-strip"><span class="muted tiny">به‌سادگی با جریان کاری فعلی شما هماهنگ می‌شود</span><div class="integration-logos"><span>CRM</span><span>فروشگاه</span><span>Google Sheets</span><span>Webhook</span><span>داشبورد اختصاصی</span></div></div>
        </section>

        <section class="landing-section">
          <div class="section-heading"><div><div class="section-kicker">از ایده تا اجرا</div><h2>یک نگاه نزدیک‌تر به <span class="gradient-text">تجربه‌ی نئورا.</span></h2></div><p>هر ماژول به گونه‌ای طراحی شده که حتی در پیچیده‌ترین پروژه‌ها، حس کنترل و وضوح را به شما برگرداند.</p></div>
          <div class="showcase">
            <a class="showcase-main reveal" href="#dashboard"><img src="assets/images/neura-hero.webp" alt="داشبورد نئورا" loading="lazy"><div class="showcase-main-content"><span class="tag purple">مرکز فرماندهی</span><h3>داده‌های پراکنده را به تصمیم روشن تبدیل کنید.</h3><p>نمایی زنده از روند استفاده، عملکرد کمپین و فرصت‌های بعدی تیم شما؛ ساخته‌شده برای تمرکز، نه شلوغی.</p></div></a>
            <div class="showcase-side"><a class="mini-showcase reveal reveal-delay-1" href="#media"><img src="assets/images/neura-studio.webp" alt="استودیوی خلاقیت" loading="lazy"><div class="mini-label"><strong>استودیوی خلاقیت</strong><span>تولید محتوای برند با یک پرامپت</span></div></a><a class="mini-showcase reveal reveal-delay-2" href="#consultant"><img src="assets/images/neura-meet.webp" alt="مشاوره رشد" loading="lazy"><div class="mini-label"><strong>تحلیل‌گر رشد</strong><span>بینش‌هایی که از داده عقب نمی‌مانند</span></div></a></div>
          </div>
        </section>

        <section class="landing-section">
          <div class="section-heading"><div><div class="section-kicker">برای تیم‌های واقعی</div><h2>سه مسیر که همین هفته <span class="gradient-text">شروع می‌شود.</span></h2></div></div>
          <div class="cases-grid">
            <article class="case-card"><img src="assets/images/neura-meet.webp" alt="فروش" loading="lazy"><h3>فروش و قیف</h3><p>نقاط ریزش را ببینید و متن لندینگ را با نوا بازنویسی کنید.</p></article>
            <article class="case-card"><img src="assets/images/neura-studio.webp" alt="محتوا" loading="lazy"><h3>محتوا و برند</h3><p>از یک پرامپت تا پوستر، استوری و کاور گزارش.</p></article>
            <article class="case-card"><img src="assets/images/neura-city.webp" alt="عملیات" loading="lazy"><h3>عملیات و KPI</h3><p>داشبورد هفتگی برای جلسه‌ی مدیران، بدون اکسل پراکنده.</p></article>
          </div>
        </section>

        <section class="landing-section" id="plans">
          <div class="section-heading"><div><div class="section-kicker">ساده و شفاف</div><h2>پلنی که با شما <span class="gradient-text">رشد می‌کند.</span></h2></div><a class="btn btn-ghost btn-sm" href="#pricing">مقایسه‌ی کامل پلن‌ها ${icon('arrow-left','icon-sm')}</a></div>
          <div class="landing-pricing">
            <article class="price-card"><h3>شروع</h3><div class="price">رایگان <small>/ همیشه</small></div><ul class="price-list"><li>${icon('check','icon-xs')} ۱۰۰ اعتبار هوش مصنوعی</li><li>${icon('check','icon-xs')} دسترسی به چت نوا</li><li>${icon('check','icon-xs')} کتابخانه‌ی پایه</li></ul><a class="btn btn-ghost btn-block" href="#login">شروع بدون هزینه</a></article>
            <article class="price-card featured"><span class="popular">محبوب‌ترین انتخاب</span><h3>حرفه‌ای</h3><div class="price">۴۹۰ <small>هزار تومان / ماه</small></div><ul class="price-list"><li>${icon('check','icon-xs')} ۲٬۵۰۰ اعتبار هوش مصنوعی</li><li>${icon('check','icon-xs')} همه‌ی ماژول‌های رشد</li><li>${icon('check','icon-xs')} پشتیبانی اولویت‌دار</li></ul><a class="btn btn-primary btn-block" href="#login">انتخاب پلن حرفه‌ای ${icon('arrow-left','icon-sm')}</a></article>
            <article class="price-card"><h3>سازمانی</h3><div class="price">اختصاصی <small>/ متناسب با تیم</small></div><ul class="price-list"><li>${icon('check','icon-xs')} اعتبار و کاربر سفارشی</li><li>${icon('check','icon-xs')} اتصال به داده‌های داخلی</li><li>${icon('check','icon-xs')} مدیر موفقیت اختصاصی</li></ul><a class="btn btn-ghost btn-block" href="#chat">گفت‌وگو با تیم فروش</a></article>
          </div>
        </section>
      </main>
      <footer class="landing-footer"><span>© ۱۴۰۳ نئورا. یک تجربه‌ی نمایشی برای ارائه به کارفرما.</span><div class="footer-links"><a href="#admin">کنترل مدیر</a><a href="#profile">حساب کاربری</a><a href="#pricing">قیمت‌گذاری</a></div></footer>
    </div>`;
    bindLanding();
  }

  function renderLogin() {
    app.innerHTML = `<div class="auth-page">
      <a class="back-home" href="#home">${icon('arrow-left','icon-sm')} بازگشت به نئورا</a>
      <div class="auth-wrap reveal">
        <div class="auth-art"><div>${brand()}<h2>ایده‌های بزرگ،<br><span class="gradient-text">اجرای هوشمند.</span></h2><p>در یک فضای کاری متمرکز، از نخستین سؤال تا گزارش نهایی با هوش مصنوعی هم‌تیمی شوید.</p></div><div class="auth-quote">«نئورا کمک کرد زمان تحلیل هفتگی تیم ما از یک روز به کمتر از یک ساعت برسد.»<strong>سارا نادری · مدیر رشد، آوانگارد</strong></div></div>
        <form class="auth-form" id="auth-form">
          ${brand()}
          <h1 id="auth-title">ورود به فضای کاری</h1><p class="lead" id="auth-lead">با حساب نئورا، تصمیم‌های بعدی کسب‌وکارتان را سریع‌تر بسازید.</p>
          <div class="auth-field"><label for="auth-email">ایمیل کاری</label><div class="input-wrap">${icon('message-circle','icon-sm')}<input class="input" id="auth-email" type="email" placeholder="you@company.com"></div></div>
          <div class="auth-field"><label for="auth-password">رمز عبور</label><div class="input-wrap">${icon('lock','icon-sm')}<input class="input" id="auth-password" type="password" placeholder="حداقل ۸ کاراکتر"></div></div>
          <div class="auth-options"><label class="check-label"><input type="checkbox" checked> مرا به خاطر بسپار</label><a href="#" id="forgot-password">رمز عبور را فراموش کرده‌اید؟</a></div>
          <button class="btn btn-primary btn-block" type="submit" id="auth-submit">ورود به داشبورد ${icon('arrow-left','icon-sm')}</button>
          <p class="auth-switch"><span id="auth-switch-copy">حساب ندارید؟</span> <a href="#" id="toggle-auth">ساخت حساب رایگان</a></p>
        </form>
      </div>
    </div>`;
    bindLogin();
  }

  function sidebar(route) {
    const link = (key, label, iconName, badge = '') => `<a class="sidebar-link ${route === key || (route === 'dashboard' && key === 'dashboard') ? 'active' : ''}" href="#${key}">${icon(iconName)}<span>${label}</span>${badge ? `<span class="nav-badge">${badge}</span>` : ''}</a>`;
    return `<aside class="sidebar" id="sidebar">
      <div class="sidebar-top">${brand()}<button class="sidebar-close" id="sidebar-close">${icon('x')}</button></div>
      <div class="sidebar-label">مرکز فرماندهی</div>
      <nav class="sidebar-nav">${link('dashboard','نمای کلی','home')}</nav>
      <div class="sidebar-label">هوش و دانش</div>
      <nav class="sidebar-nav">${link('consultant','مشاوره کسب‌وکار','briefcase')} ${link('regulations','قوانین و بخش‌نامه‌ها','file-text','۱۲')} ${link('training','آموزش‌های کاربردی','play-circle')}</nav>
      <div class="sidebar-label">استودیو خلاقیت</div>
      <nav class="sidebar-nav">${link('design','طراحی گرافیکی','palette')} ${link('media','تولید تصویر و ویدیو','image')}</nav>
      <div class="sidebar-label">ارتباط و رشد</div>
      <nav class="sidebar-nav">${link('chat','گفت‌وگو با نوا','message-circle')} ${link('messaging','ارسال پیام','send')} ${link('ads','مرکز تبلیغات','megaphone')}</nav>
      <div class="sidebar-label">حساب و سیستم</div>
      <nav class="sidebar-nav">${link('profile','پروفایل کاربر','user')} ${link('pricing','پلن‌ها و قیمت‌گذاری','credit-card')} ${link('admin','کنترل مدیر','settings')}</nav>
      <div class="sidebar-bottom"><div class="quota-mini"><div class="quota-top"><span>اعتبار این ماه</span><strong>۱٬۸۵۰ / ۲٬۵۰۰</strong></div><div class="progress"><i style="width:74%"></i></div><div class="tiny muted" style="margin-top:8px">۶۵۰ اعتبار تا تمدید بعدی</div></div><a class="sidebar-user" href="#profile"><span class="avatar">آر</span><span class="user-text"><strong>آرمان رضایی</strong><span>پلن حرفه‌ای</span></span>${icon('chevron-left','icon-sm')}</a></div>
    </aside>`;
  }

  function topbar(route) {
    const meta = routeMeta[route] || routeMeta.dashboard;
    return `<header class="topbar"><button class="mobile-menu" id="mobile-menu" aria-label="باز کردن منوی کناری">${icon('menu')}</button><span class="topbar-title">${meta.title}</span><div class="topbar-search"><input class="input" id="global-search" placeholder="جست‌وجو در نئورا ..."><span>${icon('search','icon-sm')}</span></div><div class="topbar-spacer"></div><button class="topbar-action" id="help-button" title="راهنما">${icon('help-circle','icon-sm')}</button><button class="topbar-action" id="notification-button" title="اعلان‌ها">${icon('bell','icon-sm')}<i class="notification-dot"></i></button><a class="topbar-user" href="#profile"><span class="avatar sm">آر</span><span class="user-text"><strong>آرمان رضایی</strong><span>مدیر رشد</span></span>${icon('chevron-down','icon-xs')}</a></header>`;
  }

  function renderDashboard(route) {
    const validRoute = routeMeta[route] ? route : 'dashboard';
    app.innerHTML = `<div class="dashboard-shell">${sidebar(validRoute)}<section class="main-shell">${topbar(validRoute)}<main class="content" id="page-content">${pageContent(validRoute)}</main></section></div>`;
    bindDashboard(validRoute);
  }

  function pageHeader(kicker, title, desc, actions = '') {
    return `<div class="page-head reveal"><div><div class="breadcrumb"><span>نئورا</span>${icon('chevron-left','icon-xs')}<span>${kicker}</span></div><h1>${title}</h1><p>${desc}</p></div>${actions ? `<div class="page-head-actions">${actions}</div>` : ''}</div>`;
  }

  function pageContent(route) {
    switch (route) {
      case 'consultant': return consultantPage();
      case 'regulations': return regulationsPage();
      case 'training': return trainingPage();
      case 'design': return designPage();
      case 'media': return mediaPage();
      case 'chat': return chatPage();
      case 'messaging': return messagingPage();
      case 'ads': return adsPage();
      case 'profile': return profilePage();
      case 'pricing': return pricingPage();
      case 'admin': return adminPage();
      default: return dashboardHome();
    }
  }

  function dashboardHome() {
    return `${pageHeader('مرکز فرماندهی','سلام آرمان، آماده‌ی یک حرکت هوشمند هستید؟','آخرین وضعیت فضای کاری شما برای چهارشنبه ۲۳ آبان ۱۴۰۳', `<button class="btn btn-primary btn-sm" data-route="consultant">شروع مشاوره ${icon('arrow-left','icon-sm')}</button>`)}
      <div class="dashboard-banner reveal reveal-delay-1"><div><span class="tag purple">پیشنهاد نئورا برای شما</span><h2>صفحه‌ی فرود محصولتان آماده‌ی یک جهش است.</h2><p>بر اساس رفتار کاربران، سه فرصت سریع برای افزایش تبدیل پیدا کرده‌ایم. گزارش تحلیل را ببینید و برنامه‌ی اقدام را بسازید.</p><div style="margin-top:16px"><button class="btn btn-ghost btn-sm" data-route="consultant">دیدن تحلیل پیشنهادی ${icon('arrow-left','icon-sm')}</button></div></div><div class="banner-spark">${icon('sparkles','icon-lg')}</div></div>
      <div class="stats-grid"><article class="glass-card stat-card reveal reveal-delay-1"><div class="stat-top"><span>اعتبار مصرف‌شده</span><span class="stat-icon">${icon('zap','icon-sm')}</span></div><div class="stat-value">۱٬۸۵۰</div><div class="stat-bottom"><span class="delta">+۱۲٪</span><span>نسبت به ماه قبل</span></div></article><article class="glass-card stat-card reveal reveal-delay-2"><div class="stat-top"><span>جلسات هوشمند</span><span class="stat-icon">${icon('message-circle','icon-sm')}</span></div><div class="stat-value">۲۴۸</div><div class="stat-bottom"><span class="delta">+۱۸٫۶٪</span><span>در ۳۰ روز اخیر</span></div></article><article class="glass-card stat-card reveal reveal-delay-3"><div class="stat-top"><span>محتوای تولیدشده</span><span class="stat-icon">${icon('image','icon-sm')}</span></div><div class="stat-value">۶۸</div><div class="stat-bottom"><span class="delta">+۹ فایل</span><span>این هفته</span></div></article><article class="glass-card stat-card reveal"><div class="stat-top"><span>امتیاز رشد</span><span class="stat-icon">${icon('trending-up','icon-sm')}</span></div><div class="stat-value">۸٫۷<span style="font-size:12px;color:var(--muted)">/۱۰</span></div><div class="stat-bottom"><span class="delta">عالی</span><span>براساس ۱۲ شاخص</span></div></article></div>
      <div class="dashboard-grid"><article class="glass-card chart-card reveal"><div class="card-head"><div><h2>فعالیت فضای کاری</h2><p>مصرف اعتبار و استفاده از ماژول‌ها</p></div><div class="toolbar-group"><div class="chart-legend"><span><i class="legend-dot"></i>اعتبار</span><span><i class="legend-dot cyan"></i>جلسه</span></div><select class="select small"><option>۳۰ روز اخیر</option><option>۷ روز اخیر</option></select></div></div><div class="card-body"><div class="fake-chart">${[46,63,38,74,51,83,68,94,61,77,49,71,86,58].map((h,i)=>`<div class="chart-bar-group"><i class="chart-bar" style="height:${h}%;animation-delay:${i*35}ms"></i><i class="chart-bar cyan" style="height:${Math.max(16,h-22)}%;animation-delay:${i*35+80}ms"></i></div>`).join('')}</div><div class="chart-labels"><span>۱ آبان</span><span>۵ آبان</span><span>۱۰ آبان</span><span>۱۵ آبان</span><span>۲۰ آبان</span><span>۲۳ آبان</span></div></div></article><article class="glass-card reveal reveal-delay-1"><div class="card-head"><div><h2>فعالیت‌های اخیر</h2><p>آخرین اتفاق‌ها در حساب شما</p></div><button class="btn btn-ghost btn-sm" data-route="profile">همه</button></div><div class="card-body" style="padding-top:8px"><div class="activity-list"><div class="activity-item"><span class="activity-icon">${icon('sparkles','icon-sm')}</span><span class="activity-text"><strong>گزارش تحلیل کمپین ساخته شد</strong><span>مرکز تبلیغات</span></span><time>۱۲ دقیقه</time></div><div class="activity-item"><span class="activity-icon" style="color:var(--cyan);background:rgba(70,217,255,.09)">${icon('image','icon-sm')}</span><span class="activity-text"><strong>۴ تصویر برای کمپین پاییز</strong><span>استودیوی خلاقیت</span></span><time>۱ ساعت</time></div><div class="activity-item"><span class="activity-icon" style="color:var(--green);background:rgba(80,221,167,.09)">${icon('file-text','icon-sm')}</span><span class="activity-text"><strong>قانون مالیات بر ارزش افزوده</strong><span>کتابخانه دانش</span></span><time>دیروز</time></div><div class="activity-item"><span class="activity-icon" style="color:var(--pink);background:rgba(231,125,255,.09)">${icon('message-circle','icon-sm')}</span><span class="activity-text"><strong>گفت‌وگو با نوا به‌روزرسانی شد</strong><span>دستیار هوشمند</span></span><time>دیروز</time></div></div></div></article></div>
      <section class="glass-card reveal" style="margin-top:17px"><div class="card-head"><div><h2>میانبرهای هوشمند</h2><p>با یک کلیک وارد جریان کاری موردنظرتان شوید</p></div></div><div class="card-body"><div class="quick-grid"><a class="quick-module" href="#consultant"><span class="module-icon"><span>${icon('briefcase','icon-sm')}</span></span><strong>تحلیل یک مسئله</strong><span>مشاوره‌ی گام‌به‌گام ${icon('chevron-left','icon-xs')}</span></a><a class="quick-module" href="#media"><span class="module-icon cyan"><span>${icon('sparkles','icon-sm')}</span></span><strong>ساخت محتوای کمپین</strong><span>تصویر یا ویدیو ${icon('chevron-left','icon-xs')}</span></a><a class="quick-module" href="#regulations"><span class="module-icon green"><span>${icon('file-text','icon-sm')}</span></span><strong>پرسش از دانشنامه</strong><span>قوانین و بخش‌نامه‌ها ${icon('chevron-left','icon-xs')}</span></a><a class="quick-module" href="#chat"><span class="module-icon pink"><span>${icon('message-circle','icon-sm')}</span></span><strong>شروع گفت‌وگو</strong><span>با نوا هم‌فکری کنید ${icon('chevron-left','icon-xs')}</span></a></div></div></section>`;
  }

  function consultantPage() {
    const step = state.consultantStep;
    const result = state.consultantResult;
    const data = state.consultantData;
    const progress = result === 'done' ? 100 : Math.round((step / 3) * 100);
    const headerActions = result === 'done'
      ? `<button class="btn btn-ghost btn-sm" id="consult-export">${icon('download','icon-sm')} خروجی گزارش</button><button class="btn btn-primary btn-sm" id="consult-reset">مشاوره جدید ${icon('plus','icon-sm')}</button>`
      : `<button class="btn btn-ghost btn-sm" id="consult-save">${icon('download','icon-sm')} ${state.consultantDraftSaved ? 'پیش‌نویس ذخیره شد' : 'ذخیره پیش‌نویس'}</button><button class="btn btn-ghost btn-sm" id="consult-reset">شروع مجدد</button>`;

    const stepTitles = [
      { title: 'تعریف مسئله', caption: 'چالش اصلی' },
      { title: 'زمینه و هدف', caption: 'اطلاعات کسب‌وکار' },
      { title: 'خروجی پیشنهادی', caption: 'فرمت گزارش' }
    ];
    const stepper = `<div class="consult-stepper" aria-label="مراحل مشاوره">${stepTitles.map((item, i) => {
      const number = i + 1;
      const done = result === 'done' || number < step;
      const active = result !== 'done' && number === step;
      return `<button type="button" class="consult-step ${active ? 'active' : ''} ${done ? 'done' : ''}" data-consult-step="${number}"><span class="consult-step-number">${done ? icon('check','icon-xs') : fa(number)}</span><span class="consult-step-copy"><strong>${item.title}</strong><small>${item.caption}</small></span>${i < stepTitles.length - 1 ? `<i class="consult-step-line ${number < step || result === 'done' ? 'done' : ''}"></i>` : ''}</button>`;
    }).join('')}</div>`;

    let body = '';
    if (result === 'loading') {
      body = `<section class="glass-card consultant-loading reveal"><div class="consult-loading-orb">${icon('sparkles','icon-lg')}</div><span class="tag purple">نوا در حال تحلیل است</span><h2>نقشه‌ی اقدام شما در حال آماده‌شدن است...</h2><p>پاسخ‌های شما به چند بینش کاربردی تبدیل می‌شوند. این فرایند در نسخه‌ی واقعی با داده‌های اختصاصی کسب‌وکار تکمیل خواهد شد.</p><div class="consult-loading-track"><i></i></div><div class="consult-loading-steps"><span class="active">ساخت نمایه مسئله</span><span>اولویت‌بندی اقدام‌ها</span><span>تدوین گزارش مدیر</span></div></section>`;
    } else if (result === 'done') {
      body = consultantResultCard(data);
    } else {
      body = `<section class="glass-card consultant-form-card reveal"><div class="card-head"><div><span class="tag purple">مرحله ${fa(step)} از ${fa(3)}</span><h2>${step === 1 ? 'مسئله‌ی کسب‌وکارتان را تعریف کنید' : step === 2 ? 'زمینه را کمی دقیق‌تر کنیم' : 'گزارش را مطابق نیازتان بسازید'}</h2><p>${step === 1 ? 'با یک جمله شروع کنید؛ نوا در ادامه آن را ساختاردهی می‌کند.' : step === 2 ? 'هرچه زمینه دقیق‌تر باشد، پیشنهادها اجرایی‌تر می‌شوند.' : 'نوع خروجی و لحن مناسب جلسه‌ی بعدی را انتخاب کنید.'}</p></div><div class="consult-step-percent"><strong>${fa(progress)}٪</strong><span>تکمیل مسیر</span></div></div><div class="card-body"><form id="consult-form">${consultantFormStep(step)}<div class="consult-form-footer"><span class="muted tiny">اطلاعات این دمو فقط در مرورگر شما نگه‌داری می‌شود.</span><div class="form-actions" style="margin-top:0">${step > 1 ? `<button type="button" class="btn btn-ghost btn-sm" id="consult-prev">${icon('arrow-right','icon-sm')} مرحله قبل</button>` : ''}<button type="submit" class="btn btn-primary btn-sm">${step === 3 ? 'ساخت گزارش هوشمند' : 'ادامه به مرحله بعد'} ${icon('arrow-left','icon-sm')}</button></div></div></form></div></section>`;
    }

    const side = `<aside class="consultant-aside"><section class="glass-card consultant-summary-card reveal reveal-delay-1"><div class="consult-aside-head"><div><span class="tag ${state.consultantDraftSaved ? 'green' : 'purple'}">${state.consultantDraftSaved ? 'پیش‌نویس ذخیره شده' : 'راهنمای مسیر'}</span><h3>از مسئله‌ی مبهم تا تصمیم روشن.</h3></div><span class="consult-mini-orb">${icon('sparkles','icon-sm')}</span></div><div class="consult-overall-progress"><div><span>پیشرفت مشاوره</span><strong>${fa(progress)}٪</strong></div><div class="progress"><i style="width:${progress}%"></i></div></div><div class="consult-data-list"><div><span>حوزه</span><strong>${escapeHtml(data.area || 'هنوز انتخاب نشده')}</strong></div><div><span>هدف</span><strong>${escapeHtml(data.goal || 'در مرحله‌ی تعریف')}</strong></div><div><span>خروجی</span><strong>${escapeHtml(data.output)}</strong></div></div></section><section class="glass-card consultant-tip-card reveal reveal-delay-2"><span class="tag cyan">پیشنهاد هوشمند</span><h3>${step === 1 ? 'با مسئله شروع کنید، نه با راه‌حل.' : step === 2 ? 'هدف خوب باید قابل اندازه‌گیری باشد.' : 'گزارش را برای مخاطب نهایی تنظیم کنید.'}</h3><p>${step === 1 ? 'به جای نوشتن «فروش کم است»، یک نشانه و اثر آن را بگویید؛ مثلاً «نرخ تبدیل صفحه‌ی قیمت‌گذاری پایین مانده است».' : step === 2 ? 'اگر عدد دقیق ندارید، یک جهت و بازه‌ی زمانی تقریبی انتخاب کنید تا پیشنهادها قابل سنجش شوند.' : 'برای جلسه‌ی مدیریتی، لحن خلاصه و برای تیم اجرا، لحن عملیاتی معمولاً نتیجه‌ی بهتری دارد.'}</p><button class="btn btn-ghost btn-sm btn-block" id="consult-example">دیدن نمونه‌ی آماده ${icon('arrow-left','icon-sm')}</button></section><div class="consult-security-note">${icon('shield','icon-sm')} <span>خروجی این صفحه ساختگی است و برای ارائه‌ی تجربه‌ی محصول طراحی شده.</span></div></aside>`;
    return `${pageHeader('هوش و دانش','مشاوره کسب‌وکار','یک مسیر هدایت‌شده برای تبدیل چالش‌های روزمره به برنامه‌ی قابل اجرا', headerActions)}<div class="consult-progress-shell reveal"><div class="consult-progress-top"><span>مسیر مشاوره‌ی هوشمند</span><span>${result === 'done' ? 'گزارش آماده است' : `مرحله ${fa(step)} از ${fa(3)}`}</span></div><div class="progress"><i style="width:${progress}%"></i></div></div><div class="consultant-workspace">${stepper}<div class="consultant-main">${body}</div>${side}</div>`;
  }

  function consultantFormStep(step) {
    const d = state.consultantData;
    const choice = (name, value, title, caption, selected, field) => `<label class="choice-card"><input type="radio" name="${name}" value="${escapeHtml(value)}" data-consult-field="${field}" ${selected ? 'checked' : ''}><span><strong>${title}</strong><small>${caption}</small></span></label>`;
    if (step === 1) return `<div class="consult-form-intro"><span class="form-intro-icon">${icon('briefcase','icon-sm')}</span><div><strong>چالش اصلی را در یک جمله بنویسید</strong><p>لازم نیست رسمی یا کامل باشد؛ نوا سؤال شما را در خروجی نهایی ساختاردهی می‌کند.</p></div></div><div class="field"><label for="consult-problem">مسئله‌ای که می‌خواهید حل کنید</label><textarea class="textarea consult-textarea" id="consult-problem" maxlength="240" data-consult-field="problem" data-counter="240" placeholder="مثلاً: نرخ تبدیل صفحه‌ی فرود محصول جدیدمان پایین است و نمی‌دانیم کدام پیام را تست کنیم...">${escapeHtml(d.problem)}</textarea><div class="field-footer"><span>پیشنهاد: مسئله، اثر فعلی و چیزی که می‌خواهید تغییر کند.</span><strong id="consult-problem-count">${fa(d.problem.length)} / ${fa(240)}</strong></div></div><div class="field"><label>این چالش بیشتر در کدام حوزه است؟</label><div class="choice-grid">${choice('consult-area','بازاریابی و فروش','بازاریابی و فروش','جذب مشتری، کمپین و تبدیل',d.area === 'بازاریابی و فروش','area')}${choice('consult-area','محصول و تجربه','محصول و تجربه','ارزش پیشنهادی و مسیر کاربر',d.area === 'محصول و تجربه','area')}${choice('consult-area','منابع انسانی','منابع انسانی','تیم، نقش‌ها و بهره‌وری',d.area === 'منابع انسانی','area')}${choice('consult-area','عملیات و مالی','عملیات و مالی','فرایند، هزینه و مقیاس‌پذیری',d.area === 'عملیات و مالی','area')}</div></div><div class="field"><label>فوریت تصمیم</label><div class="chip-select">${['همین هفته','در ۳۰ روز آینده','در فصل آینده'].map(item => `<label><input type="radio" name="consult-urgency" value="${item}" data-consult-field="urgency" ${d.urgency === item ? 'checked' : ''}><span>${item}</span></label>`).join('')}</div></div>`;
    if (step === 2) return `<div class="consult-form-intro"><span class="form-intro-icon cyan">${icon('trending-up','icon-sm')}</span><div><strong>زمینه‌ی تصمیم را مشخص کنید</strong><p>این اطلاعات به نوا کمک می‌کند پیشنهادهای متناسب با اندازه و مرحله‌ی کسب‌وکار بسازد.</p></div></div><div class="field-row"><div class="field"><label for="consult-team">اندازه‌ی تیم</label><select class="select" id="consult-team" data-consult-field="team">${['۱ تا ۱۰ نفر','۱۱ تا ۵۰ نفر','۵۱ تا ۲۰۰ نفر','بیش از ۲۰۰ نفر'].map(item => `<option ${d.team === item ? 'selected' : ''}>${item}</option>`).join('')}</select></div><div class="field"><label for="consult-stage">مرحله‌ی کسب‌وکار</label><select class="select" id="consult-stage" data-consult-field="stage">${['اعتبارسنجی','در حال رشد','مقیاس‌پذیری','بازطراحی'].map(item => `<option ${d.stage === item ? 'selected' : ''}>${item}</option>`).join('')}</select></div></div><div class="field"><label for="consult-goal">هدف قابل اندازه‌گیری شما در ${escapeHtml(d.timeline)} آینده چیست؟</label><input class="input" id="consult-goal" maxlength="120" data-consult-field="goal" value="${escapeHtml(d.goal)}" placeholder="مثلاً: افزایش ۳۰ درصدی ثبت‌نام دمو یا کاهش ۱۵٪ هزینه جذب"><div class="field-hint">یک عدد، یک جهت یا یک خروجی مشخص بنویسید.</div></div><div class="field"><label>بازه‌ی زمانی رسیدن به هدف</label><div class="choice-grid compact">${choice('consult-timeline','۳۰ روز','۳۰ روز','برای یک حرکت سریع',d.timeline === '۳۰ روز','timeline')}${choice('consult-timeline','۹۰ روز','۹۰ روز','برای برنامه‌ی استاندارد',d.timeline === '۹۰ روز','timeline')}${choice('consult-timeline','۶ ماه','۶ ماه','برای تغییر ساختاری',d.timeline === '۶ ماه','timeline')}</div></div><div class="field"><label for="consult-constraint">محدودیت یا نکته‌ای که باید بدانیم <span class="muted">(اختیاری)</span></label><textarea class="textarea" id="consult-constraint" maxlength="180" data-consult-field="constraint" placeholder="بودجه، زمان، تیم یا وابستگی مهم...">${escapeHtml(d.constraint)}</textarea></div>`;
    return `<div class="consult-form-intro"><span class="form-intro-icon green">${icon('file-text','icon-sm')}</span><div><strong>نوع خروجی را برای جلسه‌ی بعدی انتخاب کنید</strong><p>محتوا بر اساس پاسخ‌های قبلی ساخته می‌شود؛ این انتخاب فقط شکل و عمق گزارش را تعیین می‌کند.</p></div></div><div class="field"><label>خروجی مورد علاقه‌تان</label><div class="choice-grid">${choice('consult-output','نقشه‌ی اقدام ۳۰ روزه','نقشه‌ی اقدام ۳۰ روزه','اولویت‌ها، مالک و زمان‌بندی',d.output === 'نقشه‌ی اقدام ۳۰ روزه','output')}${choice('consult-output','تحلیل فرصت‌های رشد','تحلیل فرصت‌های رشد','فرصت‌ها و اهرم‌های اثرگذار',d.output === 'تحلیل فرصت‌های رشد','output')}${choice('consult-output','ارزیابی ایده','ارزیابی ایده','ریسک، بازار و قدم بعدی',d.output === 'ارزیابی ایده','output')}</div></div><div class="field"><label>لحن گزارش</label><div class="choice-grid compact">${choice('consult-tone','مدیریتی و خلاصه','مدیریتی و خلاصه','مناسب ارائه به مدیران',d.tone === 'مدیریتی و خلاصه','tone')}${choice('consult-tone','تحلیلی و عمیق','تحلیلی و عمیق','همراه با جزئیات و فرضیه‌ها',d.tone === 'تحلیلی و عمیق','tone')}${choice('consult-tone','عملیاتی و مرحله‌ای','عملیاتی و مرحله‌ای','مناسب تیم اجرا',d.tone === 'عملیاتی و مرحله‌ای','tone')}</div></div><div class="field"><label>سطح جزئیات</label><div class="segmented consult-detail-segment"><button type="button" class="${d.detail === 'سریع' ? 'active' : ''}" data-consult-detail="سریع">سریع · ۱ صفحه</button><button type="button" class="${d.detail === 'استاندارد' ? 'active' : ''}" data-consult-detail="استاندارد">استاندارد · ۳ صفحه</button><button type="button" class="${d.detail === 'کامل' ? 'active' : ''}" data-consult-detail="کامل">کامل · ۶ صفحه</button></div></div><div class="consult-output-preview"><div class="preview-file-icon">${icon('file-text','icon-sm')}</div><div><strong>گزارش نهایی نئورا</strong><span>جمع‌بندی مسئله · شاخص‌های موفقیت · برنامه‌ی اقدام · ریسک‌ها</span></div><span class="tag green">قابل ارائه</span></div>`;
  }

  function consultantResultCard(data) {
    const tab = state.consultantResultTab;
    const actions = [
      ['بازنویسی پیام اصلی صفحه‌ی فرود', 'تیم رشد', 'هفته اول', 'impact'],
      ['ساخت دو نسخه‌ی تست A/B و تعریف رویدادها', 'تیم محصول', 'هفته دوم', 'test'],
      ['تولید محتوای اثباتی و مطالعه‌ی موردی', 'تیم محتوا', 'هفته سوم', 'content'],
      ['تحلیل نتایج و تخصیص بودجه به برنده', 'مدیر رشد', 'هفته چهارم', 'review']
    ];
    const completed = state.consultantCompletedActions;
    let panel = '';
    if (tab === 'plan') {
      panel = `<div class="result-plan-list">${actions.map((action, i) => `<div class="result-action-row"><button type="button" class="action-check ${completed.includes(i) ? 'done' : ''}" data-action-check="${i}">${completed.includes(i) ? icon('check','icon-xs') : fa(i + 1)}</button><div class="result-action-copy"><strong>${action[0]}</strong><span>${action[1]} · ${action[2]}</span></div><span class="action-priority ${i === 0 ? 'high' : i === 3 ? 'low' : ''}">${i === 0 ? 'اولویت بالا' : i === 3 ? 'مرور' : 'در برنامه'}</span></div>`).join('')}</div>`;
    } else if (tab === 'risks') {
      panel = `<div class="risk-grid"><div class="risk-card"><span class="risk-level high">بالا</span><strong>پیام محصول هنوز یک تمایز واضح ندارد</strong><p>قبل از افزایش بودجه، حداقل دو نسخه‌ی ارزش پیشنهادی را با مشتریان فعلی بررسی کنید.</p></div><div class="risk-card"><span class="risk-level medium">متوسط</span><strong>رویدادهای اندازه‌گیری ناقص‌اند</strong><p>بدون تعریف رویداد، اثر واقعی کمپین و تست A/B قابل قضاوت نیست.</p></div><div class="risk-card"><span class="risk-level low">پایین</span><strong>ظرفیت تیم محتوا محدود است</strong><p>یک قالب تکرارپذیر بسازید تا تولید محتوا به یک نفر وابسته نماند.</p></div></div>`;
    } else {
      panel = `<div class="result-summary-grid"><div class="result-summary-copy"><div class="detail-box"><label>جمع‌بندی هوشمند</label><strong>برای حوزه‌ی ${escapeHtml(data.area)}، بیشترین فرصت کوتاه‌مدت در شفاف‌سازی پیشنهاد ارزش و تبدیل آن به تست‌های کوچک است.</strong><p>${escapeHtml(data.problem || 'مسئله‌ی تعریف‌شده در فرم مشاوره')} با هدف <b>${escapeHtml(data.goal || 'بهبود شاخص کلیدی رشد')}</b> در بازه‌ی ${escapeHtml(data.timeline)} پیگیری می‌شود.</p></div><div class="result-tags"><span class="tag purple">${escapeHtml(data.output)}</span><span class="tag green">اعتماد مدل ۹۱٪</span><span class="tag yellow">داده‌ی نمایشی</span></div></div><div class="result-score-card"><div class="result-score-ring"><strong>۸٫۷</strong><span>امتیاز آمادگی</span></div><div class="score-bars"><div><span>اثر بالقوه</span><i><b style="width:82%"></b></i></div><div><span>سرعت اجرا</span><i><b style="width:76%"></b></i></div><div><span>قابلیت سنجش</span><i><b style="width:91%"></b></i></div></div></div></div>`;
    }
    return `<section class="glass-card consultant-result-card reveal"><div class="result-head"><div><span class="tag green">تحلیل کامل شد · ${fa(new Date().getHours())}:${fa(String(new Date().getMinutes()).padStart(2,'0'))}</span><h2>نقشه‌ی رشد ${escapeHtml(data.timeline || '۳۰ روزه')} شما</h2><p>خروجی ساختگی براساس پاسخ‌های فرم مشاوره و الگوی تصمیم‌گیری نئورا</p></div><div class="result-head-actions"><button class="btn btn-ghost btn-sm" id="consult-result-chat">ادامه در چت ${icon('message-circle','icon-sm')}</button></div></div><div class="result-metrics"><div><span>اثر تخمینی</span><strong>+۲۸٪</strong><small>نسبت به وضعیت فعلی</small></div><div><span>زمان تا اولین تست</span><strong>۷ روز</strong><small>با منابع موجود تیم</small></div><div><span>اقدام‌های پیشنهادی</span><strong>${fa(actions.length)}</strong><small>${fa(completed.length)} مورد تکمیل شده</small></div><div><span>سطح اطمینان</span><strong>۹۱٪</strong><small>براساس زمینه‌ی ورودی</small></div></div><div class="result-tabs" role="tablist"><button class="${tab === 'summary' ? 'active' : ''}" data-consult-result-tab="summary">خلاصه‌ی مدیریتی</button><button class="${tab === 'plan' ? 'active' : ''}" data-consult-result-tab="plan">نقشه‌ی اقدام</button><button class="${tab === 'risks' ? 'active' : ''}" data-consult-result-tab="risks">ریسک‌ها و فرضیه‌ها</button></div><div class="result-panel">${panel}</div><div class="result-footer"><span>${icon('shield','icon-xs')} خروجی نمونه برای ارائه به کارفرما</span><div><button class="btn btn-ghost btn-sm" id="consult-export-bottom">${icon('download','icon-sm')} دانلود گزارش متنی</button><button class="btn btn-primary btn-sm" id="consult-result-reset">ساخت تحلیل جدید</button></div></div></section>`;
  }

  function regulationsPage() {
    const articles = [
      { id: 'tax', icon: 'file-text', tag: 'مالیاتی', tagClass: 'purple', title: 'راهنمای ساده‌ی مالیات بر ارزش افزوده برای کسب‌وکارها', desc: 'خلاصه‌ای اجرایی از تکالیف، مهلت‌ها و نکته‌های مهم ثبت و ارسال اظهارنامه.', time: '۸ دقیقه مطالعه', updated: 'به‌روزرسانی ۲۳ آبان' },
      { id: 'labor', icon: 'briefcase', tag: 'منابع انسانی', tagClass: 'green', title: 'نکات کلیدی قرارداد کار در سال جدید', desc: 'مواردی که هر مدیر برای تنظیم یک قرارداد شفاف و کم‌ریسک باید بداند.', time: '۶ دقیقه مطالعه', updated: 'به‌روزرسانی ۱۸ آبان' },
      { id: 'privacy', icon: 'shield', tag: 'فناوری', tagClass: 'yellow', title: 'چک‌لیست حفاظت از داده‌های مشتریان', desc: 'یک چک‌لیست کاربردی برای جمع‌آوری، نگهداری و استفاده‌ی مسئولانه از داده‌ها.', time: '۱۰ دقیقه مطالعه', updated: 'به‌روزرسانی ۱۲ آبان' },
      { id: 'ecommerce', icon: 'credit-card', tag: 'کسب‌وکار آنلاین', tagClass: 'purple', title: 'الزامات فروش و تبلیغات در فضای دیجیتال', desc: 'مروری سریع بر الزامات درج اطلاعات، بازگشت کالا و ارتباطات تبلیغاتی.', time: '۷ دقیقه مطالعه', updated: 'به‌روزرسانی ۷ آبان' },
      { id: 'insurance', icon: 'user', tag: 'بیمه', tagClass: 'green', title: 'راهنمای بیمه‌ی نیروهای دورکار و پروژه‌ای', desc: 'پاسخ به پرسش‌های رایج مدیران تیم‌های ترکیبی و قراردادهای پروژه‌ای.', time: '۵ دقیقه مطالعه', updated: 'به‌روزرسانی ۲ آبان' },
      { id: 'ai', icon: 'cpu', tag: 'هوش مصنوعی', tagClass: 'yellow', title: 'سیاست داخلی استفاده از ابزارهای هوش مصنوعی', desc: 'پیشنهاد یک چارچوب ساده برای استفاده‌ی امن و سازنده‌ی تیم از AI.', time: '۹ دقیقه مطالعه', updated: 'به‌روزرسانی ۳۰ مهر' }
    ];
    return `${pageHeader('هوش و دانش','قوانین و بخش‌نامه‌ها','چکیده‌ی قابل فهم اسناد مهم، برای تصمیم‌های سریع‌تر', `<button class="btn btn-ghost btn-sm" id="reg-suggest">پیشنهاد موضوع ${icon('plus','icon-sm')}</button>`)}<div class="toolbar reveal"><div class="search-field"><input class="input" id="article-search" placeholder="جست‌وجو در دانشنامه..."><span>${icon('search','icon-sm')}</span></div><div class="toolbar-group" id="article-filters"><button class="filter-chip active" data-category="all">همه</button><button class="filter-chip" data-category="مالیاتی">مالیاتی</button><button class="filter-chip" data-category="منابع انسانی">منابع انسانی</button><button class="filter-chip" data-category="فناوری">فناوری</button><button class="filter-chip" data-category="کسب‌وکار آنلاین">کسب‌وکار آنلاین</button></div></div><div class="content-grid-3" id="article-grid">${articles.map((article,i) => `<article class="glass-card article-card reveal reveal-delay-${(i%3)+1}" data-category="${article.tag}" data-search="${article.title} ${article.desc}"><div class="article-top"><span class="article-icon">${icon(article.icon,'icon-sm')}</span><span class="tag ${article.tagClass}">${article.tag}</span></div><h3>${article.title}</h3><p>${article.desc}</p><div class="article-meta"><span>${article.time} · ${article.updated}</span><button class="btn-link" data-article="${article.id}">مشاهده خلاصه ${icon('chevron-left','icon-xs')}</button></div></article>`).join('')}</div>`;
  }

  function trainingPage() {
    const courses = [
      { title: 'از داده تا تصمیم مدیریتی', desc: 'با چند شاخص ساده، نبض کسب‌وکار را هر هفته بسنجید.', level: 'مقدماتی', progress: 78, image: 'assets/images/ai-office-1.webp' },
      { title: 'ساخت کمپین محتوایی با AI', desc: 'فرآیند تولید ایده تا انتشار را با نوا سریع‌تر کنید.', level: 'کاربردی', progress: 42, image: 'assets/images/data-wave.webp' },
      { title: 'پرامپت‌نویسی برای تیم‌های حرفه‌ای', desc: 'از سؤال‌های معمولی به دستورهای دقیق و قابل تکرار برسید.', level: 'متوسط', progress: 16, image: 'assets/images/network-flow.webp' },
      { title: 'اصول تحلیل قیف فروش', desc: 'نقاط ریزش را پیدا کنید و برای هر مرحله یک تست بسازید.', level: 'مقدماتی', progress: 100, image: 'assets/images/ai-office-2.webp' },
      { title: 'مدیریت خلاقیت در تیم کوچک', desc: 'چطور با منابع محدود خروجی کمپین را چند برابر کنیم؟', level: 'کاربردی', progress: 0, image: 'assets/images/ai-neural-network.webp' },
      { title: 'داشبورد KPI در ۴۵ دقیقه', desc: 'یک داشبورد کاربردی برای جلسه‌ی هفتگی خود بسازید.', level: 'متوسط', progress: 63, image: 'assets/images/data-wave.webp' }
    ];
    return `${pageHeader('هوش و دانش','آموزش‌های کاربردی','درس‌های کوتاه و عملی برای تیم‌هایی که دوست دارند جلوتر باشند', `<button class="btn btn-primary btn-sm" data-route="chat">پیشنهاد مسیر یادگیری ${icon('sparkles','icon-sm')}</button>`)}<div class="toolbar reveal"><div class="toolbar-group" id="course-filters"><button class="filter-chip active" data-course-filter="all">همه دوره‌ها</button><button class="filter-chip" data-course-filter="در حال یادگیری">در حال یادگیری</button><button class="filter-chip" data-course-filter="شروع نشده">شروع نشده</button><button class="filter-chip" data-course-filter="تکمیل شده">تکمیل شده</button></div><span class="muted tiny">۲ ساعت و ۴۵ دقیقه یادگیری این ماه</span></div><div class="content-grid-3" id="course-grid">${courses.map((course,i) => { const status = course.progress === 0 ? 'شروع نشده' : course.progress === 100 ? 'تکمیل شده' : 'در حال یادگیری'; return `<article class="glass-card course-card reveal reveal-delay-${(i%3)+1}" data-course-status="${status}"><div class="course-thumb"><img src="${course.image}" alt="${course.title}"><span class="course-level tag purple">${course.level}</span><button class="play-button" data-course="${course.title}" aria-label="پخش دوره">${icon('play-circle','icon-lg')}</button></div><div class="course-body"><h3>${course.title}</h3><p>${course.desc}</p><div class="course-progress"><span>${status}</span><strong>${fa(course.progress)}٪</strong></div><div class="progress"><i style="width:${course.progress}%"></i></div></div></article>`; }).join('')}</div>`;
  }

  function designPage() {
    const templates = [
      { title: 'پوستر رویداد آینده‌ساز', type: 'پوستر · مینیمال', image: 'assets/images/ai-neural-network.webp', prompt: 'پوستر فارسی برای رویداد نوآوری سازمانی، تایپوگرافی مدرن، ترکیب بنفش عمیق و آبی نئونی، فضای خالی برای تاریخ و لوگو، نور حجمی، premium editorial design' },
      { title: 'کاور گزارش سالانه', type: 'گزارش · رسمی', image: 'assets/images/data-wave.webp', prompt: 'جلد گزارش سالانه یک شرکت فناوری، خطوط داده‌ی انتزاعی، گرادیان بنفش و فیروزه‌ای، ساختار شبکه‌ای تمیز، حس اعتماد و رشد، بدون متن خوانا' },
      { title: 'کمپین محصول جدید', type: 'کمپین · جسور', image: 'assets/images/ai-office-2.webp', prompt: 'تصویر تبلیغاتی برای لانچ محصول SaaS، تیم خلاق در محیط کاری مدرن، نور بنفش و آبی، فضای منفی برای تیتر، realistic editorial photography' },
      { title: 'اینفوگرافیک KPI', type: 'اینفوگرافیک · داده‌محور', image: 'assets/images/network-flow.webp', prompt: 'اینفوگرافیک داشبوردی با گره‌های داده، مسیرهای رشد و کارت‌های KPI، زبان بصری آینده‌نگر، neon blue and purple, clean business visualization' },
      { title: 'استوری معرفی خدمت', type: 'شبکه اجتماعی · عمودی', image: 'assets/images/ai-office-1.webp', prompt: 'قالب استوری عمودی برای معرفی سرویس هوش مصنوعی کسب‌وکار، انسان و نورهای هولوگرافیک، لوکس، جای خالی برای CTA فارسی' },
      { title: 'بنر تخفیف هوشمند', type: 'بنر · فروش', image: 'assets/images/ai-neural-network.webp', prompt: 'بنر کمپین تخفیف محصول دیجیتال، مرکز نورانی در شبکه عصبی، رنگ‌های بنفش، صورتی و آبی، حس فوریت کنترل‌شده، بدون متن' }
    ];
    return `${pageHeader('استودیو خلاقیت','طراحی گرافیکی','قالب‌های آماده‌ی قابل شخصی‌سازی برای هر نقطه‌ی تماس برند', `<button class="btn btn-primary btn-sm" data-route="media">ساخت طرح جدید ${icon('sparkles','icon-sm')}</button>`)}<div class="toolbar reveal"><div class="toolbar-group"><button class="filter-chip active">همه قالب‌ها</button><button class="filter-chip">پوستر</button><button class="filter-chip">شبکه اجتماعی</button><button class="filter-chip">گزارش و ارائه</button></div><span class="muted tiny">پرامپت هر طرح را ببینید و با برند خودتان بازسازی کنید</span></div><div class="content-grid-3">${templates.map((item,i)=>`<article class="glass-card design-card reveal reveal-delay-${(i%3)+1}" data-design-card><div class="design-thumb"><img src="${item.image}" alt="${item.title}"><div class="design-overlay"><strong>${item.title}</strong><button class="prompt-toggle" data-prompt-toggle>مشاهده پرامپت</button></div></div><div class="design-info"><span>${item.type}</span><span class="format">AI template · ${fa(98-i*3)}٪ تطبیق</span></div><div class="prompt-panel"><button class="prompt-close" data-prompt-close>${icon('x','icon-sm')}</button><strong>پرامپت مخفی این طرح</strong><p>${item.prompt}</p><button class="btn btn-primary btn-sm" style="margin-top:18px" data-copy-prompt>کپی پرامپت ${icon('check','icon-xs')}</button></div></article>`).join('')}</div>`;
  }

  function mediaPage() {
    const activeImage = state.mediaMode === 'image';
    return `${pageHeader('استودیو خلاقیت','تولید تصویر و ویدیو','ایده را بنویسید، سبک را انتخاب کنید و خروجی را در چند ثانیه ببینید', `<span class="tag purple">${icon('zap','icon-xs')} ۶۵۰ اعتبار باقی‌مانده</span>`)}<div class="studio-layout"><section class="glass-card studio-panel reveal"><div class="studio-tabs"><button class="studio-tab ${activeImage ? 'active' : ''}" data-media-mode="image">${icon('image','icon-xs')} تولید تصویر</button><button class="studio-tab ${!activeImage ? 'active' : ''}" data-media-mode="video">${icon('play-circle','icon-xs')} تولید ویدیو</button></div><form class="studio-form" id="media-form"><div class="field"><label for="media-prompt">ایده‌ی خود را توصیف کنید</label><textarea class="textarea" id="media-prompt" placeholder="مثلاً: یک داشبورد آینده‌نگر برای مدیر رشد، نورپردازی بنفش و آبی، حس لوکس و مینیمال..."></textarea><div class="field-hint">پرامپت فارسی شما به موتور خلاقیت ساختگی نئورا ارسال می‌شود.</div></div><div class="field-row"><div class="field"><label>نسبت تصویر</label><div class="chip-select"><label><input type="radio" name="ratio" checked><span>۱:۱</span></label><label><input type="radio" name="ratio"><span>۱۶:۹</span></label><label><input type="radio" name="ratio"><span>۹:۱۶</span></label></div></div><div class="field"><label>سبک خروجی</label><select class="select"><option>سینمایی و لوکس</option><option>واقع‌گرایانه</option><option>مینیمال تکنولوژی</option><option>ایلوستریشن سه‌بعدی</option></select></div></div><div class="field"><label>شدت خلاقیت</label><div class="range-line"><input type="range" min="0" max="100" value="76" id="creativity-range"><span class="range-value" id="creativity-value">۷۶٪</span></div></div><div class="form-actions"><span class="muted tiny">هزینه‌ی تقریبی: ${activeImage ? '۴۰' : '۱۲۰'} اعتبار</span><button class="btn btn-primary btn-sm" type="submit">${activeImage ? 'ساخت ۴ تصویر' : 'ساخت ویدیوی ۱۲ ثانیه‌ای'} ${icon('sparkles','icon-sm')}</button></div></form><div class="studio-results" id="media-results">${state.mediaResults.map((item,i)=>`<div class="result-tile reveal reveal-delay-${(i%3)+1}"><img src="${item.image}" alt="${item.title}"><div class="result-label"><span>${item.title}</span><span>${icon(activeImage ? 'download' : 'play-circle','icon-xs')}</span></div></div>`).join('')}</div></section><aside class="admin-side"><div class="glass-card studio-side-card reveal reveal-delay-1"><h3>اعتبار خلاقیت</h3><p>مصرف تصویر و ویدیو در چرخه‌ی جاری</p><div class="credit-box"><div class="credit-ring"><strong>۷۴٪</strong></div><div><strong>۱٬۸۵۰ اعتبار</strong><span>از ۲٬۵۰۰ اعتبار ماهانه</span><div class="progress" style="width:130px;margin-top:10px"><i style="width:74%"></i></div></div></div><div class="prompt-history"><div class="prompt-history-item"><strong>یک فضای کاری روشن با هولوگرام داده</strong><span>۴ تصویر · ۲ ساعت پیش</span></div><div class="prompt-history-item"><strong>کاور کمپین پاییز با رنگ‌های نئونی</strong><span>۴ تصویر · دیروز</span></div><div class="prompt-history-item"><strong>ویدیوی کوتاه معرفی محصول</strong><span>۱ ویدیو · ۲ روز پیش</span></div></div></div><div class="glass-card studio-side-card reveal reveal-delay-2"><span class="tag green">نکته‌ی پرامپت</span><h3 style="margin-top:13px">خروجی دقیق‌تر می‌خواهید؟</h3><p>برای نتیجه‌ی بهتر، سوژه، نور، سبک، رنگ و نسبت تصویر را در یک جمله مشخص کنید.</p><button class="btn btn-ghost btn-sm btn-block" data-route="design">دیدن قالب‌های آماده ${icon('arrow-left','icon-sm')}</button></div></aside></div>`;
  }

  function chatPage() {
    return `${pageHeader('ارتباط و رشد','گفت‌وگو با نوا','یک دستیار زنده برای ایده‌پردازی، تحلیل و اجرای قدم بعدی', `<span class="tag green"><span class="status-dot" style="margin:0 3px 0 0"></span> آنلاین و آماده</span>`)}<div class="glass-card chat-layout reveal"><section class="chat-main"><div class="chat-header"><span class="avatar">ن</span><div><strong>نوا · دستیار هوشمند</strong><span>پاسخ‌گویی معمولاً کمتر از ۱۰ ثانیه</span></div><div class="chat-header-actions"><button class="topbar-action" id="clear-chat" title="گفت‌وگوی جدید">${icon('plus','icon-sm')}</button><button class="topbar-action" id="chat-more">${icon('more-horizontal','icon-sm')}</button></div></div><div class="chat-messages" id="chat-messages"><div class="date-separator">امروز، ۲۳ آبان</div>${state.chatMessages.map(message => `<div class="message-row ${message.from === 'user' ? 'user' : ''}"><span class="avatar sm ${message.from === 'user' ? 'pink' : ''}">${message.from === 'user' ? 'آر' : 'ن'}</span><div class="message-bubble">${escapeHtml(message.text)}</div><span class="message-time">${message.time}</span></div>`).join('')}</div><form class="chat-composer" id="chat-form"><button class="composer-icon" type="button" id="attach-chat">${icon('plus','icon-sm')}</button><input class="input" id="chat-input" placeholder="پیام خود را برای نوا بنویسید..." autocomplete="off"><button class="chat-send" type="submit" aria-label="ارسال پیام">${icon('send','icon-sm')}</button></form></section><aside class="chat-context"><h3>زمینه‌ی فعال</h3><div class="context-item"><label>پروژه</label><strong>رشد محصول نئورا</strong></div><div class="context-item"><label>داده‌های متصل</label><strong>۳ منبع فعال</strong><div class="context-tag-list"><span class="tag">CRM</span><span class="tag">کمپین پاییز</span><span class="tag">KPI</span></div></div><div class="context-item"><label>حافظه‌ی این گفت‌وگو</label><strong>فعال · ۱۲ نکته</strong></div><div class="context-item"><label>پیشنهاد سریع</label><button class="btn btn-ghost btn-sm btn-block" id="quick-chat">تحلیل قیف فروش ${icon('arrow-left','icon-sm')}</button></div></aside></div>`;
  }

  function messagingPage() {
    const isSms = state.messageType === 'sms';
    const audience = messageAudienceData[state.messageAudience] || messageAudienceData.active;
    const draft = state.messageDraft || { title: '', body: '' };
    const messageBody = draft.body || '';
    const messageTitle = draft.title || '';
    const filteredMessages = state.sentMessages.filter(message => {
      const filterMatch = state.messageHistoryFilter === 'all' || message.status === state.messageHistoryFilter;
      const search = state.messageHistorySearch.trim().toLowerCase();
      const searchMatch = !search || `${message.title} ${message.audience} ${message.type}`.toLowerCase().includes(search);
      return filterMatch && searchMatch;
    });
    const audienceCards = Object.entries(messageAudienceData).map(([key, item]) => `<button type="button" class="audience-card ${state.messageAudience === key ? 'active' : ''}" data-message-audience="${key}"><span class="audience-icon ${item.color}">${icon(item.icon,'icon-sm')}</span><span class="audience-copy"><strong>${item.label}</strong><small>${item.detail}</small></span><span class="audience-count">${item.count}<small>نفر</small></span></button>`).join('');
    const messageRows = filteredMessages.map(message => `<tr data-history-row><td><div class=\"message-title-cell\"><span class=\"message-type-dot ${message.type === 'پیامک' ? 'sms' : 'push'}\"></span><span><strong>${escapeHtml(message.title)}</strong><small>${escapeHtml(message.body || 'متن پیام ذخیره‌شده')}</small></span></div></td><td>${escapeHtml(message.audience)}</td><td><span class=\"tag\">${escapeHtml(message.type)}</span></td><td><span class=\"status ${message.status}\">${escapeHtml(message.statusText)}</span></td><td>${escapeHtml(message.date)}</td><td><div class=\"row-actions\"><button type=\"button\" class=\"row-action\" title=\"استفاده‌ی مجدد\" data-message-duplicate=\"${escapeHtml(message.id || '')}\">${icon('arrow-up-left','icon-xs')}</button><button type=\"button\" class=\"row-action danger\" title=\"حذف\" data-message-delete=\"${escapeHtml(message.id || '')}\">${icon('x','icon-xs')}</button></div></td></tr>`).join('');
    const emptyHistoryRow = `<tr data-history-empty style=\"display:${filteredMessages.length ? 'none' : 'table-row'}\"><td colspan=\"6\"><div class=\"empty-history\"><span>${icon('search','icon-sm')}</span><strong>پیامی با این فیلتر پیدا نشد</strong><small>فیلتر یا عبارت جست‌وجو را تغییر دهید.</small></div></td></tr>`;
    const rows = messageRows + emptyHistoryRow;
    return `${pageHeader('ارتباط و رشد','ارسال پیام','پیامک و نوتیفیکیشن‌های مهم را به‌موقع و هدفمند ارسال کنید', `<button class="btn btn-ghost btn-sm" id="message-test">${icon('send','icon-sm')} ارسال تست</button><button class="btn btn-ghost btn-sm" id="message-export">${icon('download','icon-sm')} خروجی CSV</button>`)}<div class="message-stats-grid"><div class="glass-card message-stat-card reveal"><span class="message-stat-icon purple">${icon('send','icon-sm')}</span><div><small>پیام ارسال‌شده این ماه</small><strong>۲٬۳۰۰</strong><span class="text-green">↑ ۱۸٪ نسبت به ماه قبل</span></div></div><div class="glass-card message-stat-card reveal reveal-delay-1"><span class="message-stat-icon cyan">${icon('user','icon-sm')}</span><div><small>مخاطب قابل دسترس</small><strong>۳٬۸۴۰</strong><span>۴ سگمنت فعال</span></div></div><div class="glass-card message-stat-card reveal reveal-delay-2"><span class="message-stat-icon green">${icon('check','icon-sm')}</span><div><small>نرخ تحویل</small><strong>۹۸٫۲٪</strong><span class="text-green">عملکرد عالی</span></div></div><div class="glass-card message-stat-card reveal reveal-delay-3"><span class="message-stat-icon yellow">${icon('clock','icon-sm')}</span><div><small>پیام زمان‌بندی‌شده</small><strong>۴</strong><span>برای ۷ روز آینده</span></div></div></div><div class="message-layout message-compose-layout"><section class="glass-card compose-card reveal"><div class="compose-heading"><div><span class="tag purple">ساخت کمپین ارتباطی</span><h3>پیام جدید بسازید</h3><p>مخاطب را انتخاب کنید، پیام را شخصی‌سازی کنید و پیش‌نمایش زنده را ببینید.</p></div><span class="compose-credit">${icon('zap','icon-xs')} ۲۴۰ اعتبار</span></div><div class="segmented message-channel-tabs"><button class="${isSms ? 'active' : ''}" data-message-type="sms">${icon('message-circle','icon-xs')} پیامک</button><button class="${!isSms ? 'active' : ''}" data-message-type="push">${icon('bell','icon-xs')} نوتیفیکیشن</button></div><div class="field"><div class="field-label-row"><label>مخاطبان پیام</label><span class="muted tiny">${audience.count} نفر انتخاب شده</span></div><div class="audience-grid">${audienceCards}</div></div><form id="message-form"><div class="field"><label for="message-title">عنوان پیام <span class="muted">(اختیاری)</span></label><input class="input" id="message-title" name="message-title" maxlength="70" value="${escapeHtml(messageTitle)}" placeholder="مثلاً: گزارش جدید شما آماده است"><div class="field-footer"><span>عنوان کوتاه و واضح نرخ بازشدن را بیشتر می‌کند.</span><strong id="message-title-count">${fa(messageTitle.length)} / ${fa(70)}</strong></div></div><div class="field"><div class="field-label-row"><label for="message-body">متن ${isSms ? 'پیامک' : 'نوتیفیکیشن'}</label><span class="message-counter" id="message-counter">${fa(messageBody.length)} / ${fa(240)}</span></div><textarea class="textarea message-textarea" id="message-body" name="message-body" maxlength="240" placeholder="متن کوتاه، روشن و دعوت‌کننده‌ی خود را بنویسید...">${escapeHtml(messageBody)}</textarea><div class="variable-row"><span>افزودن متغیر:</span><button type="button" class="variable-chip" data-insert-variable="{{نام}}">{{نام}}</button><button type="button" class="variable-chip" data-insert-variable="{{لینک}}">{{لینک}}</button><span class="field-hint">متغیرها هنگام ارسال با داده‌ی مخاطب جایگزین می‌شوند.</span></div></div><div class="field"><label>زمان ارسال</label><div class="schedule-options"><button type="button" class="schedule-option ${state.messageSchedule === 'now' ? 'active' : ''}" data-message-schedule="now"><span>${icon('zap','icon-sm')}</span><strong>همین حالا</strong><small>ارسال فوری نمایشی</small></button><button type="button" class="schedule-option ${state.messageSchedule === 'scheduled' ? 'active' : ''}" data-message-schedule="scheduled"><span>${icon('clock','icon-sm')}</span><strong>زمان‌بندی</strong><small>انتخاب تاریخ و ساعت</small></button></div>${state.messageSchedule === 'scheduled' ? `<div class="schedule-fields"><div class="field"><label>تاریخ</label><input class="input" id="message-date" type="date" value="2024-11-23"></div><div class="field"><label>ساعت</label><input class="input" id="message-time" type="time" value="18:30"></div></div>` : ''}</div><div class="compose-submit-row"><div><span class="muted tiny">سگمنت انتخاب‌شده: ${audience.label}</span><strong>${audience.count} نفر · ${isSms ? 'پیامک' : 'نوتیفیکیشن'}</strong></div><button class="btn btn-primary" type="submit">${state.messageSchedule === 'now' ? 'ارسال نمایشی' : 'زمان‌بندی پیام'} ${icon(state.messageSchedule === 'now' ? 'send' : 'clock','icon-sm')}</button></div></form></section><aside class="message-preview-column"><section class="glass-card message-preview-card reveal reveal-delay-1"><div class="card-head"><div><h2>پیش‌نمایش زنده</h2><p>نمایش تقریبی برای مخاطب</p></div><span class="tag ${isSms ? 'purple' : 'cyan'}">${isSms ? 'SMS' : 'PUSH'}</span></div><div class="phone-preview ${!isSms ? 'push-preview' : ''}"><div class="phone-notch"></div><div class="phone-status"><span>۹:۴۱</span><span>${icon('database','icon-xs')} ▪︎ ▪︎</span></div><div class="phone-app-bar"><span class="avatar sm">ن</span><strong>نئورا</strong><span>${icon('more-horizontal','icon-xs')}</span></div><div class="phone-message"><div class="phone-message-head"><strong id="preview-title">${escapeHtml(messageTitle || (isSms ? 'پیام جدید نئورا' : 'اعلان جدید'))}</strong><small>همین حالا</small></div><p id="preview-body">${escapeHtml((messageBody || 'متن پیام شما در اینجا نمایش داده می‌شود...').replaceAll('{{نام}}','آرمان').replaceAll('{{لینک}}','neura.ai'))}</p><span class="phone-message-link">${isSms ? 'مشاهده پیام' : 'باز کردن داشبورد'} ${icon('arrow-left','icon-xs')}</span></div><div class="phone-home-indicator"></div></div><div class="preview-footnote">${icon('sparkles','icon-xs')} پیش‌نمایش با هر تغییر شما به‌روزرسانی می‌شود.</div></section><section class="glass-card delivery-card reveal reveal-delay-2"><div class="card-head"><div><h2>برآورد ارسال</h2><p>براساس سگمنت انتخابی</p></div><span class="tag green">آماده</span></div><div class="delivery-list"><div><span>مخاطب قابل تحویل</span><strong>${audience.count} نفر</strong></div><div><span>زمان تقریبی تکمیل</span><strong>${isSms ? 'کمتر از ۲ دقیقه' : 'کمتر از ۳۰ ثانیه'}</strong></div><div><span>هزینه‌ی این پیام</span><strong>${isSms ? '۱۲۰' : '۴۰'} اعتبار</strong></div></div><div class="delivery-meter"><div><span>امتیاز کیفیت پیام</span><strong>۸۶٪</strong></div><div class="progress"><i style="width:86%"></i></div><small>عنوان کوتاه‌تر و CTA مشخص‌تر، امتیاز را بهتر می‌کند.</small></div></section></aside></div><section class="glass-card message-history-card reveal"><div class="card-head message-history-head"><div><h2>تاریخچه‌ی ارسال</h2><p>پیام‌های ساخته‌شده در فضای کاری و وضعیت تحویل آن‌ها</p></div><span class="tag green">تحویل موفق ۹۸٫۲٪</span></div><div class="history-toolbar"><div class="search-field message-search"><input class="input" id="message-history-search" value="${escapeHtml(state.messageHistorySearch)}" placeholder="جست‌وجوی عنوان، مخاطب یا کانال..."><span>${icon('search','icon-sm')}</span></div><div class="toolbar-group message-history-filters"><button class="filter-chip ${state.messageHistoryFilter === 'all' ? 'active' : ''}" data-message-filter="all">همه <small>${fa(state.sentMessages.length)}</small></button><button class="filter-chip ${state.messageHistoryFilter === 'success' ? 'active' : ''}" data-message-filter="success">ارسال‌شده</button><button class="filter-chip ${state.messageHistoryFilter === 'pending' ? 'active' : ''}" data-message-filter="pending">در صف</button></div></div><div class="table-scroll"><table class="history-table enhanced-history-table"><thead><tr><th>پیام</th><th>مخاطب</th><th>کانال</th><th>وضعیت</th><th>زمان</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
  }

  function adsPage() {
    return `${pageHeader('ارتباط و رشد','مرکز تبلیغات','کمپین‌های شما اینجا از ایده تا بهینه‌سازی حرکت می‌کنند', `<button class="btn btn-primary btn-sm" id="new-campaign">ساخت کمپین جدید ${icon('plus','icon-sm')}</button>`)}<div class="metric-grid"><article class="glass-card metric reveal"><label>هزینه‌ی این ماه</label><strong>۴۸٫۶<span style="font-size:11px">M</span></strong><span class="text-green">↑ ۱۴٪ بهتر از ماه قبل</span></article><article class="glass-card metric reveal reveal-delay-1"><label>نمایش‌ها</label><strong>۸٫۲<span style="font-size:11px">M</span></strong><span class="text-green">↑ ۲۲٫۵٪ رشد</span></article><article class="glass-card metric reveal reveal-delay-2"><label>نرخ کلیک</label><strong>۴٫۸<span style="font-size:11px">٪</span></strong><span class="text-green">↑ ۰٫۷٪ بهبود</span></article><article class="glass-card metric reveal reveal-delay-3"><label>بازگشت هزینه</label><strong>۳٫۶<span style="font-size:11px">x</span></strong><span class="text-green">عملکرد عالی</span></article></div><div class="dashboard-grid"><article class="glass-card ads-chart reveal"><div class="card-head"><div><h2>عملکرد کمپین‌ها</h2><p>هزینه در برابر درآمد نسبت‌داده‌شده</p></div><select class="select small"><option>۶ ماه اخیر</option><option>۳۰ روز اخیر</option></select></div><div class="card-body"><div class="fake-chart" style="height:235px">${[35,48,42,64,58,76,63,88,73,92,80,97].map((h,i)=>`<div class="chart-bar-group"><i class="chart-bar" style="height:${h}%;animation-delay:${i*45}ms"></i><i class="chart-bar cyan" style="height:${Math.max(18,h-18)}%;animation-delay:${i*45+90}ms"></i></div>`).join('')}</div><div class="chart-labels"><span>خرداد</span><span>تیر</span><span>مرداد</span><span>شهریور</span><span>مهر</span><span>آبان</span></div></div></article><article class="glass-card reveal reveal-delay-1"><div class="card-head"><div><h2>کمپین‌های فعال</h2><p>مرتب‌شده براساس بازدهی</p></div><button class="btn btn-ghost btn-sm">همه</button></div><div class="card-body" style="padding-top:3px"><div class="campaign-row"><i class="campaign-color"></i><div class="campaign-info"><strong>لانچ نسخه ۲ نئورا</strong><span>شبکه اجتماعی · فعال</span></div><div class="campaign-result"><strong>۴٫۸x</strong><span>+۲۸٪</span></div></div><div class="campaign-row"><i class="campaign-color"></i><div class="campaign-info"><strong>وبینار مدیران رشد</strong><span>جست‌وجو · فعال</span></div><div class="campaign-result"><strong>۳٫۹x</strong><span>+۱۷٪</span></div></div><div class="campaign-row"><i class="campaign-color"></i><div class="campaign-info"><strong>پیشنهاد ویژه پاییز</strong><span>ریتارگتینگ · فعال</span></div><div class="campaign-result"><strong>۳٫۶x</strong><span>+۱۲٪</span></div></div><div class="campaign-row"><i class="campaign-color"></i><div class="campaign-info"><strong>محتوای همیشه‌سبز</strong><span>همکاری · در حال تست</span></div><div class="campaign-result"><strong>۲٫۸x</strong><span>+۵٪</span></div></div></div></article></div>`;
  }

  function profilePage() {
    return `${pageHeader('حساب و سیستم','پروفایل کاربر','اطلاعات حساب، مصرف اعتبار و دسترسی‌های فعال شما', `<button class="btn btn-primary btn-sm" id="edit-profile">ویرایش پروفایل ${icon('settings','icon-sm')}</button>`)}<div class="profile-layout"><section class="glass-card profile-card reveal"><div class="profile-cover"><span class="tag purple">مدیر رشد · تیم آوانگارد</span><p style="margin:11px 0 0;color:#d0d3e9;font-size:10px">ساختن فردای بهتر، با تصمیم‌های کوچک و پیوسته.</p><span class="profile-avatar-large">آر</span></div><div class="profile-info-row"><div><h2>آرمان رضایی</h2><p>arman@avanguard.co · عضو از مهر ۱۴۰۲</p></div><span class="tag green">حساب تاییدشده</span></div><div class="profile-fields"><div class="detail-box"><label>شماره تماس</label><strong>۰۹۱۲ *** ۸۴۲۱</strong></div><div class="detail-box"><label>نقش سازمانی</label><strong>مدیر رشد و بازاریابی</strong></div><div class="detail-box"><label>منطقه زمانی</label><strong>تهران · GMT+۳:۳۰</strong></div><div class="detail-box"><label>آخرین ورود</label><strong>امروز، ۰۹:۱۲ از Chrome</strong></div></div><div style="margin-top:24px;padding-top:19px;border-top:1px solid var(--line)"><div class="card-head" style="padding:0;min-height:auto;border:0;margin-bottom:9px"><div><h2>تاریخچه‌ی گفت‌وگو</h2><p>چند موضوعی که اخیراً با نوا پیگیری کرده‌اید</p></div><a class="btn btn-ghost btn-sm" href="#chat">گفت‌وگوی جدید</a></div><div class="activity-list"><div class="activity-item"><span class="activity-icon">${icon('message-circle','icon-sm')}</span><span class="activity-text"><strong>برنامه‌ی رشد صفحه‌ی فرود</strong><span>پنج‌شنبه · ۲۴ پیام</span></span><span class="tag purple">تکمیل‌شده</span></div><div class="activity-item"><span class="activity-icon" style="color:var(--cyan);background:rgba(70,217,255,.08)">${icon('trending-up','icon-sm')}</span><span class="activity-text"><strong>تحلیل افت نرخ بازگشت</strong><span>سه‌شنبه · ۱۸ پیام</span></span><span class="tag">در حال بررسی</span></div><div class="activity-item"><span class="activity-icon" style="color:var(--green);background:rgba(80,221,167,.08)">${icon('sparkles','icon-sm')}</span><span class="activity-text"><strong>ایده‌های کمپین پاییز</strong><span>۲۸ مهر · ۳۲ پیام</span></span><span class="tag green">تکمیل‌شده</span></div></div></div></section><aside class="admin-side"><div class="glass-card usage-card reveal reveal-delay-1"><div class="card-head" style="padding:0 0 17px;min-height:auto"><div><h2>وضعیت اشتراک</h2><p>پلن حرفه‌ای · تمدید ۲۳ آذر ۱۴۰۳</p></div><span class="tag purple">فعال</span></div><div class="usage-ring-wrap"><div class="usage-ring"><strong>۷۴٪</strong><small>مصرف</small></div><div class="usage-legend"><div><i></i>هوش متنی <strong style="color:#ebeaff;margin-right:auto">۱٬۰۴۰</strong></div><div><i class="cyan"></i>خلاقیت <strong style="color:#ebeaff;margin-right:auto">۶۱۰</strong></div><div><i class="gray"></i>باقی‌مانده <strong style="color:#ebeaff;margin-right:auto">۶۵۰</strong></div></div></div><div class="progress" style="height:7px"><i style="width:74%"></i></div><a class="btn btn-ghost btn-sm btn-block" href="#pricing" style="margin-top:16px">افزایش ظرفیت</a></div><div class="glass-card usage-card reveal reveal-delay-2"><div class="card-head" style="padding:0 0 6px;min-height:auto"><div><h2>اکانت‌های متصل</h2><p>منابع داده‌ی فعال در نئورا</p></div><button class="btn btn-ghost btn-sm" id="add-account">افزودن ${icon('plus','icon-xs')}</button></div><div class="account-list"><div class="account-item"><span class="avatar sm" style="background:#1f8bf0">in</span><span class="account-label"><strong>وب‌سایت آوانگارد</strong><span>Google Analytics · همگام ۵ دقیقه پیش</span></span><button class="toggle on" data-account-toggle><i></i></button></div><div class="account-item"><span class="avatar sm" style="background:#45c58a">CRM</span><span class="account-label"><strong>داده‌ی فروش</strong><span>CSV داخلی · همگام امروز</span></span><button class="toggle on" data-account-toggle><i></i></button></div><div class="account-item"><span class="avatar sm" style="background:#ef735f">ads</span><span class="account-label"><strong>تبلیغات پاییز</strong><span>داده‌ی کمپین · همگام دیروز</span></span><button class="toggle" data-account-toggle><i></i></button></div></div></div></aside></div>`;
  }

  function pricingPage() {
    const yearly = state.billing === 'yearly';
    const discount = state.discountApplied || yearly;
    const prices = yearly ? ['۰','۳۹۰','تماس'] : ['۰','۴۹۰','تماس'];
    return `${pageHeader('حساب و سیستم','پلن‌ها و قیمت‌گذاری','شفاف، منعطف و متناسب با مرحله‌ی رشد کسب‌وکار شما', `<div class="pricing-switch"><button class="${!yearly ? 'active' : ''}" data-billing="monthly">ماهانه</button><button class="${yearly ? 'active' : ''}" data-billing="yearly">سالانه <span class="discount-pill">۲ ماه رایگان</span></button></div>`)}<div class="pricing-grid"><article class="glass-card pricing-card reveal"><h3>شروع</h3><p class="desc">برای آشنایی با تجربه‌ی نئورا و تست ایده‌ها</p><div class="big-price">${prices[0]} <small>رایگان / همیشه</small></div><ul class="price-feature-list"><li>${icon('check','icon-xs')} ۱۰۰ اعتبار ماهانه</li><li>${icon('check','icon-xs')} دستیار نوا با حافظه محدود</li><li>${icon('check','icon-xs')} ۳ قالب گرافیکی</li><li>${icon('check','icon-xs')} کتابخانه‌ی پایه قوانین</li></ul><button class="btn btn-ghost btn-block" data-plan="شروع">شروع رایگان</button></article><article class="glass-card pricing-card recommended reveal reveal-delay-1"><h3>حرفه‌ای</h3><p class="desc">برای تیم‌هایی که با سرعت بیشتری رشد می‌کنند</p><div class="big-price">${prices[1]} <small>هزار تومان / ماه</small>${discount ? `<span class="old-price">۵۹۰</span>` : ''}</div><ul class="price-feature-list"><li>${icon('check','icon-xs')} ۲٬۵۰۰ اعتبار ماهانه</li><li>${icon('check','icon-xs')} همه‌ی ماژول‌های هوش و خلاقیت</li><li>${icon('check','icon-xs')} خروجی PDF و گزارش مدیریتی</li><li>${icon('check','icon-xs')} پشتیبانی اولویت‌دار تیم</li></ul><button class="btn btn-primary btn-block" data-plan="حرفه‌ای">انتخاب پلن حرفه‌ای ${icon('arrow-left','icon-sm')}</button></article><article class="glass-card pricing-card reveal reveal-delay-2"><h3>سازمانی</h3><p class="desc">برای تیم‌های بزرگ و جریان‌های داده‌ی اختصاصی</p><div class="big-price">${prices[2]} <small>متناسب با نیاز</small></div><ul class="price-feature-list"><li>${icon('check','icon-xs')} کاربر و اعتبار سفارشی</li><li>${icon('check','icon-xs')} اتصال به API و داده‌های داخلی</li><li>${icon('check','icon-xs')} کنترل دسترسی و گزارش حسابرسی</li><li>${icon('check','icon-xs')} مدیر موفقیت اختصاصی</li></ul><button class="btn btn-ghost btn-block" data-plan="سازمانی">درخواست جلسه</button></article></div><div class="glass-card coupon-card reveal"><div class="coupon-copy"><span class="feature-icon green">${icon('zap','icon-sm')}</span><div><strong>کد تخفیف دارید؟</strong><span>کد NEURA20 را امتحان کنید؛ فقط در این دموی نمایشی.</span></div></div><form class="coupon-form" id="coupon-form"><input class="input" id="coupon-input" placeholder="کد تخفیف"><button class="btn btn-primary btn-sm" type="submit">اعمال کد</button></form></div><section class="glass-card reveal" style="margin-top:18px;overflow:hidden"><div class="card-head"><div><h2>مقایسه‌ی سریع امکانات</h2><p>برای انتخابی که با مدل کاری شما هماهنگ است</p></div></div><div class="card-body table-scroll"><table class="history-table"><thead><tr><th>امکان</th><th>شروع</th><th>حرفه‌ای</th><th>سازمانی</th></tr></thead><tbody><tr><td>مشاوره‌ی کسب‌وکار</td><td>۳ جلسه</td><td>نامحدود</td><td>نامحدود</td></tr><tr><td>تولید محتوای تصویری</td><td>۱۰ خروجی</td><td>۱۰۰ خروجی</td><td>سفارشی</td></tr><tr><td>کاربر همکار</td><td>۱ نفر</td><td>۵ نفر</td><td>نامحدود</td></tr><tr><td>گزارش مدیریتی</td><td>—</td><td>${icon('check','icon-xs')}</td><td>${icon('check','icon-xs')}</td></tr></tbody></table></div></section>`;
  }

  function adminPage() {
    const moduleInfo = [
      ['consultant','مشاوره کسب‌وکار','فرم چندمرحله‌ای و خروجی نقشه‌ی اقدام','briefcase'],
      ['regulations','قوانین و بخش‌نامه‌ها','دانشنامه‌ی مقالات و جست‌وجوی موضوعی','file-text'],
      ['training','آموزش‌های کاربردی','دوره‌ها، ویدیوها و پیگیری پیشرفت','play-circle'],
      ['design','طراحی گرافیکی','قالب‌های آماده و پرامپت‌های برند','palette'],
      ['media','تولید تصویر و ویدیو','استودیوی تولید محتوای خلاق','image'],
      ['chat','چت‌بات نوا','دستیار گفتگو و حافظه‌ی زمینه‌ای','message-circle'],
      ['messaging','ارسال پیام','پیامک و نوتیفیکیشن به سگمنت‌ها','send'],
      ['ads','مرکز تبلیغات','داشبورد کمپین و تحلیل عملکرد','megaphone']
    ];
    return `${pageHeader('حساب و سیستم','مرکز کنترل مدیر','تجربه‌ی کاربران را از یک نقطه فعال، غیرفعال و مدیریت کنید', `<span class="tag yellow">نمایش دمو · بدون بک‌اند</span>`)}<div class="content-grid-2" style="grid-template-columns:minmax(0,1.2fr) minmax(280px,.8fr);align-items:start"><section class="glass-card reveal"><div class="card-head"><div><h2>ماژول‌های پلتفرم</h2><p>تغییر هر وضعیت در این دمو بلافاصله در رابط کاربری نمایش داده می‌شود.</p></div><span class="tag green"><span class="status-dot" style="margin:0 3px 0 0"></span>سیستم پایدار</span></div><div class="card-body"><div class="admin-list">${moduleInfo.map(([key,title,desc,iconName],i)=>`<div class="module-row"><span class="module-icon ${i%3===1?'cyan':i%3===2?'green':''}">${icon(iconName,'icon-sm')}</span><span class="module-copy"><strong>${title}</strong><span>${desc}</span></span><span class="module-state">${state.modules[key] ? 'فعال' : 'خاموش'}</span><button class="toggle ${state.modules[key] ? 'on' : ''}" data-module-toggle="${key}" aria-label="تغییر وضعیت ${title}"><i></i></button></div>`).join('')}</div></div></section><aside class="admin-side"><div class="glass-card admin-note reveal reveal-delay-1"><span class="tag purple">راهنمای مدیر</span><h3>تجربه را بدون انتشار کد تست کنید.</h3><p>این صفحه برای ارائه‌ی مدل کنترل محصول طراحی شده است. وضعیت‌ها در حافظه‌ی مرورگر همین جلسه شبیه‌سازی می‌شوند و هیچ داده‌ای به سرور ارسال نمی‌شود.</p><div class="audit-list"><div class="audit-item"><i class="audit-bullet"></i><div><strong>آخرین تغییر</strong><span>آرمان رضایی · ۱۲ دقیقه پیش</span></div></div><div class="audit-item"><i class="audit-bullet" style="background:var(--cyan);box-shadow:0 0 9px rgba(70,217,255,.8)"></i><div><strong>نسخه‌ی پنل</strong><span>Neura demo v1.4.0</span></div></div></div></div><div class="glass-card admin-note reveal reveal-delay-2"><h3>دسترسی سریع</h3><div class="toolbar-group" style="margin-top:15px"><button class="btn btn-ghost btn-sm" data-route="dashboard">نمایش داشبورد</button><button class="btn btn-ghost btn-sm" data-route="profile">پروفایل مدیر</button></div></div></aside></div>`;
  }

  function bindLanding() {
    const menu = document.getElementById('landing-menu');
    const links = document.getElementById('landing-nav-links');
    if (menu && links) menu.addEventListener('click', () => links.classList.toggle('open'));
  }

  function bindLogin() {
    const form = document.getElementById('auth-form');
    const toggle = document.getElementById('toggle-auth');
    const title = document.getElementById('auth-title');
    const lead = document.getElementById('auth-lead');
    const submit = document.getElementById('auth-submit');
    const copy = document.getElementById('auth-switch-copy');
    let register = false;
    if (toggle) toggle.addEventListener('click', e => {
      e.preventDefault();
      register = !register;
      title.textContent = register ? 'ساخت فضای کاری جدید' : 'ورود به فضای کاری';
      lead.textContent = register ? 'در کمتر از یک دقیقه، تیم خود را وارد تجربه‌ی هوشمند نئورا کنید.' : 'با حساب نئورا، تصمیم‌های بعدی کسب‌وکارتان را سریع‌تر بسازید.';
      submit.innerHTML = `${register ? 'ساخت حساب و ورود' : 'ورود به داشبورد'} ${icon('arrow-left','icon-sm')}`;
      copy.textContent = register ? 'قبلاً حساب ساخته‌اید؟' : 'حساب ندارید؟';
      toggle.textContent = register ? 'ورود به حساب' : 'ساخت حساب رایگان';
    });
    document.getElementById('forgot-password')?.addEventListener('click', e => { e.preventDefault(); toast('لینک بازیابی نمایشی برای ایمیل شما آماده شد.', 'success'); });
    form?.addEventListener('submit', e => {
      e.preventDefault();
      toast('ورود موفق بود؛ داشبورد شما در حال آماده‌سازی است.', 'success');
      window.setTimeout(() => go('dashboard'), 450);
    });
  }

  function bindDashboard(route) {
    document.querySelectorAll('[data-route]').forEach(el => el.addEventListener('click', () => go(el.dataset.route)));
    const sidebarEl = document.getElementById('sidebar');
    const mobileMenu = document.getElementById('mobile-menu');
    const close = document.getElementById('sidebar-close');
    mobileMenu?.addEventListener('click', () => sidebarEl?.classList.add('open'));
    close?.addEventListener('click', () => sidebarEl?.classList.remove('open'));
    sidebarEl?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => sidebarEl.classList.remove('open')));
    document.getElementById('notification-button')?.addEventListener('click', () => toast('۳ اعلان جدید از فعالیت‌های فضای کاری دارید.'));
    document.getElementById('help-button')?.addEventListener('click', () => openModal('راهنمای سریع نئورا', 'چند نکته برای تجربه‌ی بهتر در این دموی تعاملی', `<div class="detail-box"><strong>هر بخش یک جریان کاری قابل کلیک است</strong><p class="muted" style="font-size:10px;line-height:2;margin:8px 0 0">از منوی سمت راست بین ماژول‌ها حرکت کنید. اطلاعات، آمار و خروجی‌ها ساختگی‌اند اما رفتارهای اصلی مثل فرم، فیلتر، چت و تغییر وضعیت شبیه‌سازی شده‌اند.</p></div><div class="detail-box" style="margin-top:10px"><strong>میانبر پیشنهادی</strong><p class="muted" style="font-size:10px;line-height:2;margin:8px 0 0">برای دیدن مسیر کامل، ابتدا مشاوره کسب‌وکار را اجرا کنید، سپس خروجی را در گفت‌وگوی نوا ادامه دهید.</p></div>`, `<button class="btn btn-primary btn-sm" data-close-modal>متوجه شدم</button>`));
    const globalSearch = document.getElementById('global-search');
    globalSearch?.addEventListener('input', e => {
      const query = e.target.value.trim().toLowerCase();
      const candidates = document.querySelectorAll('[data-search], [data-category], [data-course-status]');
      candidates.forEach(card => {
        const text = (card.dataset.search || card.dataset.category || card.dataset.courseStatus || card.textContent).toLowerCase();
        card.style.display = !query || text.includes(query) ? '' : 'none';
      });
    });
    switch (route) {
      case 'consultant': bindConsultant(); break;
      case 'regulations': bindRegulations(); break;
      case 'training': bindTraining(); break;
      case 'design': bindDesign(); break;
      case 'media': bindMedia(); break;
      case 'chat': bindChat(); break;
      case 'messaging': bindMessaging(); break;
      case 'ads': bindAds(); break;
      case 'profile': bindProfile(); break;
      case 'pricing': bindPricing(); break;
      case 'admin': bindAdmin(); break;
      default: break;
    }
  }

  function bindConsultant() {
    const data = state.consultantData;
    const syncFields = () => {
      document.querySelectorAll('[data-consult-field]').forEach(field => {
        const isRadio = field.type === 'radio';
        if (isRadio && !field.checked) return;
        data[field.dataset.consultField] = field.value;
      });
    };
    const resetConsult = () => {
      Object.assign(data, { problem: '', area: 'بازاریابی و فروش', urgency: 'در ۳۰ روز آینده', team: '۱ تا ۱۰ نفر', stage: 'در حال رشد', goal: '', timeline: '۹۰ روز', constraint: '', output: 'نقشه‌ی اقدام ۳۰ روزه', tone: 'مدیریتی و خلاصه', detail: 'استاندارد' });
      state.consultantStep = 1;
      state.consultantResult = null;
      state.consultantResultTab = 'summary';
      state.consultantDraftSaved = false;
      state.consultantCompletedActions = [];
      render();
    };
    const exportReport = () => {
      const lines = [
        'گزارش مشاوره هوشمند نئورا',
        '--------------------------',
        `حوزه: ${data.area}`,
        `مسئله: ${data.problem || 'تعریف نشده'}`,
        `هدف: ${data.goal || 'بهبود شاخص کلیدی رشد'}`,
        `بازه زمانی: ${data.timeline}`,
        '',
        'جمع‌بندی:',
        'بیشترین فرصت کوتاه‌مدت در شفاف‌سازی پیشنهاد ارزش و تبدیل آن به تست‌های کوچک است.',
        '',
        'برنامه اقدام:',
        '۱. بازنویسی پیام اصلی صفحه فرود — هفته اول',
        '۲. ساخت دو نسخه تست A/B و تعریف رویدادها — هفته دوم',
        '۳. تولید محتوای اثباتی و مطالعه موردی — هفته سوم',
        '۴. تحلیل نتایج و تخصیص بودجه به برنده — هفته چهارم',
        '',
        'این فایل یک خروجی نمایشی برای ارائه محصول است.'
      ];
      downloadText('neura-consulting-report.txt', lines.join('\n'));
      toast('گزارش متنی مشاوره دانلود شد.', 'success');
    };

    document.querySelectorAll('[data-consult-field]').forEach(field => {
      const eventName = field.type === 'radio' ? 'change' : 'input';
      field.addEventListener(eventName, () => {
        if (field.type === 'radio' && !field.checked) return;
        data[field.dataset.consultField] = field.value;
        state.consultantDraftSaved = false;
        if (field.dataset.counter) {
          const counter = document.getElementById('consult-problem-count');
          if (counter) counter.textContent = `${fa(field.value.length)} / ${fa(field.dataset.counter)}`;
        }
        const sideValues = document.querySelectorAll('.consult-data-list strong');
        if (sideValues.length && field.dataset.consultField === 'goal') sideValues[1].textContent = field.value || 'در مرحله‌ی تعریف';
      });
    });
    document.querySelectorAll('[data-consult-field][type="radio"]').forEach(field => field.addEventListener('change', () => { data[field.dataset.consultField] = field.value; state.consultantDraftSaved = false; }));
    document.querySelectorAll('[data-consult-detail]').forEach(button => button.addEventListener('click', () => { data.detail = button.dataset.consultDetail; state.consultantDraftSaved = false; document.querySelectorAll('[data-consult-detail]').forEach(item => item.classList.toggle('active', item === button)); }));
    document.querySelectorAll('[data-consult-step]').forEach(button => button.addEventListener('click', () => {
      syncFields();
      const nextStep = Number(button.dataset.consultStep);
      if (state.consultantResult === 'done') state.consultantResult = null;
      state.consultantStep = nextStep;
      render();
    }));
    document.getElementById('consult-example')?.addEventListener('click', () => {
      data.problem = 'نرخ تبدیل صفحه‌ی فرود محصول جدیدمان پایین است و نمی‌دانیم کدام پیام را تست کنیم.';
      data.area = 'بازاریابی و فروش';
      data.goal = 'افزایش ۳۰ درصدی ثبت‌نام دمو';
      data.timeline = '۹۰ روز';
      state.consultantDraftSaved = false;
      state.consultantStep = 1;
      state.consultantResult = null;
      render();
      toast('نمونه‌ی آماده در فرم قرار گرفت؛ می‌توانید آن را ویرایش کنید.', 'success');
    });
    document.getElementById('consult-save')?.addEventListener('click', () => { syncFields(); state.consultantDraftSaved = true; render(); toast('پیش‌نویس مشاوره در همین جلسه ذخیره شد.', 'success'); });
    document.getElementById('consult-reset')?.addEventListener('click', resetConsult);
    document.getElementById('consult-result-reset')?.addEventListener('click', resetConsult);
    document.getElementById('consult-prev')?.addEventListener('click', () => { syncFields(); state.consultantStep = Math.max(1, state.consultantStep - 1); render(); });
    document.getElementById('consult-export')?.addEventListener('click', exportReport);
    document.getElementById('consult-export-bottom')?.addEventListener('click', exportReport);
    document.querySelectorAll('[data-consult-result-tab]').forEach(button => button.addEventListener('click', () => { state.consultantResultTab = button.dataset.consultResultTab; render(); }));
    document.querySelectorAll('[data-action-check]').forEach(button => button.addEventListener('click', () => { const index = Number(button.dataset.actionCheck); state.consultantCompletedActions = state.consultantCompletedActions.includes(index) ? state.consultantCompletedActions.filter(item => item !== index) : [...state.consultantCompletedActions, index]; render(); }));
    document.getElementById('consult-result-chat')?.addEventListener('click', () => { state.chatMessages.push({ from: 'user', text: `بر اساس تحلیل مشاوره، برای حوزه‌ی ${data.area} یک برنامه‌ی اقدام اجرایی می‌خواهم.`, time: 'اکنون' }); go('chat'); });
    document.getElementById('consult-form')?.addEventListener('submit', e => {
      e.preventDefault();
      syncFields();
      if (state.consultantStep === 1 && !data.problem.trim()) { toast('برای ساخت تحلیل، ابتدا مسئله‌ی اصلی را بنویسید.'); document.getElementById('consult-problem')?.focus(); return; }
      if (state.consultantStep < 3) { state.consultantStep += 1; state.consultantDraftSaved = false; render(); return; }
      state.consultantResult = 'loading';
      state.consultantResultTab = 'summary';
      state.consultantCompletedActions = [];
      render();
      window.setTimeout(() => { if (getRoute() === 'consultant' && state.consultantResult === 'loading') { state.consultantResult = 'done'; render(); toast('گزارش هوشمند شما آماده شد.', 'success'); } }, 1300);
    });
  }

  function bindRegulations() {
    const search = document.getElementById('article-search');
    const cards = [...document.querySelectorAll('#article-grid .article-card')];
    let category = 'all';
    const filter = () => {
      const query = (search?.value || '').toLowerCase().trim();
      cards.forEach(card => { const categoryMatch = category === 'all' || card.dataset.category === category; const textMatch = !query || card.dataset.search.toLowerCase().includes(query); card.style.display = categoryMatch && textMatch ? '' : 'none'; });
    };
    search?.addEventListener('input', filter);
    document.querySelectorAll('#article-filters [data-category]').forEach(button => button.addEventListener('click', () => { category = button.dataset.category; document.querySelectorAll('#article-filters [data-category]').forEach(b => b.classList.toggle('active', b === button)); filter(); }));
    document.querySelectorAll('[data-article]').forEach(button => button.addEventListener('click', () => {
      const article = button.closest('.article-card');
      openModal(article.querySelector('h3').textContent, article.querySelector('.tag').textContent, `<div class="detail-box"><label>خلاصه‌ی اجرایی</label><p class="muted" style="font-size:11px;line-height:2.1;margin:8px 0 0">این خلاصه برای نمایش محصول ساخته شده است: نکته‌های مهم این موضوع را به زبان ساده کنار هم می‌گذارد تا مدیر بتواند در چند دقیقه تصمیم بگیرد، پرسش‌های بعدی را پیدا کند و در صورت نیاز به متن کامل سند ارجاع دهد.</p></div><div class="detail-box" style="margin-top:11px"><label>سه نکته‌ی کلیدی</label><div class="activity-list" style="margin-top:3px"><div class="activity-item"><span class="activity-icon">۱</span><span class="activity-text"><strong>ثبت و مستندسازی منظم</strong><span>ردی از تصمیم‌ها و داده‌های مرتبط نگه دارید.</span></span></div><div class="activity-item"><span class="activity-icon">۲</span><span class="activity-text"><strong>تقویم و مهلت‌ها</strong><span>هیچ اقدام ضروری را به روز آخر موکول نکنید.</span></span></div><div class="activity-item"><span class="activity-icon">۳</span><span class="activity-text"><strong>بازبینی با متخصص</strong><span>برای تصمیم‌های حساس، بررسی تخصصی بگیرید.</span></span></div></div></div>`, `<button class="btn btn-primary btn-sm" data-close-modal>بستن خلاصه</button>`);
    }));
    document.getElementById('reg-suggest')?.addEventListener('click', () => openModal('پیشنهاد موضوع جدید', 'به تیم محتوای نئورا بگویید چه چیزی لازم دارید', `<div class="field"><label>موضوع پیشنهادی</label><input class="input" placeholder="مثلاً: قوانین تبلیغات اینفلوئنسری"></div><div class="field"><label>توضیح کوتاه</label><textarea class="textarea" placeholder="چه پرسشی باید پاسخ داده شود؟"></textarea></div>`, `<button class="btn btn-primary btn-sm" data-suggest-submit>ثبت پیشنهاد</button>`));
    modalRoot.addEventListener('click', e => { if (e.target.closest('[data-suggest-submit]')) { closeModal(); toast('پیشنهاد شما برای تیم محتوا ثبت شد.', 'success'); } }, { once: true });
  }

  function bindTraining() {
    const cards = [...document.querySelectorAll('[data-course-status]')];
    document.querySelectorAll('[data-course-filter]').forEach(button => button.addEventListener('click', () => { document.querySelectorAll('[data-course-filter]').forEach(b => b.classList.toggle('active', b === button)); const filter = button.dataset.courseFilter; cards.forEach(card => card.style.display = filter === 'all' || card.dataset.courseStatus === filter ? '' : 'none'); }));
    document.querySelectorAll('[data-course]').forEach(button => button.addEventListener('click', () => { const title = button.dataset.course; openModal(title, 'پیش‌نمایش ویدیو · ۱۲ دقیقه', `<div style="height:220px;display:grid;place-items:center;border:1px solid var(--line);border-radius:13px;background:linear-gradient(145deg,rgba(93,74,213,.35),rgba(15,18,37,.9)),url('assets/images/network-flow.webp') center/cover"><span class="play-button" style="position:relative;inset:auto">${icon('play-circle','icon-lg')}</span></div><p class="muted" style="font-size:11px;line-height:2;margin:15px 0 0">این ویدیو در نسخه‌ی ارائه به‌صورت placeholder اجرا می‌شود. با ادامه‌ی مسیر، نکته‌های کلیدی و تمرین این درس برای شما باز می‌شود.</p>`, `<button class="btn btn-primary btn-sm" data-start-course>شروع یادگیری</button>`); }));
    modalRoot.addEventListener('click', e => { if (e.target.closest('[data-start-course]')) { closeModal(); toast('دوره به مسیر یادگیری شما اضافه شد.', 'success'); } }, { once: true });
  }

  function bindDesign() {
    document.querySelectorAll('[data-prompt-toggle]').forEach(button => button.addEventListener('click', e => { e.stopPropagation(); button.closest('[data-design-card]').classList.add('show-prompt'); }));
    document.querySelectorAll('[data-prompt-close]').forEach(button => button.addEventListener('click', () => button.closest('[data-design-card]').classList.remove('show-prompt')));
    document.querySelectorAll('[data-copy-prompt]').forEach(button => button.addEventListener('click', () => toast('پرامپت برای استفاده در استودیوی تولید کپی شد.', 'success')));
  }

  function bindMedia() {
    document.querySelectorAll('[data-media-mode]').forEach(button => button.addEventListener('click', () => { state.mediaMode = button.dataset.mediaMode; render(); }));
    const range = document.getElementById('creativity-range');
    const rangeValue = document.getElementById('creativity-value');
    range?.addEventListener('input', () => { rangeValue.textContent = `${fa(range.value)}٪`; });
    document.getElementById('media-form')?.addEventListener('submit', e => {
      e.preventDefault();
      const prompt = document.getElementById('media-prompt')?.value.trim();
      if (!prompt) { toast('برای شروع، یک ایده یا پرامپت کوتاه بنویسید.'); document.getElementById('media-prompt')?.focus(); return; }
      const image = state.mediaMode === 'image' ? 'assets/images/ai-neural-network.webp' : 'assets/images/network-flow.webp';
      state.mediaResults.unshift({ image, title: state.mediaMode === 'image' ? 'خروجی تازه‌ی شما' : 'پیش‌نمایش ویدیوی شما', meta: 'تازه ساخته شد' });
      state.mediaResults = state.mediaResults.slice(0, 4);
      render();
      toast(state.mediaMode === 'image' ? '۴ تصویر نمایشی با موفقیت ساخته شد.' : 'ویدیوی نمایشی شما آماده‌ی پیش‌نمایش است.', 'success');
    });
  }

  function bindChat() {
    const form = document.getElementById('chat-form');
    form?.addEventListener('submit', e => {
      e.preventDefault();
      const input = document.getElementById('chat-input');
      const text = input?.value.trim();
      if (!text) return;
      state.chatMessages.push({ from: 'user', text, time: 'اکنون' });
      render();
      window.setTimeout(() => { if (getRoute() === 'chat') { state.chatMessages.push({ from: 'ai', text: 'دریافت شد. بر اساس همین زمینه، یک پاسخ ساختاریافته و قابل اجرا آماده کردم. پیشنهاد می‌کنم ابتدا فرض اصلی را با یک تست کوچک اعتبارسنجی کنید و بعد بودجه را افزایش دهید.', time: 'اکنون' }); render(); } }, 900);
    });
    document.getElementById('clear-chat')?.addEventListener('click', () => { state.chatMessages = [{ from: 'ai', text: 'گفت‌وگوی تازه آماده است. موضوع جدیدتان را بگویید تا با هم بازش کنیم.', time: 'اکنون' }]; render(); });
    document.getElementById('chat-more')?.addEventListener('click', () => toast('گزینه‌های بیشتر در نسخه‌ی کامل در دسترس خواهد بود.'));
    document.getElementById('attach-chat')?.addEventListener('click', () => toast('افزودن فایل در این دموی نمایشی شبیه‌سازی شده است.'));
    document.getElementById('quick-chat')?.addEventListener('click', () => { const input = document.getElementById('chat-input'); if (input) { input.value = 'یک تحلیل سریع از قیف فروش من ارائه بده'; input.focus(); } });
    const messages = document.getElementById('chat-messages'); if (messages) messages.scrollTop = messages.scrollHeight;
  }

  function bindMessaging() {
    const titleInput = document.getElementById('message-title');
    const bodyInput = document.getElementById('message-body');
    const captureDraft = () => {
      state.messageDraft = { title: titleInput?.value || '', body: bodyInput?.value || '' };
    };
    const updatePreview = () => {
      captureDraft();
      const title = document.getElementById('preview-title');
      const body = document.getElementById('preview-body');
      const counter = document.getElementById('message-counter');
      const titleCounter = document.getElementById('message-title-count');
      if (title) title.textContent = state.messageDraft.title || (state.messageType === 'sms' ? 'پیام جدید نئورا' : 'اعلان جدید');
      if (body) body.textContent = (state.messageDraft.body || 'متن پیام شما در اینجا نمایش داده می‌شود...').replaceAll('{{نام}}', 'آرمان').replaceAll('{{لینک}}', 'neura.ai');
      if (counter) counter.textContent = `${fa(state.messageDraft.body.length)} / ${fa(240)}`;
      if (titleCounter) titleCounter.textContent = `${fa(state.messageDraft.title.length)} / ${fa(70)}`;
    };
    titleInput?.addEventListener('input', updatePreview);
    bodyInput?.addEventListener('input', updatePreview);
    document.querySelectorAll('[data-message-type]').forEach(button => button.addEventListener('click', () => { captureDraft(); state.messageType = button.dataset.messageType; render(); }));
    document.querySelectorAll('[data-message-audience]').forEach(button => button.addEventListener('click', () => { captureDraft(); state.messageAudience = button.dataset.messageAudience; render(); }));
    document.querySelectorAll('[data-message-schedule]').forEach(button => button.addEventListener('click', () => { captureDraft(); state.messageSchedule = button.dataset.messageSchedule; render(); }));
    document.querySelectorAll('[data-insert-variable]').forEach(button => button.addEventListener('click', () => {
      if (!bodyInput) return;
      const variable = button.dataset.insertVariable;
      const start = bodyInput.selectionStart ?? bodyInput.value.length;
      const end = bodyInput.selectionEnd ?? bodyInput.value.length;
      bodyInput.value = `${bodyInput.value.slice(0, start)}${variable}${bodyInput.value.slice(end)}`.slice(0, 240);
      bodyInput.focus();
      bodyInput.selectionStart = bodyInput.selectionEnd = Math.min(start + variable.length, 240);
      updatePreview();
    }));
    document.getElementById('message-form')?.addEventListener('submit', e => {
      e.preventDefault();
      captureDraft();
      if (!state.messageDraft.body.trim()) { toast('متن پیام را بنویسید تا پیش‌نمایش و ارسال فعال شود.'); bodyInput?.focus(); return; }
      const audience = messageAudienceData[state.messageAudience] || messageAudienceData.active;
      const scheduled = state.messageSchedule === 'scheduled';
      const dateInput = document.getElementById('message-date');
      const timeInput = document.getElementById('message-time');
      const dateLabel = scheduled ? `${dateInput?.value || '۲۳ آبان'} · ${timeInput?.value || '۱۸:۳۰'}` : 'همین حالا';
      state.sentMessages.unshift({ id: `msg-${Date.now()}`, body: state.messageDraft.body, title: state.messageDraft.title || (state.messageType === 'sms' ? 'پیامک بدون عنوان' : 'اعلان بدون عنوان'), audience: `${audience.label} · ${audience.count} نفر`, type: state.messageType === 'sms' ? 'پیامک' : 'نوتیفیکیشن', status: scheduled ? 'pending' : 'success', statusText: scheduled ? 'زمان‌بندی شد' : 'ارسال شد', date: dateLabel });
      state.messageDraft = { title: '', body: '' };
      state.messageSchedule = 'now';
      render();
      toast(scheduled ? 'پیام برای زمان انتخاب‌شده زمان‌بندی شد.' : 'پیام نمایشی با موفقیت ارسال شد.', 'success');
    });
    document.getElementById('message-test')?.addEventListener('click', () => {
      captureDraft();
      const audience = messageAudienceData[state.messageAudience] || messageAudienceData.active;
      const preview = escapeHtml((state.messageDraft.body || 'یک متن آزمایشی برای بررسی تجربه‌ی پیام').replaceAll('{{نام}}', 'آرمان').replaceAll('{{لینک}}', 'neura.ai'));
      openModal('ارسال تست به مدیر', 'پیش‌نمایش فقط برای شماره‌ی نمایشی مدیر ارسال می‌شود', `<div class="test-recipient"><span class="avatar sm">آر</span><div><strong>آرمان رضایی</strong><span>۰۹۱۲ *** ۸۴۲۱ · مخاطب تست</span></div><span class="tag green">آماده</span></div><div class="test-message-box"><span class="tag ${state.messageType === 'sms' ? 'purple' : 'cyan'}">${state.messageType === 'sms' ? 'پیامک' : 'نوتیفیکیشن'}</span><strong>${escapeHtml(state.messageDraft.title || 'پیام جدید نئورا')}</strong><p>${preview}</p><small>سگمنت اصلی: ${escapeHtml(audience.label)}</small></div>`, `<button class="btn btn-primary btn-sm" data-message-test-confirm>ارسال تست ${icon('send','icon-sm')}</button>`);
      modalRoot.querySelector('[data-message-test-confirm]')?.addEventListener('click', () => { closeModal(); toast('پیام تست به مخاطب نمایشی ارسال شد.', 'success'); });
    });
    document.getElementById('message-export')?.addEventListener('click', () => {
      const csvQuote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
      const rows = [['عنوان', 'مخاطب', 'کانال', 'وضعیت', 'زمان'], ...state.sentMessages.map(item => [item.title, item.audience, item.type, item.statusText, item.date])];
      downloadText('neura-message-history.csv', '\uFEFF' + rows.map(row => row.map(csvQuote).join(',')).join('\n'), 'text/csv;charset=utf-8');
      toast('فایل CSV تاریخچه دانلود شد.', 'success');
    });
    document.querySelectorAll('[data-message-filter]').forEach(button => button.addEventListener('click', () => { state.messageHistoryFilter = button.dataset.messageFilter; render(); }));
    const historySearch = document.getElementById('message-history-search');
    const filterHistoryRows = () => {
      state.messageHistorySearch = historySearch?.value || '';
      const query = state.messageHistorySearch.toLowerCase().trim();
      let visible = 0;
      document.querySelectorAll('[data-history-row]').forEach(row => { const show = !query || row.textContent.toLowerCase().includes(query); row.style.display = show ? '' : 'none'; if (show) visible += 1; });
      const empty = document.querySelector('[data-history-empty]');
      if (empty) empty.style.display = visible ? 'none' : 'table-row';
    };
    historySearch?.addEventListener('input', filterHistoryRows);
    document.querySelectorAll('[data-message-delete]').forEach(button => button.addEventListener('click', () => { state.sentMessages = state.sentMessages.filter(message => message.id !== button.dataset.messageDelete); render(); toast('پیام از تاریخچه‌ی نمایشی حذف شد.', 'success'); }));
    document.querySelectorAll('[data-message-duplicate]').forEach(button => button.addEventListener('click', () => {
      const message = state.sentMessages.find(item => item.id === button.dataset.messageDuplicate);
      if (!message) return;
      state.messageDraft = { title: `${message.title} · کپی`, body: message.body || '' };
      state.messageType = message.type === 'پیامک' ? 'sms' : 'push';
      state.messageSchedule = 'now';
      if (message.audience.includes('آزمایشی')) state.messageAudience = 'trial';
      else if (message.audience.includes('گرم')) state.messageAudience = 'warm';
      else if (message.audience.includes('اختصاصی')) state.messageAudience = 'custom';
      else state.messageAudience = 'active';
      render();
      toast('پیام برای ویرایش و ارسال مجدد در فرم قرار گرفت.', 'success');
    }));
  }

  function bindAds() {
    document.getElementById('new-campaign')?.addEventListener('click', () => openModal('ساخت کمپین جدید', 'یک کمپین نمایشی برای ارائه بسازید', `<div class="field"><label>نام کمپین</label><input class="input" placeholder="مثلاً: لانچ محصول جدید"></div><div class="field-row"><div class="field"><label>کانال</label><select class="select"><option>شبکه‌های اجتماعی</option><option>جست‌وجو</option><option>ریتارگتینگ</option></select></div><div class="field"><label>بودجه روزانه</label><input class="input" placeholder="مثلاً ۲٬۵۰۰٬۰۰۰"></div></div><div class="field"><label>هدف کمپین</label><div class="chip-select"><label><input type="radio" checked name="campaign-goal"><span>افزایش ثبت‌نام</span></label><label><input type="radio" name="campaign-goal"><span>آگاهی از برند</span></label><label><input type="radio" name="campaign-goal"><span>فروش</span></label></div></div>`, `<button class="btn btn-primary btn-sm" data-campaign-submit>ساخت کمپین</button>`));
    modalRoot.addEventListener('click', e => { if (e.target.closest('[data-campaign-submit]')) { closeModal(); toast('کمپین نمایشی با موفقیت ساخته شد.', 'success'); } }, { once: true });
  }

  function bindProfile() {
    document.getElementById('edit-profile')?.addEventListener('click', () => openModal('ویرایش پروفایل', 'اطلاعات نمایشی حساب خود را به‌روز کنید', `<div class="field-row"><div class="field"><label>نام</label><input class="input" value="آرمان"></div><div class="field"><label>نام خانوادگی</label><input class="input" value="رضایی"></div></div><div class="field"><label>سمت</label><input class="input" value="مدیر رشد و بازاریابی"></div>`, `<button class="btn btn-primary btn-sm" data-profile-save>ذخیره تغییرات</button>`));
    document.getElementById('add-account')?.addEventListener('click', () => toast('اتصال منبع داده در نسخه‌ی کامل فعال می‌شود.'));
    document.querySelectorAll('[data-account-toggle]').forEach(toggle => toggle.addEventListener('click', () => toggle.classList.toggle('on')));
    modalRoot.addEventListener('click', e => { if (e.target.closest('[data-profile-save]')) { closeModal(); toast('پروفایل نمایشی به‌روز شد.', 'success'); } }, { once: true });
  }

  function bindPricing() {
    document.querySelectorAll('[data-billing]').forEach(button => button.addEventListener('click', () => { state.billing = button.dataset.billing; render(); }));
    document.querySelectorAll('[data-plan]').forEach(button => button.addEventListener('click', () => { const plan = button.dataset.plan; if (plan === 'شروع') { toast('پلن شروع برای شما فعال شد.', 'success'); return; } openModal(`انتخاب پلن ${plan}`, 'در این دمو فرایند پرداخت شبیه‌سازی می‌شود', `<div class="detail-box"><label>خلاصه‌ی انتخاب</label><strong>${plan === 'حرفه‌ای' ? 'پلن حرفه‌ای · ۴۹۰ هزار تومان در ماه' : 'پلن سازمانی · قیمت‌گذاری اختصاصی'}</strong><p class="muted" style="font-size:10px;margin:8px 0 0;line-height:2">این مرحله فقط برای نمایش تجربه‌ی خرید است؛ هیچ پرداختی انجام نمی‌شود.</p></div>`, `<button class="btn btn-primary btn-sm" data-plan-confirm>تایید انتخاب</button>`); }));
    document.getElementById('coupon-form')?.addEventListener('submit', e => { e.preventDefault(); const code = document.getElementById('coupon-input')?.value.trim().toUpperCase(); if (code === 'NEURA20') { state.discountApplied = true; render(); toast('کد تخفیف ۲۰٪ اعمال شد.', 'success'); } else toast('این کد در دموی فعلی معتبر نیست؛ NEURA20 را امتحان کنید.'); });
    modalRoot.addEventListener('click', e => { if (e.target.closest('[data-plan-confirm]')) { closeModal(); toast('انتخاب شما ثبت شد؛ ادامه‌ی پرداخت در نسخه‌ی کامل انجام می‌شود.', 'success'); } }, { once: true });
  }

  function bindAdmin() {
    document.querySelectorAll('[data-module-toggle]').forEach(toggle => toggle.addEventListener('click', () => { const key = toggle.dataset.moduleToggle; state.modules[key] = !state.modules[key]; render(); toast(`${state.modules[key] ? 'ماژول فعال شد' : 'ماژول خاموش شد'}؛ تغییر فقط در همین دموی نمایشی اعمال شد.`, state.modules[key] ? 'success' : 'info'); }));
  }

  function render() {
    const route = getRoute();
    if (route === 'home') renderLanding();
    else if (route === 'login') renderLogin();
    else renderDashboard(route);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  modalRoot.addEventListener('click', e => { if (e.target.closest('[data-close-modal]')) closeModal(); });
  window.addEventListener('hashchange', render);
  window.addEventListener('DOMContentLoaded', render);
  render();
})();
