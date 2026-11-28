(function (g) {
  var I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M8 3.5v3M16 3.5v3M3.5 10h17"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 18.5 3.5 21l3-1.2A8.5 8.5 0 1 0 5 18.5z"/><path d="M8.5 10.5h7M8.5 13.5h4"/></svg>',
    shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 8h12l-1 11H7L6 8z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 19.5c.8-3.2 3.3-5 6.5-5s5.7 1.8 6.5 5"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 13 6 9z"/><path d="M10 18.5a2 2 0 0 0 4 0"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="1"><path d="M12 3.5 14.6 9l6 .7-4.5 4.1 1.3 5.9L12 16.8 6.6 19.7 7.9 13.8 3.4 9.7l6-.7z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z"/><circle cx="12" cy="11" r="2"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 10.5 20 8v8l-5-2.5z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 3.5h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 4 1.5v3A16 16 0 0 1 7 3.5z"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 4 4 10.5l7 2.2L20 4zm0 0-7.3 16-2.2-7.3L20 4z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 6v12M6 12h12"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/><path d="M4 5h2.2l1.6 10h10.5L20 8H7"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 3.5h7l5 5V20a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M14 3.5V9h5.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.6-7 10-7 10z"/></svg>',
    pill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-28 12 12)"/><path d="M9 9.5l6 5"/></svg>',
    activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="4" width="6" height="10" rx="3"/><path d="M6.5 11a5.5 5.5 0 0 0 11 0M12 16.5V20"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="7" width="14" height="11" rx="2"/><path d="M17 10.5 21 8v9l-4-2.5z"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 9v6h4l6 4V5L9 9H5zM19 9l-4 6"/></svg>',
    hang: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 10c4-3 10-3 14 0l-2 3-3-1v-2c-1.3-.4-2.7-.4-4 0v2l-3 1-2-3z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3V21M4.8 6.5l1.6 1.6M17.6 15.9l1.6 1.6M3.5 12h2.2M18.3 12H21M4.8 17.5l1.6-1.6M17.6 8.1l1.6-1.6"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 7V5.5A1.5 1.5 0 0 1 11.5 4h7A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 10 18.5V17"/><path d="M4 12h10M8 8l-4 4 4 4"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 6l-6 6 6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.5 9.5 17 19 7.5"/></svg>',
  };

  function ico(n, cls) {
    return '<span class="ico ' + (cls || "") + '">' + (I[n] || "") + "</span>";
  }

  function stars(n) {
    return '<span class="star">★ ' + faNum(n.toFixed(1)) + "</span>";
  }

  function docCard(d, extra) {
    return (
      '<a class="doc-card" href="#/doctor/' +
      d.id +
      '"><img src="' +
      d.avatar +
      '" alt="" width="64" height="64" loading="lazy"><div style="flex:1;min-width:0"><div class="between"><h3>' +
      d.name +
      "</h3>" +
      (d.online ? '<span class="badge">آنلاین</span>' : '<span class="badge off">حضوری</span>') +
      "</div><div class='muted'>" +
      d.spec +
      " · " +
      d.clinic +
      "</div><div class='row' style='margin-top:6px;gap:12px'>" +
      stars(d.rating) +
      '<span class="tiny">' +
      faNum(d.reviews) +
      " نظر</span><span class='tiny'>" +
      ico("clock") +
      " " +
      d.wait +
      "</span></div>" +
      (extra || "") +
      "</div></a>"
    );
  }

  function skeletonList() {
    return '<div class="skel skel-card"></div><div class="skel skel-card"></div><div class="skel skel-card"></div>';
  }

  function chartLine(series, key, color) {
    var w = 320,
      h = 140,
      pad = 28;
    var vals = series.map(function (s) {
      return s[key];
    });
    var min = Math.min.apply(null, vals) - 1;
    var max = Math.max.apply(null, vals) + 1;
    var pts = series.map(function (s, i) {
      var x = pad + (i * (w - pad * 2)) / (series.length - 1);
      var y = h - pad - ((s[key] - min) / (max - min)) * (h - pad * 2);
      return { x: x, y: y, l: s.l, v: s[key] };
    });
    var d = pts
      .map(function (p, i) {
        return (i ? "L" : "M") + p.x.toFixed(1) + "," + p.y.toFixed(1);
      })
      .join(" ");
    var area = d + " L" + pts[pts.length - 1].x + "," + (h - pad) + " L" + pts[0].x + "," + (h - pad) + " Z";
    var dots = pts
      .map(function (p) {
        return '<circle cx="' + p.x + '" cy="' + p.y + '" r="3.5" fill="#fff" stroke="' + color + '" stroke-width="2"/>';
      })
      .join("");
    var labs = pts
      .map(function (p) {
        return '<text x="' + p.x + '" y="' + (h - 8) + '" text-anchor="middle" font-size="10" fill="#64748b">' + p.l + "</text>";
      })
      .join("");
    return (
      '<svg class="chart" viewBox="0 0 ' +
      w +
      " " +
      h +
      '" preserveAspectRatio="none"><path d="' +
      area +
      '" fill="' +
      color +
      '" opacity=".12"/><path d="' +
      d +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="2.4" stroke-linecap="round"/><text x="8" y="16" font-size="10" fill="#64748b">' +
      faNum(max.toFixed(0)) +
      "</text>" +
      dots +
      labs +
      "</svg>"
    );
  }

  var Views = {
    ico: ico,
    I: I,

    login: function () {
      return (
        '<div class="auth-hero"><img src="assets/images/logo.svg" alt="نبض‌من" width="72" height="72"><h2 style="margin:0">ورود به نبض‌من</h2><p class="muted">مراقبت سلامت، همیشه همراه شما</p></div>' +
        '<div class="hint">برای دمو از شماره <b>۰۹۱۲۱۲۳۴۵۶۷</b> و رمز <b>۱۲۳۴۵۶</b> استفاده کنید؛ فیلدها از قبل پر شده‌اند.</div>' +
        '<form id="login-form">' +
        '<div class="field"><label>شماره موبایل</label><input id="phone" inputmode="tel" value="۰۹۱۲۱۲۳۴۵۶۷" maxlength="13"></div>' +
        '<div class="field"><label>رمز عبور</label><input id="pass" type="password" value="123456"></div>' +
        '<p class="err" id="login-err" hidden></p>' +
        '<button class="btn btn-primary" type="submit">ورود به داشبورد</button></form>' +
        '<p class="muted" style="text-align:center;margin-top:16px">حساب ندارید؟ <a href="#/register" style="color:var(--teal);font-weight:700">ثبت‌نام</a></p>'
      );
    },

    register: function () {
      return (
        '<div class="auth-hero"><img src="assets/images/logo.svg" alt="" width="72" height="72"><h2 style="margin:0">ساخت حساب</h2><p class="muted">کمتر از یک دقیقه</p></div>' +
        '<form id="reg-form">' +
        '<div class="field"><label>نام و نام خانوادگی</label><input id="rname" value="مریم احمدی"></div>' +
        '<div class="field"><label>شماره موبایل</label><input id="rphone" value="۰۹۱۲۱۲۳۴۵۶۷"></div>' +
        '<div class="field"><label>رمز عبور</label><input id="rpass" type="password" value="123456"></div>' +
        '<button class="btn btn-primary" type="submit">ثبت‌نام و ورود</button></form>' +
        '<p class="muted" style="text-align:center;margin-top:16px"><a href="#/login" style="color:var(--teal);font-weight:700">قبلاً ثبت‌نام کرده‌ام</a></p>'
      );
    },

    home: function (s) {
      var u = MOCK.user;
      var h = MOCK.health;
      var d = MOCK.doctors.find(function (x) {
        return x.id === h.nextAppt.doctorId;
      });
      var slides = MOCK.slides
        .map(function (sl) {
          return (
            '<article class="slide"><img src="' +
            sl.img +
            '" alt="" loading="lazy"><div class="cap"><span class="kicker">' +
            sl.kicker +
            "</span><h3>" +
            sl.title +
            "</h3><p>" +
            sl.sub +
            "</p></div></article>"
          );
        })
        .join("");
      var vitals = h.vitals
        .map(function (v) {
          return '<div class="vital"><span class="tiny" style="color:#ccfbf1">' + v.k + "</span><b>" + v.v + "</b><span class='tiny'>" + v.u + "</span></div>";
        })
        .join("");
      return (
        '<div class="greet"><img src="' +
        u.avatar +
        '" alt=""><div><div class="tiny">سلام، خوش آمدید</div><h2>' +
        u.name +
        '</h2></div><a class="icon-btn" href="#/profile" aria-label="اعلان">' +
        ico("bell") +
        "</a></div>" +
        '<section class="health-card"><div class="between"><div><div class="tiny" style="color:#ccfbf1">امتیاز سلامت امروز</div><div style="font-size:28px;font-weight:800">' +
        faNum(h.score) +
        '<span style="font-size:14px;font-weight:500"> از ۱۰۰</span></div><div class="tiny" style="color:#99f6e4">وضعیت کلی خوب است</div></div>' +
        '<svg class="score-ring" viewBox="0 0 72 72"><circle cx="36" cy="36" r="28" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="7"/><circle cx="36" cy="36" r="28" fill="none" stroke="#5eead4" stroke-width="7" stroke-linecap="round" stroke-dasharray="176" stroke-dashoffset="' +
        (176 - (176 * h.score) / 100) +
        '" transform="rotate(-90 36 36)"/></svg></div><div class="vitals">' +
        vitals +
        "</div></section>" +
        '<div class="shortcuts">' +
        '<a class="sc" href="#/appointments"><i>' +
        ico("cal") +
        "</i>نوبت‌دهی</a>" +
        '<a class="sc" href="#/consult"><i class="b">' +
        ico("chat") +
        "</i>مشاوره</a>" +
        '<a class="sc" href="#/pharmacy"><i class="o">' +
        ico("pill") +
        "</i>داروخانه</a>" +
        '<a class="sc" href="#/shop"><i class="p">' +
        ico("shop") +
        "</i>فروشگاه</a></div>" +
        '<a class="sos" href="tel:115"><span>اورژانس ۱۱۵</span><small>تماس فوری — در شرایط اضطراری معطل نکنید</small></a>' +
        '<div class="between"><h3 class="h2" style="margin:0">پیام‌های سلامت</h3></div>' +
        '<div class="slider" id="slider">' +
        slides +
        '</div><div class="dots" id="dots"><i class="on"></i><i></i><i></i></div>' +
        '<h3 class="h2">نوبت بعدی</h3>' +
        '<a class="card row" href="#/doctor/' +
        d.id +
        '"><img src="' +
        d.avatar +
        '" class="avatar-sm" alt=""><div style="flex:1"><b>' +
        d.name +
        "</b><div class='muted'>" +
        h.nextAppt.dateLabel +
        " · ساعت " +
        h.nextAppt.time +
        "</div></div>" +
        ico("chev") +
        "</a>" +
        '<h3 class="h2">دسترسی سریع پرونده</h3>' +
        '<a class="card row" href="#/records">' +
        ico("activity") +
        "<div style='flex:1'><b>پرونده سلامت شخصی</b><div class='muted'>آزمایش‌ها، نسخه‌ها و نمودار روند</div></div>" +
        ico("chev") +
        "</a>"
      );
    },

    appointments: function (q, spec) {
      var list = MOCK.doctors.filter(function (d) {
        var okS = !spec || spec === "همه" || d.spec === spec;
        var okQ = !q || d.name.indexOf(q) !== -1 || d.spec.indexOf(q) !== -1 || d.clinic.indexOf(q) !== -1;
        return okS && okQ;
      });
      var chips = MOCK.specialties
        .map(function (s) {
          return '<button type="button" class="chip' + (s === (spec || "همه") ? " on" : "") + '" data-spec="' + s + '">' + s + "</button>";
        })
        .join("");
      return (
        '<div class="search">' +
        ico("search") +
        '<input id="doc-q" placeholder="جستجوی پزشک، تخصص یا کلینیک" value="' +
        (q || "") +
        '"></div><div class="chips" id="spec-chips">' +
        chips +
        "</div>" +
        (list.length ? list.map(function (d) { return docCard(d); }).join("") : '<div class="empty">پزشکی با این مشخصات پیدا نشد.</div>')
      );
    },

    doctor: function (id, state) {
      var d = MOCK.doctors.find(function (x) {
        return x.id === id;
      });
      if (!d) return '<div class="empty">پزشک پیدا نشد.</div>';
      var t = Jalali.today();
      var ym = state && state.ym ? state.ym : { y: t.y, m: t.m };
      var sel = state && state.day ? state.day : t;
      var slot = (state && state.slot) || d.slots[0];
      var first = { y: ym.y, m: ym.m, d: 1 };
      var start = Jalali.weekIndex(first);
      var dim = Jalali.daysInMonth(ym.y, ym.m);
      var cells = "";
      var i;
      for (i = 0; i < start; i++) cells += '<div></div>';
      for (i = 1; i <= dim; i++) {
        var isSel = sel.y === ym.y && sel.m === ym.m && sel.d === i;
        var isToday = t.y === ym.y && t.m === ym.m && t.d === i;
        var past = ym.y < t.y || (ym.y === t.y && (ym.m < t.m || (ym.m === t.m && i < t.d)));
        cells +=
          '<button type="button" class="day' +
          (isSel ? " on" : "") +
          (isToday && !isSel ? " today" : "") +
          (past ? " off" : "") +
          '" data-d="' +
          i +
          '" ' +
          (past ? "disabled" : "") +
          ">" +
          faNum(i) +
          "</button>";
      }
      var heads = Jalali.weekShort
        .map(function (w) {
          return '<div class="wh">' + w + "</div>";
        })
        .join("");
      var slots = d.slots
        .map(function (s) {
          return '<button type="button" class="slot' + (s === slot ? " on" : "") + '" data-slot="' + s + '">' + s + "</button>";
        })
        .join("");
      return (
        '<div class="card" style="text-align:center;padding:18px"><img src="' +
        d.avatar +
        '" alt="" style="width:88px;height:88px;border-radius:24px;margin:0 auto 8px;object-fit:cover"><h2 style="margin:0 0 4px;font-size:18px">' +
        d.name +
        "</h2><div class='muted'>" +
        d.degree +
        "</div><div class='row' style='justify-content:center;margin-top:8px'>" +
        stars(d.rating) +
        '<span class="tiny">' +
        faNum(d.reviews) +
        " نظر</span><span class='badge'>" +
        faNum(d.exp) +
        " سال تجربه</span></div></div>" +
        '<p style="font-size:13.5px;line-height:1.9;color:#334155">' +
        d.about +
        "</p>" +
        '<div class="addr-row"><span class="muted row">' +
        ico("pin") +
        " " +
        d.address +
        '</span><button type="button" class="btn btn-ghost btn-sm" id="copy-addr" data-copy="' +
        d.address +
        '">کپی آدرس</button></div>' +
        '<div class="between" style="margin-top:8px"><b>تعرفه ویزیت</b><b style="color:var(--teal-d)">' +
        toman(d.fee) +
        "</b></div>" +
        '<div class="row" style="margin:12px 0;gap:8px">' +
        (d.online
          ? '<a class="btn btn-ghost btn-sm" href="#/chat/' + d.id + '">' + ico("chat") + " گفتگو</a><a class='btn btn-outline btn-sm' href='#/call/" + d.id + "'>" + ico("video") + " تماس تصویری</a>"
          : '<span class="badge off">مشاوره آنلاین غیرفعال</span>') +
        "</div>" +
        '<h3 class="h2">انتخاب نوبت</h3>' +
        '<div class="cal" id="cal" data-y="' +
        ym.y +
        '" data-m="' +
        ym.m +
        '"><div class="between" style="margin-bottom:8px"><button type="button" class="icon-btn" id="cal-next">' +
        ico("back") +
        '</button><b>' +
        Jalali.months[ym.m - 1] +
        " " +
        faNum(ym.y) +
        '</b><button type="button" class="icon-btn" id="cal-prev" style="transform:scaleX(-1)">' +
        ico("back") +
        "</button></div><div class='cal-grid'>" +
        heads +
        cells +
        '</div><div class="slots" id="slots">' +
        slots +
        "</div></div>" +
        '<a class="btn btn-primary" style="margin-top:14px" href="#/book/' +
        d.id +
        "?d=" +
        sel.y +
        "-" +
        sel.m +
        "-" +
        sel.d +
        "&t=" +
        encodeURIComponent(slot) +
        '">ادامه رزرو · ' +
        Jalali.format(sel) +
        " ساعت " +
        slot +
        "</a>"
      );
    },

    book: function (id, day, time) {
      var d = MOCK.doctors.find(function (x) {
        return x.id === id;
      });
      if (!d) return '<div class="empty">پزشک پیدا نشد.</div>';
      var parts = (day || "").split("-").map(Number);
      var j = parts.length === 3 ? { y: parts[0], m: parts[1], d: parts[2] } : Jalali.today();
      return (
        '<div class="card"><div class="row"><img src="' +
        d.avatar +
        '" class="avatar-sm" alt=""><div><b>' +
        d.name +
        "</b><div class='muted'>" +
        d.spec +
        "</div></div></div>" +
        '<div class="list-row"><span>تاریخ</span><b>' +
        Jalali.format(j, true) +
        "</b></div>" +
        '<div class="list-row"><span>ساعت</span><b>' +
        (time || d.slots[0]) +
        "</b></div>" +
        '<div class="list-row"><span>مبلغ</span><b>' +
        toman(d.fee) +
        "</b></div></div>" +
        '<form id="book-form" style="margin-top:14px">' +
        '<div class="field"><label>علت مراجعه</label><textarea id="reason">پیگیری فشار خون و تپش قلب گهگاهی</textarea></div>' +
        '<div class="field"><label>نوع ویزیت</label><select id="vtype"><option>حضوری</option><option>آنلاین</option></select></div>' +
        '<button class="btn btn-primary" type="submit">تأیید و رزرو نوبت</button></form>' +
        '<p class="tiny" style="text-align:center;margin-top:10px">این یک دمو است؛ نوبت واقعاً در سیستم کلینیک ثبت نمی‌شود.</p>'
      );
    },

    booked: function (appt) {
      return (
        '<div class="success-box"><img src="assets/images/success.svg" alt=""><h2>نوبت شما ثبت شد</h2><p class="muted">کد پیگیری: <b>' +
        appt.code +
        "</b></p><div class='card' style='text-align:right'><b>" +
        appt.doctor +
        "</b><div class='muted'>" +
        appt.when +
        "</div></div>" +
        '<a class="btn btn-primary" href="#/home" style="margin-top:16px">بازگشت به خانه</a>' +
        '<a class="btn btn-ghost" href="#/appointments" style="margin-top:8px;width:100%">رزرو نوبت دیگر</a></div>'
      );
    },

    consult: function () {
      var online = MOCK.doctors.filter(function (d) {
        return d.online;
      });
      return (
        '<p class="muted">پزشکان آماده گفتگو یا تماس تصویری</p>' +
        online
          .map(function (d) {
            return (
              '<div class="doc-card"><img src="' +
              d.avatar +
              '" alt="" width="64" height="64"><div style="flex:1"><div class="between"><h3>' +
              d.name +
              '</h3><span class="online-dot"></span></div><div class="muted">' +
              d.spec +
              '</div><div class="row" style="margin-top:8px">' +
              '<a class="btn btn-primary btn-sm" style="width:auto" href="#/chat/' +
              d.id +
              '">چت</a>' +
              '<a class="btn btn-outline btn-sm" href="#/call/' +
              d.id +
              '">' +
              ico("video") +
              " ویدیو</a></div></div></div>"
            );
          })
          .join("")
      );
    },

    chat: function (id) {
      var d = MOCK.doctors.find(function (x) {
        return x.id === id;
      });
      var msgs = (MOCK.chats[id] || MOCK.chats.d1).slice();
      var extra = Store.chatExtra(id);
      msgs = msgs.concat(extra);
      var bubbles = msgs
        .map(function (m) {
          return '<div class="bubble ' + m.from + '">' + m.text + "<time>" + m.t + "</time></div>";
        })
        .join("");
      return (
        '<div class="chat-log" id="chat-log">' +
        bubbles +
        '</div><form class="composer" id="chat-form"><input id="chat-in" placeholder="پیام خود را بنویسید..." autocomplete="off"><button class="send" type="submit" aria-label="ارسال">' +
        ico("send") +
        "</button></form>"
      );
    },

    call: function (id) {
      var d = MOCK.doctors.find(function (x) {
        return x.id === id;
      });
      return (
        '<div class="call" id="call-ui"><div style="text-align:center"><div class="tiny">در حال برقراری تماس نمایشی…</div>' +
        '<img src="' +
        d.avatar +
        '" alt="" style="margin:18px auto"><h2 style="margin:8px 0 0">' +
        d.name +
        '</h2><p class="muted" style="color:#99f6e4" id="call-timer">۰۰:۰۰</p></div>' +
        '<div><div class="call-actions"><button type="button" id="c-mic">' +
        ico("mic") +
        '</button><button type="button" id="c-cam">' +
        ico("cam") +
        '</button><button type="button" class="hang" id="c-hang">' +
        ico("hang") +
        "</button></div><p class='tiny' style='text-align:center;color:#94a3b8'>تماس واقعی برقرار نمی‌شود</p></div></div>"
      );
    },

    records: function () {
      var h = MOCK.health;
      var u = MOCK.user;
      var cond = h.conditions
        .map(function (c) {
          return '<div class="list-row"><div><b>' + c.name + "</b><div class='muted'>از " + c.since + " · " + c.note + "</div></div></div>";
        })
        .join("");
      var labs = h.labs
        .map(function (l) {
          return (
            '<div class="list-row">' +
            ico("file") +
            "<div style='flex:1'><b>" +
            l.name +
            "</b><div class='muted'>" +
            l.lab +
            " · " +
            l.date +
            "</div></div><span class='badge'>" +
            l.status +
            "</span></div>"
          );
        })
        .join("");
      var rx = h.prescriptions
        .map(function (p) {
          return '<div class="list-row"><div><b>' + p.doctor + "</b><div class='muted'>" + p.date + " · " + p.items.join("، ") + "</div></div></div>";
        })
        .join("");
      return (
        '<div class="card"><div class="row"><img src="' +
        u.avatar +
        '" class="avatar-sm" alt=""><div><b>' +
        u.name +
        "</b><div class='muted'>" +
        faNum(u.age) +
        " ساله · گروه خونی " +
        u.blood +
        " · قد " +
        faNum(u.height) +
        " سانتی‌متر</div></div></div>" +
        '<div class="vitals" style="margin-top:10px">' +
        h.vitals
          .map(function (v) {
            return '<div class="vital" style="background:#f0fdfa;color:var(--ink)"><span class="tiny">' + v.k + "</span><b>" + v.v + "</b></div>";
          })
          .join("") +
        "</div></div>" +
        '<div class="chart-card"><div class="between"><b>روند وزن</b><span class="tiny">کیلوگرم</span></div>' +
        chartLine(h.weightSeries, "v", "#0f766e") +
        "</div>" +
        '<div class="chart-card"><div class="between"><b>فشار خون سیستولیک</b><span class="tiny">mmHg</span></div>' +
        chartLine(h.bpSeries, "sys", "#0284c7") +
        "</div>" +
        '<h3 class="h2">سابقه بیماری</h3><div class="card">' +
        cond +
        "</div>" +
        '<h3 class="h2">آزمایش‌ها</h3><div class="card">' +
        labs +
        "</div>" +
        '<h3 class="h2">نسخه‌های قبلی</h3><div class="card">' +
        rx +
        "</div>" +
        '<h3 class="h2">مدارک پزشکی</h3><label class="upload">برای پیش‌نمایش، فایل را انتخاب کنید' +
        '<input type="file" id="rec-file" accept="image/*,.pdf" hidden>' +
        '<div class="preview" id="rec-prev">هنوز فایلی انتخاب نشده</div></label>'
      );
    },

    catalog: function (kind, q, cat) {
      var isMed = kind === "pharmacy";
      var items = isMed ? MOCK.meds : MOCK.products;
      var cats = isMed ? MOCK.medCats : MOCK.shopCats;
      var list = items.filter(function (p) {
        var okC = !cat || cat === "همه" || p.cat === cat;
        var okQ = !q || p.name.indexOf(q) !== -1 || (p.brand && p.brand.indexOf(q) !== -1);
        return okC && okQ;
      });
      var chips = cats
        .map(function (c) {
          return '<button type="button" class="chip' + (c === (cat || "همه") ? " on" : "") + '" data-cat="' + c + '">' + c + "</button>";
        })
        .join("");
      var grid = list
        .map(function (p) {
          return (
            '<a class="prod" href="#/' +
            (isMed ? "med" : "product") +
            "/" +
            p.id +
            '"><img src="' +
            p.img +
            '" alt="" loading="lazy"><div class="p"><h3>' +
            p.name +
            "</h3><div class='price'>" +
            toman(p.price) +
            "</div></div></a>"
          );
        })
        .join("");
      var n = Store.cartCount();
      var switcher =
        '<div class="row" style="margin-bottom:12px">' +
        '<a class="btn ' +
        (isMed ? "btn-primary" : "btn-outline") +
        ' btn-sm" style="flex:1" href="#/pharmacy">داروخانه</a>' +
        '<a class="btn ' +
        (!isMed ? "btn-primary" : "btn-outline") +
        ' btn-sm" style="flex:1" href="#/shop">محصولات</a></div>';
      return (
        switcher +
        '<div class="search">' +
        ico("search") +
        '<input id="cat-q" placeholder="جستجو..." value="' +
        (q || "") +
        '"></div><div class="chips" id="cat-chips">' +
        chips +
        '</div><div class="prod-grid">' +
        (grid || '<div class="empty" style="grid-column:1/-1">موردی یافت نشد</div>') +
        "</div>" +
        (isMed
          ? '<div class="card" style="margin-top:14px"><b>ارسال نسخه پزشک</b><p class="muted">تصویر نسخه را انتخاب کنید؛ آپلود واقعی انجام نمی‌شود.</p><label class="upload">انتخاب تصویر نسخه<input type="file" id="rx-file" accept="image/*" hidden><div class="preview" id="rx-prev">' +
            (Store.get("rxName") || "نسخه‌ای انتخاب نشده") +
            "</div></label></div>"
          : "") +
        (n
          ? '<a class="fab-cart" href="#/cart">' + ico("cart") + "<b>" + faNum(n) + "</b></a>"
          : "")
      );
    },

    product: function (id, isMed) {
      var p = (isMed ? MOCK.meds : MOCK.products).find(function (x) {
        return x.id === id;
      });
      if (!p) return '<div class="empty">محصول پیدا نشد.</div>';
      return (
        '<div class="card" style="padding:0;overflow:hidden"><img src="' +
        p.img +
        '" alt="" style="width:100%;aspect-ratio:1.2;object-fit:cover"></div>' +
        "<h2 style='font-size:18px;margin:12px 0 4px'>" +
        p.name +
        "</h2>" +
        (p.brand ? '<div class="muted">' + p.brand + (p.rx ? " · نیاز به نسخه" : "") + "</div>" : "") +
        (p.rate ? "<div style='margin:6px 0'>" + stars(p.rate) + "</div>" : "") +
        '<p style="font-size:13.5px;line-height:1.9">' +
        (p.desc || "داروی موجود در داروخانه طرف قرارداد نبض‌من. قبل از مصرف با پزشک یا داروساز مشورت کنید.") +
        "</p>" +
        (p.stock === false ? '<div class="badge warn">ناموجود</div>' : "") +
        '<div class="between" style="margin:16px 0"><b style="font-size:18px;color:var(--teal-d)">' +
        toman(p.price) +
        '</b></div>' +
        '<button class="btn btn-primary" id="add-cart" ' +
        (p.stock === false ? "disabled" : "") +
        ' data-id="' +
        p.id +
        '" data-kind="' +
        (isMed ? "med" : "prod") +
        '">افزودن به سبد</button>'
      );
    },

    cart: function () {
      var cart = Store.cart();
      if (!cart.length) {
        return '<div class="empty"><img src="assets/images/empty-cart.svg" alt=""><p>سبد خرید خالی است</p><a class="btn btn-primary" href="#/shop">مشاهده فروشگاه</a></div>';
      }
      var rows = cart
        .map(function (c) {
          var p = Store.findItem(c.id);
          return (
            '<div class="card row" style="margin-bottom:8px"><img src="' +
            p.img +
            '" class="avatar-sm" alt=""><div style="flex:1"><b>' +
            p.name +
            "</b><div class='muted'>" +
            toman(p.price) +
            '</div></div><div class="qty"><button type="button" data-minus="' +
            c.id +
            '">−</button><span>' +
            faNum(c.qty) +
            '</span><button type="button" data-plus="' +
            c.id +
            '">+</button></div></div>'
          );
        })
        .join("");
      return (
        rows +
        '<div class="card"><div class="between"><span>جمع کالا</span><b>' +
        toman(Store.cartTotal()) +
        '</b></div><div class="between" style="margin-top:6px"><span>ارسال</span><b>۴۵٬۰۰۰ تومان</b></div><div class="between" style="margin-top:8px"><b>قابل پرداخت</b><b style="color:var(--teal-d)">' +
        toman(Store.cartTotal() + 45000) +
        "</b></div></div>" +
        '<a class="btn btn-primary" href="#/checkout" style="margin-top:12px">ادامه تسویه</a>'
      );
    },

    checkout: function () {
      var addr = MOCK.addresses
        .map(function (a, i) {
          return '<label class="list-row"><input type="radio" name="addr" value="' + a.id + '" ' + (i === 0 ? "checked" : "") + '><div><b>' + a.title + "</b><div class='muted'>" + a.text + "</div></div></label>";
        })
        .join("");
      var pay = MOCK.payments
        .map(function (p, i) {
          return '<label class="list-row"><input type="radio" name="pay" value="' + p.id + '" ' + (i === 0 ? "checked" : "") + '><div><b>کارت ' + p.brand + "</b><div class='muted'>•••• " + p.last4 + "</div></div></label>";
        })
        .join("");
      return (
        '<h3 class="h2" style="margin-top:0">آدرس تحویل</h3><div class="card">' +
        addr +
        '</div><h3 class="h2">روش پرداخت</h3><div class="card">' +
        pay +
        '<div class="list-row"><input type="radio" name="pay" value="cod"><div><b>پرداخت در محل</b><div class="muted">فقط برای تهران</div></div></div></div>' +
        '<button class="btn btn-primary" id="pay-now" style="margin-top:14px">پرداخت نمایشی · ' +
        toman(Store.cartTotal() + 45000) +
        "</button>"
      );
    },

    orders: function () {
      var o = Store.get("lastOrder") || MOCK.sampleOrder;
      var steps = o.steps
        .map(function (s, i) {
          var cls = i < o.status ? "done" : i === o.status ? "on" : "";
          return '<div class="st ' + cls + '"><i></i>' + s + "</div>";
        })
        .join("");
      return (
        '<div class="card"><div class="between"><b>سفارش ' +
        o.id +
        "</b><span class='badge'>" +
        o.steps[o.status] +
        "</span></div><p class='muted'>بازه تحویل: " +
        o.eta +
        "</p><div class='steps'>" +
        steps +
        "</div></div>" +
        '<p class="tiny">وضعیت سفارش در این دمو هر بار که صفحه را باز کنید یک مرحله جلو می‌رود تا جریان کامل دیده شود.</p>' +
        '<a class="btn btn-ghost" href="#/pharmacy" style="width:100%">سفارش جدید</a>'
      );
    },

    profile: function () {
      var u = MOCK.user;
      return (
        '<div class="profile-head"><img src="' +
        u.avatar +
        '" alt=""><h2 style="margin:0">' +
        u.name +
        '</h2><p class="muted">' +
        faNum(u.phone) +
        " · " +
        u.insurance +
        "</p></div>" +
        '<div class="card menu-card">' +
        '<a class="list-row" href="#/records">' +
        ico("activity") +
        "<div style='flex:1'><b>پرونده سلامت</b><div class='muted'>آزمایش و نمودار</div></div>" +
        ico("chev") +
        "</a>" +
        '<a class="list-row" href="#/orders">' +
        ico("cart") +
        "<div style='flex:1'><b>سفارش‌های من</b><div class='muted'>پیگیری ارسال دارو</div></div>" +
        ico("chev") +
        "</a>" +
        '<div class="list-row">' +
        ico("pin") +
        "<div style='flex:1'><b>آدرس‌ها</b><div class='muted'>" +
        u.address +
        "</div></div></div>" +
        '<div class="list-row">' +
        ico("file") +
        "<div style='flex:1'><b>روش‌های پرداخت</b><div class='muted'>ملت •••• ۶۲۱۹</div></div></div>" +
        '<div class="list-row">' +
        ico("settings") +
        "<div style='flex:1'><b>تنظیمات حساب</b><div class='muted'>اعلان نوبت و نسخه</div></div></div>" +
        "</div>" +
        '<button class="btn btn-danger" id="logout" style="width:100%;margin-top:16px">' +
        ico("logout") +
        " خروج از حساب</button>"
      );
    },
  };

  g.Views = Views;
  g.skeletonList = skeletonList;
})(window);
