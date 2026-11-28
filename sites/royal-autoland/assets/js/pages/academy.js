(function () {
  "use strict";

  var D = window.RAL_DATA || {};
  var RAL = window.RAL;
  if (!RAL) return;

  var $ = RAL.$;
  var $$ = RAL.$$;
  var esc = RAL.esc;
  var courses = D.courses || [];
  var ENROLL_KEY = "ral_enrolled_v1";
  var enrolled = RAL.store.get(ENROLL_KEY, []);
  var level = "all";
  var modal = null;

  function isEnrolled(id) {
    return enrolled.some(function (item) { return item.id === id; });
  }

  function progressFor(id) {
    var seed = 0;
    for (var i = 0; i < id.length; i++) seed += id.charCodeAt(i);
    return 8 + (seed % 46);
  }

  /* ---------- grid ---------- */
  function renderGrid() {
    var grid = $("#courseGrid");
    if (!grid) return;
    var list = courses.filter(function (c) {
      return level === "all" || c.level === level;
    });
    grid.innerHTML = list.length
      ? list.map(RAL.cardCourse).join("")
      : '<div class="empty-state" style="grid-column:1/-1">' + RAL.icon("search") +
        "<div><b>دوره‌ای در این سطح نیست</b><p class=\"small muted-2\">سطح دیگری را انتخاب کنید.</p></div></div>";
    if (RAL.reveal) RAL.reveal();
  }

  /* ---------- my learning ---------- */
  function renderMyCourses() {
    var section = $("#my-learning");
    var host = $("#myCourses");
    var badge = $("#myCount");
    if (!section || !host) return;

    var items = enrolled.map(function (item) {
      return courses.filter(function (c) { return c.id === item.id; })[0];
    }).filter(Boolean);

    if (!items.length) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    if (badge) badge.textContent = RAL.toFa(items.length) + " دوره";

    host.innerHTML = items.map(function (course) {
      var progress = progressFor(course.id);
      return (
        '<div class="row-between wrap" style="padding:14px 0;border-bottom:1px solid var(--line);gap:12px">' +
          '<div class="row" style="gap:12px">' +
            '<div class="avatar avatar--dark">' + RAL.icon("play") + "</div>" +
            "<div><b style=\"font-size:.9rem\">" + esc(course.title) + "</b>" +
            '<div class="small muted-2">' + esc(course.instructor) + " · " + RAL.toFa(course.lessons) + " درس</div></div>" +
          "</div>" +
          '<div class="row" style="gap:12px">' +
            '<div style="min-width:120px">' +
              '<div class="summary-row" style="margin-bottom:4px"><span class="small muted-2">پیشرفت</span><span class="small">' + RAL.toFa(progress) + "٪</span></div>" +
              '<div class="player-bar" style="position:static;padding:0;background:none"><span class="track"><i style="width:' + progress + '%"></i></span></div>' +
            "</div>" +
            '<button class="btn btn-ghost btn-sm" type="button" data-open-course="' + course.id + '">ادامه</button>' +
          "</div>" +
        "</div>"
      );
    }).join("");
  }

  /* ---------- modal ---------- */
  function buildModal() {
    modal = document.createElement("div");
    modal.className = "modal";
    modal.id = "courseModal";
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true" aria-label="جزئیات دوره">' +
        '<button class="icon-btn modal-close" type="button" data-modal-close aria-label="بستن">' + RAL.icon("close") + "</button>" +
        '<div data-modal-body></div>' +
      "</div>";
    document.body.appendChild(modal);

    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.closest("[data-modal-close]")) closeModal();
    });
  }

  function openModal() {
    if (!modal) buildModal();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  function lessonRow(title, index) {
    var locked = index > 1;
    return (
      '<div class="lesson' + (locked ? " is-locked" : "") + '" role="button" tabindex="0">' +
        RAL.icon(locked ? "lock" : "play") +
        "<span>" + RAL.toFa(index + 1) + ". " + esc(title) + "</span>" +
        '<span class="dur">' + RAL.toFa(8 + index * 3) + " دقیقه</span>" +
      "</div>"
    );
  }

  function renderCourse(course) {
    if (!modal) buildModal();
    var body = $("[data-modal-body]", modal);
    var done = isEnrolled(course.id);
    var progress = done ? progressFor(course.id) : 0;
    if (!body) return;

    body.innerHTML =
      '<div class="player-mock" style="border:0;border-radius:0">' +
        '<span class="wm">ROYAL AUTOLAND · ' + (done ? "دانشجوی دوره" : "پیش‌نمایش") + " · ۰۹۱۲***۴۵۶۷</span>" +
        '<span class="p-play">' + RAL.icon("play") + "</span>" +
        '<div class="player-bar">' + RAL.icon("play") +
          '<span class="track"><i style="width:' + (done ? progress : 12) + '%"></i></span>' +
          '<span class="tnum">' + RAL.toFa(done ? progress : 0) + "٪ پیشرفت</span>" + RAL.icon("lock") +
        "</div>" +
      "</div>" +
      '<div style="padding:24px 26px 28px">' +
        '<span class="badge badge-gold">' + esc(course.level) + "</span>" +
        '<h2 style="font-size:1.35rem;margin:12px 0 8px">' + esc(course.title) + "</h2>" +
        "<p class=\"small muted\">" + esc(course.desc) + "</p>" +
        '<div class="course-meta mt-16" style="gap:16px">' +
          "<span>" + RAL.icon("user") + esc(course.instructor) + "</span>" +
          "<span>" + RAL.icon("clock") + RAL.toFa(course.hours) + " ساعت</span>" +
          "<span>" + RAL.icon("play") + RAL.toFa(course.lessons) + " درس</span>" +
          "<span>" + RAL.icon("star") + RAL.toFa(course.rating.toFixed(1).replace(".", "٫")) + " (" + RAL.toFa(course.students) + " دانشجو)</span>" +
        "</div>" +
        '<h3 style="font-size:.98rem;margin:22px 0 10px">سرفصل‌های دوره</h3>' +
        '<div class="lesson-list">' + course.syllabus.map(lessonRow).join("") + "</div>" +
        '<div class="row-between wrap mt-24" style="padding-top:18px;border-top:1px solid var(--line);gap:14px">' +
          '<div class="course-price"><span class="small muted-2">قیمت دوره</span>' +
            "<b style=\"display:block;font-size:1.15rem;color:var(--gold-strong)\">" + RAL.shortMoney(course.price) + "</b>" +
            (course.old ? '<small style="font-size:.74rem;color:var(--muted-2);text-decoration:line-through">' + RAL.shortMoney(course.old) + "</small>" : "") +
          "</div>" +
          '<div class="row wrap">' +
            '<button class="btn btn-ghost btn-sm" type="button" data-share-course="' + course.id + '">' + RAL.icon("share") + "اشتراک‌گذاری</button>' +
            (done
              ? '<span class="badge badge-green">' + RAL.icon("check") + " ثبت‌نام شده</span>"
              : '<button class="btn btn-gold" type="button" data-enroll="' + course.id + '">ثبت‌نام در دوره</button>') +
          "</div>" +
        "</div>" +
      "</div>";

    var photo = window.RAL_PHOTOS && window.RAL_PHOTOS.courses && window.RAL_PHOTOS.courses[course.id];
    var playerEl = body.querySelector(".player-mock");
    if (photo && playerEl) {
      playerEl.style.backgroundImage =
        "linear-gradient(180deg, rgba(6,7,9,.4), rgba(6,7,9,.6)), url('" + RAL.thumb(photo, 1280) + "')";
      playerEl.style.backgroundSize = "cover";
      playerEl.style.backgroundPosition = "center";
    }

    openModal();
  }

  function enroll(course, button) {
    if (!isEnrolled(course.id)) {
      enrolled.push({ id: course.id, date: new Date().toISOString() });
      RAL.store.set(ENROLL_KEY, enrolled);
    }
    RAL.toast("ثبت‌نام شما در دوره انجام شد. دسترسی در پنل شما فعال است.");
    if (button) {
      button.outerHTML = '<span class="badge badge-green">' + RAL.icon("check") + " ثبت‌نام شده</span>";
    }
    renderMyCourses();
  }

  /* ---------- events ---------- */
  function bind() {
    var filterHost = $("#levelFilters");
    if (filterHost) {
      filterHost.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-level]");
        if (!btn) return;
        level = btn.getAttribute("data-level");
        $$(".tab", filterHost).forEach(function (t) { t.classList.toggle("is-active", t === btn); });
        renderGrid();
      });
    }

    document.addEventListener("click", function (e) {
      var link = e.target.closest('a[href*="#course-"]');
      if (link) {
        var match = link.getAttribute("href").match(/#course-(.+)$/);
        if (match) {
          e.preventDefault();
          var course = courses.filter(function (c) { return c.id === match[1]; })[0];
          if (course) renderCourse(course);
          return;
        }
      }

      var opener = e.target.closest("[data-open-course]");
      if (opener) {
        var id = opener.getAttribute("data-open-course");
        var found = courses.filter(function (c) { return c.id === id; })[0];
        if (found) renderCourse(found);
        return;
      }

      var enrollBtn = e.target.closest("[data-enroll]");
      if (enrollBtn) {
        var courseId = enrollBtn.getAttribute("data-enroll");
        var target = courses.filter(function (c) { return c.id === courseId; })[0];
        if (target) enroll(target, enrollBtn);
        return;
      }

      var shareBtn = e.target.closest("[data-share-course]");
      if (shareBtn) {
        var shareCourse = courses.filter(function (c) { return c.id === shareBtn.getAttribute("data-share-course"); })[0];
        RAL.share(shareCourse ? shareCourse.title : document.title, shareCourse ? shareCourse.desc : "");
        return;
      }

      var lesson = e.target.closest(".lesson");
      if (lesson && modal && modal.contains(lesson)) {
        if (lesson.classList.contains("is-locked")) {
          RAL.toast("برای دسترسی به این درس، در دوره ثبت‌نام کنید.", "error");
        } else {
          RAL.toast("پخش ویدیو در این نسخهٔ نمایشی غیرفعال است.");
        }
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
  }

  function init() {
    renderGrid();
    renderMyCourses();
    bind();

    var player = $(".player-mock");
    var heroPhoto = window.RAL_PHOTOS && window.RAL_PHOTOS.courses && window.RAL_PHOTOS.courses["c-tuning"];
    if (player && heroPhoto) {
      /* if the photo fails, the gradient layers below still render */
      player.style.backgroundImage =
        "linear-gradient(180deg, rgba(6,7,9,.55), rgba(6,7,9,.3) 45%, rgba(6,7,9,.88)), url('" + RAL.thumb(heroPhoto, 1280) + "')";
      player.style.backgroundSize = "cover";
      player.style.backgroundPosition = "center";
    }

    var hash = location.hash.match(/#course-(.+)$/);
    if (hash) {
      var course = courses.filter(function (c) { return c.id === hash[1]; })[0];
      if (course) setTimeout(function () { renderCourse(course); }, 260);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
