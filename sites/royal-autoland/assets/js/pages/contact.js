(function () {
  "use strict";

  var D = window.RAL_DATA || {};
  var RAL = window.RAL;
  if (!RAL) return;

  var $ = RAL.$;
  var $$ = RAL.$$;
  var esc = RAL.esc;

  function toEnDigits(value) {
    return String(value)
      .replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); });
  }

  /* ---------- FAQ ---------- */
  function renderFaq() {
    var host = $("#faqList");
    if (!host || !D.faqs) return;

    host.innerHTML = D.faqs.map(function (item) {
      return (
        '<div class="faq-item">' +
          '<button class="faq-q" type="button" aria-expanded="false">' +
            "<span>" + esc(item.q) + "</span>" + RAL.icon("chevron") +
          "</button>" +
          '<div class="faq-a"><p>' + esc(item.a) + "</p></div>" +
        "</div>"
      );
    }).join("");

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

  /* ---------- form ---------- */
  function initForm() {
    var form = $("#contactForm");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#ct-name");
      var phone = $("#ct-phone");
      var email = $("#ct-email");
      var message = $("#ct-message");
      var subject = $("#ct-subject");

      if (!name.value.trim() || name.value.trim().length < 3) {
        RAL.toast("نام خود را کامل وارد کنید.", "error");
        name.focus();
        return;
      }

      var digits = toEnDigits(phone.value).replace(/\D/g, "");
      if (!/^0\d{9,10}$/.test(digits)) {
        RAL.toast("شمارهٔ تماس معتبر نیست.", "error");
        phone.focus();
        return;
      }

      if (email.value && email.value.indexOf("@") === -1) {
        RAL.toast("ایمیل معتبر نیست.", "error");
        email.focus();
        return;
      }

      if (message.value.trim().length < 10) {
        RAL.toast("متن پیام را کامل‌تر بنویسید (حداقل ۱۰ کاراکتر).", "error");
        message.focus();
        return;
      }

      var subjectValue = subject ? subject.value : "پشتیبانی";

      RAL.store.set("ral_last_message_v1", {
        name: name.value.trim(),
        phone: digits,
        email: email.value.trim(),
        subject: subjectValue,
        message: message.value.trim(),
        date: new Date().toISOString()
      });

      form.innerHTML =
        '<div class="panel-head"><div><h3>پیام شما ارسال شد</h3><p>در اولین فرصت پاسخ می‌دهیم.</p></div>' +
          '<span class="badge badge-green">' + RAL.icon("check") + " موفق</span></div>" +
        '<div class="panel-body">' +
          '<div class="empty-state" style="border-style:solid;border-color:rgba(78,201,160,.35);background:rgba(78,201,160,.05);gap:14px">' +
            '<span style="width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:rgba(78,201,160,.12);border:1px solid rgba(78,201,160,.4);color:var(--green)">' + RAL.icon("check") + "</span>" +
            "<div><b>ممنون، " + esc(name.value.trim()) + " عزیز</b>" +
            '<p class="small muted-2" style="margin-top:6px">موضوع «' + esc(subjectValue) + "» ثبت شد. کارشناسان ما تا حداکثر ۲۴ ساعت کاری با شما تماس می‌گیرند.</p></div>" +
            '<div class="row wrap" style="justify-content:center">' +
              '<a class="btn btn-soft btn-sm" href="index.html">بازگشت به خانه</a>' +
              '<a class="btn btn-ghost btn-sm" href="services.html#request">ثبت درخواست خدمات</a>' +
            "</div>" +
          "</div>" +
        "</div>";

      RAL.toast("پیام شما ثبت شد.");
    });
  }

  function init() {
    renderFaq();
    initForm();
    if (RAL.reveal) RAL.reveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
