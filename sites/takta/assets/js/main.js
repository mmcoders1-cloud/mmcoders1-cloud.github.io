/* گروه صنعتی تکتا — اسکریپت اصلی دمو (بدون وابستگی خارجی) */
(function () {
  'use strict';

  /* ---------- تبدیل ارقام به فارسی ---------- */
  function faDigits(s) {
    return String(s).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  }
  window.faDigits = faDigits;

  /* ---------- هدر چسبان ---------- */
  var header = document.querySelector('.header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- منوی موبایل ---------- */
  var burger = document.querySelector('.burger');
  var panel = document.querySelector('.mobile-panel');
  if (burger && panel) {
    burger.addEventListener('click', function () {
      var open = panel.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    panel.addEventListener('click', function (e) {
      if (e.target === panel) {
        panel.classList.remove('open');
        burger.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
    panel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        panel.classList.remove('open');
        burger.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- انیمیشن ظاهر شدن ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- شمارنده آمار ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var t0 = null;
    var dur = 1300;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var val = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.innerHTML = faDigits(val) + (suffix ? ' <em>' + suffix + '</em>' : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- انتخاب خودکار محصول در فرم استعلام (؟item=) ---------- */
  var params = new URLSearchParams(window.location.search);
  var item = params.get('item');
  if (item) {
    var select = document.querySelector('select[name="product"]');
    if (select) {
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value === item) { select.selectedIndex = i; break; }
      }
    }
  }

  /* ---------- فرم‌ها: اعتبارسنجی و پاسخ موفقیت (دمو) ---------- */
  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      form.querySelectorAll('[required]').forEach(function (field) {
        var wrap = field.closest('.field') || field.parentElement;
        var ok = field.value && String(field.value).trim() !== '';
        if (field.type === 'tel') ok = ok && /^[\d+\-\s۰-۹]{8,}$/.test(field.value.trim());
        if (field.type === 'email' && field.value) ok = ok && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        wrap.classList.toggle('invalid', !ok);
        if (!ok) valid = false;
      });
      var box = form.querySelector('.form-success');
      if (!valid) {
        if (box) box.classList.remove('show');
        return;
      }
      form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('invalid'); });
      form.querySelectorAll('input,select,textarea').forEach(function (f) { f.value = ''; });
      if (box) {
        box.classList.add('show');
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        var t = form.getAttribute('data-success-text') || 'درخواست شما ثبت شد.';
        var msg = box.querySelector('p');
        if (msg) msg.textContent = t;
      }
    });
    form.querySelectorAll('input,select,textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        var wrap = field.closest('.field');
        if (wrap) wrap.classList.remove('invalid');
      });
    });
  });

  /* ---------- سال جاری فوتر ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = faDigits(el.getAttribute('data-year'));
  });
})();
