const App = {
  timer: null,
  examQ: 0,
  draft: null
};

const LETTERS = ["الف", "ب", "ج", "د"];

const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>',
  exams: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 3h10a2 2 0 0 1 2 2v16l-7-3-7 3V5a2 2 0 0 1 2-2z"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19V5M4 19h16"/><path d="M8 16v-5M12 16V8M16 16v-3"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.2"/><path d="M5 19.2c.8-3.3 3.4-5.2 7-5.2s6.2 1.9 7 5.2"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5 10 17l9-10"/></svg>',
  cross: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 7l10 10M17 7 7 17"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3 5 6v6c0 5 3.2 8 7 9 3.8-1 7-4 7-9V6z"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20h4L20 8l-4-4L4 16v4z"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3"/><path d="M3 19c.7-3 2.8-4.5 6-4.5S17.3 16 18 19"/><circle cx="17" cy="8" r="2.4"/><path d="M16 14.6c2 .3 3.4 1.5 4 3.4"/></svg>'
};

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function avatarHtml(user, cls) {
  if (user.avatar) return `<img class="avatar ${cls || ""}" src="${esc(user.avatar)}" alt="">`;
  const initials = user.name.split(" ").slice(0, 2).map((w) => w[0]).join("");
  return `<div class="avatar initials ${cls || ""}">${esc(initials)}</div>`;
}

