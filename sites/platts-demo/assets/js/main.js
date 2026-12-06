/* سپهر انرژی — نسخه نمایشی | اسکریپت اختصاصی (بدون هیچ وابستگی خارجی) */
(function () {
  'use strict';

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('siteNav');
  var backdrop = document.querySelector('.nav-backdrop');

  function closeNav() {
    if (!nav) return;
    nav.classList.remove('open');
    document.body.style.overflow = '';
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    if (backdrop) backdrop.classList.remove('show');
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      document.body.style.overflow = open ? 'hidden' : '';
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (backdrop) backdrop.classList.toggle('show', open);
    });
    if (backdrop) backdrop.addEventListener('click', closeNav);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
    nav.querySelectorAll('a').forEach(function (a) {
      if (a.classList.contains('drop-toggle')) return;
      a.addEventListener('click', function () {
        if (window.innerWidth <= 860) closeNav();
      });
    });
  }

  /* ---------- Dropdown (mobile / touch) ---------- */
  document.querySelectorAll('.has-drop > .drop-toggle').forEach(function (t) {
    t.addEventListener('click', function (e) {
      if (window.innerWidth <= 860) {
        e.preventDefault();
        var li = t.parentElement;
        var wasOpen = li.classList.contains('open');
        document.querySelectorAll('.has-drop.open').forEach(function (o) { o.classList.remove('open'); });
        if (!wasOpen) li.classList.add('open');
      }
    });
  });

  /* ---------- Sticky header shadow ---------- */
  var header = document.getElementById('siteHeader');
  if (header) {
    var onScroll = function () {
      header.style.boxShadow = window.scrollY > 8
        ? '0 6px 18px rgba(5,10,16,.35)'
        : '0 2px 0 rgba(255,255,255,.04)';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Reveal on scroll ---------- */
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

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    var panel = item.querySelector('.faq-a');
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (o) {
        o.classList.remove('open');
        var p = o.querySelector('.faq-a');
        if (p) p.style.maxHeight = null;
        var b = o.querySelector('.faq-q');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        panel.style.maxHeight = panel.scrollHeight + 'px';
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Order form: dependent report list + demo submit ---------- */
  var REPORT_OPTIONS = {
    crude: ['ارزیابی قیمت نفت خام Dated Brent', 'گزارش فرآورده‌های میانی: گازوئیل 0.1% (Gasoil)'],
    lng: ['ارزیابی اسپات LNG آسیا (JKM)', 'گاز طبیعی اروپا (TTF)'],
    petchem: ['گزارش پلی‌اتیلن و پلی‌پروپیلن', 'گزارش بازار متانول'],
    steel: ['گزارش ورق فولادی گرم (HRC)', 'گزارش میلگرد و مقاطع فولادی'],
    fertilizer: ['گزارش اوره و کودهای نیتروژنه', 'گزارش بازار آمونیاک'],
    other: ['گزارش موردنظر در فهرست نیست (توضیح در بخش پیام)']
  };

  var catSelect = document.getElementById('order-cat');
  var repSelect = document.getElementById('order-report');
  if (catSelect && repSelect) {
    var fillReports = function (cat) {
      repSelect.innerHTML = '';
      var list = REPORT_OPTIONS[cat] || [];
      var ph = document.createElement('option');
      ph.value = '';
      ph.textContent = 'گزارش موردنظر را انتخاب کنید';
      repSelect.appendChild(ph);
      list.forEach(function (r) {
        var o = document.createElement('option');
        o.value = r;
        o.textContent = r;
        repSelect.appendChild(o);
      });
      repSelect.disabled = false;
    };
    catSelect.addEventListener('change', function () {
      if (catSelect.value) { fillReports(catSelect.value); }
      else {
        repSelect.innerHTML = '<option value="">ابتدا دسته را انتخاب کنید</option>';
        repSelect.disabled = true;
      }
    });
  }

  function validateForm(form) {
    var ok = true;
    form.querySelectorAll('[required]').forEach(function (el) {
      var field = el.closest('.field');
      if (!field) return;
      var bad = false;
      if (el.type === 'checkbox') { bad = !el.checked; }
      else {
        var v = (el.value || '').trim();
        bad = v.length === 0;
        if (!bad && el.type === 'email') { bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
        if (!bad && el.type === 'tel') { bad = !/^[0-9+\-\s()]{8,}$/.test(v); }
      }
      field.classList.toggle('invalid', bad);
      if (bad) ok = false;
    });
    return ok;
  }

  var orderForm = document.getElementById('orderForm');
  if (orderForm) {
    orderForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(orderForm)) {
        var firstBad = orderForm.querySelector('.field.invalid');
        if (firstBad) firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      var wrap = orderForm.closest('.form-wrap');
      var sum = document.getElementById('success-summary');
      if (sum) {
        var cat = catSelect && catSelect.value ? catSelect.options[catSelect.selectedIndex].text : '';
        var rep = repSelect && repSelect.value ? repSelect.value : '';
        sum.textContent = cat && rep ? (cat + ' — ' + rep) : '';
      }
      if (wrap) {
        wrap.classList.add('done');
        wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  /* ---------- Contact form ---------- */
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(contactForm)) return;
      var wrap = contactForm.closest('.form-wrap');
      if (wrap) {
        wrap.classList.add('done');
        wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }
})();
