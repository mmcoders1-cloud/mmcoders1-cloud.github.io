/* پنل هنرمند — نمایشی */
(function () {
  "use strict";
  var A = window.APP, D = window.DATA;

  var ME = "negare";
  var COMMISSION = D.defaultCommission;

  /* ---- sample artist works (real images) ---- */
  var MY_WORKS = [
    { art: "art-05", status: "published", views: 3820, sold: 24 },
    { art: "art-14", status: "published", views: 2140, sold: 12 },
    { art: "art-11", status: "pending", views: 0, sold: 0 },
    { art: "art-21", status: "published", views: 1685, sold: 9 },
    { art: "art-30", status: "draft", views: 0, sold: 0 },
    { art: "art-23", status: "pending", views: 0, sold: 0 },
    { art: "art-16", status: "published", views: 2970, sold: 17 },
    { art: "art-20", status: "published", views: 1210, sold: 6 }
  ];

  var STATUS_FA = { published: "منتشرشده", pending: "در انتظار تأیید", draft: "پیش‌نویس" };
  var STATUS_CLS = { published: "badge-ok", pending: "badge-warn", draft: "badge-soft" };

  var ORDERS = [
    { code: "GH-۱۰۴۲۸۸", art: "art-05", buyer: "سارا م.", size: "۵۰×۷۰", frame: "بلوط", qty: 1, total: 6820000, status: "تحویل شده", date: "۱۲ مهر" },
    { code: "GH-۱۰۴۲۷۱", art: "art-14", buyer: "امیر ک.", size: "۷۰×۱۰۰", frame: "مشکی", qty: 2, total: 14320000, status: "ارسال شده", date: "۹ مهر" },
    { code: "GH-۱۰۴۲۵۰", art: "art-16", buyer: "نگار ر.", size: "۳۰×۴۰", frame: "بدون قاب", qty: 1, total: 4300000, status: "در حال چاپ", date: "۷ مهر" },
    { code: "GH-۱۰۴۲۳۳", art: "art-21", buyer: "کیوان ص.", size: "۵۰×۷۰", frame: "سفید", qty: 1, total: 4850000, status: "تحویل شده", date: "۳ مهر" },
    { code: "GH-۱۰۴۱۹۸", art: "art-20", buyer: "مریم ت.", size: "۱۰۰×۱۴۰", frame: "ورق‌طلا", qty: 1, total: 12360000, status: "تحویل شده", date: "۲۸ شهریور" },
    { code: "GH-۱۰۴۱۷۵", art: "art-11", buyer: "حسین ن.", size: "۵۰×۷۰", frame: "گردو", qty: 1, total: 6030000, status: "ارسال شده", date: "۲۴ شهریور" }
  ];

  var PAYOUTS = [
    { id: "TS-۹۰۲۱", date: "۱ مهر ۱۴۰۴", gross: 41200000, commission: 6180000, net: 35020000, status: "واریز شد" },
    { id: "TS-۸۹۷۷", date: "۱ شهریور ۱۴۰۴", gross: 33800000, commission: 5070000, net: 28730000, status: "واریز شد" },
    { id: "TS-۸۹۳۰", date: "۱ مرداد ۱۴۰۴", gross: 27400000, commission: 4110000, net: 23290000, status: "واریز شد" },
    { id: "TS-۹۰۴۴", date: "۱ آبان ۱۴۰۴", gross: 18600000, commission: 2790000, net: 15810000, status: "در انتظار" }
  ];

  /* =========================================================
     stats
     ========================================================= */
  function initStats() {
    var mount = document.getElementById("dash-stats");
    if (!mount) return;
    var published = MY_WORKS.filter(function (x) { return x.status === "published"; });
    var totalSold = published.reduce(function (n, x) { return n + x.sold; }, 0);
    var revenue = ORDERS.reduce(function (n, o) { return n + o.total; }, 0);
    var net = Math.round(revenue * (1 - COMMISSION / 100));

    var stats = [
      { i: "box", l: "سفارش‌ها", v: A.toFa(ORDERS.length), s: "۲ سفارش در انتظار ارسال", cls: "up" },
      { i: "wallet", l: "درآمد این ماه", v: A.priceFull(net), s: "پس از کسر کمیسیون", cls: "up" },
      { i: "image", l: "آثار منتشرشده", v: A.toFa(published.length), s: A.toFa(MY_WORKS.length - published.length) + " اثر در انتظار تأیید", cls: "" },
      { i: "chart", l: "مجموع فروش", v: A.toFa(totalSold) + " نسخه", s: "میانگین ۱۴ نسخه در ماه", cls: "up" }
    ];
    mount.innerHTML = stats.map(function (x) {
      return '<div class="stat"><div class="stat-top"><span>' + A.esc(x.l) + '</span>' +
        '<span class="stat-ico" data-icon="' + x.i + '"></span></div>' +
        "<b>" + A.esc(x.v) + "</b>" +
        '<small class="' + x.cls + '">' + A.esc(x.s) + "</small></div>";
    }).join("");
    A.hydrateIcons(mount);
  }

  /* =========================================================
     chart
     ========================================================= */
  function initChart() {
    var mount = document.getElementById("dash-chart");
    if (!mount) return;
    var months = [
      { m: "اردیبهشت", v: 12 }, { m: "خرداد", v: 18 }, { m: "تیر", v: 15 },
      { m: "مرداد", v: 27 }, { m: "شهریور", v: 34 }, { m: "مهر", v: 41 }
    ];
    var max = Math.max.apply(null, months.map(function (x) { return x.v; }));
    mount.innerHTML = months.map(function (x) {
      var h = Math.round(x.v / max * 100);
      return '<div class="bar-col" title="' + A.esc(x.m) + ': ' + A.toFa(x.v) + ' میلیون تومان">' +
        '<span class="tiny muted">' + A.toFa(x.v) + "</span>" +
        '<div class="bar" style="height:' + h + '%"></div>' +
        "<span>" + A.esc(x.m) + "</span></div>";
    }).join("");
  }

  /* =========================================================
     commission split (overview)
     ========================================================= */
  function initSplit() {
    var mount = document.getElementById("dash-split");
    if (!mount) return;
    var artistPct = 100 - COMMISSION;
    mount.innerHTML = '<div class="split-artist" style="width:' + artistPct + '%">هنرمند ' + A.toFa(artistPct) + "٪</div>" +
      '<div class="split-site" style="width:' + COMMISSION + '%">سایت ' + A.toFa(COMMISSION) + "٪</div>";
    var c = document.getElementById("dash-commission");
    if (c) c.textContent = A.toFa(COMMISSION) + "٪";
  }

  /* =========================================================
     works table
     ========================================================= */
  function initWorks() {
    var mount = document.getElementById("dash-works");
    var sel = document.getElementById("works-status");
    if (!mount) return;

    function paint() {
      var f = sel ? sel.value : "";
      var rows = MY_WORKS.filter(function (x) { return !f || x.status === f; });
      if (!rows.length) {
        mount.innerHTML = '<div class="empty-state" style="padding:34px"><p class="muted" style="margin:0">اثری با این وضعیت وجود ندارد.</p></div>';
        return;
      }
      mount.innerHTML = '<table class="data"><thead><tr>' +
        "<th>اثر</th><th>وضعیت</th><th>قیمت پایه</th><th>بازدید</th><th>فروش</th><th>عملیات</th>" +
        "</tr></thead><tbody>" + rows.map(function (x) {
          var w = A.artwork(x.art);
          return "<tr><td><div class=\"cell-art\">" + A.imgTag(A.imageFor(w), w.title, "", ' width="46" height="46"') +
            "<div><b>" + A.esc(w.title) + "</b><span>" + A.esc(A.artist(w.artistId) ? "دسته: " + (A.category(w.cat) ? A.category(w.cat).title : "") : "") + "</span></div></div></td>" +
            '<td><span class="badge ' + STATUS_CLS[x.status] + '">' + STATUS_FA[x.status] + "</span></td>" +
            "<td>" + A.priceFull(w.price) + "</td>" +
            "<td>" + A.toFa(x.views) + "</td>" +
            "<td>" + A.toFa(x.sold) + "</td>" +
            '<td class="actions"><button class="btn btn-ghost btn-sm" type="button" data-edit="' + A.attr(w.id) + '" title="ویرایش">' + window.icon("edit", "ico-sm") + "</button>" +
            '<button class="btn btn-ghost btn-sm" type="button" data-del="' + A.attr(w.id) + '" title="حذف">' + window.icon("trash", "ico-sm") + "</button></td></tr>";
        }).join("") + "</tbody></table>";
      A.hydrateIcons(mount);
    }

    if (sel) sel.addEventListener("change", paint);
    paint();

    mount.addEventListener("click", function (e) {
      var ed = e.target.closest("[data-edit]");
      if (ed) { A.toast("ویرایش اثر: " + ed.getAttribute("data-edit") + " (نمایشی)", "edit"); return; }
      var dl = e.target.closest("[data-del]");
      if (dl) {
        var id = dl.getAttribute("data-del");
        if (confirm("این اثر از فهرست نمایشی حذف شود؟")) {
          MY_WORKS = MY_WORKS.filter(function (x) { return x.art !== id; });
          paint();
          A.toast("اثر حذف شد (نمایشی)", "trash");
        }
      }
    });
  }

  /* =========================================================
     orders table
     ========================================================= */
  function initOrders() {
    var mount = document.getElementById("dash-orders");
    var sel = document.getElementById("orders-status");
    var recent = document.getElementById("dash-recent");
    if (!mount) return;

    function rowsFor(f) {
      return ORDERS.filter(function (o) { return !f || o.status === f; });
    }
    function table(list, compact) {
      return '<table class="data"><thead><tr><th>کد سفارش</th><th>اثر</th>' +
        (compact ? "" : "<th>خریدار</th><th>مشخصات</th>") +
        "<th>تعداد</th><th>مبلغ</th><th>وضعیت</th><th>تاریخ</th></tr></thead><tbody>" +
        list.map(function (o) {
          var w = A.artwork(o.art);
          var stCls = o.status === "تحویل شده" ? "badge-ok" : (o.status === "ارسال شده" ? "badge-warn" : "badge-soft");
          return "<tr><td><b>" + A.esc(o.code) + "</b></td>" +
            "<td><div class=\"cell-art\">" + A.imgTag(A.imageFor(w), w.title, "", ' width="46" height="46"') + "<b>" + A.esc(w.title) + "</b></div></td>" +
            (compact ? "" : "<td>" + A.esc(o.buyer) + "</td><td>" + A.esc(o.size) + " · " + A.esc(o.frame) + "</td>") +
            "<td>" + A.toFa(o.qty) + "</td><td>" + A.priceFull(o.total) + "</td>" +
            '<td><span class="badge ' + stCls + '">' + A.esc(o.status) + "</span></td><td>" + A.esc(o.date) + "</td></tr>";
        }).join("") + "</tbody></table>";
    }

    function paint() { mount.innerHTML = table(rowsFor(sel ? sel.value : ""), false); A.hydrateIcons(mount); }
    if (sel) sel.addEventListener("change", paint);
    paint();
    if (recent) { recent.innerHTML = table(ORDERS.slice(0, 4), true); A.hydrateIcons(recent); }
  }

  /* =========================================================
     earnings + live commission calculator
     ========================================================= */
  function initEarnings() {
    var mount = document.getElementById("earn-stats");
    if (mount) {
      var gross = PAYOUTS.reduce(function (n, p) { return n + p.gross; }, 0);
      var comm = PAYOUTS.reduce(function (n, p) { return n + p.commission; }, 0);
      var net = PAYOUTS.reduce(function (n, p) { return n + p.net; }, 0);
      mount.innerHTML = [
        { i: "chart", l: "مجموع فروش", v: A.priceFull(gross), s: "چهار دوره اخیر" },
        { i: "percent", l: "کمیسیون کسرشده", v: A.priceFull(comm), s: "میانگین " + A.toFa(COMMISSION) + "٪" },
        { i: "wallet", l: "مجموع دریافتی", v: A.priceFull(net), s: "واریز به شبا" },
        { i: "clock", l: "در انتظار تسویه", v: A.priceFull(15810000), s: "دوره آبان" }
      ].map(function (x) {
        return '<div class="stat"><div class="stat-top"><span>' + A.esc(x.l) + '</span><span class="stat-ico" data-icon="' + x.i + '"></span></div>' +
          "<b>" + A.esc(x.v) + '</b><small>' + A.esc(x.s) + "</small></div>";
      }).join("");
      A.hydrateIcons(mount);
    }

    var amount = document.getElementById("calc-amount");
    var comm = document.getElementById("calc-comm");
    var commLabel = document.getElementById("calc-comm-label");
    if (!amount || !comm) return;

    function calc() {
      var g = Math.max(0, Number(A.toEn(amount.value)) || 0);
      var p = Number(comm.value);
      var siteShare = Math.round(g * p / 100);
      var artistShare = g - siteShare;
      var fee = Math.round(artistShare * 0.03);
      var net = artistShare - fee;

      commLabel.textContent = A.toFa(p) + "٪";
      document.getElementById("calc-artist").textContent = A.priceFull(artistShare);
      document.getElementById("calc-site").textContent = A.priceFull(siteShare);
      document.getElementById("calc-gross").textContent = A.priceFull(g);
      document.getElementById("calc-fee").textContent = "−" + A.priceFull(fee);
      document.getElementById("calc-net").textContent = A.priceFull(net);

      var bar = document.getElementById("calc-split");
      var aPct = 100 - p;
      bar.innerHTML = '<div class="split-artist" style="width:' + aPct + '%">' + A.toFa(aPct) + "٪</div>" +
        '<div class="split-site" style="width:' + p + '%">' + A.toFa(p) + "٪</div>";
    }
    amount.addEventListener("input", calc);
    comm.addEventListener("input", calc);
    calc();

    var pt = document.getElementById("dash-payouts");
    if (pt) {
      pt.innerHTML = '<table class="data"><thead><tr><th>شناسه تسویه</th><th>دوره</th><th>فروش کل</th><th>کمیسیون</th><th>دریافتی</th><th>وضعیت</th></tr></thead><tbody>' +
        PAYOUTS.map(function (x) {
          return "<tr><td><b>" + A.esc(x.id) + "</b></td><td>" + A.esc(x.date) + "</td><td>" + A.priceFull(x.gross) + "</td>" +
            "<td>" + A.priceFull(x.commission) + "</td><td><b>" + A.priceFull(x.net) + "</b></td>" +
            '<td><span class="badge ' + (x.status === "واریز شد" ? "badge-ok" : "badge-warn") + '">' + A.esc(x.status) + "</span></td></tr>";
        }).join("") + "</tbody></table>";
      A.hydrateIcons(pt);
    }
  }

  /* =========================================================
     upload form
     ========================================================= */
  function initUpload() {
    var form = document.getElementById("upload-form");
    if (!form) return;

    var cat = document.getElementById("uf-cat");
    if (cat) cat.innerHTML = D.categories.map(function (c) { return "<option>" + A.esc(c.title) + "</option>"; }).join("");

    var drop = document.getElementById("uf-drop");
    var file = document.getElementById("uf-file");
    if (drop && file) {
      drop.addEventListener("click", function () { file.click(); });
      drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.style.borderColor = "var(--accent)"; });
      drop.addEventListener("dragleave", function () { drop.style.borderColor = ""; });
      drop.addEventListener("drop", function (e) {
        e.preventDefault(); drop.style.borderColor = "";
        if (e.dataTransfer.files.length) {
          file.files = e.dataTransfer.files;
          show();
        }
      });
      file.addEventListener("change", show);
    }
    function show() {
      var el = document.getElementById("uf-file-name");
      if (!file.files.length) { el.textContent = "تصویری انتخاب نشده است."; return; }
      var f = file.files[0];
      el.textContent = f.name + " — " + A.toFa(Math.round(f.size / 1024)) + " کیلوبایت (فقط در مرورگر، ارسال نمی‌شود)";
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var res = document.getElementById("upload-result");
      var req = ["uf-title", "uf-price", "uf-desc"];
      var missing = req.filter(function (id) { var el = document.getElementById(id); return !el.value.trim(); });
      if (missing.length) {
        res.innerHTML = '<div class="notice notice-danger">' + window.icon("alert") + "<span>عنوان، قیمت پایه و توضیحات الزامی است.</span></div>";
        return;
      }
      if (!document.getElementById("uf-rights").checked) {
        res.innerHTML = '<div class="notice notice-danger">' + window.icon("alert") + "<span>تأیید مالکیت اثر الزامی است.</span></div>";
        return;
      }
      var price = Number(A.toEn(document.getElementById("uf-price").value)) || 0;
      res.innerHTML = '<div class="notice notice-ok">' + window.icon("checkCircle") +
        "<span><b>«" + A.esc(document.getElementById("uf-title").value) + "» با قیمت پایه " + A.priceFull(price) +
        " ثبت شد و برای تأیید مدیر ارسال شد.</b> پس از تأیید در گالری منتشر می‌شود. (نمایشی — اطلاعات جایی ذخیره نمی‌شود)</span></div>";
      form.reset();
      document.getElementById("uf-file-name").textContent = "تصویری انتخاب نشده است.";
      A.toast("اثر برای تأیید ارسال شد", "checkCircle");
    });
  }

  /* =========================================================
     profile + settings
     ========================================================= */
  function initProfile() {
    var form = document.getElementById("profile-form");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var res = document.getElementById("profile-result");
      res.innerHTML = '<div class="notice notice-ok">' + window.icon("checkCircle") + "<span>پروفایل ذخیره شد. (نمایشی)</span></div>";
      A.toast("پروفایل به‌روزرسانی شد", "checkCircle");
    });
    var save = document.getElementById("settings-save");
    if (save) save.addEventListener("click", function () {
      A.toast("تنظیمات ذخیره شد (نمایشی)", "checkCircle");
    });
  }

  /* =========================================================
     panel tabs
     ========================================================= */
  function initTabs() {
    var nav = document.querySelector(".dash-nav");
    if (!nav) return;

    function activate(key) {
      Array.prototype.forEach.call(nav.querySelectorAll("[data-tab]"), function (a) {
        a.classList.toggle("is-active", a.getAttribute("data-tab") === key);
      });
      Array.prototype.forEach.call(document.querySelectorAll(".dash-panel"), function (p) {
        p.hidden = p.id !== "panel-" + key;
      });
      var target = document.getElementById("panel-" + key);
      if (target) A.hydrateIcons(target);
      if (history.replaceState) history.replaceState(null, "", "#" + key);
    }

    nav.addEventListener("click", function (e) {
      var a = e.target.closest("[data-tab]");
      if (!a) return;
      e.preventDefault();
      activate(a.getAttribute("data-tab"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-tab]");
      if (a && !a.closest(".dash-nav")) {
        e.preventDefault();
        activate(a.getAttribute("data-tab"));
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    var hash = (location.hash || "").replace("#", "");
    activate(hash && document.getElementById("panel-" + hash) ? hash : "overview");
  }

  initStats();
  initChart();
  initSplit();
  initWorks();
  initOrders();
  initEarnings();
  initUpload();
  initProfile();
  initTabs();
})();
