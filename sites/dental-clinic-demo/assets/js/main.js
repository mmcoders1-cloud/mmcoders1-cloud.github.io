/* =========================================================
   کلینیک دندانپزشکی لبخند مهر — Demo Interactions
   ========================================================= */
(function () {
  'use strict';

  /* ---------- داده جزئیات خدمات (مودال) ---------- */
  var SERVICES = {
    implant: {
      title: 'ایمپلنت دندان',
      desc: 'ایمپلنت، مطمئن‌ترین و ماندگارترین راه جایگزینی دندان از دست‌رفته است. در کلینیک لبخند مهر، از برندهای استاندارد جهانی استفاده می‌شود و کل فرآیند از جراحی تا تحویل روکش توسط متخصص همان حوزه انجام می‌شود.',
      items: [
        'مشاوره و طرح درمان با رادیوگرافی سه‌بعدی',
        'ایمپلنت‌های استاندارد با گارانتی رسمی کلینیک',
        'جراحی کم‌تهاجمی و کم‌درد با بی‌حسی موضعی',
        'امکان پرداخت مرحله‌ای هم‌زمان با مراحل درمان',
        'دوره‌های منظم پیگیری تا جوش خوردن کامل'
      ]
    },
    ortho: {
      title: 'ارتودنسی',
      desc: 'ارتودنسی نامرتبی دندان‌ها و مشکلات فک را با براکت‌های ثابت یا متحرک اصلاح می‌کند. پس از معاینه و عکس‌برداری، بهترین نوع درمان متناسب با سن و شرایط شما پیشنهاد می‌شود.',
      items: [
        'براکت ثابت فلزی و سرامیکی (شیشه‌ای)',
        'ارتودنسی متحرک و نگهدارنده‌ها',
        'طرح درمان شفاف با هزینه دقیق از ابتدا',
        'جلسات تنظیم منظم با زمان‌بندی مناسب',
        'پیگیری پس از پایان درمان با ریتینر'
      ]
    },
    endo: {
      title: 'عصب‌کشی (درمان ریشه)',
      desc: 'وقتی عصب دندان دچار عفونت یا التهاب شود، درمان ریشه باعث می‌شود دندان طبیعی شما حذف نشود. در کلینیک ما این درمان با دستگاه روتاری و رادیوگرافی دیجیتال، سریع و کم‌درد انجام می‌شود.',
      items: [
        'تشخیص دقیق با رادیوگرافی دیجیتال کم‌تابش',
        'درمان با دستگاه روتاری در جلسات کوتاه',
        'بی‌حسی مؤثر؛ درمان بدون درد',
        'تکمیل درمان با روکش مناسب برای ماندگاری دندان',
        'گارانتی رسمی روی درمان انجام‌شده'
      ]
    },
    kids: {
      title: 'دندانپزشکی کودکان',
      desc: 'تجربه اول کودک از دندانپزشکی، نگرش مادام‌العمر او را شکل می‌دهد. تیم ما با روش‌های رفتاردرمانی و محیطی دوستانه، درمان کودک را به تجربه‌ای شاد تبدیل می‌کند.',
      items: [
        'معاینه و پیشگیری از پوسیدگی (فلوراید و فیشورسیلنت)',
        'درمان بدون ترس با تکنیک‌های رفتاردرمانی',
        'آموزش مسواک و بهداشت به کودک و والدین',
        'پایش رشد دندان‌های دائمی',
        'رنگ‌آمیزی و هدیه سرگرم‌کننده بعد از درمان'
      ]
    },
    beauty: {
      title: 'زیبایی و بلیچینگ دندان',
      desc: 'لبخند زیبا اولین چیزی است که دیده می‌شود. از سفید کردن حرفه‌ای تا لمینت و کامپوزیت، طراحی لبخند شما با در نظر گرفتن تن پوست و فرم صورت انجام می‌شود.',
      items: [
        'بلیچینگ مطب با لیزر در یک جلسه',
        'کامپوزیت وینیر بدون تراش یا با کمترین تراش',
        'لمینت سرامیکی با ماندگاری بالا',
        'طراحی لبخند دیجیتال قبل از شروع کار',
        'تناسب رنگ با چهره برای نتیجه‌ای طبیعی'
      ]
    },
    resto: {
      title: 'ترمیم و پروتزل',
      desc: 'دندان پوسیده یا شکسته با ترمیم و پروتزل به شکل و عملکرد طبیعی برمی‌گردد. ما از مواد باکیفیت و بایوکامپتیبل استفاده می‌کنیم تا نتیجه‌ای زیبا و ماندگار بگیرید.',
      items: [
        'پر کردن دندان با کامپوزیت هم‌رنگ دندان',
        'روکش PFM و زیرکونیا',
        'بریج و دست‌دندان کامل و جزئی',
        'انطباق دقیق با فرم صورت و جفت‌شدن دندان‌ها',
        'گارانتی مکتوب روی پروتزل'
      ]
    }
  };

  var ICONS = {
    implant: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M8 5l4 3 4-3"/><path d="M8 10l4 3 4-3"/><path d="M8 15l4 3 4-3"/></svg>',
    ortho: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="5" height="8" rx="2"/><rect x="9.5" y="8" width="5" height="8" rx="2"/><rect x="16" y="8" width="5" height="8" rx="2"/><path d="M8 12h1.5M14.5 12H16"/></svg>',
    endo: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2c-2 0-3.2-1-5.2-1C4.6 2.2 3.3 3.8 3.3 6.2c0 4.4 1.9 5.9 2.5 9.4.3 1.8.8 3.2 2 3.2 1.5 0 1.3-2.7 1.8-4.9.3-1.3 1-2.2 2.4-2.2s2.1.9 2.4 2.2c.5 2.2.3 4.9 1.8 4.9 1.2 0 1.7-1.4 2-3.2.6-3.5 2.5-5 2.5-9.4 0-2.4-1.3-4-3.5-4-2 0-3.2 1-5.2 1z"/><path d="M13 7l-2.5 4h3L11 15"/></svg>',
    kids: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4c-1.6 0-2.6-.8-4.2-.8C5.8 3.2 4.7 4.5 4.7 6.5c0 3.6 1.6 4.8 2 7.6.2 1.5.6 2.6 1.6 2.6 1.2 0 1-2.2 1.4-4 .2-1.1.8-1.8 2-1.8h.6c1.2 0 1.8.7 2 1.8.4 1.8.2 4 1.4 4 1 0 1.4-1.1 1.6-2.6.4-2.8 2-4 2-7.6 0-2-1.1-3.3-3.1-3.3C14.6 3.2 13.6 4 12 4z"/><path d="M8.5 13.5h.01M15.5 13.5h.01" stroke-width="2.4"/><path d="M10 15.8c.6.5 1.2.7 2 .7s1.4-.2 2-.7"/></svg>',
    beauty: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.6L18.5 9l-4.6 1.4L12 15l-1.9-4.6L5.5 9l4.6-1.4z"/><path d="M19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1-2.1-.9 2.1-.9z"/><path d="M5 16l.7 1.6 1.6.7-1.6.7L5 20.6l-.7-1.6-1.6-.7 1.6-.7z"/></svg>',
    resto: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16l1.5-6L9 13l3-7 3 7 3.5-3L20 16z"/><path d="M4 16c0 2 1.5 3 4 3s3-1.5 4-3c1 1.5 1.5 3 4 3s4-1 4-3"/></svg>'
  };

  var TOASTS = {
    instagram: 'این بخش در نسخه دمو نمایشی است؛ در نسخه نهایی به صفحه اینستاگرام کلینیک متصل می‌شود.',
    telegram: 'این بخش در نسخه دمو نمایشی است؛ در نسخه نهایی به کانال تلگرام کلینیک متصل می‌شود.',
    whatsapp: 'این بخش در نسخه دمو نمایشی است؛ در نسخه نهایی به واتساپ کلینیک متصل می‌شود.',
    map: 'در نسخه نهایی، این دکمه موقعیت کلینیک را در نقشه‌های گوگل و نشان باز می‌کند.'
  };

  /* ---------- ابزارها ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  var toastEl = $('#toast');
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  /* ---------- هدر و منوی موبایل ---------- */
  var header = $('#header');
  var nav = $('#nav');
  var hamburger = $('#hamburger');

  window.addEventListener('scroll', function () {
    header.classList.toggle('scrolled', window.scrollY > 8);
    $('#toTop').classList.toggle('show', window.scrollY > 500);
  }, { passive: true });

  hamburger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  $$('#nav a').forEach(function (link) {
    link.addEventListener('click', function () {
      nav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- لینک فعال در اسکرول ---------- */
  var sections = $$('section[id]');
  var navLinks = $$('.nav-link', nav);
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var id = entry.target.id;
      navLinks.forEach(function (l) {
        l.classList.toggle('active', l.getAttribute('href') === '#' + id);
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(function (s) { spy.observe(s); });

  /* ---------- انیمیشن نمایش تدریجی ---------- */
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  $$('.reveal').forEach(function (el) { revealObs.observe(el); });

  /* ---------- مودال خدمات ---------- */
  var modal = $('#serviceModal');
  function openModal() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal(m) {
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  $$('.link-more').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var s = SERVICES[btn.dataset.service];
      if (!s) return;
      $('#modalIcon').innerHTML = ICONS[btn.dataset.service] || '';
      $('#modalTitle').textContent = s.title;
      $('#modalDesc').textContent = s.desc;
      $('#modalList').innerHTML = s.items.map(function (it) { return '<li>' + it + '</li>'; }).join('');
      openModal();
    });
  });

  $('#modalCta').addEventListener('click', function () {
    closeModal(modal);
  });

  $$('.modal').forEach(function (m) {
    $$('[data-close]', m).forEach(function (el) {
      el.addEventListener('click', function () { closeModal(m); });
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      $$('.modal.open').forEach(closeModal);
    }
  });

  /* ---------- لایت‌باکس گالری ---------- */
  var lightbox = $('#lightbox');
  $$('.gallery-item').forEach(function (item) {
    item.addEventListener('click', function () {
      $('#lightboxImg').src = item.dataset.img;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  });

  /* ---------- سوالات متداول ---------- */
  $$('.faq-item').forEach(function (item) {
    var q = $('.faq-q', item);
    var a = $('.faq-a', item);
    q.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      $$('.faq-item.open').forEach(function (other) {
        other.classList.remove('open');
        $('.faq-a', other).style.maxHeight = null;
        $('.faq-q', other).setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- دکمه‌های نمایشی (شبکه‌های اجتماعی / نقشه) ---------- */
  $$('[data-demo]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      toast(TOASTS[btn.dataset.demo] || 'این بخش در نسخه نهایی فعال می‌شود.');
    });
  });

  /* ---------- فرم رزرو ---------- */
  var form = $('#bookingForm');
  var successBox = $('#bookingSuccess');

  function setError(name, msg) {
    var errEl = $('[data-err="' + name + '"]');
    var field = form.elements[name];
    if (errEl) errEl.textContent = msg || '';
    if (field) field.classList.toggle('invalid', !!msg);
  }

  function validName(v) { return v.trim().length >= 3; }

  // تبدیل ارقام فارسی/عربی به لاتین برای اعتبارسنجی
  function toEnDigits(str) {
    return String(str)
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name.value;
    var phone = toEnDigits(form.elements.phone.value);
    var service = form.elements.service.value;
    var day = form.elements.day.value;
    var time = form.elements.time.value;
    var ok = true;

    if (!validName(name)) { setError('name', 'نام و نام خانوادگی را کامل بنویسید.'); ok = false; } else setError('name', '');
    if (!/^09\d{9}$/.test(toEnDigits(phone))) { setError('phone', 'شماره موبایل معتبر وارد کنید (مثل 09123456789).'); ok = false; } else setError('phone', '');
    if (!service) { setError('service', 'خدمت مورد نظر را انتخاب کنید.'); ok = false; } else setError('service', '');
    if (!day) { setError('day', 'روز را انتخاب کنید.'); ok = false; } else setError('day', '');
    if (!time) { setError('time', 'ساعت را انتخاب کنید.'); ok = false; } else setError('time', '');

    if (!ok) return;

    var doctor = form.elements.doctor.value;
    var code = 'LBH-' + Math.floor(1000 + Math.random() * 9000);
    $('#bookingCode').textContent = code;
    $('#bookingSummary').innerHTML = [
      '<li><strong>نام بیمار:</strong> ' + name.trim() + '</li>',
      '<li><strong>خدمت:</strong> ' + service + '</li>',
      '<li><strong>پزشک:</strong> ' + (doctor === 'any' || !doctor ? 'اولین پزشکِ در دسترس' : doctor) + '</li>',
      '<li><strong>زمان:</strong> ' + day + ' ساعت ' + time + '</li>'
    ].join('');

    form.hidden = true;
    successBox.hidden = false;
    successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // پاک‌سازی پیام خطا هنگام تایپ
  form.addEventListener('input', function (e) {
    var name = e.target.name;
    if (name && form.elements[name] && e.target.classList.contains('invalid')) {
      e.target.classList.remove('invalid');
      var errEl = $('[data-err="' + name + '"]');
      if (errEl) errEl.textContent = '';
    }
  });

  $('#bookingReset').addEventListener('click', function () {
    form.reset();
    form.hidden = false;
    successBox.hidden = true;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  /* ---------- بازگشت به بالا ---------- */
  $('#toTop').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

})();
