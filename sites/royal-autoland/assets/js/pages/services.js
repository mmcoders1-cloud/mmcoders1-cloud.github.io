(function () {
  "use strict";

  var D = window.RAL_DATA || {};
  var RAL = window.RAL;
  if (!RAL) return;

  var $ = RAL.$;
  var esc = RAL.esc;

  var CAT_MAP = {
    "pr-aria": "repair",
    "pr-luxcar": "detail",
    "pr-persia": "electric",
    "pr-artcar": "paint",
    "pr-rs": "tuning",
    "pr-karako": "inspect",
    "pr-tire": "repair",
    "pr-ceramic": "detail"
  };

  var SERVICE_BASE = {
    repair: 9200000,
    paint: 42000000,
    detail: 7800000,
    electric: 6400000,
    tuning: 24500000,
    inspect: 3200000
  };

  var SERVICE_LABEL = {
    repair: "تعمیر و نگهداری",
    paint: "صافکاری و رنگ",
    detail: "دیتیلینگ و سرامیک",
    electric: "برق و الکترونیک",
    tuning: "تیونینگ و پرفورمنس",
    inspect: "بازرسی و کارشناسی"
  };

  var providers = D.providers || [];
  var activeFilter = "all";

  /* ---------- providers ---------- */
  function renderProviders() {
    var grid = $("#providersGrid");
    if (!grid) return;
    var list = providers.filter(function (p) {
      return activeFilter === "all" || CAT_MAP[p.id] === activeFilter;
    });
    grid.innerHTML = list.length
      ? list.map(RAL.cardProvider).join("")
      : '<div class="empty-state" style="grid-column:1/-1">' +
          RAL.icon("search") +
          "<div><b>متخصصی در این دسته نیست</b><p class=\"small muted-2\">دستهٔ دیگری را انتخاب کنید.</p></div>" +
        "</div>";
    if (RAL.reveal) RAL.reveal();
  }

  function bindFilters() {
    var box = $("#providerFilters");
    if (!box) return;
    box.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-filter]");
      if (!btn) return;
      activeFilter = btn.getAttribute("data-filter");
      RAL.$$(".chip", box).forEach(function (c) { c.classList.toggle("is-active", c === btn); });
      renderProviders();
    });
  }

  /* ---------- request + auction ---------- */
  function moneyRound(value) {
    return Math.round(value / 100000) * 100000;
  }

  function pickProviders(count) {
    var pool = providers.slice();
    var picked = [];
    while (pool.length && picked.length < count) {
      var index = Math.floor(Math.random() * pool.length);
      picked.push(pool.splice(index, 1)[0]);
    }
    return picked;
  }

  function buildOffers(service) {
    var base = SERVICE_BASE[service] || 9000000;
    var chosen = pickProviders(3);
    var offers = chosen.map(function (provider, i) {
      var factor = 0.82 + Math.random() * 0.55 + i * 0.04;
      return {
        provider: provider,
        price: moneyRound(base * factor),
        days: 1 + Math.floor(Math.random() * 3),
        warranty: [6, 12, 3][Math.floor(Math.random() * 3)]
      };
    });
    offers.sort(function (a, b) { return a.price - b.price; });
    return offers;
  }

  function offerMarkup(offer, index) {
    var badge = index === 0 ? '<span class="badge badge-green">کمترین هزینه</span>' : "";
    return (
      '<div class="offer' + (index === 0 ? " is-best" : "") + '">' +
        '<span class="rank">' + RAL.toFa(index + 1) + "</span>" +
        "<div>" +
          '<div class="o-name">' + esc(offer.provider.name) + " " + badge + "</div>" +
          '<div class="o-meta">' +
            "<span>" + RAL.icon("star") + RAL.toFa(offer.provider.rating.toFixed(1).replace(".", "٫")) + "</span>" +
            "<span>" + RAL.icon("pin") + esc(offer.provider.city) + "</span>" +
            "<span>" + RAL.icon("clock") + "تحویل " + RAL.toFa(offer.days) + " روز</span>" +
            "<span>" + RAL.icon("shield") + "گارانتی " + RAL.toFa(offer.warranty) + " ماه</span>" +
          "</div>" +
        "</div>" +
        '<div class="o-price">' +
          "<b>" + RAL.shortMoney(offer.price) + "</b>" +
          '<button class="btn btn-soft btn-sm mt-8" type="button" data-accept="' + index + '">انتخاب پیشنهاد</button>' +
        "</div>" +
      "</div>"
    );
  }

  function showOffers(offers, context) {
    var empty = $("#offersEmpty");
    var list = $("#offersList");
    if (!list) return;
    if (empty) empty.hidden = true;
    list.hidden = false;
    list.innerHTML = offers.map(offerMarkup).join("");
    list.setAttribute("data-context", JSON.stringify(context));
    list.setAttribute("data-offers", JSON.stringify(offers.map(function (o) {
      return { price: o.price, name: o.provider.name, city: o.provider.city, days: o.days, warranty: o.warranty };
    })));
  }

  function resetOffers() {
    var empty = $("#offersEmpty");
    var list = $("#offersList");
    if (empty) empty.hidden = false;
    if (list) {
      list.hidden = true;
      list.innerHTML = "";
      list.removeAttribute("data-context");
      list.removeAttribute("data-offers");
    }
  }

  function handleSubmit(form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var car = $("#r-car");
      if (!car.value.trim()) {
        RAL.toast("مدل خودرو را وارد کنید.", "error");
        car.focus();
        car.reportValidity();
        return;
      }

      var service = $("#r-service").value;
      var city = $("#r-city").value;
      var priorityEl = form.querySelector('input[name="priority"]:checked');
      var priority = priorityEl ? priorityEl.value : "فوری";
      var desc = $("#r-desc").value.trim();

      var submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      var original = submitBtn.innerHTML;
      submitBtn.textContent = "در حال دریافت پیشنهاد…";

      var empty = $("#offersEmpty");
      var list = $("#offersList");
      if (list) {
        list.hidden = false;
        list.innerHTML =
          '<div class="offer"><span class="rank">…</span><div><div class="o-name">در حال ارسال درخواست به متخصصان…</div>' +
          '<div class="o-meta"><span>مناقصهٔ معکوس</span><span>مرتب‌سازی خودکار</span></div></div><div class="o-price"><b>—</b></div></div>' +
          '<div class="offer"><span class="rank">…</span><div><div class="o-name">دریافت پیشنهاد قیمت</div>' +
          '<div class="o-meta"><span>۳ سرویس‌دهنده</span></div></div><div class="o-price"><b>—</b></div></div>';
      }
      if (empty) empty.hidden = true;

      setTimeout(function () {
        submitBtn.disabled = false;
        submitBtn.innerHTML = original;
        var offers = buildOffers(service);
        showOffers(offers, {
          car: car.value.trim(),
          service: service,
          serviceLabel: SERVICE_LABEL[service] || service,
          city: city,
          priority: priority,
          desc: desc
        });
        var panel = $("#offersPanel");
        if (panel && window.innerWidth < 900) {
          panel.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        RAL.toast("سه پیشنهاد کم‌هزینه دریافت شد.");
        if (RAL.reveal) RAL.reveal();
      }, 1400);
    });
  }

  function bindAccept() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-accept]");
      if (!btn) return;
      var list = $("#offersList");
      var context = list ? JSON.parse(list.getAttribute("data-context") || "{}") : {};
      var offers = list ? JSON.parse(list.getAttribute("data-offers") || "[]") : [];
      var index = parseInt(btn.getAttribute("data-accept"), 10);
      var offer = offers[index];
      if (!offer) return;

      var code = RAL.trackingCode();
      RAL.saveRequest({
        id: "req-" + Date.now(),
        code: code,
        type: "service",
        title: context.serviceLabel || "درخواست خدمات",
        subject: context.car || "خودرو",
        city: context.city || "تهران",
        provider: offer.name,
        price: offer.price,
        status: "new",
        date: new Date().toISOString()
      });

      var n = RAL.toFa(index + 1);
      list.innerHTML =
        '<div class="empty-state" style="border-style:solid;border-color:rgba(78,201,160,.35);background:rgba(78,201,160,.05);gap:14px">' +
          '<span style="width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:rgba(78,201,160,.12);border:1px solid rgba(78,201,160,.4);color:var(--green)">' + RAL.icon("check") + "</span>" +
          "<div><b>پیشنهاد " + n + " پذیرفته شد</b>" +
          '<p class="small muted-2" style="margin-top:6px">' + esc(offer.name) + " · " + RAL.shortMoney(offer.price) + "</p></div>" +
          '<div class="panel" style="width:100%;padding:14px;border-radius:12px"><div class="summary-row"><span>کد پیگیری</span><b class="gold">' + code + "</b></div>" +
          '<div class="summary-row"><span>وضعیت</span><span class="status status-new">در انتظار تأیید نهایی</span></div></div>' +
          '<div class="row wrap" style="justify-content:center">' +
            '<a class="btn btn-soft btn-sm" href="dashboard.html">مشاهده در داشبورد</a>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-new-request>درخواست جدید</button>' +
          "</div>" +
        "</div>";
      RAL.toast("درخواست شما ثبت شد؛ کد پیگیری " + code);
      if (RAL.reveal) RAL.reveal();
    });

    document.addEventListener("click", function (e) {
      if (!e.target.closest("[data-new-request]")) return;
      var form = $("#requestForm");
      if (form) { form.reset(); }
      resetOffers();
      var panel = $("#requestForm");
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---------- category shortcuts ---------- */
  function bindCategoryChips() {
    var box = $("#categoryChips");
    if (!box) return;
    box.addEventListener("click", function (e) {
      var chip = e.target.closest("[id^='cat-']");
      if (!chip) return;
      e.preventDefault();
      var key = chip.id.replace("cat-", "");
      applyService(key);
    });
  }

  function applyService(key) {
    var select = $("#r-service");
    if (select && SERVICE_LABEL[key]) select.value = key;
    var target = $("#request");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (SERVICE_LABEL[key]) RAL.toast("نوع خدمت انتخاب شد: " + SERVICE_LABEL[key]);
  }

  /* ---------- FAQ ---------- */
  function renderFaq() {
    var host = $("#faqList");
    if (!host || !D.faqs) return;
    host.innerHTML = D.faqs.slice(0, 4).map(function (item, i) {
      return (
        '<div class="faq-item' + (i === 0 ? " is-open" : "") + '">' +
          '<button class="faq-q" type="button" aria-expanded="' + (i === 0 ? "true" : "false") + '">' +
            "<span>" + esc(item.q) + "</span>" + RAL.icon("chevron") +
          "</button>" +
          '<div class="faq-a"><p>' + esc(item.a) + "</p></div>" +
        "</div>"
      );
    }).join("");

    RAL.$$(".faq-a", host).forEach(function (a) {
      if (a.parentNode.classList.contains("is-open")) a.style.maxHeight = a.scrollHeight + "px";
    });

    host.addEventListener("click", function (e) {
      var q = e.target.closest(".faq-q");
      if (!q) return;
      var item = q.parentNode;
      var answer = item.querySelector(".faq-a");
      var open = item.classList.toggle("is-open");
      q.setAttribute("aria-expanded", open ? "true" : "false");
      answer.style.maxHeight = open ? answer.scrollHeight + "px" : "0px";
    });
  }

  /* ---------- init ---------- */
  function init() {
    renderProviders();
    bindFilters();
    bindCategoryChips();
    var form = $("#requestForm");
    if (form) handleSubmit(form);
    bindAccept();
    renderFaq();

    var catHash = location.hash.match(/^#cat-(.+)$/);
    if (catHash && SERVICE_LABEL[catHash[1]]) {
      var select = $("#r-service");
      if (select) select.value = catHash[1];
      setTimeout(function () {
        var target = $("#request");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 250);
    }

    if (location.hash === "#request") {
      var target = $("#request");
      if (target) setTimeout(function () { target.scrollIntoView({ behavior: "smooth", block: "start" }); }, 200);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
