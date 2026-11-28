/* منطق صفحات: تسویه حساب، فروش، درباره ما، سوالات، تماس */
(function () {
  "use strict";
  var A = window.APP, D = window.DATA;
  var page = document.body.getAttribute("data-page");

  /* =========================================================
     CHECKOUT
     ========================================================= */
  function initCheckout() {
    var root = document.getElementById("checkout-root");
    if (!root) return;

    var KEY_COUPON = "galerikhane_coupon_v1";
    function getCoupon() { try { return JSON.parse(localStorage.getItem(KEY_COUPON) || "null"); } catch (e) { return null; } }
    function setCoupon(c) { try { localStorage.setItem(KEY_COUPON, JSON.stringify(c)); } catch (e) {} }

    var step = 1;
    var ship = { method: "post" };

    function totals() {
      var sub = A.cart.subtotal();
      var c = getCoupon();
      var disc = 0;
      if (c && A.coupons[c]) {
        var def = A.coupons[c];
        disc = def.type === "percent" ? Math.round(sub * def.value / 100) : Math.min(def.value, sub);
      }
      var extra = ship.method === "express" ? 480000 : 0;
      var base = A.shipping.cost(sub);
      if (ship.method === "pickup") base = 0;
      return { sub: sub, shipCost: base + extra, disc: disc, total: Math.max(0, sub - disc) + base + extra, coupon: c };
    }

    function render() {
      var items = A.cart.items();
      if (!items.length) {
        root.innerHTML = '<div class="card card-lg"><div class="empty-state">' +
          '<div class="empty-ico" data-icon="cart" data-icon-class="ico-lg"></div>' +
          "<h2>سبد خرید خالی است</h2><p class=\"muted\">برای تسویه حساب ابتدا اثری انتخاب کن.</p>" +
          '<a class="btn btn-primary" href="gallery.html">رفتن به گالری</a></div></div>';
        A.hydrateIcons(root);
        return;
      }

      var t = totals();
      var h = '<div class="cart-layout"><div>';

      /* steps indicator */
      h += '<div class="row" style="gap:8px;margin-bottom:20px;flex-wrap:wrap">';
      [["اطلاعات ارسال", 1], ["روش پرداخت", 2], ["بازبینی و ثبت", 3]].forEach(function (s) {
        var active = step === s[1], done = step > s[1];
        h += '<span class="badge ' + (done ? "badge-ok" : (active ? "badge-new" : "badge-soft")) + '">' +
          (done ? "✓ " : (A.toFa(s[1]) + ". ")) + A.esc(s[0]) + "</span>";
        if (s[1] < 3) h += '<span class="muted tiny">←</span>';
      });
      h += "</div>";

      /* step 1 */
      h += '<div class="card" id="step-1"' + (step === 1 ? "" : " hidden") + ">";
      h += '<div class="panel-head"><h3 style="margin:0">اطلاعات گیرنده</h3></div>';
      h += '<form class="form-grid cols-2" id="ship-form" novalidate>' +
        '<div class="field"><label for="co-first">نام *</label><input class="input" id="co-first" required></div>' +
        '<div class="field"><label for="co-last">نام خانوادگی *</label><input class="input" id="co-last" required></div>' +
        '<div class="field"><label for="co-phone">شماره موبایل *</label><input class="input" id="co-phone" required placeholder="۰۹۱۲۳۴۵۶۷۸۹"></div>' +
        '<div class="field"><label for="co-mail">ایمیل</label><input class="input" id="co-mail" type="email"></div>' +
        '<div class="field"><label for="co-province">استان *</label><select class="select" id="co-province">' +
          ["تهران","اصفهان","فارس","خراسان رضوی","آذربایجان شرقی","گیلان","مازندران","البرز","یزد","کرمان","سایر"].map(function (p) {
            return "<option>" + p + "</option>";
          }).join("") + "</select></div>" +
        '<div class="field"><label for="co-city">شهر *</label><input class="input" id="co-city" required></div>' +
        '<div class="field field-full"><label for="co-addr">نشانی کامل *</label><textarea class="textarea" id="co-addr" required placeholder="خیابان، کوچه، پلاک، واحد، کد پستی"></textarea></div>' +
        '<label class="check field-full"><input type="checkbox" id="co-save"><span>این اطلاعات را برای خریدهای بعدی ذخیره کن</span></label>' +
        "</form>";
      h += '<div class="opt-group" style="margin-top:22px"><div class="opt-head"><span>روش ارسال</span></div>';
      h += '<div class="radio-cards" id="ship-methods">' +
        radio("post", "پست پیشتاز / تیپاکس", "۳ تا ۵ روز کاری · بسته‌بندی محافظ", A.shipping.cost(t.sub) ? A.priceFull(A.shipping.flat) : "رایگان", ship.method) +
        radio("express", "ارسال سریع (۱ تا ۲ روز)", "فقط برای شهرهای بزرگ", "+" + A.priceFull(480000), ship.method) +
        radio("pickup", "تحویل حضوری در گالری", "تهران، خیابان ولیعصر — هماهنگی تلفنی", "بدون هزینه", ship.method) +
        "</div></div>";
      h += '<div class="row" style="justify-content:flex-end;margin-top:22px"><button class="btn btn-primary btn-lg" type="button" id="to-step-2">ادامه به پرداخت</button></div>';
      h += "</div>";

      /* step 2 */
      h += '<div class="card" id="step-2"' + (step === 2 ? "" : " hidden") + ">";
      h += '<div class="panel-head"><h3 style="margin:0">روش پرداخت</h3></div>';
      h += '<div class="radio-cards" id="pay-methods">' +
        radio("gateway", "پرداخت آنلاین با درگاه بانکی", "انتقال به درگاه امن شاپرک (نمایشی)", "امن و سریع", "gateway") +
        radio("wallet", "پرداخت با کیف پول گالری‌خانه", "موجودی کیف پول: " + A.priceFull(1200000) + " (نمایشی)", "استفاده از موجودی", "gateway") +
        radio("installment", "پرداخت اعتباری (اقساطی)", "برای سفارش‌های بالای " + A.priceFull(8000000), "۴ قسط بدون بهره", "gateway") +
        "</div>";
      h += '<div class="notice notice-info" style="margin-top:18px">' + window.icon("shield") +
        "<span>این یک نمونه نمایشی است و پرداخت واقعی انجام نمی‌شود. در نسخه نهایی، درگاه بانکی متصل می‌شود.</span></div>";
      h += '<div class="row" style="justify-content:space-between;margin-top:22px;gap:10px">' +
        '<button class="btn btn-ghost" type="button" id="to-step-1">بازگشت</button>' +
        '<button class="btn btn-primary btn-lg" type="button" id="to-step-3">بازبینی سفارش</button></div>';
      h += "</div>";

      /* step 3 */
      h += '<div class="card" id="step-3"' + (step === 3 ? "" : " hidden") + ">";
      h += '<div class="panel-head"><h3 style="margin:0">بازبینی و ثبت سفارش</h3></div>';
      h += '<div id="review-items">' + items.map(function (it) {
        return '<div class="cart-item" style="grid-template-columns:74px 1fr auto">' +
          '<span class="cart-thumb" style="width:74px">' + A.imgTag(A.imageFor(it.art), it.art.title) + "</span>" +
          '<div class="cart-item-body"><b>' + A.esc(it.art.title) + "</b>" +
          '<div class="cart-item-opts"><span>' + A.esc(it.size.title) + " · " + A.esc(it.frame.title) + "</span><span>تعداد: " + A.toFa(it.line.qty) + "</span></div></div>" +
          "<b>" + A.priceFull(it.total) + "</b></div>";
      }).join("") + "</div>";
      h += '<div class="notice notice-warn" style="margin-top:18px">' + window.icon("info") +
        "<span>با ثبت سفارش، فرآیند چاپ اختصاصی اثر آغاز می‌شود. تا ۲۴ ساعت پس از ثبت امکان تغییر یا لغو وجود دارد.</span></div>";
      h += '<label class="check" style="margin-top:16px"><input type="checkbox" id="co-agree" required><span>قواعد فروش، سیاست بازگشت کالا و شرایط گالری‌خانه را خوانده‌ام و می‌پذیرم.</span></label>';
      h += '<div class="row" style="justify-content:space-between;margin-top:20px;gap:10px">' +
        '<button class="btn btn-ghost" type="button" id="to-step-2b">بازگشت</button>' +
        '<button class="btn btn-accent btn-lg" type="button" id="place-order">' + window.icon("checkCircle") + "ثبت نهایی سفارش</button></div>";
      h += '<div id="order-result"></div>';
      h += "</div>";

      h += "</div>"; /* left col */

      /* summary */
      h += '<div class="card summary">';
      h += '<div class="panel-head"><h3>خلاصه پرداخت</h3></div>';
      h += '<div class="summary-row"><span>جمع کالاها (' + A.toFa(A.cart.count()) + ")</span><span>" + A.priceFull(t.sub) + "</span></div>";
      if (A.cart.savings()) h += '<div class="summary-row"><span>صرفه‌جویی</span><span class="accent">' + A.priceFull(A.cart.savings()) + "</span></div>";
      h += '<div class="summary-row"><span>هزینه ارسال</span><span>' + (t.shipCost ? A.priceFull(t.shipCost) : "رایگان") + "</span></div>";
      if (t.disc) h += '<div class="summary-row"><span>تخفیف</span><span class="accent">−' + A.priceFull(t.disc) + "</span></div>";
      h += '<div class="coupon-row"><input class="input input-sm" id="co-coupon" placeholder="کد تخفیف" value="' + A.attr(t.coupon || "") + '" aria-label="کد تخفیف">' +
        '<button class="btn btn-outline btn-sm" type="button" id="co-coupon-apply">اعمال</button></div>';
      h += '<div id="co-coupon-msg"></div>';
      h += '<div class="summary-total"><span>مبلغ قابل پرداخت</span><b>' + A.priceFull(t.total) + "</b></div>";
      h += '<div class="notice notice-ok" style="margin-top:16px">' + window.icon("shield") + "<span>پرداخت امن · ضمانت بازگشت ۷ روزه</span></div>";
      h += '<a class="btn btn-ghost btn-block" href="cart.html" style="margin-top:12px">بازگشت به سبد</a>';
      h += "</div></div>";

      root.innerHTML = h;
      A.hydrateIcons(root);
    }

    function radio(id, title, sub, price, active) {
      return '<label class="radio-card' + (id === active ? " is-active" : "") + '" data-method="' + id + '">' +
        '<input type="radio" name="shipm" value="' + id + '"' + (id === active ? " checked" : "") + ">" +
        "<div><b>" + A.esc(title) + "</b><span>" + A.esc(sub) + " · " + A.esc(price) + "</span></div></label>";
    }

    root.addEventListener("click", function (e) {
      if (e.target.closest("#to-step-2")) {
        var req = ["co-first", "co-last", "co-phone", "co-city", "co-addr"];
        var missing = req.filter(function (id) { var el = document.getElementById(id); return !el || !el.value.trim(); });
        if (missing.length) { A.toast("لطفاً فیلدهای ضروری را پر کن", "alert"); return; }
        step = 2; render(); return;
      }
      if (e.target.closest("#to-step-1") || e.target.closest("#to-step-2b")) { step = step === 3 ? 2 : 1; render(); return; }
      if (e.target.closest("#to-step-3")) { step = 3; render(); return; }

      var method = e.target.closest("[data-method]");
      if (method && method.closest("#ship-methods")) {
        ship.method = method.getAttribute("data-method");
        render(); return;
      }

      if (e.target.closest("#co-coupon-apply")) {
        var v = A.toEn((document.getElementById("co-coupon").value || "").trim().toUpperCase());
        var msg = document.getElementById("co-coupon-msg");
        if (A.coupons[v]) { setCoupon(v); render(); A.toast("کد تخفیف اعمال شد", "checkCircle"); }
        else msg.innerHTML = '<div class="notice notice-danger" style="margin-bottom:12px">' + window.icon("alert") + "<span>کد نامعتبر است.</span></div>";
        return;
      }

      if (e.target.closest("#place-order")) {
        var agree = document.getElementById("co-agree");
        if (!agree.checked) { A.toast("پذیرش قواعد فروش الزامی است", "alert"); return; }
        var t2 = totals();
        var code = "GH-" + A.toFa(String(100000 + Math.floor(Math.random() * 899999)));
        var order = {
          code: code, date: new Date().toISOString(), items: A.cart.items().map(function (it) {
            return { title: it.art.title, size: it.size.title, frame: it.frame.title, qty: it.line.qty, unit: it.unit, total: it.total };
          }),
          total: t2.total, sub: t2.sub, ship: t2.shipCost, disc: t2.disc
        };
        A.orders.add(order);
        A.cart.clear();
        setCoupon(null);
        root.innerHTML = '<div class="card card-lg"><div class="empty-state">' +
          '<div class="empty-ico" style="background:#e9f4ee;color:var(--ok)" data-icon="checkCircle" data-icon-class="ico-lg"></div>' +
          "<h2>سفارش ثبت شد 🎉</h2>" +
          '<p class="lead">شماره سفارش: <b>' + A.esc(code) + "</b></p>" +
          '<p class="muted">مبلغ پرداختی: ' + A.priceFull(t2.total) + " (نمایشی)</p>" +
          '<div class="notice notice-ok" style="max-width:520px;margin:18px auto 0;text-align:start">' + window.icon("info") +
          "<span>این یک دموست و پرداخت واقعی انجام نشده. در نسخه نهایی، سفارش به پنل هنرمند و ووکامرس منتقل می‌شود.</span></div>" +
          '<div class="row" style="justify-content:center;gap:10px;margin-top:22px">' +
            '<a class="btn btn-primary" href="gallery.html">ادامه خرید</a>' +
            '<a class="btn btn-outline" href="index.html">صفحه اصلی</a>' +
          "</div></div></div>";
        A.hydrateIcons(root);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
    });

    render();
  }

  /* =========================================================
     SELL
     ========================================================= */
  function initSell() {
    var benefits = document.getElementById("sell-benefits");
    if (benefits) {
      var items = [
        { i: "palette", t: "پنل اختصاصی هنرمند", d: "بارگذاری اثر، مدیریت محصولات، مشاهده سفارش‌ها و درآمد در یک داشبورد ساده." },
        { i: "percent", t: "کمیسیون شفاف", d: "درصد کمیسیون مشخص است و سهم هر فروش به‌صورت خودکار محاسبه می‌شود." },
        { i: "shield", t: "تأیید کیفی آثار", d: "هر اثر پیش از انتشار توسط مدیر بررسی می‌شود تا کیفیت گالری حفظ شود." },
        { i: "wallet", t: "تسویه منظم", d: "تسویه هفتگی یا ماهانه به شماره شبا و قابل پیگیری در پنل." }
      ];
      benefits.innerHTML = items.map(function (x) {
        return '<div class="card card-hover"><span class="stat-ico" style="margin-bottom:14px" data-icon="' + x.i + '"></span>' +
          "<h3>" + A.esc(x.t) + "</h3><p class=\"muted\" style=\"margin:0\">" + A.esc(x.d) + "</p></div>";
      }).join("");
      A.hydrateIcons(benefits);
    }

    var stepsEl = document.getElementById("sell-steps");
    if (stepsEl) {
      stepsEl.innerHTML = [
        { t: "ثبت‌نام و ارسال نمونه", d: "فرم را پر کن و چند نمونه از آثارت را بفرست." },
        { t: "تأیید حساب", d: "تیم گالری‌خانه هویت و کیفیت آثار را بررسی و حساب را تأیید می‌کند." },
        { t: "بارگذاری و فروش", d: "آثارت را بارگذاری کن؛ بعد از تأیید مدیر منتشر می‌شود و آماده فروش است." }
      ].map(function (s) {
        return '<div class="step"><h3>' + A.esc(s.t) + "</h3><p>" + A.esc(s.d) + "</p></div>";
      }).join("");
    }

    var drop = document.getElementById("sf-drop");
    var files = document.getElementById("sf-files");
    if (drop && files) {
      drop.addEventListener("click", function () { files.click(); });
      drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.style.borderColor = "var(--accent)"; });
      drop.addEventListener("dragleave", function () { drop.style.borderColor = ""; });
      drop.addEventListener("drop", function (e) {
        e.preventDefault(); drop.style.borderColor = "";
        showFiles(e.dataTransfer.files);
      });
      files.addEventListener("change", function () { showFiles(files.files); });
    }
    function showFiles(list) {
      var el = document.getElementById("sf-file-list");
      if (!list || !list.length) { el.textContent = "فایلی انتخاب نشده است."; return; }
      var names = [];
      for (var i = 0; i < list.length; i++) names.push(list[i].name + " (" + Math.round(list[i].size / 1024) + "KB)");
      el.textContent = A.toFa(list.length) + " فایل انتخاب شد: " + names.join("، ");
    }

    var form = document.getElementById("sell-form");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var req = ["sf-name", "sf-mail", "sf-phone", "sf-bio"];
      var missing = req.filter(function (id) { var el = document.getElementById(id); return !el.value.trim(); });
      var res = document.getElementById("sell-result");
      if (missing.length) {
        res.innerHTML = '<div class="notice notice-danger">' + window.icon("alert") + "<span>لطفاً فیلدهای ستاره‌دار را کامل کن.</span></div>";
        return;
      }
      if (!document.getElementById("sf-terms").checked) {
        res.innerHTML = '<div class="notice notice-danger">' + window.icon("alert") + "<span>پذیرش قواعد فروش الزامی است.</span></div>";
        return;
      }
      res.innerHTML = '<div class="notice notice-ok">' + window.icon("checkCircle") +
        "<span><b>درخواست تو ثبت شد.</b> تیم ما تا حداکثر ۳ روز کاری نتیجه بررسی را ایمیل می‌کند. این یک فرم نمایشی است و اطلاعات جایی ارسال نمی‌شود.</span></div>";
      form.reset();
      document.getElementById("sf-file-list").textContent = "فایلی انتخاب نشده است.";
      A.toast("درخواست فروشندگی ثبت شد", "checkCircle");
    });

    var faqEl = document.getElementById("sell-faq");
    if (faqEl) {
      var items2 = [
        { q: "کمیسیون سایت چقدر است؟", a: "درصد کمیسیون توسط مدیر سایت تعیین می‌شود (در این دمو ۱۵٪ به‌عنوان مقدار پیش‌فرض) و برای همه هنرمندان در پنل قابل مشاهده است. سهم هنرمند از هر فروش به‌صورت خودکار محاسبه می‌شود." },
        { q: "چاپ و ارسال بر عهده کیست؟", a: "گالری‌خانه چاپ، بسته‌بندی و ارسال را انجام می‌دهد. تو فقط فایل با کیفیت اثر را بارگذاری می‌کنی." },
        { q: "چه فایل تصویری لازم است؟", a: "تصویر با ضلع بزرگ‌تر حداقل ۱۰۰۰ پیکسل و کیفیت مناسب. برای چاپ‌های بزرگ‌تر، تصویر بزرگ‌تر کیفیت بهتری می‌دهد." },
        { q: "چند اثر می‌توانم بارگذاری کنم؟", a: "محدودیتی نیست، اما توصیه می‌کنیم کیفیت را بر کمیت مقدم بداری. هر اثر پیش از انتشار توسط مدیر تأیید می‌شود." },
        { q: "تسویه درآمد چگونه انجام می‌شود؟", a: "بر اساس دوره تسویه انتخابی (هفتگی، ماهانه یا دوماهانه) مبلغ به شماره شبای ثبت‌شده در پنل واریز می‌شود و رسید آن در بخش تسویه‌ها قابل مشاهده است." }
      ];
      faqEl.innerHTML = items2.map(function (f, i) {
        return '<div class="acc-item' + (i === 0 ? " is-open" : "") + '"><button class="acc-btn" type="button" aria-expanded="' + (i === 0) + '">' +
          "<span>" + A.esc(f.q) + "</span>" + window.icon("chevronDown") + '</button><div class="acc-body">' + A.esc(f.a) + "</div></div>";
      }).join("");
      A.hydrateIcons(faqEl);
      bindAccordion(faqEl);
    }
  }

  function bindAccordion(mount) {
    if (mount.dataset.accBound) return;
    mount.dataset.accBound = "1";
    mount.addEventListener("click", function (e) {
      var btn = e.target.closest(".acc-btn");
      if (!btn) return;
      var item = btn.parentElement;
      var open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* =========================================================
     ABOUT
     ========================================================= */
  function initAbout() {
    var stats = document.getElementById("about-stats");
    if (stats) {
      stats.innerHTML = [
        { b: "۱٬۲۰۰+", s: "اثر در گالری" }, { b: "۲۹", s: "هنرمند همکار" },
        { b: "۱٬۸۰۰+", s: "سفارش موفق" }, { b: "۴٫۸/۵", s: "رضایت مشتریان" }
      ].map(function (x) {
        return '<div class="card card-flat center"><b style="font-size:1.8rem;display:block">' + x.b + '</b><span class="muted small">' + x.s + "</span></div>";
      }).join("");
    }
    var values = document.getElementById("about-values");
    if (values) {
      values.innerHTML = [
        { i: "palette", t: "کیفیت موزه‌ای", d: "چاپ جی‌کلی با جوهر پیگمنت و کاغذ و بوم درجه هنری؛ ماندگاری قابل مقایسه با استانداردهای موزه‌ای." },
        { i: "shield", t: "شفافیت کامل", d: "مشخصات اثر، سال خلق، تکنیک و نام هنرمند همیشه ذکر می‌شود. هیچ ادعای غیرواقعی درباره اصالت نمی‌کنیم." },
        { i: "percent", t: "سهم عادلانه هنرمند", d: "مدل کمیسیون مشخص و قابل مشاهده است و سهم هنرمند به‌صورت خودکار محاسبه و در پنل نمایش داده می‌شود." }
      ].map(function (x) {
        return '<div class="card card-hover"><span class="stat-ico" style="margin-bottom:14px" data-icon="' + x.i + '"></span>' +
          "<h3>" + A.esc(x.t) + "</h3><p class=\"muted\" style=\"margin:0\">" + A.esc(x.d) + "</p></div>";
      }).join("");
      A.hydrateIcons(values);
    }
    var team = document.getElementById("about-team");
    if (team) {
      team.innerHTML = [
        { n: "نگار رستمی", r: "سرپرست هنری" }, { n: "امیر کیانی", r: "توسعه و فنی" }, { n: "سارا مرادی", r: "پشتیبانی مشتریان" }
      ].map(function (x) {
        return '<div class="card center"><span class="avatar avatar-lg" style="margin:0 auto 12px">' + A.esc(x.n.slice(0, 1)) + "</span>" +
          "<b>" + A.esc(x.n) + '</b><div class="small muted">' + A.esc(x.r) + "</div></div>";
      }).join("");
    }
  }

  /* =========================================================
     FAQ
     ========================================================= */
  function initFaq() {
    var list = document.getElementById("faq-list");
    if (!list) return;
    var GROUPS = {
      buy: { t: "خرید و سفارش", qs: [
        { q: "چطور سفارش ثبت کنم؟", a: "اثر مورد نظر را باز کن، اندازه و نوع قاب را انتخاب کن، تعداد را تعیین کن و به سبد اضافه کن. سپس در صفحه سبد خرید کد تخفیف (در صورت داشتن) را وارد کن و روی «ادامه و تسویه حساب» بزن." },
        { q: "حداقل و حداکثر تعداد سفارش چقدر است؟", a: "برای هر اثر می‌توانی بین ۱ تا ۲۰ نسخه سفارش دهی. برای سفارش‌های عمده یا پروژه‌های سازمانی با پشتیبانی تماس بگیر." },
        { q: "کد تخفیف را کجا وارد کنم؟", a: "در صفحه سبد خرید و همچنین در خلاصه پرداخت صفحه تسویه حساب، کادر «کد تخفیف» وجود دارد. کدهای فعال این دمو: GALLERY10، ART20 و WELCOME50." },
        { q: "آیا امکان سفارش ابعاد دلخواه هست؟", a: "بله. چهار اندازه استاندارد در سایت موجود است و برای ابعاد خاص می‌توانی از صفحه تماس با ما درخواست بدهی." }
      ]},
      ship: { t: "ارسال و تحویل", qs: [
        { q: "زمان آماده‌سازی و ارسال چقدر است؟", a: "آماده‌سازی و چاپ بین ۲ تا ۴ روز کاری طول می‌کشد. سپس در تهران ۱ تا ۲ روز و در سایر شهرها ۲ تا ۵ روز کاری ارسال زمان می‌برد." },
        { q: "هزینه ارسال چقدر است؟", a: "هزینه ارسال عادی " + A.priceFull(A.shipping.flat) + " است و برای سفارش‌های بالای " + A.priceFull(A.shipping.freeOver) + " رایگان می‌شود. گزینه ارسال سریع نیز موجود است." },
        { q: "امکان تحویل حضوری هست؟", a: "بله، در تهران امکان تحویل حضوری با هماهنگی تلفنی وجود دارد و در این حالت هزینه ارسال دریافت نمی‌شود." },
        { q: "اگر بسته آسیب‌دیده به دستم برسد چه کنم؟", a: "بسته را در حضور مأمور پست باز کن و در صورت آسیب، عکس بگیر و همان روز با پشتیبانی تماس بگیر. اثر بدون هزینه تعویض می‌شود." }
      ]},
      return: { t: "بازگشت و گارانتی", qs: [
        { q: "شرایط بازگشت کالا چیست؟", a: "تا ۷ روز پس از دریافت، در صورت سالم بودن اثر و بسته‌بندی، می‌توانی درخواست بازگشت ثبت کنی. پس از بررسی، مبلغ کامل بازگردانده می‌شود." },
        { q: "هزینه بازگشت بر عهده کیست؟", a: "اگر اثر ایراد چاپی یا آسیب داشته باشد، هزینه بازگشت با ماست. در صورت انصراف بدون ایراد، هزینه ارسال برگشت با خریدار است." },
        { q: "گارانتی کیفیت چاپ چطور است؟", a: "چاپ‌های جی‌کلی ما در شرایط نوری معمولی خانه تا سال‌ها تغییر رنگ محسوسی ندارند. در صورت بروز ایراد چاپی در ۳۰ روز نخست، اثر بازچاپ می‌شود." }
      ]},
      artist: { t: "فروش آثار", qs: [
        { q: "چطور هنرمند شوم؟", a: "از صفحه «فروش آثار» فرم ثبت‌نام را پر کن. پس از بررسی و تأیید، پنل اختصاصی برای بارگذاری اثر و مدیریت فروش فعال می‌شود." },
        { q: "کمیسیون چطور محاسبه می‌شود؟", a: "درصد کمیسیون توسط مدیر سایت تعیین می‌شود و سیستم به‌صورت خودکار سهم هنرمند و سهم سایت را از هر فروش محاسبه می‌کند. جزئیات هر تراکنش در پنل هنرمند قابل مشاهده است." },
        { q: "چاپ و ارسال بر عهده کیست؟", a: "چاپ، بسته‌بندی و ارسال همه بر عهده گالری‌خانه است؛ هنرمند فقط فایل باکیفیت اثر را بارگذاری می‌کند." },
        { q: "تأیید آثار چقدر طول می‌کشد؟", a: "معمولاً کمتر از ۴۸ ساعت. هر اثر پیش از انتشار توسط مدیر بررسی می‌شود تا کیفیت و یکدستی گالری حفظ شود." }
      ]}
    };

    var tabsEl = document.getElementById("faq-tabs");
    if (tabsEl) {
      tabsEl.innerHTML = Object.keys(GROUPS).map(function (k, i) {
        return '<button class="chip' + (i === 0 ? " is-active" : "") + '" type="button" data-group="' + k + '">' + A.esc(GROUPS[k].t) + "</button>";
      }).join("");
    }

    function paint(k) {
      list.innerHTML = GROUPS[k].qs.map(function (f, i) {
        return '<div class="acc-item' + (i === 0 ? " is-open" : "") + '"><button class="acc-btn" type="button" aria-expanded="' + (i === 0) + '">' +
          "<span>" + A.esc(f.q) + "</span>" + window.icon("chevronDown") + '</button><div class="acc-body">' + A.esc(f.a) + "</div></div>";
      }).join("");
      A.hydrateIcons(list);
    }
    bindAccordion(list);
    paint("buy");
    if (tabsEl) tabsEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-group]");
      if (!b) return;
      Array.prototype.forEach.call(tabsEl.children, function (c) { c.classList.toggle("is-active", c === b); });
      paint(b.getAttribute("data-group"));
    });
  }

  /* =========================================================
     CONTACT
     ========================================================= */
  function initContact() {
    var info = document.getElementById("contact-info");
    if (info) {
      info.innerHTML = [
        { i: "phone", t: "تلفن پشتیبانی", v: "۰۲۱-۹۱۰۰۰۰۰۰ (نمایشی)" },
        { i: "mail", t: "ایمیل", v: "hello@galerikhane.example" },
        { i: "pin", t: "نشانی", v: "تهران، خیابان ولیعصر، پلاک ۱۲۳ (نمایشی)" }
      ].map(function (x) {
        return '<div class="fact">' + window.icon(x.i) + "<span><b>" + A.esc(x.t) + "</b><br><span dir=\"ltr\">" + A.esc(x.v) + "</span></span></div>";
      }).join("");
    }
    var form = document.getElementById("contact-form");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var req = ["cf-name", "cf-mail", "cf-msg"];
      var missing = req.filter(function (id) { var el = document.getElementById(id); return !el.value.trim(); });
      var res = document.getElementById("contact-result");
      if (missing.length) {
        res.innerHTML = '<div class="notice notice-danger">' + window.icon("alert") + "<span>لطفاً فیلدهای ستاره‌دار را کامل کن.</span></div>";
        return;
      }
      res.innerHTML = '<div class="notice notice-ok">' + window.icon("checkCircle") +
        "<span>پیام تو ثبت شد. تیم پشتیبانی در ساعات کاری پاسخ می‌دهد. (این فرم نمایشی است)</span></div>";
      form.reset();
      A.toast("پیام ارسال شد", "checkCircle");
    });
  }

  /* =========================================================
     run
     ========================================================= */
  initCheckout();
  initSell();
  initAbout();
  initFaq();
  initContact();
})();
