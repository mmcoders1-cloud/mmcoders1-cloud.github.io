(function () {
  "use strict";

  var D = window.RAL_DATA || {};
  var RAL = window.RAL;
  if (!RAL) return;

  var $ = RAL.$;
  var $$ = RAL.$$;
  var esc = RAL.esc;
  var cars = D.cars || [];

  var views = [
    { label: "نمای جانبی", art: "art--steel", transform: "" },
    { label: "نمای مقابل", art: "art--ember", transform: "scaleX(-1)" },
    { label: "جزئیات جلو", art: "art--sand", transform: "scale(1.7) translate(14%, 8%)" },
    { label: "جزئیات عقب", art: "art--violet", transform: "scale(1.7) translate(-14%, 8%)" }
  ];

  function toEnDigits(value) {
    return String(value)
      .replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); });
  }

  function notFound() {
    var page = $("#carPage");
    if (!page) return;
    page.innerHTML =
      '<section class="section" style="padding-top:calc(var(--header-h) + 80px)">' +
        '<div class="container">' +
          '<div class="empty-state" style="max-width:560px;margin-inline:auto">' +
            RAL.icon("search") +
            "<div><b>این خودرو پیدا نشد</b><p class=\"small muted-2\">ممکن است آگهی حذف شده باشد یا نشانی را اشتباه وارد کرده باشید.</p></div>" +
            '<a class="btn btn-gold btn-sm" href="cars.html">بازگشت به فهرست خودروها</a>' +
          "</div>" +
        "</div>" +
      "</section>";
  }

  /* ---------- header ---------- */
  function renderHead(car) {
    var host = $("#carHead");
    var crumb = $("#carCrumb");
    if (crumb) crumb.textContent = car.title;
    if (!host) return;
    host.innerHTML =
      '<div class="row wrap" style="gap:8px">' +
        '<span class="badge badge-green">' + RAL.icon("check") + " موجود</span>" +
        (car.badges || []).map(function (b) { return '<span class="badge">' + esc(b) + "</span>"; }).join("") +
        '<span class="badge badge-gold">' + esc(car.body) + "</span>" +
      "</div>" +
      '<h1 style="font-size:clamp(1.6rem,3.4vw,2.35rem);margin:14px 0 10px">' + esc(car.title) + "</h1>" +
      '<div class="row wrap" style="gap:16px;font-size:.84rem;color:var(--muted)">' +
        "<span>" + RAL.icon("pin") + esc(car.city) + "</span>" +
        "<span>" + RAL.icon("calendar") + "مدل " + RAL.toFa(car.year) + "</span>" +
        "<span>" + RAL.icon("gauge") + RAL.fmt(car.km) + " کیلومتر</span>" +
        "<span>" + RAL.icon("cog") + esc(car.engine) + "</span>" +
      "</div>";
  }

  /* ---------- summary ---------- */
  function renderSummary(car) {
    var host = $("#summaryPanel");
    if (!host) return;
    var up = (car.change || 0) >= 0;
    var cells = [
      ["سال ساخت", RAL.toFa(car.year)],
      ["کارکرد", RAL.fmt(car.km) + " کیلومتر"],
      ["بدنه", car.body],
      ["سوخت", car.fuel]
    ];

    host.innerHTML =
      '<div class="row-between" style="margin-bottom:14px">' +
        '<span class="badge badge-green">' + RAL.icon("shield") + " گارانتی اصالت</span>" +
        '<span class="small muted-2">کد آگهی: ' + RAL.toFa(2034 + car.title.length) + "</span>" +
      "</div>" +
      '<h2 style="font-size:1.22rem">' + esc(car.title) + "</h2>" +
      '<p class="small muted-2">' + esc(car.brandEn) + " · " + esc(car.model) + "</p>" +
      '<div class="mt-16" style="padding:16px 18px;border-radius:14px;background:rgba(217,184,119,.07);border:1px solid rgba(217,184,119,.22)">' +
        '<span class="small muted-2">قیمت پیشنهادی</span>' +
        '<div style="font-size:1.45rem;font-weight:800;color:var(--gold-strong);line-height:1.5">' + RAL.shortMoney(car.price) + "</div>" +
        '<span class="price-delta ' + (up ? "green" : "red") + '">' + RAL.icon("chart") +
          (up ? "+" : "−") + RAL.pct(car.change) + " نسبت به ماه گذشته</span>" +
      "</div>" +
      '<div class="spec-table mt-16">' + cells.map(function (c) {
        return "<div><span>" + c[0] + "</span><b>" + esc(c[1]) + "</b></div>";
      }).join("") + "</div>" +
      '<div class="stack mt-16" style="gap:10px">' +
        '<a class="btn btn-gold btn-block" href="#request">ثبت درخواست خرید</a>' +
        '<div class="row" style="gap:10px">' +
          '<a class="btn btn-ghost" style="flex:1" href="tel:02191004455">' + RAL.icon("phone") + " تماس با کارشناس</a>" +
          '<button class="btn btn-ghost" type="button" data-share-car aria-label="اشتراک‌گذاری" style="width:52px;padding:0">' + RAL.icon("share") + "</button>" +
        "</div>" +
      "</div>" +
      '<p class="form-note mt-16">' + RAL.icon("lock") + " پرداخت و انتقال سند با نظارت کارشناس انجام می‌شود.</p>";
  }

  /* ---------- gallery ---------- */
  function renderGallery(car) {
    var main = $("#galleryMain");
    var image = $("#galleryImage");
    var label = $("#galleryLabel");
    var thumbs = $("#galleryThumbs");
    if (!main || !thumbs) return;

    var set = (window.RAL_PHOTOS && window.RAL_PHOTOS.cars && window.RAL_PHOTOS.cars[car.id]) || null;
    var photos = set && set.photos ? set.photos : [];

    if (photos.length) {
      thumbs.innerHTML = photos.map(function (src, index) {
        return '<button class="gthumb' + (index === 0 ? " is-active" : "") + '" type="button" data-view="' + index + '" aria-label="تصویر ' + RAL.toFa(index + 1) + '">' +
          '<img src="' + RAL.thumb(src, 400) + '" alt="" loading="lazy" onerror="this.style.opacity=0">' +
        "</button>";
      }).join("");

      if (image) {
        image.classList.add("gallery-photo");
        image.alt = car.title;
        image.onerror = function () {
          image.onerror = null;
          image.classList.remove("gallery-photo");
          image.src = "assets/img/car-line.svg";
          if (label) label.textContent = "نمای جانبی";
        };
      }

      function applyPhoto(index) {
        if (image && image.getAttribute("src") !== photos[index]) image.src = photos[index];
        if (label) label.textContent = "تصویر " + RAL.toFa(index + 1) + " از " + RAL.toFa(photos.length);
        $$(".gthumb", thumbs).forEach(function (t, i) { t.classList.toggle("is-active", i === index); });
      }

      thumbs.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-view]");
        if (!btn) return;
        applyPhoto(Number(btn.getAttribute("data-view")));
      });

      applyPhoto(0);

      if (set.credit) {
        var credit = document.createElement("p");
        credit.className = "gallery-credit";
        credit.innerHTML = 'منبع تصویر: <a href="' + set.credit + '" target="_blank" rel="noopener">Wikimedia Commons</a>';
        thumbs.parentNode.insertBefore(credit, thumbs.nextSibling);
      }
      return;
    }

    thumbs.innerHTML = views.map(function (view, index) {
      return '<button class="gthumb ' + view.art + (index === 0 ? " is-active" : "") + '" type="button" data-view="' + index + '" aria-label="' + view.label + '">' +
        '<img src="assets/img/car-line.svg" alt="" style="transform:' + view.transform + '">' +
      "</button>";
    }).join("");

    function apply(index) {
      var view = views[index];
      main.className = "gallery-main " + view.art;
      if (label) label.textContent = view.label;
      if (image) image.style.transform = view.transform;
      $$(".gthumb", thumbs).forEach(function (t, i) { t.classList.toggle("is-active", i === index); });
    }

    thumbs.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-view]");
      if (!btn) return;
      apply(Number(btn.getAttribute("data-view")));
    });

    apply(0);
  }

  /* ---------- chart ---------- */
  var currentCar = null;
  var chartMode = "week";

  function smoothPath(points) {
    var d = "M" + points[0][0].toFixed(1) + "," + points[0][1].toFixed(1);
    for (var i = 1; i < points.length; i++) {
      var prev = points[i - 1];
      var cur = points[i];
      var mid = (prev[0] + cur[0]) / 2;
      d += "C" + mid.toFixed(1) + "," + prev[1].toFixed(1) + " " + mid.toFixed(1) + "," + cur[1].toFixed(1) + " " + cur[0].toFixed(1) + "," + cur[1].toFixed(1);
    }
    return d;
  }

  function renderChart() {
    if (!currentCar) return;
    var svg = $("#priceChart");
    var wrap = $("#chartWrap");
    var tooltip = $("#chartTooltip");
    var delta = $("#chartDelta");
    var summary = $("#chartSummary");
    if (!svg) return;

    var history = RAL.priceHistory(currentCar, chartMode);
    var values = history.values;
    var labels = history.labels;
    var n = values.length;

    var w = 760;
    if (wrap && wrap.clientWidth) {
      w = Math.max(300, Math.min(760, Math.round(wrap.clientWidth)));
    }
    var h = Math.round(Math.min(280, Math.max(200, w * 0.42)));
    var pad = { l: w < 480 ? 8 : 14, r: w < 480 ? 8 : 14, t: 26, b: 34 };
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);

    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    var span = max - min || max * 0.02;
    var low = min - span * 0.35;
    var high = max + span * 0.35;

    var step = (w - pad.l - pad.r) / (n - 1);
    function xAt(i) { return w - pad.r - i * step; }
    function yAt(v) { return pad.t + (1 - (v - low) / (high - low)) * (h - pad.t - pad.b); }

    var points = values.map(function (v, i) { return [xAt(i), yAt(v)]; });
    var baseline = h - pad.b;
    var line = smoothPath(points);
    var area = line + "L" + points[n - 1][0].toFixed(1) + "," + baseline + "L" + points[0][0].toFixed(1) + "," + baseline + "Z";

    var trendValues = values.map(function (v, i) {
      return values[0] + (values[n - 1] - values[0]) * (i / (n - 1));
    });
    var trendPoints = trendValues.map(function (v, i) { return [xAt(i), yAt(v)]; });
    var trendLine = smoothPath(trendPoints);

    var grid = "";
    for (var g = 0; g <= 3; g++) {
      var gy = pad.t + (g / 3) * (h - pad.t - pad.b);
      grid += '<line x1="' + pad.l + '" y1="' + gy.toFixed(1) + '" x2="' + (w - pad.r) + '" y2="' + gy.toFixed(1) + '" stroke="rgba(255,255,255,.06)" stroke-width="1"/>';
    }

    var labelStep = n > 9 ? 2 : (w < 480 ? 2 : 1);
    var xLabels = labels.map(function (text, i) {
      if (i % labelStep !== 0) return "";
      return '<text x="' + xAt(i).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="10" fill="#7c828b">' + esc(text) + "</text>";
    }).join("");

    var dots = points.map(function (p, i) {
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4" fill="#0b0d10" stroke="#d9b877" stroke-width="2"/>' +
        '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="15" fill="transparent" data-point="' + i + '"/>';
    }).join("");

    svg.innerHTML =
      '<defs>' +
        '<linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#d9b877" stop-opacity=".26"/>' +
          '<stop offset="1" stop-color="#d9b877" stop-opacity="0"/>' +
        "</linearGradient>" +
      "</defs>" +
      grid +
      '<path d="' + area + '" fill="url(#areaGrad)"/>' +
      '<path d="' + trendLine + '" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="1.6" stroke-dasharray="5 6"/>' +
      '<path d="' + line + '" fill="none" stroke="#d9b877" stroke-width="2.6" stroke-linecap="round"/>' +
      dots +
      xLabels +
      (w >= 480
        ? '<text x="' + (w - pad.r) + '" y="' + (pad.t - 8) + '" text-anchor="end" font-size="10" fill="#7c828b">' + RAL.shortMoney(max) + "</text>" +
          '<text x="' + (w - pad.r) + '" y="' + (h - pad.b + 22) + '" text-anchor="end" font-size="10" fill="#7c828b">' + RAL.shortMoney(min) + "</text>"
        : "");

    var change = ((values[n - 1] - values[0]) / values[0]) * 100;
    var up = change >= 0;
    if (delta) {
      delta.className = "price-delta " + (up ? "green" : "red");
      delta.innerHTML = RAL.icon("chart") + (up ? "+" : "−") + RAL.pct(change) +
        ' <span class="small muted-2">در ' + (chartMode === "week" ? "۸ هفته" : "۱۲ ماه") + "</span>";
    }
    if (summary) {
      summary.textContent = "کمترین " + RAL.shortMoney(min) + " · بیشترین " + RAL.shortMoney(max) +
        " · میانگین " + RAL.shortMoney(Math.round(values.reduce(function (a, b) { return a + b; }, 0) / n));
    }

    if (!wrap || !tooltip) return;

    function showTip(dot) {
      var index = Number(dot.getAttribute("data-point"));
      var rect = dot.getBoundingClientRect();
      var box = wrap.getBoundingClientRect();
      tooltip.innerHTML = "<b>" + esc(labels[index]) + "</b><br>" + RAL.money(values[index]);
      tooltip.style.left = (rect.left - box.left + rect.width / 2) + "px";
      tooltip.style.top = (rect.top - box.top) + "px";
      tooltip.classList.add("is-on");
    }

    $$("[data-point]", svg).forEach(function (dot) {
      dot.addEventListener("mouseenter", function () { showTip(dot); });
      dot.addEventListener("pointerdown", function () { showTip(dot); });
      dot.addEventListener("mouseleave", function () { tooltip.classList.remove("is-on"); });
    });
  }

  /* ---------- specs ---------- */
  function renderSpecs(car) {
    var table = $("#specTable");
    var chips = $("#featureChips");
    var desc = $("#carDesc");
    var count = $("#specCount");

    var rows = [
      ["برند", car.brand],
      ["مدل", car.model],
      ["سال ساخت", RAL.toFa(car.year)],
      ["کارکرد", RAL.fmt(car.km) + " کیلومتر"],
      ["رنگ", car.color],
      ["بدنه", car.body],
      ["سوخت", car.fuel],
      ["گیربکس", car.gear],
      ["موتور", car.engine],
      ["قدرت", RAL.toFa(car.power) + " اسب بخار"],
      ["شتاب ۰ تا ۱۰۰", RAL.toFa(car.accel.toFixed(1).replace(".", "٫")) + " ثانیه"],
      ["سیستم محرک", car.drive]
    ];

    if (table) {
      table.innerHTML = rows.map(function (row) {
        return "<div><span>" + row[0] + "</span><b>" + esc(row[1]) + "</b></div>";
      }).join("");
    }
    if (count) count.textContent = RAL.toFa(rows.length) + " مشخصه";

    if (chips) {
      chips.innerHTML = (car.features || []).map(function (f) {
        return "<span>" + RAL.icon("check") + esc(f) + "</span>";
      }).join("");
    }
    if (desc) desc.textContent = car.desc;
  }

  /* ---------- similar ---------- */
  function renderSimilar(car) {
    var section = $("#similarSection");
    var grid = $("#similarCars");
    if (!section || !grid) return;

    var list = cars.filter(function (c) {
      return c.id !== car.id && (c.brand === car.brand || c.body === car.body);
    }).slice(0, 3);

    if (list.length < 3) {
      cars.forEach(function (c) {
        if (list.length >= 3) return;
        if (c.id === car.id) return;
        if (list.some(function (x) { return x.id === c.id; })) return;
        list.push(c);
      });
    }

    if (!list.length) return;
    section.hidden = false;
    grid.innerHTML = list.map(function (c) { return RAL.cardCar(c); }).join("");
  }

  /* ---------- request form ---------- */
  function initForm(car) {
    var form = $("#carRequestForm");
    var hidden = $("#cr-car");
    if (hidden) hidden.value = car.id;
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#cr-name");
      var phone = $("#cr-phone");
      var terms = $("#cr-terms");
      var city = $("#cr-city");
      var time = $("#cr-time");
      var note = $("#cr-note");

      if (!name.value.trim() || name.value.trim().length < 3) {
        RAL.toast("نام و نام خانوادگی را کامل وارد کنید.", "error");
        name.focus();
        return;
      }

      var digits = toEnDigits(phone.value).replace(/\D/g, "");
      if (!/^09\d{9}$/.test(digits)) {
        RAL.toast("شمارهٔ موبایل معتبر نیست (مثال: ۰۹۱۲۱۲۳۴۵۶۷).", "error");
        phone.focus();
        return;
      }

      if (terms && !terms.checked) {
        RAL.toast("برای ادامه، پذیرش قوانین را تأیید کنید.", "error");
        terms.focus();
        return;
      }

      var code = RAL.trackingCode();
      RAL.saveRequest({
        id: "car-" + Date.now(),
        code: code,
        type: "car",
        title: car.title,
        subject: car.title,
        name: name.value.trim(),
        phone: digits,
        city: city ? city.value : "تهران",
        time: time ? time.value : "",
        price: car.price,
        status: "new",
        note: note ? note.value.trim() : "",
        date: new Date().toISOString()
      });

      form.innerHTML =
        '<div class="panel-head"><div><h3>درخواست شما ثبت شد</h3><p>کارشناس فروش با شما تماس می‌گیرد.</p></div>' +
          '<span class="badge badge-green">' + RAL.icon("check") + " ثبت شد</span></div>" +
        '<div class="panel-body">' +
          '<div class="empty-state" style="border-style:solid;border-color:rgba(78,201,160,.35);background:rgba(78,201,160,.05);gap:16px">' +
            '<span style="width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:rgba(78,201,160,.12);border:1px solid rgba(78,201,160,.4);color:var(--green)">' + RAL.icon("check") + "</span>" +
            "<div><b>کد پیگیری شما</b><div style=\"font-size:1.4rem;font-weight:800;color:var(--gold-strong);letter-spacing:.05em\">" + code + "</div></div>" +
            '<div class="panel" style="width:100%;padding:14px;border-radius:12px;text-align:start">' +
              '<div class="summary-row"><span>خودرو</span><b>' + esc(car.title) + "</b></div>" +
              '<div class="summary-row"><span>زمان تماس</span><span>' + esc(time ? time.value : "اولین فرصت") + "</span></div>" +
              '<div class="summary-row"><span>وضعیت</span><span class="status status-new">درخواست جدید</span></div>' +
            "</div>" +
            '<p class="small muted-2">این کد را نگه دارید؛ با آن می‌توانید وضعیت درخواست را در داشبورد پیگیری کنید.</p>' +
            '<div class="row wrap" style="justify-content:center">' +
              '<a class="btn btn-soft btn-sm" href="dashboard.html">پیگیری در داشبورد</a>' +
              '<a class="btn btn-ghost btn-sm" href="cars.html">مشاهدهٔ خودروهای دیگر</a>' +
            "</div>" +
          "</div>" +
        "</div>";

      RAL.toast("درخواست خرید ثبت شد؛ کد پیگیری " + code);
      form.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* ---------- init ---------- */
  function init() {
    var params = new URLSearchParams(location.search);
    var id = params.get("id");
    var car = cars.filter(function (c) { return c.id === id; })[0];

    if (!car) {
      notFound();
      return;
    }

    currentCar = car;
    document.title = car.title + " | رویال اتولند";
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", car.desc);

    renderHead(car);
    renderSummary(car);
    renderGallery(car);
    renderSpecs(car);
    renderChart();
    renderSimilar(car);
    initForm(car);

    var tabs = $("#chartTabs");
    if (tabs) {
      tabs.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-range]");
        if (!btn) return;
        chartMode = btn.getAttribute("data-range");
        $$(".tab", tabs).forEach(function (t) { t.classList.toggle("is-active", t === btn); });
        renderChart();
      });
    }

    document.addEventListener("click", function (e) {
      if (!e.target.closest("[data-share-car]")) return;
      RAL.share(car.title, car.desc);
    });

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (currentCar) renderChart();
      }, 180);
    });

    if (RAL.reveal) RAL.reveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
