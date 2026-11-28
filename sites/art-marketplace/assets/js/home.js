/* صفحه اصلی */
(function () {
  "use strict";
  var A = window.APP, D = window.DATA;

  /* --- دسته‌بندی‌ها --- */
  var CAT_IMG = {
    landscape: "art-11", portrait: "art-13", japan: "art-07", abstract: "art-09",
    cityscape: "art-17", seascape: "art-19", nature: "art-05", iran: "art-27", poster: "art-26"
  };
  var catMount = document.getElementById("home-cats");
  if (catMount) {
    catMount.innerHTML = D.categories.map(function (c) {
      var code = CAT_IMG[c.id] || "art-01";
      var count = D.artworks.filter(function (w) { return w.cat === c.id; }).length;
      return '<a class="art-card" href="gallery.html?cat=' + A.attr(c.id) + '">' +
        '<div class="art-frame" style="aspect-ratio:4/3.1">' +
          A.imgTag("assets/img/art/" + code + ".jpg", c.title) +
        "</div>" +
        '<div class="art-body"><h3 class="art-title">' + A.esc(c.title) + "</h3>" +
        '<div class="art-artist">' + A.toFa(count) + " اثر</div></div></a>";
    }).join("");
    A.hydrateIcons(catMount);
  }

  /* --- آثار ویژه --- */
  var featMount = document.getElementById("home-featured");
  if (featMount) {
    var featured = D.artworks.filter(function (w) { return w.featured; }).slice(0, 8);
    featMount.innerHTML = featured.map(function (w) { return A.artCard(w); }).join("");
    A.hydrateIcons(featMount);
  }

  /* --- هنرمندان --- */
  var artMount = document.getElementById("home-artists");
  if (artMount) {
    var picked = D.artists.filter(function (a) { return a.photo; }).slice(0, 8);
    artMount.innerHTML = picked.map(function (a) {
      var n = A.artworksByArtist(a.id).length;
      return '<a class="artist-card" href="artist.html?id=' + A.attr(a.id) + '">' +
        A.imgTag(a.photo, a.name, "artist-photo") +
        "<b>" + A.esc(a.name) + "</b>" +
        "<span>" + A.esc(a.country) + " · " + A.toFa(n) + " اثر</span></a>";
    }).join("");
    A.hydrateIcons(artMount);
  }

  /* --- تازه‌ها --- */
  var newMount = document.getElementById("home-new");
  if (newMount) {
    var newest = D.artworks.slice().reverse().slice(0, 6);
    newMount.innerHTML = newest.map(function (w) { return A.artCard(w); }).join("");
    A.hydrateIcons(newMount);
  }

  /* --- نظرات --- */
  var revMount = document.getElementById("home-reviews");
  if (revMount) {
    revMount.innerHTML = D.reviews.map(function (r) {
      return '<div class="card review card-hover">' +
        '<div class="review-head">' +
          '<span class="avatar">' + A.esc(r.name.slice(0, 1)) + "</span>" +
          "<div><b>" + A.esc(r.name) + "</b><div class=\"tiny muted\">" + A.esc(r.date) + "</div></div>" +
        "</div>" +
        A.starRow(r.rating) +
        "<p style=\"margin:0\">" + A.esc(r.text) + "</p>" +
      "</div>";
    }).join("");
    A.hydrateIcons(revMount);
  }

  /* --- سوالات متداول --- */
  var FAQ = [
    { q: "آثار چاپی هستند یا اصل؟", a: "در این نسخه نمایشی، آثار به‌صورت چاپ جی‌کلی باکیفیت روی بوم پنبه‌ای یا کاغذ هنری عرضه می‌شوند. تصاویر از مجموعه‌های مالکیت عمومی موزه‌ها انتخاب شده‌اند و کیفیت رنگ آن‌ها با استاندارد موزه‌ای تنظیم شده است." },
    { q: "چه اندازه‌ها و قاب‌هایی موجود است؟", a: "چهار اندازه استاندارد (۳۰×۴۰، ۵۰×۷۰، ۷۰×۱۰۰ و ۱۰۰×۱۴۰ سانتی‌متر) و شش گزینه قاب داریم: بدون قاب، مشکی، بلوط، گردو، سفید مات و ورق‌طلا." },
    { q: "چقدر طول می‌کشد تا سفارش برسد؟", a: "چاپ و آماده‌سازی بین ۲ تا ۴ روز کاری زمان می‌برد و ارسال ۲ تا ۵ روز کاری بسته به شهر شما. کد رهگیری پس از ارسال پیامک می‌شود." },
    { q: "اگر اثر را نپسندیدم چه کنم؟", a: "تا ۷ روز پس از دریافت، در صورت سالم بودن بسته‌بندی می‌توانید درخواست بازگشت ثبت کنید و مبلغ به‌طور کامل بازگردانده می‌شود." },
    { q: "چطور به‌عنوان هنرمند عضو شوم؟", a: "از صفحه «فروش آثار» فرم ثبت‌نام را پر کنید. پس از تأیید مدیر، پنل اختصاصی برای بارگذاری اثر، مدیریت محصولات و مشاهده سفارش‌ها و درآمد فعال می‌شود." }
  ];
  var faqMount = document.getElementById("home-faq");
  if (faqMount) {
    faqMount.innerHTML = FAQ.map(function (f, i) {
      return '<div class="acc-item' + (i === 0 ? " is-open" : "") + '">' +
        '<button class="acc-btn" type="button" aria-expanded="' + (i === 0) + '">' +
          "<span>" + A.esc(f.q) + "</span>" + window.icon("chevronDown") +
        "</button>" +
        '<div class="acc-body">' + A.esc(f.a) + "</div>" +
      "</div>";
    }).join("");
    A.hydrateIcons(faqMount);
    faqMount.addEventListener("click", function (e) {
      var btn = e.target.closest(".acc-btn");
      if (!btn) return;
      var item = btn.parentElement;
      var open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
})();
