/* ============================================================
   کارگاه کابینت آوند — منطق سراسری سایت (بدون هیچ کتابخانهٔ خارجی)
   شامل: منوی موبایل، انیمیشن ظهور، بازگشت به بالا، آکاردئون FAQ،
   فیلتر گالری، لایت‌باکس، اعتبارسنجی فرم تماس و رندر صفحهٔ پروژه.
   ============================================================ */
(function () {
  'use strict';

  /* نشانهٔ فعال بودن JS (برای انیمیشن data-reveal) */
  document.documentElement.classList.add('js');

  /* ---------- ابزارهای کوچک ---------- */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function toFa(value) {
    return String(value).replace(/\d/g, function (d) { return FA_DIGITS[Number(d)]; });
  }
  /* تبدیل ارقام فارسی/عربی به انگلیسی (برای اعتبارسنجی تلفن) */
  function toEnDigits(str) {
    return String(str)
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  }

  /* ============================================================
     ۱) منوی موبایل
     ============================================================ */
  (function initMenu() {
    var toggle = qs('#menu-toggle');
    var backdrop = qs('[data-nav-backdrop]');
    var header = qs('.site-header');
    if (!toggle || !header) return;

    function setOpen(open) {
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    function isOpen() { return document.body.classList.contains('nav-open'); }

    toggle.addEventListener('click', function () { setOpen(!isOpen()); });
    if (backdrop) backdrop.addEventListener('click', function () { setOpen(false); });

    qsa('.main-nav a', header).forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });

    /* بستن منو هنگام بزرگ شدن صفحه (خروج از حالت موبایل) */
    window.addEventListener('resize', function () {
      if (window.innerWidth > 940 && isOpen()) setOpen(false);
    });
  })();

  /* ============================================================
     ۲) انیمیشن ظاهر شدن ملایم
     ============================================================ */
  (function initReveal() {
    var items = qsa('[data-reveal]');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { observer.observe(el); });
  })();

  /* ============================================================
     ۳) دکمهٔ بازگشت به بالا
     ============================================================ */
  (function initToTop() {
    var btn = qs('#to-top');
    if (!btn) return;
    function onScroll() {
      btn.classList.toggle('show', window.scrollY > 600);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    btn.addEventListener('click', function () {
      var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  })();

  /* ============================================================
     ۴) آکاردئون پرسش‌های متداول (process.html)
     ============================================================ */
  (function initFaq() {
    qsa('.faq-item').forEach(function (item) {
      var btn = qs('.faq-q', item);
      var panel = qs('.faq-a', item);
      if (!btn || !panel) return;
      btn.addEventListener('click', function () {
        var open = item.classList.toggle('open');
        panel.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
  })();

  /* ============================================================
     ۵) فیلتر گالری نمونه‌کارها (portfolio.html)
     ============================================================ */
  (function initFilter() {
    var bar = qs('[data-filter-bar]');
    var grid = qs('[data-work-grid]');
    if (!bar || !grid) return;
    var buttons = qsa('.filter-btn', bar);
    var cards = qsa('[data-category]', grid);
    var counter = qs('[data-filter-count]');

    function apply(filter) {
      var visible = 0;
      cards.forEach(function (card) {
        var show = (filter === 'all' || card.getAttribute('data-category') === filter);
        card.hidden = !show;
        if (show) visible++;
      });
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-filter') === filter ? 'true' : 'false');
      });
      if (counter) counter.textContent = toFa(visible) + ' پروژه';
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { apply(btn.getAttribute('data-filter')); });
    });
    apply('all');
  })();

  /* ============================================================
     ۶) لایت‌باکس تصاویر (portfolio.html و project.html)
     ============================================================ */
  (function initLightbox() {
    var box = qs('#lightbox');
    if (!box) return;
    var imgEl = qs('#lightbox-img', box);
    var capEl = qs('#lightbox-caption', box);
    var countEl = qs('#lightbox-count', box);
    var btnClose = qs('.lb-close', box);
    var btnPrev = qs('.lb-prev', box);
    var btnNext = qs('.lb-next', box);
    var currentList = [];
    var currentIndex = 0;
    var lastTrigger = null;

    function render() {
      var item = currentList[currentIndex];
      if (!item) return;
      imgEl.src = item.src;
      imgEl.alt = item.alt;
      capEl.textContent = item.caption;
      if (countEl) countEl.textContent = toFa(currentIndex + 1) + ' از ' + toFa(currentList.length);
      btnPrev.disabled = currentList.length < 2;
      btnNext.disabled = currentList.length < 2;
    }

    function open(trigger, index) {
      /* فقط مواردی که همین حالا دیده می‌شوند (با احتساب فیلتر) */
      currentList = qsa('[data-lightbox]')
        .filter(function (a) { return !a.hidden; })
        .map(function (a) {
          var pic = qs('img', a);
          return {
            src: a.getAttribute('href'),
            alt: (pic && pic.alt) || a.getAttribute('data-caption') || '',
            caption: a.getAttribute('data-caption') || (pic && pic.alt) || ''
          };
        });
      if (!currentList.length) return;
      currentIndex = typeof index === 'number' ? index : 0;
      lastTrigger = trigger;
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      render();
      btnClose.focus();
    }

    function close() {
      box.hidden = true;
      imgEl.src = '';
      document.body.style.overflow = '';
      if (lastTrigger) lastTrigger.focus();
    }

    function step(delta) {
      if (!currentList.length) return;
      currentIndex = (currentIndex + delta + currentList.length) % currentList.length;
      render();
    }

    qsa('[data-lightbox]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        var visible = qsa('[data-lightbox]').filter(function (a) { return !a.hidden; });
        open(anchor, visible.indexOf(anchor));
      });
    });

    btnClose.addEventListener('click', close);
    btnPrev.addEventListener('click', function () { step(-1); });
    btnNext.addEventListener('click', function () { step(1); });

    /* کلیک روی پس‌زمینه (نه تصویر) بستن می‌کند */
    box.addEventListener('click', function (e) {
      if (e.target === box) close();
    });

    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(1);   /* در RTL «بعدی» به سمت چپ است */
      if (e.key === 'ArrowRight') step(-1);
    });
  })();

  /* ============================================================
     ۷) اعتبارسنجی فرم تماس (contact.html) — بدون بک‌اند
     ============================================================ */
  (function initContactForm() {
    var form = qs('#contact-form');
    if (!form) return;
    var success = qs('#form-success');

    var fields = {
      name: {
        input: qs('#f-name'),
        error: qs('#err-name'),
        validate: function (v) {
          if (!v.trim()) return 'نام را وارد کنید.';
          if (v.trim().length < 2) return 'نام واردشده کوتاه است.';
          return '';
        }
      },
      phone: {
        input: qs('#f-phone'),
        error: qs('#err-phone'),
        validate: function (v) {
          var digits = toEnDigits(v).replace(/[\s\-()+]/g, '');
          if (!digits) return 'شمارهٔ تماس را وارد کنید.';
          if (!/^(?:\+98|0098|0)?9\d{9}$/.test(digits) && !/^0\d{9,10}$/.test(digits)) {
            return 'شمارهٔ تماس معتبر نیست؛ مثال: ۰۹۱۲۱۲۳۴۵۶۷';
          }
          return '';
        }
      },
      email: {
        input: qs('#f-email'),
        error: qs('#err-email'),
        validate: function (v) {
          if (!v.trim()) return ''; /* ایمیل اختیاری است */
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) return 'نشانی ایمیل معتبر نیست.';
          return '';
        }
      },
      type: {
        input: qs('#f-type'),
        error: qs('#err-type'),
        validate: function (v) {
          if (!v) return 'نوع پروژه را انتخاب کنید.';
          return '';
        }
      },
      message: {
        input: qs('#f-message'),
        error: qs('#err-message'),
        validate: function (v) {
          if (!v.trim()) return 'توضیح کوتاهی از پروژه بنویسید.';
          if (v.trim().length < 10) return 'توضیح کوتاه است؛ کمی بیشتر بنویسید تا بهتر راهنمایی‌تان کنیم.';
          return '';
        }
      }
    };

    function showError(key, message) {
      var f = fields[key];
      if (message) {
        f.input.closest('.field').classList.add('invalid');
        f.input.setAttribute('aria-invalid', 'true');
        f.error.textContent = message;
        f.error.hidden = false;
      } else {
        f.input.closest('.field').classList.remove('invalid');
        f.input.removeAttribute('aria-invalid');
        f.error.textContent = '';
        f.error.hidden = true;
      }
    }

    Object.keys(fields).forEach(function (key) {
      var f = fields[key];
      f.input.addEventListener('input', function () { showError(key, ''); });
      f.input.addEventListener('blur', function () { showError(key, f.validate(f.input.value)); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(fields).forEach(function (key) {
        var f = fields[key];
        var msg = f.validate(f.input.value);
        showError(key, msg);
        if (msg && !firstBad) firstBad = f.input;
      });
      if (firstBad) { firstBad.focus(); return; }

      /* نسخهٔ نمایشی: هیچ داده‌ای به سرور ارسال نمی‌شود. */
      form.hidden = true;
      success.hidden = false;
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var heading = qs('h2', success);
      if (heading) heading.focus();
    });
  })();

  /* ============================================================
     ۸) صفحهٔ جزئیات پروژه (project.html) — خواندن ?id=
     ============================================================ */
  (function initProjectPage() {
    var root = qs('#project-root');
    if (!root || !window.PROJECTS) return;

    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    var index = window.PROJECTS.findIndex(function (p) { return p.id === id; });
    var missing = qs('#project-missing');
    var content = qs('#project-content');

    function setText(el, value) {
      if (el) el.textContent = value || '';
    }

    if (index < 0) {
      if (content) content.hidden = true;
      if (missing) missing.hidden = false;
      document.title = 'پروژه یافت نشد | کارگاه کابینت آوند';
      var crumbMissing = qs('#crumb-current');
      if (crumbMissing) crumbMissing.textContent = 'پروژه یافت نشد';
      return;
    }

    var p = window.PROJECTS[index];
    var prev = window.PROJECTS[(index - 1 + window.PROJECTS.length) % window.PROJECTS.length];
    var next = window.PROJECTS[(index + 1) % window.PROJECTS.length];

    document.title = p.title + ' | نمونه‌کارهای کارگاه کابینت آوند';
    setText(qs('#crumb-current'), p.title);
    setText(qs('#project-kicker'), 'نمونه‌کار — ' + p.categoryLabel);
    setText(qs('#project-title'), p.title);
    setText(qs('#project-lead'), p.location + ' — سال ' + p.year);
    setText(qs('#meta-material'), p.material);
    setText(qs('#meta-size'), p.dimensions);
    setText(qs('#meta-duration'), p.duration);
    setText(qs('#meta-location'), p.location + '، ' + p.year);

    var img = qs('#project-image');
    if (img) {
      img.src = p.image;
      img.alt = p.alt;
    }
    var caption = qs('#project-photo-caption');
    if (caption) caption.textContent = p.title + ' — ' + p.location + '، ' + p.year;
    var anchor = qs('#project-photo-link');
    if (anchor) {
      anchor.setAttribute('href', p.image);
      anchor.setAttribute('data-caption', p.title + ' — ' + p.location + '، ' + p.year);
    }

    var descWrap = qs('#project-description');
    if (descWrap) {
      descWrap.innerHTML = '';
      p.description.forEach(function (para) {
        var el = document.createElement('p');
        el.textContent = para;
        descWrap.appendChild(el);
      });
    }

    var featWrap = qs('#project-features');
    if (featWrap) {
      featWrap.innerHTML = '';
      (p.features || []).forEach(function (item) {
        var li = document.createElement('li');
        li.textContent = item;
        featWrap.appendChild(li);
      });
      var featBlock = qs('#project-features-block');
      if (featBlock) featBlock.hidden = !(p.features && p.features.length);
    }

    var prevLink = qs('#project-prev');
    var nextLink = qs('#project-next');
    if (prevLink) {
      prevLink.href = 'project.html?id=' + prev.id;
      setText(qs('.name', prevLink), prev.title);
    }
    if (nextLink) {
      nextLink.href = 'project.html?id=' + next.id;
      setText(qs('.name', nextLink), next.title);
    }
  })();
})();
