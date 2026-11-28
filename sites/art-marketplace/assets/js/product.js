/* صفحه جزئیات اثر — انتخاب سایز/قاب، قیمت زنده، افزودن به سبد */
(function () {
  "use strict";
  var A = window.APP, D = window.DATA;

  var id = A.qs("id", "");
  var w = A.artwork(id);
  var root = document.getElementById("product-root");

  if (!w) {
    root.innerHTML = '<div class="empty-state">' +
      '<div class="empty-ico" data-icon="alert" data-icon-class="ico-lg"></div>' +
      "<h2>این اثر پیدا نشد</h2>" +
      '<p class="muted">ممکن است حذف شده باشد یا آدرس اشتباه باشد.</p>' +
      '<a class="btn btn-primary" href="gallery.html">بازگشت به گالری</a></div>';
    A.hydrateIcons(root);
    return;
  }

  var artist = A.artist(w.artistId);
  var cat = A.category(w.cat);

  /* gallery variations: main artwork + a few others from same artist for context */
  var siblings = A.artworksByArtist(w.artistId).filter(function (x) { return x.id !== w.id; }).slice(0, 2);
  var thumbs = [{ src: A.imageFor(w), label: w.title }].concat(
    siblings.map(function (s) { return { src: A.imageFor(s), label: s.title }; })
  );

  var state = { size: "m", frame: "none", qty: 1, thumb: 0 };

  document.getElementById("crumb-current").textContent = w.title;
  document.title = w.title + " — " + (artist ? artist.name : "") + " | گالری‌خانه";
  var md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute("content", w.title + " اثر " + (artist ? artist.name : "") + "؛ " + w.desc);

  function money() {
    return A.unitPrice(w, state.size, state.frame) * state.qty;
  }
  function moneyOld() {
    var o = A.oldUnitPrice(w, state.size, state.frame);
    return o ? o * state.qty : 0;
  }

  var off = w.old ? Math.round((1 - w.price / w.old) * 100) : 0;

  var html = "";
  html += '<div class="product-layout">';

  /* ---- gallery ---- */
  html += '<div class="product-gallery">';
  html += '<div class="product-main" id="p-main">';
  if (off) html += '<div class="art-badges"><span class="badge badge-off">' + A.toFa(off) + "٪ تخفیف</span></div>";
  html += A.imgTag(thumbs[0].src, w.title, "", ' id="p-main-img" fetchpriority="high"');
  html += "</div>";
  if (thumbs.length > 1) {
    html += '<div class="product-thumbs" id="p-thumbs">' + thumbs.map(function (t, i) {
      return '<button class="product-thumb' + (i === 0 ? " is-active" : "") + '" type="button" data-thumb="' + i + '" aria-label="نمایش ' + A.attr(t.label) + '">' +
        A.imgTag(t.src, t.label, "", ' width="74" height="74"') + "</button>";
    }).join("") + "</div>";
  }
  html += "</div>";

  /* ---- info ---- */
  html += '<div class="product-info">';
  html += '<span class="eyebrow">' + A.esc(cat ? cat.title : "اثر هنری") + "</span>";
  html += "<h1>" + A.esc(w.title) + "</h1>";

  if (artist) {
    html += '<a class="product-byline" href="artist.html?id=' + A.attr(artist.id) + '">' +
      (artist.photo ? A.imgTag(artist.photo, artist.name, "", ' width="42" height="42"') :
        '<span class="avatar">' + A.esc(A.initials(artist.name)) + "</span>") +
      "<span><b>" + A.esc(artist.name) + "</b><span>" + A.esc(artist.country) + " · " + A.esc(w.year) + "</span></span>" +
      "</a>";
  }

  html += '<div class="art-meta" style="margin-bottom:6px">' +
    "<span>" + window.icon("star", "ico-sm") + "</span>" +
    "<span>" + A.toFa(w.sold) + " فروش موفق</span>" +
    "<span>" + window.icon("clock", "ico-sm") + "آماده‌سازی ۲ تا ۴ روز کاری</span>" +
    "</div>";

  html += '<p class="lead" style="margin-top:14px">' + A.esc(w.desc) + "</p>";

  html += '<div class="product-price">' +
    '<b id="p-price">' + A.priceFull(money()) + "</b>" +
    '<s id="p-old"' + (moneyOld() ? "" : " hidden") + ">" + A.priceFull(moneyOld() || 0) + "</s>" +
    (off ? '<span class="badge badge-off">' + A.toFa(off) + "٪ تخفیف</span>" : "") +
    "</div>";

  /* size options */
  html += '<div class="opt-group"><div class="opt-head"><span>اندازه اثر</span><span id="p-size-note">' + A.esc(A.size(state.size).note) + "</span></div>";
  html += '<div class="size-grid" id="p-sizes">' + D.sizes.map(function (s) {
    var p = Math.round(w.price * s.multiplier);
    return '<button class="size-opt' + (s.id === state.size ? " is-active" : "") + '" type="button" data-size="' + s.id + '">' +
      "<b>" + A.esc(s.title) + "</b><span>" + A.esc(s.note) + "</span>" +
      "<i>" + A.priceFull(p) + "</i></button>";
  }).join("") + "</div></div>";

  /* frame options */
  html += '<div class="opt-group"><div class="opt-head"><span>نوع قاب</span><span id="p-frame-note">' + A.esc(A.frame(state.frame).title) + "</span></div>";
  html += '<div class="frame-grid" id="p-frames">' + D.frames.map(function (f) {
    var sw = f.swatch === "none"
      ? '<span class="frame-swatch" style="background-image:none;background:#fff"></span>'
      : '<span class="frame-swatch" style="background-image:none;background:' + f.swatch + '"></span>';
    return '<button class="frame-opt' + (f.id === state.frame ? " is-active" : "") + '" type="button" data-frame="' + f.id + '">' +
      sw + "<div><b>" + A.esc(f.title) + "</b><span>" +
      (f.price ? "+" + A.priceFull(f.price) : "بدون هزینه اضافه") + "</span></div></button>";
  }).join("") + "</div></div>";

  /* qty + actions */
  html += '<div class="opt-group"><div class="opt-head"><span>تعداد</span></div>' +
    '<div class="qty"><button type="button" data-qty="-" aria-label="کاهش">' + window.icon("minus", "ico-sm") + "</button>" +
    '<input type="number" id="p-qty" value="1" min="1" max="20" aria-label="تعداد">' +
    '<button type="button" data-qty="+" aria-label="افزایش">' + window.icon("plus", "ico-sm") + "</button></div></div>";

  html += '<div class="add-row">' +
    '<button class="btn btn-primary btn-lg" type="button" id="p-add">' + window.icon("cart") + "افزودن به سبد خرید</button>" +
    '<button class="btn btn-outline btn-lg" type="button" id="p-fav">' + window.icon("heart") + "<span>علاقه‌مندی</span></button>" +
    "</div>";
  html += '<button class="btn btn-accent btn-block btn-lg" type="button" id="p-buy">خرید سریع و تسویه</button>';

  html += '<div class="notice notice-info" style="margin-top:18px">' + window.icon("truck") +
    "<span>ارسال رایگان برای سفارش‌های بالای " + A.priceFull(A.shipping.freeOver) + " — بسته‌بندی محافظ و بیمه ارسال.</span></div>";

  html += '<div class="product-facts">' +
    '<div class="fact">' + window.icon("palette") + "<span><b>چاپ جی‌کلی پیگمنت</b> — <span>ماندگاری بالا، مقاوم در برابر نور و رطوبت</span></span></div>" +
    '<div class="fact">' + window.icon("shield") + "<span><b>ضمانت بازگشت ۷ روزه</b> — <span>در صورت سالم بودن بسته‌بندی</span></span></div>" +
    '<div class="fact">' + window.icon("award") + "<span><b>گواهی اصالت اثر</b> — <span>به‌همراه کارت مشخصات اثر و هنرمند</span></span></div>" +
    '<div class="fact">' + window.icon("rulerFrame") + "<span><b>ابعاد سفارشی</b> — <span>برای اندازه‌های خاص با پشتیبانی تماس بگیرید</span></span></div>" +
    "</div>";

  html += "</div></div>"; /* /info, /layout */

  /* ---- tabs ---- */
  html += '<div class="section" id="p-tabs-wrap">';
  html += '<div class="tabs" role="tablist">' +
    '<button class="tab is-active" type="button" role="tab" data-tab="t1">مشخصات اثر</button>' +
    '<button class="tab" type="button" role="tab" data-tab="t2">ارسال و بسته‌بندی</button>' +
    '<button class="tab" type="button" role="tab" data-tab="t3">نظرات خریداران</button>' +
    "</div>";

  html += '<div class="tab-panel" id="t1"><div class="grid grid-2" style="gap:34px">' +
    "<div><table class=\"spec-table\">" +
    "<tr><th>عنوان اثر</th><td>" + A.esc(w.title) + "</td></tr>" +
    "<tr><th>هنرمند</th><td>" + A.esc(artist ? artist.name : "ناشناس") + "</td></tr>" +
    "<tr><th>سال خلق</th><td>" + A.esc(w.year) + "</td></tr>" +
    "<tr><th>دسته‌بندی</th><td>" + A.esc(cat ? cat.title : "—") + "</td></tr>" +
    "<tr><th>تکنیک ارائه</th><td>" + A.esc(w.medium) + "</td></tr>" +
    "<tr><th>ابعاد موجود</th><td>" + D.sizes.map(function (s) { return s.title; }).join(" / ") + "</td></tr>" +
    "<tr><th>قاب</th><td>شش گزینه (بدون قاب، مشکی، بلوط، گردو، سفید مات، ورق‌طلا)</td></tr>" +
    "<tr><th>نوع چاپ</th><td>جی‌کلی با جوهر پیگمنت ۱۲ رنگ</td></tr>" +
    "</table></div>" +
    "<div><h3>درباره این اثر</h3><p>" + A.esc(w.desc) + "</p>" +
    (artist ? "<h3 style=\"margin-top:22px\">درباره هنرمند</h3><p>" + A.esc(artist.bio) + "</p>" +
      '<a class="link-arrow" href="artist.html?id=' + A.attr(artist.id) + '">صفحه هنرمند <span data-icon-inline="arrowLeft"></span></a>' : "") +
    "</div></div></div>";

  html += '<div class="tab-panel" id="t2" hidden><div class="grid grid-2" style="gap:34px">' +
    "<div><h3>زمان آماده‌سازی و ارسال</h3><p>سفارش شما پس از ثبت، وارد صف چاپ می‌شود. آماده‌سازی بین ۲ تا ۴ روز کاری زمان می‌برد و سپس با پست پیشتاز یا تیپاکس ارسال می‌شود.</p>" +
    "<ul><li>تهران: ۱ تا ۲ روز کاری پس از ارسال</li><li>سایر شهرها: ۲ تا ۵ روز کاری</li><li>ارسال رایگان بالای " + A.priceFull(A.shipping.freeOver) + "</li><li>هزینه ارسال عادی " + A.priceFull(A.shipping.flat) + "</li></ul></div>" +
    "<div><h3>بسته‌بندی</h3><p>هر اثر در گوشه‌گیر ضدضربه، لفاف حبابی و کارتن سخت ارسال می‌شود. آثار قاب‌دار با محافظ شیشه‌ای و نوار لبه اضافه بسته‌بندی می‌شوند.</p>" +
    "<div class=\"notice notice-ok\">" + window.icon("checkCircle") + "<span>در صورت آسیب در حین ارسال، اثر بدون هزینه تعویض می‌شود.</span></div></div>" +
    "</div></div>";

  html += '<div class="tab-panel" id="t3" hidden><div class="grid grid-3">' + D.reviews.map(function (r) {
    return '<div class="card review">' +
      '<div class="review-head"><span class="avatar">' + A.esc(r.name.slice(0, 1)) + "</span>" +
      "<div><b>" + A.esc(r.name) + '</b><div class="tiny muted">' + A.esc(r.date) + "</div></div></div>" +
      A.starRow(r.rating) + "<p style=\"margin:0\">" + A.esc(r.text) + "</p></div>";
  }).join("") + "</div></div>";
  html += "</div>";

  root.innerHTML = html;
  A.hydrateIcons(root);

  /* ---------- interactions ---------- */
  function refreshPrice() {
    var b = document.getElementById("p-price");
    var o = document.getElementById("p-old");
    if (b) b.textContent = A.priceFull(money());
    if (o) {
      var ov = moneyOld();
      if (ov) { o.textContent = A.priceFull(ov); o.removeAttribute("hidden"); }
      else o.setAttribute("hidden", "");
    }
  }

  root.addEventListener("click", function (e) {
    var s = e.target.closest("[data-size]");
    if (s) {
      state.size = s.getAttribute("data-size");
      A.hydrateIcons(root);
      Array.prototype.forEach.call(root.querySelectorAll("[data-size]"), function (b) {
        b.classList.toggle("is-active", b === s);
      });
      var sn = document.getElementById("p-size-note");
      if (sn) sn.textContent = A.size(state.size).note;
      refreshPrice();
      return;
    }
    var f = e.target.closest("[data-frame]");
    if (f) {
      state.frame = f.getAttribute("data-frame");
      A.hydrateIcons(root);
      Array.prototype.forEach.call(root.querySelectorAll("[data-frame]"), function (b) {
        b.classList.toggle("is-active", b === f);
      });
      var fn = document.getElementById("p-frame-note");
      if (fn) fn.textContent = A.frame(state.frame).title;
      refreshPrice();
      return;
    }
    var q = e.target.closest("[data-qty]");
    if (q) {
      var inp = document.getElementById("p-qty");
      state.qty = Math.max(1, Math.min(20, state.qty + (q.getAttribute("data-qty") === "+" ? 1 : -1)));
      inp.value = state.qty;
      refreshPrice();
      return;
    }
    var t = e.target.closest("[data-thumb]");
    if (t) {
      state.thumb = Number(t.getAttribute("data-thumb"));
      var mi = document.getElementById("p-main-img");
      mi.style.opacity = "0";
      setTimeout(function () {
        mi.src = thumbs[state.thumb].src;
        mi.alt = thumbs[state.thumb].label;
        mi.style.transition = "opacity .28s";
        mi.style.opacity = "1";
      }, 140);
      Array.prototype.forEach.call(root.querySelectorAll("[data-thumb]"), function (b) {
        b.classList.toggle("is-active", b === t);
      });
      return;
    }
    var tab = e.target.closest("[data-tab]");
    if (tab) {
      Array.prototype.forEach.call(root.querySelectorAll("[data-tab]"), function (b) {
        b.classList.toggle("is-active", b === tab);
      });
      ["t1", "t2", "t3"].forEach(function (tid) {
        var p = document.getElementById(tid);
        if (p) p.hidden = tid !== tab.getAttribute("data-tab");
      });
      return;
    }
  });

  var qtyInput = document.getElementById("p-qty");
  qtyInput.addEventListener("input", function () {
    var v = Math.max(1, Math.min(20, Number(A.toEn(qtyInput.value)) || 1));
    state.qty = v; qtyInput.value = v; refreshPrice();
  });

  var addBtn = document.getElementById("p-add");
  addBtn.addEventListener("click", function () {
    A.cart.add(w, state.size, state.frame, state.qty, "");
    A.toast("«" + w.title + "» به سبد خرید اضافه شد", "checkCircle");
  });

  var buyBtn = document.getElementById("p-buy");
  buyBtn.addEventListener("click", function () {
    A.cart.add(w, state.size, state.frame, state.qty, "");
    location.href = "checkout.html";
  });

  var favBtn = document.getElementById("p-fav");
  function syncFav() {
    var on = A.fav.has(w.id);
    favBtn.classList.toggle("btn-accent", on);
    favBtn.classList.toggle("btn-outline", !on);
    favBtn.querySelector("span").textContent = on ? "در علاقه‌مندی‌ها" : "علاقه‌مندی";
  }
  favBtn.addEventListener("click", function () {
    var on = A.fav.toggle(w.id);
    syncFav();
    A.toast(on ? "به علاقه‌مندی‌ها اضافه شد" : "از علاقه‌مندی‌ها حذف شد", "heart");
  });
  syncFav();

  /* ---------- related ---------- */
  var rel = D.artworks.filter(function (x) {
    return x.id !== w.id && (x.cat === w.cat || x.artistId === w.artistId);
  }).slice(0, 4);
  if (rel.length) {
    document.getElementById("related-section").removeAttribute("hidden");
    var rEl = document.getElementById("related");
    rEl.innerHTML = rel.map(function (x) { return A.artCard(x); }).join("");
    A.hydrateIcons(rEl);
  }

  /* ---------- structured data ---------- */
  var ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": "Product",
    name: w.title,
    image: location.origin + location.pathname.replace(/[^/]*$/, "") + A.imageFor(w),
    description: w.desc,
    brand: { "@type": "Brand", name: "گالری‌خانه" },
    offers: {
      "@type": "Offer", priceCurrency: "IRR", price: w.price * 10,
      availability: "https://schema.org/InStock"
    },
    ...(artist ? { creator: { "@type": "Person", name: artist.name } } : {})
  });
  document.head.appendChild(ld);
})();
