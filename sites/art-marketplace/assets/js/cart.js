/* صفحه سبد خرید */
(function () {
  "use strict";
  var A = window.APP, D = window.DATA;
  var root = document.getElementById("cart-root");

  var KEY_COUPON = "galerikhane_coupon_v1";
  function getCoupon() {
    try { return JSON.parse(localStorage.getItem(KEY_COUPON) || "null"); } catch (e) { return null; }
  }
  function setCoupon(c) {
    try { localStorage.setItem(KEY_COUPON, JSON.stringify(c)); } catch (e) {}
  }

  function totals() {
    var sub = A.cart.subtotal();
    var ship = A.shipping.cost(sub);
    var c = getCoupon();
    var disc = 0;
    if (c) {
      var def = A.coupons[c];
      if (def) disc = def.type === "percent" ? Math.round(sub * def.value / 100) : Math.min(def.value, sub);
    }
    return { sub: sub, ship: ship, disc: disc, total: Math.max(0, sub - disc) + ship, coupon: c };
  }

  function itemRow(it) {
    var w = it.art;
    var a = A.artist(w.artistId);
    return '<div class="cart-item" data-line="' + A.attr(it.line.key) + '">' +
      '<a class="cart-thumb" href="product.html?id=' + A.attr(w.id) + '">' + A.imgTag(A.imageFor(w), w.title) + "</a>" +
      '<div class="cart-item-body">' +
        '<b><a href="product.html?id=' + A.attr(w.id) + '">' + A.esc(w.title) + "</a></b>" +
        '<span class="small muted">' + A.esc(a ? a.name : "") + " · " + A.esc(w.year) + "</span>" +
        '<div class="cart-item-opts">' +
          "<span>" + window.icon("rulerFrame", "ico-sm") + " " + A.esc(it.size.title) + "</span>" +
          "<span>" + window.icon("palette", "ico-sm") + " " + A.esc(it.frame.title) + "</span>" +
        "</div>" +
        '<div class="cart-item-actions">' +
          '<div class="qty"><button type="button" data-qty="-" aria-label="کاهش">' + window.icon("minus", "ico-sm") + "</button>" +
          '<input type="number" value="' + it.line.qty + '" min="1" max="20" aria-label="تعداد" data-qty-input>' +
          '<button type="button" data-qty="+" aria-label="افزایش">' + window.icon("plus", "ico-sm") + "</button></div>" +
          '<button class="remove-btn" type="button" data-remove>' + window.icon("trash", "ico-sm") + "حذف</button>" +
        "</div>" +
      "</div>" +
      '<div class="cart-item-price">' +
        "<b>" + A.priceFull(it.total) + "</b>" +
        (it.line.qty > 1 ? '<span class="tiny muted">واحد: ' + A.priceFull(it.unit) + "</span>" : "") +
        (it.oldUnit ? '<span class="tiny accent">' + A.priceFull((it.oldUnit - it.unit) * it.line.qty) + " صرفه‌جویی</span>" : "") +
      "</div>" +
    "</div>";
  }

  function summaryHtml() {
    var t = totals();
    var left = A.shipping.freeOver - t.sub;
    var h = '<div class="card summary">';
    h += '<div class="panel-head"><h3>خلاصه سفارش</h3></div>';
    h += '<div class="summary-row"><span>جمع کالاها (' + A.toFa(A.cart.count()) + ')</span><span>' + A.priceFull(t.sub) + "</span></div>";
    if (A.cart.savings()) {
      h += '<div class="summary-row"><span>صرفه‌جویی</span><span class="accent">' + A.priceFull(A.cart.savings()) + "</span></div>";
    }
    h += '<div class="summary-row"><span>هزینه ارسال</span><span>' + (t.ship ? A.priceFull(t.ship) : "رایگان") + "</span></div>";
    if (t.disc) {
      var def = A.coupons[t.coupon];
      h += '<div class="summary-row"><span>تخفیف (' + A.esc(def ? def.label : t.coupon) + ")</span><span class=\"accent\">−" + A.priceFull(t.disc) + "</span></div>";
    }
    h += '<div class="coupon-row">' +
      '<input class="input input-sm" type="text" id="coupon-input" placeholder="کد تخفیف" value="' + A.attr(t.coupon || "") + '" aria-label="کد تخفیف">' +
      '<button class="btn btn-outline btn-sm" type="button" id="coupon-apply">اعمال</button>' +
      (t.coupon ? '<button class="btn btn-ghost btn-sm" type="button" id="coupon-clear">حذف</button>' : "") +
      "</div>";
    h += '<div id="coupon-msg"></div>';
    h += '<div class="summary-total"><span>مبلغ قابل پرداخت</span><b>' + A.priceFull(t.total) + "</b></div>";
    if (left > 0) {
      h += '<div class="notice notice-info" style="margin-top:16px">' + window.icon("truck") +
        "<span>با " + A.priceFull(left) + " خرید بیشتر، ارسال رایگان می‌شود.</span></div>";
    } else {
      h += '<div class="notice notice-ok" style="margin-top:16px">' + window.icon("checkCircle") +
        "<span>ارسال این سفارش رایگان است.</span></div>";
    }
    h += '<a class="btn btn-accent btn-lg btn-block" href="checkout.html" style="margin-top:18px">ادامه و تسویه حساب</a>';
    h += '<a class="btn btn-ghost btn-block" href="gallery.html" style="margin-top:8px">ادامه خرید</a>';
    h += '<div class="notice notice-info" style="margin-top:16px">' + window.icon("shield") +
      "<span>پرداخت امن، ضمانت بازگشت ۷ روزه و بسته‌بندی محافظ.</span></div>";
    h += "</div>";
    return h;
  }

  function render() {
    var items = A.cart.items();

    if (!items.length) {
      root.innerHTML = '<div class="card card-lg"><div class="empty-state">' +
        '<div class="empty-ico" data-icon="cart" data-icon-class="ico-lg"></div>' +
        "<h2>سبد خریدت خالی است</h2>" +
        '<p class="muted">از گالری اثری انتخاب کن و به سبد اضافه کن.</p>' +
        '<div class="row" style="justify-content:center;gap:10px">' +
          '<a class="btn btn-primary" href="gallery.html">رفتن به گالری</a>' +
          '<a class="btn btn-outline" href="index.html">صفحه اصلی</a>' +
        "</div></div></div>";
      A.hydrateIcons(root);
      return;
    }

    var html = '<div class="cart-layout"><div>';
    html += '<div class="card">';
    html += '<div class="panel-head"><h3>' + A.toFa(A.cart.count()) + " قلم در سبد</h3>" +
      '<button class="btn btn-ghost btn-sm" type="button" id="clear-cart">خالی کردن سبد</button></div>';
    html += items.map(itemRow).join("");
    html += "</div>";
    html += '<div class="notice notice-info" style="margin-top:20px">' + window.icon("info") +
      "<span>هر اثر پس از ثبت سفارش به‌صورت اختصاصی چاپ و آماده‌سازی می‌شود؛ به همین دلیل امکان تغییر سفارش تا ۲۴ ساعت پس از ثبت وجود دارد.</span></div>";
    html += "</div>";
    html += summaryHtml();
    html += "</div>";

    root.innerHTML = html;
    A.hydrateIcons(root);
  }

  /* رویدادها یک‌بار متصل می‌شوند (چون root بازنویسی می‌شود، نه جایگزین) */
  function bindOnce() {
    root.addEventListener("click", function (e) {
      /* --- اکشن‌های سطح سبد (خارج از یک قلم) --- */
      if (e.target.closest("#clear-cart")) {
        A.cart.clear(); render(); A.toast("سبد خرید خالی شد", "trash"); return;
      }
      if (e.target.closest("#coupon-apply")) {
        var raw = (document.getElementById("coupon-input").value || "").trim().toUpperCase();
        var code = A.toEn(raw).replace(/\s+/g, "");
        var msg = document.getElementById("coupon-msg");
        if (A.coupons[code]) {
          setCoupon(code); render(); A.toast("کد تخفیف اعمال شد", "checkCircle");
        } else {
          msg.innerHTML = '<div class="notice notice-danger" style="margin-bottom:12px">' + window.icon("alert") +
            "<span>کد تخفیف معتبر نیست. کدهای فعال: GALLERY10، ART20، WELCOME50</span></div>";
        }
        return;
      }
      if (e.target.closest("#coupon-clear")) { setCoupon(null); render(); return; }

      /* --- اکشن‌های یک قلم سبد --- */
      var row = e.target.closest("[data-line]");
      if (!row) return;
      var key = row.getAttribute("data-line");
      if (e.target.closest("[data-remove]")) {
        A.cart.remove(key);
        render();
        A.toast("اثر از سبد حذف شد", "trash");
        return;
      }
      var q = e.target.closest("[data-qty]");
      if (q) {
        var inp = row.querySelector("[data-qty-input]");
        var cur = Number(A.toEn(inp.value)) || 1;
        var next = Math.max(1, Math.min(20, cur + (q.getAttribute("data-qty") === "+" ? 1 : -1)));
        A.cart.setQty(key, next);
        render();
        return;
      }
    });

    root.addEventListener("change", function (e) {
      var inp = e.target.closest("[data-qty-input]");
      if (!inp) return;
      var row = inp.closest("[data-line]");
      var v = Math.max(1, Math.min(20, Number(A.toEn(inp.value)) || 1));
      A.cart.setQty(row.getAttribute("data-line"), v);
      render();
    });
  }

  bindOnce();
  render();
  window.addEventListener("cart:change", render);
  window.CART_COUPON = { get: getCoupon, set: setCoupon, totals: totals };
})();