function toast(msg) {
  document.querySelectorAll(".toast").forEach((n) => n.remove());
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function clearTimer() {
  if (App.timer) {
    clearInterval(App.timer);
    App.timer = null;
  }
}

function statusBadge(status) {
  if (status === "open") return `<span class="badge badge-open">در حال برگزاری</span>`;
  if (status === "upcoming") return `<span class="badge badge-wait">هنوز باز نشده</span>`;
  return `<span class="badge badge-closed">بازه تمام شده</span>`;
}

function topbar(user, extra) {
  const clock = Store.formatClock(Store.now());
  return `
    <header class="topbar">
      <a class="brand" href="#/">
        <img src="assets/img/logo.webp" alt="آزمون‌سرا">
        <span>آزمون‌سرا</span>
      </a>
      ${user && user.role === "student" ? `
        <nav class="desk-nav">
          <a href="#/student" data-nav="student">خانه</a>
          <a href="#/student/exams" data-nav="exams">آزمون‌ها</a>
          <a href="#/student/results" data-nav="results">کارنامه</a>
          <a href="#/student/profile" data-nav="profile">پروفایل</a>
        </nav>` : ""}
      ${user && user.role === "admin" ? `
        <nav class="desk-nav">
          <a href="#/admin" data-nav="dash">خلاصه</a>
          <a href="#/admin/exams" data-nav="exams">آزمون‌ها</a>
          <a href="#/admin/students" data-nav="students">دانش‌آموزان</a>
          <a href="#/admin/results" data-nav="results">نتایج</a>
          <a href="#/admin/settings" data-nav="settings">تنظیمات</a>
        </nav>` : ""}
      <div class="clock-chip">${I.clock}<span>${clock.date} — ${clock.time}${Store.load().settings.clockOverride ? " · ساعت مرجع" : ""}</span></div>
      ${extra || ""}
    </header>`;
}

function bottomNav(active) {
  return `
    <nav class="bottom-nav">
      <a href="#/student" class="${active === "home" ? "on" : ""}">${I.home}خانه</a>
      <a href="#/student/exams" class="${active === "exams" ? "on" : ""}">${I.exams}آزمون‌ها</a>
      <a href="#/student/results" class="${active === "results" ? "on" : ""}">${I.chart}کارنامه</a>
      <a href="#/student/profile" class="${active === "profile" ? "on" : ""}">${I.user}پروفایل</a>
    </nav>`;
}

function needUser(role) {
  const user = Store.session();
  if (!user || (role && user.role !== role)) {
    location.hash = "#/";
    return null;
  }
  return user;
}

function renderLanding() {
  const user = Store.session();
  if (user) {
    location.hash = user.role === "admin" ? "#/admin" : "#/student";
    return "";
  }
  return `
    <div class="page">
      ${topbar(null, `<a class="btn btn-ghost btn-sm" href="#/login">ورود</a>`)}
      <section class="hero">
        <img class="cover" src="assets/img/hero.webp" alt="">
        <div class="hero-inner">
          <span class="eyebrow">سامانه برگزاری آزمون تستی</span>
          <h1>هر دانش‌آموز، پنل خودش و کارنامه دقیق خودش</h1>
          <p>آزمون در بازهٔ مشخصی از شبانه‌روز باز می‌شود. بعد از بسته شدن بازه، درصد، رتبه، پاسخ درست و غلط و مقایسه با میانگین کلاس آماده است.</p>
          <div class="row">
            <a class="btn btn-primary" href="#/login">ورود به سامانه</a>
            <button class="btn btn-line" type="button" data-action="go-features">امکانات مدیر و دانش‌آموز</button>
          </div>
        </div>
      </section>
      <section class="section" id="features">
        <div class="wrap">
          <h2>همان چیزی که برای برگزاری آزمون لازم دارید</h2>
          <p class="muted mb-8">دانش‌آموز آزمون می‌دهد؛ شما زمان، بازه دسترسی، سوال و پاسخ تشریحی را از پنل مدیریت تنظیم می‌کنید.</p>
          <div class="grid-2 mt-16">
            ${feature(I.user, "پنل اختصاصی دانش‌آموز", "هر نفر نتایج آزمون‌های قبلی‌اش را جدا می‌بیند: درصد، رتبه، درست، غلط، نزده و فاصله با میانگین کلاس.")}
            ${feature(I.clock, "بازه دسترسی ساعتی", "مثلاً از هشت صبح تا هشت شب. بیرون از این بازه آزمون قفل است و کسی نمی‌تواند دیرتر وارد جلسه شود.")}
            ${feature(I.check, "بازبینی بعد از پایان بازه", "کنار پاسخ درست تیک، کنار پاسخ غلط ضربدر، و گزینهٔ صحیح همان سوال مشخص می‌شود.")}
            ${feature(I.pen, "مدیریت ساده برای شما", "زمان هر آزمون، بازه دسترسی، بارگذاری سوال و بارگذاری جواب تشریحی بدون پیچیدگی اضافه.")}
          </div>
        </div>
      </section>
      <section class="section" style="padding-top:0">
        <div class="wrap login-split">
          <img src="assets/img/study.webp" alt="" style="border-radius:24px;border:1px solid var(--line)">
          <div>
            <h2>بعد از هشت شب چه چیزی دیده می‌شود؟</h2>
            <p class="muted mt-8">اگر بازهٔ آزمون تا ساعت ۲۰ باشد، از آن لحظه کارنامه منتشر می‌شود. دانش‌آموز می‌فهمد کجا غلط زده، گزینه درست کدام بوده و نسبت به میانگین کلاس کجا ایستاده است.</p>
            <div class="card mt-16">
              <div class="kv"><span>درصد با نمره منفی</span><b>${Store.fa("72.5")}٪</b></div>
              <div class="kv"><span>رتبه در کلاس</span><b>${Store.fa("2")} از ${Store.fa("8")}</b></div>
              <div class="kv"><span>درست / غلط / نزده</span><b>${Store.fa("6")} / ${Store.fa("1")} / ${Store.fa("1")}</b></div>
              <div class="bars">
                <div class="bar-row"><span>درصد شما</span><div class="track"><i class="me" style="width:72%"></i></div><b>${Store.fa("72")}</b></div>
                <div class="bar-row"><span>میانگین کلاس</span><div class="track"><i class="avg" style="width:58%"></i></div><b>${Store.fa("58")}</b></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <footer class="footer">آزمون‌سرا — سامانه آموزشگاه برای برگزاری آزمون تستی دانش‌آموزان</footer>
    </div>`;
}

function feature(icon, title, text) {
  return `<article class="card"><div class="icon-blob">${icon}</div><h3>${title}</h3><p class="muted">${text}</p></article>`;
}

function renderLogin() {
  if (Store.session()) {
    const u = Store.session();
    location.hash = u.role === "admin" ? "#/admin" : "#/student";
    return "";
  }
  return `
    <div class="page">
      ${topbar(null, `<a class="btn btn-ghost btn-sm" href="#/">صفحه اول</a>`)}
      <div class="wrap-s" style="padding:22px 0 40px">
        <div class="login-card">
          <div class="center mb-8">
            <img src="assets/img/logo.webp" alt="" style="width:72px;height:72px;border-radius:20px;margin:0 auto 10px">
            <h2>ورود به آزمون‌سرا</h2>
            <p class="muted">با نام کاربری خودتان وارد پنل دانش‌آموز یا مدیریت شوید.</p>
          </div>
          <form data-form="login">
            <div class="field"><label>نام کاربری</label><input name="username" autocomplete="username" required></div>
            <div class="field"><label>رمز عبور</label><input name="password" type="password" autocomplete="current-password" required></div>
            <button class="btn btn-teal btn-full" type="submit">ورود</button>
          </form>
          <p class="tiny mt-12">برای ورود سریع می‌توانید یکی از حساب‌های آماده را بزنید.</p>
          <div class="quick-accounts">
            <button type="button" data-action="quick-login" data-user="ali" data-pass="1234">
              <img src="assets/img/avatar-ali.webp" alt="">
              <span><b>علی رضایی</b><br><span class="tiny">دانش‌آموز — ali / ۱۲۳۴</span></span>
            </button>
            <button type="button" data-action="quick-login" data-user="sara" data-pass="1234">
              <img src="assets/img/avatar-sara.webp" alt="">
              <span><b>سارا محمدی</b><br><span class="tiny">دانش‌آموز — sara / ۱۲۳۴</span></span>
            </button>
            <button type="button" data-action="quick-login" data-user="admin" data-pass="1234">
              <img src="assets/img/avatar-admin.webp" alt="">
              <span><b>مهسا احمدی</b><br><span class="tiny">مدیر سامانه — admin / ۱۲۳۴</span></span>
            </button>
          </div>
        </div>
      </div>
    </div>`;
}

function studentStats(user) {
  const db = Store.load();
  const mine = db.attempts.filter((a) => a.userId === user.id && a.submittedAt);
  const closed = mine.filter((a) => {
    const exam = db.exams.find((e) => e.id === a.examId);
    return exam && Store.examStatus(exam) === "closed";
  });
  const percents = closed.map((a) => Store.score(db.exams.find((e) => e.id === a.examId), a.answers).percent);
  const avg = percents.length ? Math.round(percents.reduce((s, n) => s + n, 0) / percents.length) : 0;
  let bestRank = "—";
  closed.forEach((a) => {
    const r = Store.rankOf(a.examId, user.id);
    if (r.rank && (bestRank === "—" || r.rank < bestRank)) bestRank = r.rank;
  });
  return { taken: closed.length, avg, bestRank };
}

function renderStudent(tab) {
  const user = needUser("student");
  if (!user) return "";
  const db = Store.load();
  const exams = db.exams.slice().sort((a, b) => new Date(b.openAt) - new Date(a.openAt));
  const stats = studentStats(user);
  const openExam = exams.find((e) => Store.examStatus(e) === "open" && !Store.attemptOf(e.id, user.id)?.submittedAt);
  const clockNote = Store.load().settings.clockOverride
    ? `<div class="notice teal mb-8">ساعت مرجع سامانه فعال است. کارنامه و قفل آزمون بر اساس همین ساعت محاسبه می‌شود.</div>`
    : "";

  let body = "";
  if (tab === "home") {
    body = `
      ${clockNote}
      <div class="profile-head">
        ${avatarHtml(user, "lg")}
        <div>
          <div class="tiny">سلام</div>
          <h2>${esc(user.name)}</h2>
          <div class="muted">${esc(user.className)}</div>
        </div>
      </div>
      <div class="grid-4">
        <div class="stat"><b>${Store.fa(stats.taken)}</b><span>آزمون تمام‌شده</span></div>
        <div class="stat"><b>${Store.fa(stats.avg)}٪</b><span>میانگین درصد</span></div>
        <div class="stat"><b>${stats.bestRank === "—" ? "—" : Store.fa(stats.bestRank)}</b><span>بهترین رتبه</span></div>
        <div class="stat"><b>${Store.fa(exams.filter((e) => Store.examStatus(e) === "open").length)}</b><span>آزمون باز</span></div>
      </div>
      ${openExam ? `
        <div class="card mt-16" style="background:var(--teal);color:#fff;border:0">
          <div class="tiny" style="color:#d7efe9">الان می‌توانید شرکت کنید</div>
          <h3>${esc(openExam.title)}</h3>
          <p>بازه دسترسی امروز از ${Store.formatTime(openExam.openAt)} تا ${Store.formatTime(openExam.closeAt)} است. مدت پاسخ‌گویی ${Store.fa(openExam.durationMin)} دقیقه.</p>
          <a class="btn btn-primary mt-12" href="#/exam/${openExam.id}">شروع آزمون</a>
        </div>` : `<div class="notice mt-16">الان آزمون بازی برای شما باقی نمانده. وقتی بازه دسترسی برسد، همین‌جا دکمه شروع ظاهر می‌شود.</div>`}
      <h3 class="mt-20">آخرین کارنامه‌ها</h3>
      <div class="grid-2 mt-12">${exams.filter((e) => Store.examStatus(e) === "closed").slice(0, 2).map((e) => resultMini(e, user)).join("")}</div>`;
  } else if (tab === "exams") {
    body = `<h2>آزمون‌ها</h2><p class="muted">ورود به جلسه فقط در بازه دسترسی همان آزمون ممکن است.</p><div class="grid-2 mt-16">${exams.map((e) => examCard(e, user)).join("")}</div>`;
  } else if (tab === "results") {
    const closed = exams.filter((e) => Store.examStatus(e) === "closed");
    body = `<h2>کارنامه و مقایسه</h2><p class="muted">نتایج پس از پایان بازه دسترسی کامل می‌شود.</p><div class="grid-2 mt-16">${closed.map((e) => resultCard(e, user)).join("") || "<div class='notice'>هنوز آزمونی بسته نشده است.</div>"}</div>`;
  } else {
    body = `
      <div class="card center">
        ${avatarHtml(user, "lg")}
        <h2 class="mt-12">${esc(user.name)}</h2>
        <p class="muted">${esc(user.className)}</p>
        <p class="tiny mt-8">نام کاربری: ${esc(user.username)}</p>
        <button class="btn btn-ghost mt-16" data-action="logout">خروج از حساب</button>
      </div>
      <div class="card mt-16">
        <h3>در پنل شما چه چیزی هست؟</h3>
        <p class="muted mt-8">نتایج آزمون‌های قبلی، رتبه در کلاس، تعداد درست و غلط و نزده، و مقایسه درصدتان با میانگین کلاس. پاسخ تشریحی فقط بعد از بسته شدن بازه دیده می‌شود.</p>
      </div>`;
  }

  return `
    <div class="page app-shell">
      ${topbar(user)}
      <div class="wrap" style="padding:18px 0">${body}</div>
      ${bottomNav(tab === "home" ? "home" : tab)}
    </div>`;
}

function examCard(exam, user) {
  const status = Store.examStatus(exam);
  const att = Store.attemptOf(exam.id, user.id);
  let action = "";
  if (status === "open" && !att?.submittedAt) action = `<a class="btn btn-teal btn-sm" href="#/exam/${exam.id}">ورود به جلسه</a>`;
  else if (status === "open" && att?.submittedAt) action = `<span class="badge badge-done">پاسخ شما ثبت شد</span>`;
  else if (status === "upcoming") action = `<span class="tiny">شروع از ${Store.formatDateTime(exam.openAt)}</span>`;
  else if (status === "closed" && att?.submittedAt) action = `<a class="btn btn-ghost btn-sm" href="#/review/${exam.id}">دیدن کارنامه</a>`;
  else action = `<span class="badge badge-miss">شرکت نکردید</span>`;
  return `
    <article class="card exam-card">
      <div class="meta">${statusBadge(status)}<span class="tiny">${esc(exam.subject)} · ${esc(exam.grade)}</span></div>
      <h3>${esc(exam.title)}</h3>
      <p class="muted">${esc(exam.description)}</p>
      <div class="kv"><span>بازه دسترسی</span><b>${Store.formatTime(exam.openAt)} تا ${Store.formatTime(exam.closeAt)}</b></div>
      <div class="kv"><span>تاریخ</span><b>${Store.formatDate(exam.openAt)}</b></div>
      <div class="kv"><span>مدت</span><b>${Store.fa(exam.durationMin)} دقیقه · ${Store.fa(exam.questions.length)} سوال</b></div>
      ${action}
    </article>`;
}

function resultMini(exam, user) {
  const att = Store.attemptOf(exam.id, user.id);
  if (!att?.submittedAt) return `<article class="card"><h3>${esc(exam.title)}</h3><p class="badge badge-miss">غایب</p></article>`;
  const s = Store.score(exam, att.answers);
  const r = Store.rankOf(exam.id, user.id);
  const avg = Store.classAverage(exam.id);
  return `
    <article class="card">
      <div class="between"><h3>${esc(exam.title)}</h3><b>${Store.fa(s.percent)}٪</b></div>
      <div class="tiny">رتبه ${Store.fa(r.rank)} از ${Store.fa(r.total)} · میانگین کلاس ${Store.fa(avg)}٪</div>
      <a class="btn btn-ghost btn-sm mt-12" href="#/review/${exam.id}">جزئیات و بازبینی</a>
    </article>`;
}

function resultCard(exam, user) {
  const att = Store.attemptOf(exam.id, user.id);
  if (!att?.submittedAt) {
    return `<article class="card"><div class="meta">${statusBadge("closed")}</div><h3>${esc(exam.title)}</h3><p class="badge badge-miss mt-8">در این آزمون شرکت نکردید</p></article>`;
  }
  const s = Store.score(exam, att.answers);
  const r = Store.rankOf(exam.id, user.id);
  const avg = Store.classAverage(exam.id);
  return `
    <article class="card">
      <div class="meta">${statusBadge("closed")}<span class="tiny">${esc(exam.subject)}</span></div>
      <h3>${esc(exam.title)}</h3>
      <div class="grid-4 mt-12">
        <div class="stat"><b>${Store.fa(s.percent)}٪</b><span>درصد</span></div>
        <div class="stat"><b>${Store.fa(r.rank)}</b><span>رتبه از ${Store.fa(r.total)}</span></div>
        <div class="stat"><b>${Store.fa(s.correct)}</b><span>درست</span></div>
        <div class="stat"><b>${Store.fa(s.wrong)}</b><span>غلط</span></div>
      </div>
      <div class="grid-2 mt-12">
        <div class="stat"><b>${Store.fa(s.blank)}</b><span>نزده</span></div>
        <div class="stat"><b>${Store.fa(avg)}٪</b><span>میانگین کلاس</span></div>
      </div>
      <div class="bars">
        <div class="bar-row"><span>درصد شما</span><div class="track"><i class="me" style="width:${Math.max(0, Math.min(100, s.percent))}%"></i></div><b>${Store.fa(s.percent)}</b></div>
        <div class="bar-row"><span>میانگین</span><div class="track"><i class="avg" style="width:${Math.max(0, Math.min(100, avg))}%"></i></div><b>${Store.fa(avg)}</b></div>
      </div>
      <a class="btn btn-teal btn-sm mt-16" href="#/review/${exam.id}">بازبینی سوال‌ها</a>
    </article>`;
}

function ensureAttempt(exam, user) {
  let att = Store.attemptOf(exam.id, user.id);
  if (!att) {
    att = {
      id: Store.uid("at"),
      examId: exam.id,
      userId: user.id,
      answers: {},
      startedAt: Store.now().toISOString(),
      submittedAt: null
    };
    Store.upsertAttempt(att);
  }
  return Store.attemptOf(exam.id, user.id);
}

function renderExam(id) {
  const user = needUser("student");
  if (!user) return "";
  const exam = Store.load().exams.find((e) => e.id === id);
  if (!exam) return empty("آزمون پیدا نشد.");
  const status = Store.examStatus(exam);
  const att = Store.attemptOf(exam.id, user.id);
  if (status === "upcoming") return empty(`این آزمون از ${Store.formatDateTime(exam.openAt)} باز می‌شود.`, "#/student/exams");
  if (App._examId !== id) {
    App._examId = id;
    App.examQ = 0;
  }
  if (status === "closed") {
    location.hash = "#/review/" + exam.id;
    return "";
  }
  if (att?.submittedAt) {
    return `
      <div class="page">
        ${topbar(user)}
        <div class="wrap-s" style="padding:24px 0">
          <div class="card center">
            <div class="icon-blob">${I.check}</div>
            <h2>پاسخ‌های شما ثبت شد</h2>
            <p class="muted mt-8">کارنامه، رتبه و کلید سوال‌ها بعد از ${Store.formatTime(exam.closeAt)} در همین روز منتشر می‌شود.</p>
            <a class="btn btn-teal mt-16" href="#/student">بازگشت به پنل</a>
          </div>
        </div>
      </div>`;
  }
  const live = ensureAttempt(exam, user);
  if (Store.remainingMs(exam, live.startedAt) <= 0) {
    finishExam(exam, live, true);
    location.hash = "#/student";
    return "";
  }
  if (App.examQ >= exam.questions.length) App.examQ = 0;
  return examView(exam, live);
}

function examView(exam, att) {
  const q = exam.questions[App.examQ];
  const answered = Object.keys(att.answers).length;
  const remain = Store.remainingMs(exam, att.startedAt);
  const picked = att.answers[q.id];
  return `
    <div class="page" style="background:#efe7d8">
      <div class="exam-top">
        <div class="head">
          <div>
            <div class="tiny" style="color:#d7efe9">${esc(exam.subject)}</div>
            <strong>${esc(exam.title)}</strong>
          </div>
          <div class="timer" id="exam-timer">${fmtMs(remain)}</div>
        </div>
        <div class="progress"><i style="width:${(answered / exam.questions.length) * 100}%"></i></div>
        <div class="tiny" style="margin-top:6px;color:#e8d7b0">${Store.fa(answered)} از ${Store.fa(exam.questions.length)} پاسخ داده شده</div>
      </div>
      <div class="wrap-s q-card">
        <article class="card">
          <div class="q-num">سوال ${Store.fa(App.examQ + 1)}</div>
          <h3>${esc(q.text)}</h3>
          ${q.image ? `<img class="mt-12" src="${esc(q.image)}" alt="" style="border-radius:14px">` : ""}
          <div class="options">
            ${q.options.map((opt, i) => `
              <button class="opt ${Number(picked) === i ? "on" : ""}" data-action="pick-opt" data-eid="${exam.id}" data-qid="${q.id}" data-i="${i}">
                <span class="mark">${LETTERS[i]}</span>
                <span>${esc(opt)}</span>
              </button>`).join("")}
          </div>
          <div class="palette">
            ${exam.questions.map((qq, i) => `<button class="dot ${i === App.examQ ? "on" : ""} ${att.answers[qq.id] !== undefined ? "fill" : ""}" data-action="goto-q" data-i="${i}">${Store.fa(i + 1)}</button>`).join("")}
          </div>
        </article>
      </div>
      <div class="exam-actions">
        <button class="btn btn-ghost" data-action="prev-q" ${App.examQ === 0 ? "disabled" : ""}>قبلی</button>
        <button class="btn btn-danger" data-action="ask-submit" data-eid="${exam.id}">پایان آزمون</button>
        <button class="btn btn-teal" data-action="next-q">${App.examQ === exam.questions.length - 1 ? "آخرین" : "بعدی"}</button>
      </div>
    </div>`;
}

function fmtMs(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return Store.fa(`${Store.pad(m)}:${Store.pad(r)}`);
}

function startExamClock(exam, att) {
  clearTimer();
  App.timer = setInterval(() => {
    const left = Store.remainingMs(exam, att.startedAt);
    const el = document.getElementById("exam-timer");
    if (el) el.textContent = fmtMs(left);
    if (left <= 0) {
      clearTimer();
      finishExam(exam, Store.attemptOf(exam.id, att.userId), true);
      toast("زمان آزمون تمام شد و پاسخ‌ها ثبت شدند.");
      location.hash = "#/student";
    }
  }, 1000);
}

function finishExam(exam, att, auto) {
  att.submittedAt = Store.now().toISOString();
  Store.upsertAttempt(att);
  if (!auto) toast("آزمون شما ثبت شد.");
}

function renderReview(id) {
  const user = needUser("student");
  if (!user) return "";
  const exam = Store.load().exams.find((e) => e.id === id);
  if (!exam) return empty("آزمون پیدا نشد.");
  if (Store.examStatus(exam) !== "closed") {
    return empty(`کلید و کارنامه بعد از ${Store.formatTime(exam.closeAt)} منتشر می‌شود.`, "#/student");
  }
  const att = Store.attemptOf(exam.id, user.id);
  if (!att?.submittedAt) {
    return empty("شما در این آزمون شرکت نکرده‌اید.", "#/student/results");
  }
  const s = Store.score(exam, att.answers);
  const r = Store.rankOf(exam.id, user.id);
  const avg = Store.classAverage(exam.id);
  return `
    <div class="page app-shell">
      ${topbar(user)}
      <div class="wrap-s" style="padding:18px 0 28px">
        <a class="tiny" href="#/student/results">بازگشت به کارنامه‌ها</a>
        <h2 class="mt-8">${esc(exam.title)}</h2>
        <p class="muted">بازبینی پاسخ‌ها پس از پایان بازه دسترسی</p>
        <div class="card mt-16">
          <div class="donut-wrap">
            ${donutSvg(s)}
            <div class="legend">
              <div><i class="sw" style="background:var(--ok)"></i>درست ${Store.fa(s.correct)}</div>
              <div><i class="sw" style="background:var(--bad)"></i>غلط ${Store.fa(s.wrong)}</div>
              <div><i class="sw" style="background:#c4b7a2"></i>نزده ${Store.fa(s.blank)}</div>
            </div>
          </div>
          <div class="grid-4 mt-16">
            <div class="stat"><b>${Store.fa(s.percent)}٪</b><span>درصد با نمره منفی</span></div>
            <div class="stat"><b>${Store.fa(s.raw)}٪</b><span>درصد خام</span></div>
            <div class="stat"><b>${Store.fa(r.rank)}</b><span>رتبه از ${Store.fa(r.total)}</span></div>
            <div class="stat"><b>${Store.fa(avg)}٪</b><span>میانگین کلاس</span></div>
          </div>
          <div class="bars">
            <div class="bar-row"><span>شما</span><div class="track"><i class="me" style="width:${Math.max(0, Math.min(100, s.percent))}%"></i></div><b>${Store.fa(s.percent)}</b></div>
            <div class="bar-row"><span>کلاس</span><div class="track"><i class="avg" style="width:${Math.max(0, Math.min(100, avg))}%"></i></div><b>${Store.fa(avg)}</b></div>
          </div>
        </div>
        ${exam.questions.map((q, i) => reviewQ(q, att.answers[q.id], i)).join("")}
      </div>
    </div>`;
}

function donutSvg(s) {
  const t = s.total || 1;
  const c = 2 * Math.PI * 34;
  const a = (s.correct / t) * c;
  const b = (s.wrong / t) * c;
  const d = (s.blank / t) * c;
  return `<svg width="92" height="92" viewBox="0 0 92 92">
    <circle cx="46" cy="46" r="34" fill="none" stroke="#efe6d6" stroke-width="10"/>
    <circle cx="46" cy="46" r="34" fill="none" stroke="#0d7a4f" stroke-width="10" stroke-dasharray="${a} ${c - a}" stroke-dashoffset="0" transform="rotate(-90 46 46)"/>
    <circle cx="46" cy="46" r="34" fill="none" stroke="#b42318" stroke-width="10" stroke-dasharray="${b} ${c - b}" stroke-dashoffset="${-a}" transform="rotate(-90 46 46)"/>
    <circle cx="46" cy="46" r="34" fill="none" stroke="#c4b7a2" stroke-width="10" stroke-dasharray="${d} ${c - d}" stroke-dashoffset="${-(a + b)}" transform="rotate(-90 46 46)"/>
    <text x="46" y="50" text-anchor="middle" font-size="14" font-family="Vazirmatn" fill="#1c2430">${Store.fa(s.percent)}٪</text>
  </svg>`;
}

function reviewQ(q, picked, i) {
  const has = picked !== undefined && picked !== null && picked !== "";
  const good = has && Number(picked) === Number(q.correct);
  return `
    <article class="card mt-12">
      <div class="between">
        <div class="q-num">سوال ${Store.fa(i + 1)}</div>
        ${!has ? `<span class="badge badge-closed">نزده</span>` : good ? `<span class="badge badge-open">درست</span>` : `<span class="badge badge-miss">غلط</span>`}
      </div>
      <h3>${esc(q.text)}</h3>
      ${q.image ? `<img class="mt-12" src="${esc(q.image)}" alt="" style="border-radius:14px">` : ""}
      <div class="options">
        ${q.options.map((opt, idx) => {
          let cls = "opt";
          let sign = "";
          if (idx === Number(q.correct)) {
            cls += " good";
            sign = `<span class="sign" style="color:var(--ok)">${I.check}</span>`;
          }
          if (has && Number(picked) === idx && idx !== Number(q.correct)) {
            cls += " bad";
            sign = `<span class="sign" style="color:var(--bad)">${I.cross}</span>`;
          }
          return `<div class="${cls}"><span class="mark">${LETTERS[idx]}</span><span class="grow">${esc(opt)}</span>${sign}</div>`;
        }).join("")}
      </div>
      <div class="explain"><b>پاسخ تشریحی:</b> ${esc(q.explain)}</div>
    </article>`;
}

function empty(text, back) {
  return `<div class="page">${topbar(Store.session())}<div class="wrap-s" style="padding:32px 0"><div class="card center"><p>${esc(text)}</p><a class="btn btn-teal mt-16" href="${back || "#/"}">بازگشت</a></div></div></div>`;
}

function renderAdmin(tab, examId) {
  const user = needUser("admin");
  if (!user) return "";
  const db = Store.load();
  let body = "";
  if (tab === "dash") {
    const openN = db.exams.filter((e) => Store.examStatus(e) === "open").length;
    const students = db.users.filter((u) => u.role === "student").length;
    body = `
      <h2>خلاصه مدیریت</h2>
      <p class="muted">زمان آزمون، بازه دسترسی، سوال‌ها و پاسخ تشریحی از همین پنل در اختیار شماست.</p>
      <div class="grid-4 mt-16">
        <div class="stat"><b>${Store.fa(db.exams.length)}</b><span>آزمون تعریف‌شده</span></div>
        <div class="stat"><b>${Store.fa(openN)}</b><span>الان باز است</span></div>
        <div class="stat"><b>${Store.fa(students)}</b><span>دانش‌آموز</span></div>
        <div class="stat"><b>${Store.fa(db.attempts.filter((a) => a.submittedAt).length)}</b><span>پاسخ ثبت‌شده</span></div>
      </div>
      <div class="grid-2 mt-16">
        <a class="card" href="#/admin/exams"><div class="icon-blob">${I.pen}</div><h3>ساخت یا ویرایش آزمون</h3><p class="muted">ساعت شروع و پایان، مدت، سوال و کلید.</p></a>
        <a class="card" href="#/admin/settings"><div class="icon-blob">${I.clock}</div><h3>ساعت مرجع سامانه</h3><p class="muted">ببینید بعد از بسته شدن بازه، کارنامه چطور دیده می‌شود.</p></a>
      </div>`;
  } else if (tab === "exams") {
    body = `
      <div class="between"><h2>آزمون‌ها</h2><a class="btn btn-teal btn-sm" href="#/admin/exam/new">آزمون تازه</a></div>
      <div class="grid-2 mt-16">${db.exams.map((e) => `
        <article class="card">
          <div class="meta">${statusBadge(Store.examStatus(e))}</div>
          <h3>${esc(e.title)}</h3>
          <div class="kv"><span>بازه</span><b>${Store.formatTime(e.openAt)} تا ${Store.formatTime(e.closeAt)}</b></div>
          <div class="kv"><span>سوال</span><b>${Store.fa(e.questions.length)}</b></div>
          <div class="row mt-12">
            <a class="btn btn-ghost btn-sm" href="#/admin/exam/${e.id}">ویرایش کامل</a>
            <button class="btn btn-danger btn-sm" data-action="del-exam" data-id="${e.id}">حذف</button>
          </div>
        </article>`).join("")}</div>`;
  } else if (tab === "exam") {
    body = adminExamForm(examId);
  } else if (tab === "students") {
    body = adminStudents(db);
  } else if (tab === "results") {
    body = adminResults(db);
  } else {
    body = adminSettings(db);
  }
  return `
    <div class="page app-shell">
      ${topbar(user, `<button class="btn btn-ghost btn-sm" data-action="logout">خروج</button>`)}
      <div class="wrap" style="padding:16px 0 28px">
        <div class="tabs">
          <a class="tab ${tab === "dash" ? "on" : ""}" href="#/admin">خلاصه</a>
          <a class="tab ${tab === "exams" || tab === "exam" ? "on" : ""}" href="#/admin/exams">آزمون‌ها</a>
          <a class="tab ${tab === "students" ? "on" : ""}" href="#/admin/students">دانش‌آموزان</a>
          <a class="tab ${tab === "results" ? "on" : ""}" href="#/admin/results">نتایج</a>
          <a class="tab ${tab === "settings" ? "on" : ""}" href="#/admin/settings">تنظیمات</a>
        </div>
        ${body}
      </div>
    </div>`;
}

function isoParts(iso) {
  const d = new Date(iso);
  return {
    date: `${d.getFullYear()}-${Store.pad(d.getMonth() + 1)}-${Store.pad(d.getDate())}`,
    time: `${Store.pad(d.getHours())}:${Store.pad(d.getMinutes())}`
  };
}

function adminExamForm(examId) {
  const db = Store.load();
  if (!App.draft || App.draft._for !== examId) {
    if (examId === "new") {
      App.draft = {
        _for: "new",
        id: Store.uid("ex"),
        title: "",
        subject: "ریاضی",
        grade: "دهم تجربی",
        description: "",
        openAt: new Date(new Date().setHours(8, 0, 0, 0)).toISOString(),
        closeAt: new Date(new Date().setHours(20, 0, 0, 0)).toISOString(),
        durationMin: 40,
        questions: []
      };
    } else {
      const found = db.exams.find((e) => e.id === examId);
      if (!found) return "<div class='notice bad'>آزمون پیدا نشد.</div>";
      App.draft = JSON.parse(JSON.stringify(found));
      App.draft._for = examId;
    }
  }
  const e = App.draft;
  const open = isoParts(e.openAt);
  const close = isoParts(e.closeAt);
  return `
    <form data-form="save-exam" class="card">
      <h2>${examId === "new" ? "آزمون تازه" : "ویرایش آزمون"}</h2>
      <p class="muted">زمان، بازه دسترسی روزانه، سوال‌ها و جواب تشریحی را همین‌جا کامل کنید.</p>
      <div class="grid-2 mt-16">
        <div class="field"><label>عنوان</label><input name="title" value="${esc(e.title)}" required></div>
        <div class="field"><label>درس</label><input name="subject" value="${esc(e.subject)}" required></div>
        <div class="field"><label>پایه / کلاس</label><input name="grade" value="${esc(e.grade)}"></div>
        <div class="field"><label>مدت پاسخ‌گویی (دقیقه)</label><input name="durationMin" type="number" min="5" max="240" value="${e.durationMin}"></div>
        <div class="field"><label>تاریخ برگزاری</label><input name="date" type="date" value="${open.date}" required><span class="tiny">در تقویم شمسی: ${Store.formatDate(e.openAt)}</span></div>
        <div class="field"><label>شروع دسترسی</label><input name="openTime" type="time" value="${open.time}" required></div>
        <div class="field"><label>پایان دسترسی</label><input name="closeTime" type="time" value="${close.time}" required></div>
      </div>
      <div class="field"><label>توضیح کوتاه برای دانش‌آموز</label><textarea name="description">${esc(e.description)}</textarea></div>
      <div class="between"><h3>سوال‌ها</h3><button type="button" class="btn btn-ghost btn-sm" data-action="add-q">افزودن سوال</button></div>
      ${e.questions.map((q, i) => questionEditor(q, i)).join("") || "<p class='muted mt-8'>هنوز سوالی نیست. دکمه افزودن سوال را بزنید.</p>"}
      <button class="btn btn-teal btn-full mt-16" type="submit">ذخیره آزمون</button>
    </form>`;
}

function questionEditor(q, i) {
  return `
    <div class="q-editor" data-qi="${i}">
      <div class="between"><b>سوال ${Store.fa(i + 1)}</b><button type="button" class="tiny" data-action="del-q" data-i="${i}">حذف</button></div>
      <div class="field"><label>متن سوال</label><textarea name="qtext_${i}">${esc(q.text)}</textarea></div>
      <div class="field"><label>تصویر سوال (اختیاری)</label><input type="file" accept="image/*" data-action="q-img" data-i="${i}"></div>
      ${q.image ? `<img src="${esc(q.image)}" alt="" style="width:120px;border-radius:10px;margin-bottom:10px">` : ""}
      ${[0, 1, 2, 3].map((n) => `
        <div class="field">
          <label><input type="radio" name="correct_${q.id}" value="${n}" ${Number(q.correct) === n ? "checked" : ""}> گزینه ${LETTERS[n]} (اگر درست است همین را علامت بزنید)</label>
          <input name="opt_${i}_${n}" value="${esc(q.options[n] || "")}">
        </div>`).join("")}
      <div class="field"><label>جواب تشریحی</label><textarea name="explain_${i}">${esc(q.explain || "")}</textarea></div>
    </div>`;
}

function collectExamForm(form) {
  const e = App.draft;
  e.title = form.title.value.trim();
  e.subject = form.subject.value.trim();
  e.grade = form.grade.value.trim();
  e.description = form.description.value.trim();
  e.durationMin = Number(form.durationMin.value || 40);
  e.openAt = new Date(`${form.date.value}T${form.openTime.value}:00`).toISOString();
  e.closeAt = new Date(`${form.date.value}T${form.closeTime.value}:00`).toISOString();
  e.questions = e.questions.map((q, i) => {
    const text = form[`qtext_${i}`].value;
    const options = [0, 1, 2, 3].map((n) => form[`opt_${i}_${n}`].value);
    const picked = form.querySelector(`input[name="correct_${q.id}"]:checked`);
    return {
      ...q,
      text,
      options,
      correct: picked ? Number(picked.value) : 0,
      explain: form[`explain_${i}`].value
    };
  });
  return e;
}

function adminStudents(db) {
  const list = db.users.filter((u) => u.role === "student");
  return `
    <div class="between"><h2>دانش‌آموزان</h2></div>
    <form class="card mt-12" data-form="add-student">
      <h3>افزودن دانش‌آموز</h3>
      <div class="grid-2 mt-12">
        <div class="field"><label>نام کامل</label><input name="name" required></div>
        <div class="field"><label>کلاس</label><input name="className" value="دهم تجربی"></div>
        <div class="field"><label>نام کاربری</label><input name="username" required></div>
        <div class="field"><label>رمز</label><input name="password" value="1234" required></div>
      </div>
      <button class="btn btn-teal" type="submit">ثبت دانش‌آموز</button>
    </form>
    <div class="table-wrap card mt-16">
      <table>
        <thead><tr><th>نام</th><th>کاربری</th><th>کلاس</th><th></th></tr></thead>
        <tbody>
          ${list.map((u) => `<tr><td>${esc(u.name)}</td><td class="ltr">${esc(u.username)}</td><td>${esc(u.className)}</td><td><button data-action="del-user" data-id="${u.id}">حذف</button></td></tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function adminResults(db) {
  const rows = [];
  db.exams.forEach((exam) => {
    Store.ranking(exam.id).forEach((a, i) => {
      const u = db.users.find((x) => x.id === a.userId);
      rows.push(`<tr>
        <td>${esc(exam.title)}</td>
        <td>${esc(u ? u.name : a.userId)}</td>
        <td>${Store.fa(a.percent)}٪</td>
        <td>${Store.fa(i + 1)}</td>
        <td>${Store.fa(a.correct)}</td>
        <td>${Store.fa(a.wrong)}</td>
        <td>${Store.fa(a.blank)}</td>
      </tr>`);
    });
  });
  return `
    <h2>نتایج ثبت‌شده</h2>
    <p class="muted">رتبه هر آزمون بعد از ثبت پاسخ‌ها محاسبه می‌شود و برای دانش‌آموز پس از پایان بازه دیده می‌شود.</p>
    <div class="table-wrap card mt-16">
      <table>
        <thead><tr><th>آزمون</th><th>دانش‌آموز</th><th>درصد</th><th>رتبه</th><th>درست</th><th>غلط</th><th>نزده</th></tr></thead>
        <tbody>${rows.join("") || "<tr><td colspan='7'>هنوز پاسخی نیست.</td></tr>"}</tbody>
      </table>
    </div>`;
}

function adminSettings(db) {
  const cur = db.settings.clockOverride ? (() => {
    const d = new Date(db.settings.clockOverride);
    return `${d.getFullYear()}-${Store.pad(d.getMonth() + 1)}-${Store.pad(d.getDate())}T${Store.pad(d.getHours())}:${Store.pad(d.getMinutes())}`;
  })() : "";
  return `
    <div class="card">
      <h2>تنظیمات سامانه</h2>
      <form data-form="clock">
        <div class="field">
          <label>ساعت مرجع برای بررسی وضعیت آزمون‌ها</label>
          <input type="datetime-local" name="clock" value="${cur}">
          <p class="tiny">اگر بخواهید ببینید بعد از پایان بازه (مثلاً بعد از ساعت ۲۰) کارنامه چطور دیده می‌شود، ساعت را جلو ببرید. خالی بگذارید تا ساعت واقعی دستگاه استفاده شود.</p>
        </div>
        <div class="row">
          <button class="btn btn-teal" type="submit">اعمال ساعت</button>
          <button class="btn btn-ghost" type="button" data-action="clear-clock">ساعت واقعی دستگاه</button>
        </div>
      </form>
    </div>
    <div class="card mt-16">
      <h3>بازگردانی اطلاعات اولیه آموزشگاه</h3>
      <p class="muted">آزمون‌ها و حساب‌های آماده دوباره ساخته می‌شوند. کارهایی که خودتان ذخیره کرده‌اید پاک می‌شود.</p>
      <button class="btn btn-danger mt-12" data-action="reset-db">بازگردانی</button>
    </div>`;
}

function showSubmitModal(examId) {
  const exam = Store.load().exams.find((e) => e.id === examId);
  const user = Store.session();
  const att = Store.attemptOf(examId, user.id);
  const blank = exam.questions.length - Object.keys(att.answers).length;
  const bg = document.createElement("div");
  bg.className = "modal-bg";
  bg.innerHTML = `
    <div class="modal">
      <h3>ثبت نهایی آزمون؟</h3>
      <p class="muted mt-8">${blank ? `${Store.fa(blank)} سوال هنوز نزده است. ` : ""}بعد از ثبت، تا پایان بازه دسترسی کلید سوال‌ها دیده نمی‌شود.</p>
      <div class="row mt-16">
        <button class="btn btn-teal grow" data-action="do-submit" data-eid="${examId}">ثبت می‌کنم</button>
        <button class="btn btn-ghost grow" data-action="close-modal">ادامه می‌دهم</button>
      </div>
    </div>`;
  document.body.appendChild(bg);
}

function route() {
  clearTimer();
  document.querySelectorAll(".modal-bg").forEach((n) => n.remove());
  const raw = (location.hash || "#/").replace(/^#\/?/, "");
  const parts = raw.split("/").filter(Boolean);
  const root = document.getElementById("app");
  let html = "";

  if (!parts.length) html = renderLanding();
  else if (parts[0] === "login") html = renderLogin();
  else if (parts[0] === "student") {
    const tab = parts[1] || "home";
    html = renderStudent(tab);
  } else if (parts[0] === "exam") html = renderExam(parts[1]);
  else if (parts[0] === "review") html = renderReview(parts[1]);
  else if (parts[0] === "admin") {
    if (parts[1] === "exam") html = renderAdmin("exam", parts[2] || "new");
    else html = renderAdmin(parts[1] || "dash");
  } else html = renderLanding();

  root.innerHTML = html;
  document.querySelectorAll("[data-nav]").forEach((a) => {
    const href = a.getAttribute("href");
    const hash = location.hash || "#/";
    if (href === "#/student" || href === "#/admin") {
      if (hash === href || hash === href + "/") a.classList.add("on");
    } else if (hash === href || hash.startsWith(href)) {
      a.classList.add("on");
    }
  });

  if (parts[0] === "exam") {
    const user = Store.session();
    const exam = Store.load().exams.find((e) => e.id === parts[1]);
    if (user && exam && Store.examStatus(exam) === "open") {
      const att = Store.attemptOf(exam.id, user.id);
      if (att && !att.submittedAt) startExamClock(exam, att);
    }
  }

  window.scrollTo(0, 0);
}

function bind() {
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-action]");
    if (!a) return;
    const act = a.dataset.action;
    if (act === "go-features") {
      const jump = () => document.getElementById("features")?.scrollIntoView({ behavior: "smooth", block: "start" });
      if ((location.hash || "#/") !== "#/") {
        location.hash = "#/";
        setTimeout(jump, 80);
      } else jump();
    }
    if (act === "quick-login") {
      const u = Store.login(a.dataset.user, a.dataset.pass);
      if (u) location.hash = u.role === "admin" ? "#/admin" : "#/student";
    }
    if (act === "logout") {
      Store.logout();
      location.hash = "#/";
    }
    if (act === "pick-opt") {
      const user = Store.session();
      const exam = Store.load().exams.find((x) => x.id === a.dataset.eid);
      const att = Store.attemptOf(exam.id, user.id);
      att.answers[a.dataset.qid] = Number(a.dataset.i);
      Store.upsertAttempt(att);
      const qIndex = exam.questions.findIndex((q) => q.id === a.dataset.qid);
      if (qIndex < exam.questions.length - 1) App.examQ = qIndex + 1;
      route();
    }
    if (act === "goto-q") {
      App.examQ = Number(a.dataset.i);
      route();
    }
    if (act === "prev-q") {
      App.examQ = Math.max(0, App.examQ - 1);
      route();
    }
    if (act === "next-q") {
      const examId = (location.hash.split("/")[2] || "");
      const exam = Store.load().exams.find((x) => x.id === examId);
      if (exam) App.examQ = Math.min(exam.questions.length - 1, App.examQ + 1);
      route();
    }
    if (act === "ask-submit") showSubmitModal(a.dataset.eid);
    if (act === "close-modal") a.closest(".modal-bg").remove();
    if (act === "do-submit") {
      const exam = Store.load().exams.find((x) => x.id === a.dataset.eid);
      const att = Store.attemptOf(exam.id, Store.session().id);
      finishExam(exam, att, false);
      location.hash = "#/student";
    }
    if (act === "add-q") {
      const form = document.querySelector("[data-form=save-exam]");
      if (form) collectExamForm(form);
      App.draft.questions.push({
        id: Store.uid("q"),
        text: "",
        options: ["", "", "", ""],
        correct: 0,
        explain: "",
        image: ""
      });
      route();
    }
    if (act === "del-q") {
      const form = document.querySelector("[data-form=save-exam]");
      if (form) collectExamForm(form);
      App.draft.questions.splice(Number(a.dataset.i), 1);
      route();
    }
    if (act === "del-exam") {
      if (confirm("این آزمون و پاسخ‌هایش حذف شود؟")) {
        Store.deleteExam(a.dataset.id);
        route();
      }
    }
    if (act === "del-user") {
      if (confirm("این دانش‌آموز حذف شود؟")) {
        Store.deleteUser(a.dataset.id);
        route();
      }
    }
    if (act === "clear-clock") {
      Store.setClock(null);
      toast("ساعت واقعی دستگاه فعال شد.");
      route();
    }
    if (act === "reset-db") {
      if (confirm("همه چیز به حالت اول آموزشگاه برگردد؟")) {
        Store.reset();
        toast("اطلاعات اولیه بازگردانده شد.");
        route();
      }
    }
  });

  document.addEventListener("change", (e) => {
    const input = e.target.closest("[data-action=q-img]");
    if (!input) return;
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const form = document.querySelector("[data-form=save-exam]");
      if (form) collectExamForm(form);
      App.draft.questions[Number(input.dataset.i)].image = reader.result;
      route();
    };
    reader.readAsDataURL(file);
  });

  document.addEventListener("submit", (e) => {
    const form = e.target.closest("[data-form]");
    if (!form) return;
    e.preventDefault();
    if (form.dataset.form === "login") {
      const u = Store.login(form.username.value.trim(), form.password.value);
      if (!u) return toast("نام کاربری یا رمز درست نیست.");
      location.hash = u.role === "admin" ? "#/admin" : "#/student";
    }
    if (form.dataset.form === "save-exam") {
      const exam = collectExamForm(form);
      if (!exam.questions.length) return toast("دست‌کم یک سوال لازم است.");
      delete exam._for;
      Store.saveExam(exam);
      App.draft = null;
      toast("آزمون ذخیره شد.");
      location.hash = "#/admin/exams";
    }
    if (form.dataset.form === "add-student") {
      Store.saveUser({
        id: Store.uid("u"),
        role: "student",
        name: form.name.value.trim(),
        username: form.username.value.trim(),
        password: form.password.value,
        className: form.className.value.trim(),
        avatar: ""
      });
      toast("دانش‌آموز اضافه شد.");
      route();
    }
    if (form.dataset.form === "clock") {
      const v = form.clock.value;
      Store.setClock(v ? new Date(v).toISOString() : null);
      toast("ساعت سامانه به‌روز شد.");
      route();
    }
  });

  window.addEventListener("hashchange", route);
}

document.addEventListener("DOMContentLoaded", () => {
  bind();
  if (!location.hash) location.hash = "#/";
  else route();
});
