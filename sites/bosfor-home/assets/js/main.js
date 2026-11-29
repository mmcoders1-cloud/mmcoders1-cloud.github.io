/* Bosfor Home — demo JS (vanilla, no dependencies) */
(function () {
  'use strict';

  document.body.classList.add('js'); // reveal animations only when JS is available

  var B = window.BOSFOR || { properties: [], posts: [], sizes: {} };

  /* ---------- helpers ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  var FA = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function toFa(s) { return String(s).replace(/\d/g, function (d) { return FA[+d]; }); }
  function faMoney(n) { return toFa(n.toLocaleString('en-US')).replace(/,/g, '٬') + ' دلار'; }
  function faNum(n) { return toFa(n.toLocaleString('en-US')).replace(/,/g, '٬'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var IC = {
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    area: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
    bed: '<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>',
    layer: '<path d="m12 2 10 6.5-10 6.5L2 8.5 12 2z"/><path d="m2 15.5 10 6.5 10-6.5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    chev: '<path d="m15 18-6-6 6-6"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[name] + '</svg>';
  }

  function imgSize(key) { var s = B.sizes[key] || [960, 549]; return s; }

  /* ---------- shared chrome ---------- */
  var header = $('#siteHeader');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 4); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  var drawer = $('#mobileDrawer');
  if (drawer) {
    var burger = $('#burgerBtn');
    function setDrawer(open) {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    }
    if (burger) burger.addEventListener('click', function () { setDrawer(true); });
    $$('[data-close-drawer]', drawer).forEach(function (el) {
      el.addEventListener('click', function () { setDrawer(false); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- card builders (mirror of static markup) ---------- */
  function propCardHTML(p) {
    var alt = esc(p.title);
    var rooms = p.rooms ? toFa(p.rooms) + ' خوابه' : 'فرنگی';
    var floorTxt = p.floor ? toFa(p.floor) : '—';
    var size0 = imgSize(p.images[0].split('/').pop().replace('.jpg', ''));
    var feat = p.featured ? '<span class="prop-card__badge prop-card__badge--gold" style="inset-inline-start:auto;inset-inline-end:12px">ویژه</span>' : '';
    return '<article class="prop-card" data-id="' + p.id + '" data-city="' + p.city + '" data-type="' + p.type + '" data-rooms="' + p.rooms + '" data-price="' + p.price + '" data-area="' + p.area + '">' +
      '<div class="prop-card__media">' +
      '<a href="property.html?id=' + p.id + '" aria-label="' + alt + '"><img src="' + p.images[0] + '" alt="' + alt + '" width="' + size0[0] + '" height="' + size0[1] + '" loading="lazy"></a>' +
      '<span class="prop-card__badge">' + esc(p.typeName) + '</span>' + feat +
      '</div><div class="prop-card__body">' +
      '<span class="prop-card__loc">' + icon('pin') + '<span>' + esc(p.cityName) + '، ' + esc(p.district) + '</span></span>' +
      '<h3 class="prop-card__title"><a href="property.html?id=' + p.id + '">' + alt + '</a></h3>' +
      '<div class="prop-card__meta">' +
      '<span>' + icon('area') + '<span>' + faNum(p.area) + ' متر</span></span>' +
      '<span>' + icon('bed') + '<span>' + rooms + '</span></span>' +
      '<span>' + icon('layer') + '<span>طبقه ' + floorTxt + '</span></span>' +
      '</div><div class="prop-card__foot">' +
      '<span class="prop-card__price">' + faMoney(p.price) + '<small>کد ملک: ' + esc(p.ref) + '</small></span>' +
      '<a class="prop-card__more" href="property.html?id=' + p.id + '">جزئیات ' + icon('chev') + '</a>' +
      '</div></div></article>';
  }

  function postCardHTML(b) {
    var size = imgSize(b.img.split('/').pop().replace('.jpg', ''));
    var t = esc(b.title);
    return '<article class="post-card">' +
      '<a class="post-card__media" href="post.html?id=' + b.id + '" aria-label="' + t + '"><img src="' + b.img + '" alt="' + t + '" width="' + size[0] + '" height="' + size[1] + '" loading="lazy"></a>' +
      '<div class="post-card__body">' +
      '<div class="post-card__meta"><span>' + esc(b.tag) + '</span><span>' + icon('cal') + '<span>' + esc(b.date) + '</span></span></div>' +
      '<h3><a href="post.html?id=' + b.id + '">' + t + '</a></h3>' +
      '<a class="prop-card__more" href="post.html?id=' + b.id + '">ادامه مطلب ' + icon('chev') + '</a>' +
      '</div></article>';
  }

  /* ---------- archive page ---------- */
  function initArchive() {
    var grid = $('#propsGrid');
    if (!grid) return;
    var cards = $$('.prop-card', grid);
    var countEl = $('#resCount'), chipsEl = $('#activeChips'), emptyEl = $('#emptyState');
    var sortSel = $('#sortSel');
    var qs = new URLSearchParams(location.search);

    // hydrate from query params
    var qc = qs.get('city');
    if (qc) {
      var cb = $$('input[name="fcity"]').filter(function (i) { return i.value === qc; })[0];
      if (cb) cb.checked = true;
    }
    if (qs.get('type')) $('#fType').value = qs.get('type');
    if (qs.get('rooms')) $('#fRooms').value = qs.get('rooms');
    if (qs.get('max')) $('#fMax').value = qs.get('max');

    function readFilters() {
      return {
        cities: $$('input[name="fcity"]').filter(function (i) { return i.checked; }).map(function (i) { return i.value; }),
        type: $('#fType').value,
        rooms: $('#fRooms').value,
        max: $('#fMax').value
      };
    }

    function cityName(slug) {
      var el = $$('input[name="fcity"]').filter(function (i) { return i.value === slug; })[0];
      return el ? el.parentElement.textContent.trim() : slug;
    }

    function apply() {
      var f = readFilters();
      var visible = 0;
      cards.forEach(function (c) {
        var d = c.dataset;
        var ok = (!f.cities.length || f.cities.indexOf(d.city) !== -1) &&
          (!f.type || d.type === f.type) &&
          (!f.rooms || (f.rooms === '4' ? +d.rooms >= 4 : +d.rooms === +f.rooms)) &&
          (!f.max || (f.max === '999999999' ? +d.price >= 800000 : +d.price <= +f.max));
        c.classList.toggle('is-hidden', !ok);
        if (ok) visible++;
      });
      countEl.innerHTML = visible === cards.length
        ? '<b>' + toFa(cards.length) + '</b> ملک فعال'
        : '<b>' + toFa(visible) + '</b> ملک از ' + toFa(cards.length) + ' ملک';
      emptyEl.hidden = visible !== 0;
      // sync url
      var params = new URLSearchParams();
      if (f.cities.length === 1) params.set('city', f.cities[0]);
      if (f.type) params.set('type', f.type);
      if (f.rooms) params.set('rooms', f.rooms);
      if (f.max) params.set('max', f.max);
      var q = params.toString();
      history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
      renderChips(f);
    }

    function renderChips(f) {
      var chips = [];
      f.cities.forEach(function (c) { chips.push({ k: 'city', v: c, t: cityName(c) }); });
      if (f.type) {
        var opt = $('#fType').selectedOptions[0];
        chips.push({ k: 'type', t: opt.textContent });
      }
      if (f.rooms) chips.push({ k: 'rooms', t: $('#fRooms').selectedOptions[0].textContent });
      if (f.max) chips.push({ k: 'max', t: $('#fMax').selectedOptions[0].textContent });
      chipsEl.innerHTML = chips.map(function (c) {
        return '<span class="chip">' + esc(c.t) + '<button type="button" data-chip="' + c.k + '" aria-label="حذف فیلتر">✕</button></span>';
      }).join('');
      $$('button[data-chip]', chipsEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var k = btn.getAttribute('data-chip');
          if (k === 'city') { $$('input[name="fcity"]').forEach(function (i) { i.checked = false; }); }
          else if (k === 'type') { $('#fType').value = ''; }
          else if (k === 'rooms') { $('#fRooms').value = ''; }
          else if (k === 'max') { $('#fMax').value = ''; }
          apply();
        });
      });
    }

    function sort() {
      var v = sortSel.value;
      var dir = { 'price-asc': 1, 'price-desc': -1, 'area-desc': -1 };
      var arr = cards.slice().sort(function (a, b) {
        if (v === 'price-asc' || v === 'price-desc') return (+a.dataset.price - +b.dataset.price) * dir[v];
        return (+b.dataset.area - +a.dataset.area);
      });
      arr.forEach(function (c) { grid.appendChild(c); });
    }

    ['change'].forEach(function (ev) {
      $$('input[name="fcity"]').forEach(function (i) { i.addEventListener(ev, apply); });
      $('#fType').addEventListener(ev, apply);
      $('#fRooms').addEventListener(ev, apply);
      $('#fMax').addEventListener(ev, apply);
      sortSel.addEventListener(ev, function () { sort(); });
    });
    var clear = $('#fClear');
    if (clear) clear.addEventListener('click', function () {
      $$('input[name="fcity"]').forEach(function (i) { i.checked = false; });
      $('#fType').value = ''; $('#fRooms').value = ''; $('#fMax').value = '';
      apply();
    });

    var toggle = $('#filtersToggle'), fbody = $('#filtersBody');
    if (toggle) toggle.addEventListener('click', function () {
      var open = fbody.classList.toggle('is-open');
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    apply();
  }

  /* ---------- property detail ---------- */
  function initProperty() {
    var box = $('#propDetail');
    if (!box) return;
    var id = new URLSearchParams(location.search).get('id');
    var p = B.properties.filter(function (x) { return x.id === id; })[0];
    if (!p) {
      box.style.display = 'none';
      $('#propNotFound').hidden = false;
      return;
    }
    document.title = p.title + ' | بوسفر هوم';
    $('#crumbProp').textContent = p.cityName + '، ' + p.district;

    var ph = B.properties.filter(function (x) { return x.city === p.city && x.id !== p.id; })
      .concat(B.properties.filter(function (x) { return x.city !== p.city && x.id !== p.id; }))
      .slice(0, 3);

    var gimgs = p.images.map(function (src) {
      return { src: src, key: src.split('/').pop().replace('.jpg', ''), cap: esc(p.title) };
    });

    box.innerHTML =
      '<div class="detail__grid">' +
      '<div>' +
      '<div class="gallery">' +
      '<div class="gallery__main"><img id="gMain" src="' + gimgs[0].src + '" alt="' + esc(p.title) + '" width="' + imgSize(gimgs[0].key)[0] + '" height="' + imgSize(gimgs[0].key)[1] + '"><span class="gallery__count num" id="gCount">۱ از ' + toFa(gimgs.length) + '</span></div>' +
      '<div class="gallery__thumbs" id="gThumbs">' + gimgs.map(function (g, i) {
        var s = imgSize(g.key);
        return '<button type="button" class="' + (i === 0 ? 'is-active' : '') + '" data-i="' + i + '" aria-label="تصویر ' + toFa(i + 1) + '"><img src="' + g.src + '" alt="" width="' + s[0] + '" height="' + s[1] + '" loading="lazy"></button>';
      }).join('') + '</div></div>' +
      '<div class="detail__head"><h1>' + esc(p.title) + '</h1>' +
      '<p class="detail__loc">' + icon('pin') + '<span>' + esc(p.cityName) + '، ' + esc(p.district) + '</span></p></div>' +
      '<div class="specs">' +
      spec(icon('area'), 'متراژ', faNum(p.area) + ' متر مربع') +
      spec(icon('bed'), 'اتاق‌خواب', p.rooms ? toFa(p.rooms) + ' خواب' : '—') +
      spec(icon('bath'), 'سرویس بهداشتی', toFa(p.baths)) +
      spec(icon('layer'), 'طبقه', p.floor ? toFa(p.floor) + ' از ' + toFa(p.floors) : '—') +
      spec(icon('cal'), 'سال ساخت', toFa(p.year)) +
      spec(icon('doc'), 'کد ملک', esc(p.ref)) +
      '</div>' +
      '<section class="detail__section"><h2>درباره این ملک</h2>' +
      '<div class="detail__desc">' + p.desc.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div></section>' +
      '<section class="detail__section"><h2>ویژگی‌های ملک</h2>' +
      '<ul class="feat-list">' + p.features.map(function (f) { return '<li>' + icon('check') + '<span>' + esc(f) + '</span></li>'; }).join('') + '</ul></section>' +
      '</div>' +
      '<aside class="buybox"><div class="buybox__card">' +
      '<div class="buybox__price">' + faMoney(p.price) + '</div>' +
      '<div class="buybox__row"><span>قیمت هر متر</span><b>≈ ' + faMoney(Math.round(p.price / p.area)) + '</b></div>' +
      '<div class="buybox__row"><span>نوع ملک</span><b>' + esc(p.typeName) + '</b></div>' +
      '<div class="buybox__row"><span>شهر</span><b>' + esc(p.cityName) + '، ' + esc(p.district) + '</b></div>' +
      '<div class="buybox__row"><span>وضعیت سند</span><b>آماده انتقال</b></div>' +
      '<div class="buybox__sep"></div>' +
      '<div class="agent"><span class="agent__avatar">ه</span><div><b>هادی موسوی</b><span>مدیر املاک — پاسخ‌گوی همین ملک</span></div></div>' +
      '<div style="display:grid;gap:8px;margin-top:14px">' +
      '<a class="btn btn--primary btn--block" href="tel:+902129094466">' + icon('phone') + ' تماس مستقیم با کارشناس</a>' +
      '<a class="btn btn--gold btn--block" href="contact.html?service=amlak&prop=' + p.id + '">درخواست بازدید و مشاوره</a>' +
      '</div>' +
      '<p class="buybox__note">هزینه‌های انتقال سند و مشاوره قبل از هر پرداخت، شفاف و مکتوب اعلام می‌شود.</p>' +
      '</div></aside>' +
      '</div>' +
      '<section class="detail__section"><h2>ملک‌های مشابه</h2>' +
      '<div class="grid-cards">' + ph.map(propCardHTML).join('') + '</div></section>';

    function spec(ic, k, v) {
      return '<div class="spec"><span>' + ic + k + '</span><b>' + v + '</b></div>';
    }

    // gallery interactions
    var mainImg = $('#gMain'), countEl = $('#gCount');
    $$('#gThumbs button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = +btn.getAttribute('data-i');
        $$('#gThumbs button').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        mainImg.parentElement.classList.add('is-swapping');
        setTimeout(function () {
          var s = imgSize(gimgs[i].key);
          mainImg.src = gimgs[i].src;
          mainImg.width = s[0]; mainImg.height = s[1];
          mainImg.parentElement.classList.remove('is-swapping');
        }, 120);
        countEl.textContent = toFa(i + 1) + ' از ' + toFa(gimgs.length);
      });
    });
  }

  /* ---------- single post ---------- */
  function initPost() {
    var box = $('#postBody');
    if (!box) return;
    var id = new URLSearchParams(location.search).get('id');
    var idx = B.posts.map(function (b) { return b.id; }).indexOf(id);
    if (idx === -1) {
      box.style.display = 'none';
      $('#postNotFound').hidden = false;
      return;
    }
    var b = B.posts[idx];
    document.title = b.title + ' | بوسفر هوم';
    $('#crumbProp') && ($('#crumbProp').textContent = b.tag);

    var body = b.content.map(function (blk) {
      if (typeof blk === 'string') return '<p>' + esc(blk) + '</p>';
      if (blk.h) return '<h3>' + esc(blk.h) + '</h3>';
      if (blk.q) return '<blockquote>«' + esc(blk.q) + '»</blockquote>';
      if (blk.list) return '<ul>' + blk.list.map(function (li) { return '<li>' + esc(li) + '</li>'; }).join('') + '</ul>';
      return '';
    }).join('');

    var size = imgSize(b.img.split('/').pop().replace('.jpg', ''));
    var prev = B.posts[idx - 1], next = B.posts[idx + 1];
    var nav = '';
    if (prev) nav += '<a class="btn btn--outline btn--sm" href="post.html?id=' + prev.id + '">' + esc(prev.title.slice(0, 34)) + '…</a>';
    if (next) nav += '<a class="btn btn--outline btn--sm" href="post.html?id=' + next.id + '">' + esc(next.title.slice(0, 34)) + '…</a>';
    var related = B.posts.filter(function (x) { return x.id !== b.id; }).slice(0, 3);

    box.innerHTML =
      '<div class="article__meta"><span class="tagpill">' + esc(b.tag) + '</span>' +
      '<span>' + icon('cal') + '<span>' + esc(b.date) + '</span></span>' +
      '<span>' + icon('clock') + '<span>' + toFa(b.read) + ' دقیقه مطالعه</span></span></div>' +
      '<h1>' + esc(b.title) + '</h1>' +
      '<div class="article__cover"><img src="' + b.img + '" alt="' + esc(b.title) + '" width="' + size[0] + '" height="' + size[1] + '"></div>' +
      '<div class="prose">' + body + '</div>' +
      '<div class="article__tags"><span class="tagpill">' + esc(b.tag) + '</span><span class="tagpill">ترکیه</span><span class="tagpill">ایرانی‌ها</span></div>' +
      (nav ? '<div class="article__nav">' + nav + '</div>' : '') +
      '<section class="related"><h2>مطالب مرتبط</h2><div class="post-list" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">' +
      related.map(postCardHTML).join('') + '</div></section>';
  }

  /* ---------- contact ---------- */
  function initContact() {
    var form = $('#contactForm');
    if (!form) return;
    var qs = new URLSearchParams(location.search);
    var svc = qs.get('service');
    if (svc && ['amlak', 'daneshgah', 'eghamat', 'sherkat', 'other'].indexOf(svc) !== -1) {
      $('#cf-service').value = svc;
    }
    var propId = qs.get('prop');
    if (propId) {
      var p = B.properties.filter(function (x) { return x.id === propId; })[0];
      if (p && !$('#cf-msg').value) {
        $('#cf-msg').value = 'سلام. برای بازدید و مشاوره ملک «' + p.title + '» (کد ' + p.ref + '، ' + p.cityName + '، ' + faMoney(p.price) + ') درخواست دارم.';
      }
    }

    function mark(id, bad) { $('#' + id).classList.toggle('invalid', bad); return !bad; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#cf-name').value.trim();
      var phone = $('#cf-phone').value.replace(/[^\d]/g, '');
      var email = $('#cf-email').value.trim();
      var service = $('#cf-service').value;
      var msg = $('#cf-msg').value.trim();
      var ok = true;
      ok = mark('fld-name', name.length < 3) && ok;
      ok = mark('fld-phone', phone.length < 10) && ok;
      ok = mark('fld-email', email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) && ok;
      ok = mark('fld-service', service === '') && ok;
      ok = mark('fld-msg', msg.length < 10) && ok;
      if (!ok) {
        var firstBad = $('.field.invalid input, .field.invalid select, .field.invalid textarea');
        if (firstBad) firstBad.focus();
        return;
      }
      form.style.display = 'none';
      var s = $('#formSuccess');
      s.classList.add('is-shown');
      s.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    ['input', 'change'].forEach(function (ev) {
      $$('.field input, .field select, .field textarea', form).forEach(function (el) {
        el.addEventListener(ev, function () {
          var w = el.closest('.field');
          if (w && w.classList.contains('invalid')) {
            if (el.value && el.value.trim().length > 1) w.classList.remove('invalid');
          }
        });
      });
    });
  }

  /* ---------- boot ---------- */
  var page = document.body.getAttribute('data-page');
  if (page === 'properties') initArchive();
  if (page === 'property') initProperty();
  if (page === 'post') initPost();
  if (page === 'contact') initContact();
})();
