(function () {
  "use strict";

  var D = window.RAL_DATA || {};
  var RAL = window.RAL;
  if (!RAL) return;

  var $ = RAL.$;
  var $$ = RAL.$$;
  var esc = RAL.esc;
  var KEY = "ral_requests_v1";
  var tab = "all";
  var list = [];

  var STATUS = {
    new: { label: "درخواست جدید", cls: "status-new" },
    progress: { label: "در حال بررسی", cls: "status-progress" },
    called: { label: "تماس گرفته شد", cls: "status-called" },
    deal: { label: "مذاکره", cls: "status-called" },
    done: { label: "نهایی شده", cls: "status-done" },
    cancel: { label: "لغو شده", cls: "status-cancel" }
  };

  function daysAgo(n) {
    return new Date(Date.now() - n * 86400000).toISOString();
  }

  function seed() {
    return [
      { id: "seed-1", code: "RA-10482", type: "car", title: "مرسدس بنز S 500 4MATIC", subject: "مرسدس بنز S 500 4MATIC", name: "امیرحسین کاظمی", price: 19500000000, status: "new", date: daysAgo(0) },
      { id: "seed-2", code: "RA-10466", type: "service", title: "تعمیر و نگهداری", subject: "پورشه ۹۱۱ کاررا ۴S", provider: "تعمیرگاه تخصصی آریا", city: "تهران", price: 4200000, status: "progress", date: daysAgo(1) },
      { id: "seed-3", code: "RA-10431", type: "car", title: "بی‌ام‌و M4 کامپتیشن", subject: "بی‌ام‌و M4 کامپتیشن", name: "سارا ملکی", price: 9850000000, status: "called", date: daysAgo(2) },
      { id: "seed-4", code: "RA-10398", type: "service", title: "دیتیلینگ و سرامیک", subject: "رنج‌روور اتوبیوگرافی", provider: "مرکز دیتیلینگ لوکس‌کار", city: "تهران", price: 7800000, status: "done", date: daysAgo(4) },
      { id: "seed-5", code: "RA-10355", type: "car", title: "پورشه 911 کاررا ۴S", subject: "پورشه 911 کاررا ۴S", name: "بهراد نیک‌آیین", price: 14200000000, status: "deal", date: daysAgo(6) }
    ];
  }

  function load() {
    list = RAL.store.get(KEY, []);
    if (!Array.isArray(list) || !list.length) {
      list = seed();
      RAL.store.set(KEY, list);
    }
  }

  function save() { RAL.store.set(KEY, list); }

  function faDate(iso) {
    try { return new Date(iso).toLocaleDateString("fa-IR"); }
    catch (e) { return "—"; }
  }

  function moneyLabel(item) {
    return item.price ? RAL.shortMoney(item.price) : "—";
  }

  /* ---------- KPIs ---------- */
  function renderKpis() {
    var host = $("#dashKpis");
    if (!host) return;
    var active = list.filter(function (r) { return r.status !== "done" && r.status !== "cancel"; }).length;
    var done = list.filter(function (r) { return r.status === "done"; });
    var revenue = done.reduce(function (sum, r) { return sum + (r.price || 0); }, 0);
    var conversion = list.length ? Math.round((done.length / list.length) * 100) : 0;

    var cards = [
      { label: "درخواست‌های فعال", value: RAL.toFa(active), note: RAL.toFa(list.length) + " درخواست کل", noteClass: "", icon: "file" },
      { label: "درآمد نهایی‌شده", value: RAL.shortMoney(revenue), note: RAL.toFa(done.length) + " معاملهٔ نهایی", noteClass: "up", icon: "chart" },
      { label: "نرخ تبدیل", value: RAL.toFa(conversion) + "٪", note: "از درخواست تا معامله", noteClass: "up", icon: "bolt" },
      { label: "میانگین پاسخ", value: "۱۸ دقیقه", note: "نسبت به ماه قبل ۴ دقیقه بهتر", noteClass: "up", icon: "clock" }
    ];

    host.innerHTML = cards.map(function (card) {
      return '<div class="kpi">' +
        '<div class="kpi-top"><span>' + card.label + "</span>" + RAL.icon(card.icon) + "</div>" +
        "<b>" + card.value + "</b>" +
        '<small class="' + card.noteClass + '">' + card.note + "</small>" +
        "</div>";
    }).join("");
  }

  /* ---------- table ---------- */
  function rowMarkup(item) {
    var status = STATUS[item.status] || STATUS.new;
    var typeLabel = item.type === "car" ? "خرید خودرو" : "خدمات";
    var customer = item.name || item.provider || "—";
    return (
      "<tr>" +
        '<td><b class="gold">' + esc(item.code || "—") + "</b></td>" +
        "<td><span class=\"badge\">" + typeLabel + "</span></td>" +
        '<td><b style="font-size:.84rem">' + esc(item.title || "—") + "</b>" +
          (item.subject && item.subject !== item.title ? '<div class="small muted-2">' + esc(item.subject) + "</div>" : "") + "</td>" +
        "<td>" + esc(customer) + '<div class="small muted-2">' + esc(item.city || "—") + "</div></td>" +
        "<td>" + moneyLabel(item) + "</td>" +
        '<td class="small muted-2">' + faDate(item.date) + "</td>" +
        '<td><span class="status ' + status.cls + '">' + status.label + "</span></td>" +
        '<td><div class="row" style="gap:6px">' +
          '<select class="select" data-status-for="' + item.id + '" aria-label="تغییر وضعیت" style="min-height:34px;height:34px;padding:4px 10px;padding-inline-end:28px;font-size:.74rem;background-position:left 8px center;min-width:132px">' +
            Object.keys(STATUS).map(function (key) {
              return '<option value="' + key + '"' + (item.status === key ? " selected" : "") + ">" + STATUS[key].label + "</option>";
            }).join("") +
          "</select>" +
          '<button class="icon-btn" type="button" data-note="' + item.id + '" aria-label="یادداشت داخلی" style="width:34px;height:34px">' + RAL.icon("file") + "</button>" +
        "</div></td>" +
      "</tr>"
    );
  }

  function renderTable() {
    var body = $("#dashTableBody");
    var wrap = $("#dashTableWrap");
    var empty = $("#dashEmpty");
    if (!body) return;

    if (tab === "sms") {
      renderSms();
      return;
    }
    if (wrap) wrap.hidden = false;

    var rows = list.filter(function (item) {
      return tab === "all" || item.type === tab;
    });

    body.innerHTML = rows.map(rowMarkup).join("");

    if (empty) {
      var isEmpty = rows.length === 0;
      empty.hidden = !isEmpty;
      if (isEmpty) {
        empty.innerHTML =
          '<div class="empty-state" style="margin:16px;border:0">' + RAL.icon("file") +
          "<div><b>درخواستی در این بخش نیست</b><p class=\"small muted-2\">درخواست جدیدی از صفحات خدمات یا خودرو ثبت کنید.</p></div>" +
          '<a class="btn btn-ghost btn-sm" href="services.html#request">ثبت درخواست</a></div>';
      }
    }
    if (wrap) wrap.hidden = rows.length === 0;
  }

  function renderSms() {
    var wrap = $("#dashTableWrap");
    var body = $("#dashTableBody");
    var empty = $("#dashEmpty");
    if (!wrap || !body) return;

    var messages = [
      { phone: "۰۹۱۲***۴۵۶۷", text: "سه پیشنهاد کم‌هزینه برای درخواست شما آماده است. کد RA-10482", time: "۲ دقیقه پیش", ok: true },
      { phone: "۰۹۱۵***۱۲۹۰", text: "درخواست خرید شما ثبت شد؛ کد پیگیری RA-10466", time: "۱۸ دقیقه پیش", ok: true },
      { phone: "۰۹۳۵***۸۸۱۲", text: "وضعیت درخواست شما به «تماس گرفته شد» تغییر کرد.", time: "۴۵ دقیقه پیش", ok: true },
      { phone: "۰۹۱۹***۳۳۰۴", text: "پرداخت شما با موفقیت ثبت شد. فاکتور به ایمیل ارسال شد.", time: "۲ ساعت پیش", ok: true },
      { phone: "۰۹۱۲***۷۷۵۰", text: "یادآوری سرویس دوره‌ای خودروی شما؛ برای رزرو نوبت پاسخ دهید.", time: "دیروز", ok: false }
    ];

    wrap.hidden = true;
    if (empty) {
      empty.hidden = false;
      empty.innerHTML =
        '<div style="padding:8px 0">' +
          messages.map(function (m) {
            return '<div class="row-between wrap" style="padding:14px 20px;border-bottom:1px solid var(--line);gap:12px">' +
              '<div class="row" style="gap:12px">' +
                '<div class="avatar avatar--dark" style="width:40px;height:40px;border-radius:11px">' + RAL.icon("send") + "</div>" +
                '<div><b style="font-size:.82rem">' + esc(m.text) + "</b>" +
                '<div class="small muted-2">' + esc(m.phone) + " · " + esc(m.time) + "</div></div>" +
              "</div>" +
              '<span class="badge ' + (m.ok ? "badge-green" : "badge-red") + '">' + (m.ok ? "ارسال شد" : "ناموفق") + "</span>" +
            "</div>";
          }).join("") +
          '<p class="small muted-2" style="padding:16px 20px">متن پیامک‌ها در پنل تنظیمات قابل ویرایش است.</p>' +
        "</div>";
    }
  }

  /* ---------- charts ---------- */
  function renderBars() {
    var host = $("#dashBars");
    if (!host) return;
    var labels = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
    var base = [6, 9, 7, 12, 8, 14, 11];
    var counts = base.map(function (v, i) {
      var dayCount = list.filter(function (r) {
        var d = new Date(r.date);
        var ago = Math.floor((Date.now() - d.getTime()) / 86400000);
        return ago === (6 - i);
      }).length;
      return v + dayCount;
    });
    var max = Math.max.apply(null, counts) || 1;
    host.innerHTML = counts.map(function (count, i) {
      var height = Math.round((count / max) * 100);
      return '<div class="bar"><i style="height:' + height + '%"></i><span>' + labels[i] + "</span></div>";
    }).join("");
  }

  function renderStatuses() {
    var host = $("#dashStatuses");
    if (!host) return;
    var total = list.length || 1;
    host.innerHTML = Object.keys(STATUS).map(function (key) {
      var count = list.filter(function (r) { return r.status === key; }).length;
      var percent = Math.round((count / total) * 100);
      return '<div>' +
        '<div class="row-between" style="margin-bottom:6px">' +
          '<span class="small">' + STATUS[key].label + "</span>" +
          '<span class="small muted-2">' + RAL.toFa(count) + " · " + RAL.toFa(percent) + "٪</span>" +
        "</div>" +
        '<div style="height:6px;border-radius:6px;background:rgba(255,255,255,.06);overflow:hidden">' +
          '<i style="display:block;height:100%;width:' + percent + '%;border-radius:6px;background:linear-gradient(90deg,#f4e2b8,#c9a35c)"></i>' +
        "</div>" +
      "</div>";
    }).join("");
  }

  /* ---------- note modal ---------- */
  function openNote(item) {
    var modal = document.createElement("div");
    modal.className = "modal is-open";
    modal.innerHTML =
      '<div class="modal-card" style="width:min(520px,100%);padding:24px" role="dialog" aria-modal="true" aria-label="یادداشت داخلی">' +
        '<button class="icon-btn modal-close" type="button" data-close-note aria-label="بستن">' + RAL.icon("close") + "</button>" +
        '<h2 style="font-size:1.05rem;margin-bottom:6px">یادداشت داخلی</h2>' +
        '<p class="small muted-2" style="margin-bottom:14px">' + esc(item.title) + " · " + esc(item.code || "") + "</p>" +
        '<textarea class="textarea" data-note-text placeholder="نتیجهٔ تماس، توافق قیمت یا هر نکتهٔ مهم…">' + esc(item.note || "") + "</textarea>" +
        '<div class="row mt-16" style="justify-content:flex-end;gap:8px">' +
          '<button class="btn btn-ghost btn-sm" type="button" data-close-note>انصراف</button>' +
          '<button class="btn btn-gold btn-sm" type="button" data-save-note>ذخیره یادداشت</button>' +
        "</div>" +
      "</div>";
    document.body.appendChild(modal);
    document.body.classList.add("no-scroll");

    function close() {
      modal.remove();
      document.body.classList.remove("no-scroll");
    }

    var saveBtn = modal.querySelector("[data-save-note]");
    saveBtn.addEventListener("click", function () {
      var value = modal.querySelector("[data-note-text]").value.trim();
      item.note = value;
      save();
      RAL.toast("یادداشت داخلی ذخیره شد.");
      close();
    });

    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.closest("[data-close-note]")) close();
    });
  }

  /* ---------- events ---------- */
  function bind() {
    var tabs = $("#dashTabs");
    if (tabs) {
      tabs.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-tab]");
        if (!btn) return;
        tab = btn.getAttribute("data-tab");
        $$(".tab", tabs).forEach(function (t) { t.classList.toggle("is-active", t === btn); });
        var empty = $("#dashEmpty");
        if (empty) empty.hidden = true;
        renderTable();
      });
    }

    document.addEventListener("change", function (e) {
      var select = e.target.closest("[data-status-for]");
      if (!select) return;
      var id = select.getAttribute("data-status-for");
      var item = list.filter(function (r) { return r.id === id; })[0];
      if (!item) return;
      item.status = select.value;
      save();
      renderKpis();
      renderTable();
      renderStatuses();
      RAL.toast("وضعیت درخواست به «" + STATUS[select.value].label + "» تغییر کرد.");
    });

    document.addEventListener("click", function (e) {
      var noteBtn = e.target.closest("[data-note]");
      if (noteBtn) {
        var noteItem = list.filter(function (r) { return r.id === noteBtn.getAttribute("data-note"); })[0];
        if (noteItem) openNote(noteItem);
        return;
      }
      if (e.target.closest("[data-reset-demo]")) {
        list = seed();
        save();
        renderAll();
        RAL.toast("داده‌های نمایشی بازنشانی شد.");
      }
    });
  }

  function renderAll() {
    renderKpis();
    renderTable();
    renderBars();
    renderStatuses();
    if (RAL.reveal) RAL.reveal();
  }

  function init() {
    load();
    renderAll();
    bind();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
