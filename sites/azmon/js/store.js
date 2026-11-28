const Store = (() => {
  const KEY = "azmunsara_mm_v1";
  const SESSION = "azmunsara_session";

  const MONTHS = ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];
  const WEEK = ["یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه","جمعه","شنبه"];

  function uid(prefix) {
    return prefix + "_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  }

  function atDay(offset, hour, minute) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }

  function fa(n) {
    return String(n).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  }

  function gregorianToJalali(gy, gm, gd) {
    const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    let gy2 = gm > 2 ? gy + 1 : gy;
    let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + g_d_m[gm - 1];
    let jy = -1595 + 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
      jy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }
    const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
    const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
    return [jy, jm, jd];
  }

  function now() {
    const db = load();
    if (db.settings && db.settings.clockOverride) return new Date(db.settings.clockOverride);
    return new Date();
  }

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function formatDateTime(iso) {
    const d = new Date(iso);
    const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return fa(`${jy}/${pad(jm)}/${pad(jd)}، ساعت ${pad(d.getHours())}:${pad(d.getMinutes())}`);
  }

  function formatTime(iso) {
    const d = new Date(iso);
    return fa(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
  }

  function formatDate(iso) {
    const d = new Date(iso);
    const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return fa(`${jd} ${MONTHS[jm - 1]} ${jy}`);
  }

  function formatClock(d) {
    const [jy, jm, jd] = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return {
      date: fa(`${WEEK[d.getDay()]} ${jd} ${MONTHS[jm - 1]}`),
      time: fa(`${pad(d.getHours())}:${pad(d.getMinutes())}`)
    };
  }

  function q(id, text, options, correct, explain) {
    return { id, text, options, correct, explain, image: "" };
  }

  function seed() {
    const students = [
      { id: "u_ali", role: "student", name: "علی رضایی", username: "ali", password: "1234", className: "دهم تجربی", avatar: "assets/img/avatar-ali.webp" },
      { id: "u_sara", role: "student", name: "سارا محمدی", username: "sara", password: "1234", className: "دهم تجربی", avatar: "assets/img/avatar-sara.webp" },
      { id: "u_reza", role: "student", name: "رضا کریمی", username: "reza", password: "1234", className: "دهم تجربی", avatar: "assets/img/avatar-reza.webp" },
      { id: "u_maryam", role: "student", name: "مریم حسینی", username: "maryam", password: "1234", className: "دهم تجربی", avatar: "" },
      { id: "u_amir", role: "student", name: "امیر عباسی", username: "amir", password: "1234", className: "دهم تجربی", avatar: "" },
      { id: "u_narges", role: "student", name: "نرگس اکبری", username: "narges", password: "1234", className: "دهم تجربی", avatar: "" },
      { id: "u_hossein", role: "student", name: "حسین موسوی", username: "hossein", password: "1234", className: "دهم تجربی", avatar: "" },
      { id: "u_fatemeh", role: "student", name: "فاطمه نجفی", username: "fatemeh", password: "1234", className: "دهم تجربی", avatar: "" }
    ];
    const admin = { id: "u_admin", role: "admin", name: "مهسا احمدی", username: "admin", password: "1234", className: "مدیر آموزشگاه", avatar: "assets/img/avatar-admin.webp" };

    const math = {
      id: "ex_math",
      title: "آزمون ریاضی پایه دهم",
      subject: "ریاضی",
      grade: "دهم تجربی",
      description: "معادله، تابع و عبارت‌های جبری. هر سوال یک پاسخ دارد.",
      openAt: atDay(0, 8, 0),
      closeAt: atDay(0, 20, 0),
      durationMin: 40,
      questions: [
        q("m1", "ریشه‌های معادلهٔ x² − ۵x + ۶ = ۰ کدام‌اند؟", ["۱ و ۶", "۲ و ۳", "۳ و ۵", "۲ و ۶"], 1, "معادله به صورت (x-۲)(x-۳)=۰ تجزیه می‌شود؛ بنابراین ریشه‌ها ۲ و ۳ هستند."),
        q("m2", "اگر f(x) = ۲x + ۱ باشد، مقدار f(۳) چند است؟", ["۵", "۶", "۷", "۸"], 2, "f(3)=2×3+1=7"),
        q("m3", "دامنهٔ تابع f(x) = ۱/(x-۲) کدام است؟", ["همه اعداد حقیقی", "همه اعداد به‌جز ۲", "اعداد مثبت", "اعداد بزرگ‌تر از ۲"], 1, "مخرج نباید صفر شود؛ پس x≠2."),
        q("m4", "حاصل (a+b)² کدام است؟", ["a²+b²", "a²+2ab+b²", "a²-2ab+b²", "2a+2b"], 1, "اتحاد مربع مجموع: (a+b)² = a² + 2ab + b²."),
        q("m5", "اگر ۳x - ۶ = ۹ آن‌گاه x برابر است با:", ["۳", "۴", "۵", "۶"], 2, "۳x = ۱۵ و در نتیجه x = ۵."),
        q("m6", "شیب خط گذرنده از نقاط (۰٬۱) و (۲٬۵) چند است؟", ["۱", "۲", "۳", "۴"], 1, "شیب = (۵-۱)/(۲-۰) = ۲."),
        q("m7", "کدام عدد ریشهٔ معادلهٔ ۲x + ۸ = ۰ است؟", ["۴", "۲-", "۴-", "۸-"], 2, "۲x = -۸ پس x = -۴."),
        q("m8", "میانگین اعداد ۴، ۸ و ۱۲ چند است؟", ["۶", "۸", "۱۰", "۱۲"], 1, "مجموع ۲۴ است و ۲۴ تقسیم بر ۳ برابر ۸ می‌شود.")
      ]
    };

    const phys = {
      id: "ex_phys",
      title: "آزمون فیزیک حرکت و نیرو",
      subject: "فیزیک",
      grade: "دهم تجربی",
      description: "حرکت یکنواخت، نیرو و قانون‌های نیوتون.",
      openAt: atDay(-1, 8, 0),
      closeAt: atDay(-1, 20, 0),
      durationMin: 35,
      questions: [
        q("p1", "یکای استاندارد نیرو در دستگاه SI کدام است؟", ["ژول", "وات", "نیوتون", "پاسکال"], 2, "نیرو با نیوتون اندازه‌گیری می‌شود."),
        q("p2", "اگر جسمی با سرعت ثابت حرکت کند، شتاب آن:", ["ثابت و غیرصفر است", "صفر است", "افزایشی است", "منفی است"], 1, "سرعت ثابت یعنی تغییر سرعت نداریم؛ شتاب صفر است."),
        q("p3", "قانون دوم نیوتون کدام رابطه را بیان می‌کند؟", ["F = mv", "F = ma", "P = F/A", "W = mgh"], 1, "نیروی خالص برابر حاصل‌ضرب جرم در شتاب است."),
        q("p4", "اتومبیلی در ۲۰ ثانیه ۸۰۰ متر را با سرعت ثابت می‌پیماید. سرعت آن چند متر بر ثانیه است؟", ["۲۰", "۳۰", "۴۰", "۵۰"], 2, "v = x/t = 800/20 = 40."),
        q("p5", "جهت نیروی اصطکاک نسبت به حرکت جسم چگونه است؟", ["هم‌جهت", "عمود", "مخالف", "بی‌جهت"], 2, "اصطکاک معمولاً مخالف جهت حرکت یا تمایل به حرکت است."),
        q("p6", "وزن جسم به کدام عامل بستگی دارد؟", ["فقط حجم", "جرم و شتاب گرانش", "فقط رنگ سطح", "فقط دما"], 1, "W = mg"),
        q("p7", "در حرکت یکنواخت روی خط راست، نمودار مکان-زمان چگونه است؟", ["سهمی", "خط راست", "زیگزاگ", "نقطه‌چین"], 1, "چون x = vt + x0 خطی است."),
        q("p8", "اگر نیروی خالص وارد بر جسم صفر باشد، جسم:", ["حتماً ساکن است", "شتاب صفر دارد", "حتماً تند می‌شود", "جرمش کم می‌شود"], 1, "شتاب صفر است؛ ممکن است ساکن یا با سرعت ثابت باشد.")
      ]
    };

    const chem = {
      id: "ex_chem",
      title: "آزمون شیمی ساختار ماده",
      subject: "شیمی",
      grade: "دهم تجربی",
      description: "اتم، مولکول و جدول تناوبی. دسترسی فردا از ۸ تا ۲۰.",
      openAt: atDay(1, 8, 0),
      closeAt: atDay(1, 20, 0),
      durationMin: 30,
      questions: [
        q("c1", "عدد اتمی بیانگر چیست؟", ["تعداد نوترون", "تعداد پروتون", "جرم مولکولی", "تعداد پیوند"], 1, "عدد اتمی برابر تعداد پروتون‌های هسته است."),
        q("c2", "کدام ذره بار منفی دارد؟", ["پروتون", "نوترون", "الکترون", "هسته"], 2, "الکترون بار منفی دارد."),
        q("c3", "آب خالص در دمای اتاق چه خاصیتی دارد؟", ["رسانای عالی برق", "تقریباً نارسانا", "فلز", "گاز نجیب"], 1, "آب خالص رسانایی بسیار کمی دارد."),
        q("c4", "فرمول مولکولی کربن دی‌اکسید کدام است؟", ["CO", "CO2", "C2O", "O2"], 1, "هر مولکول دو اتم اکسیژن و یک کربن دارد."),
        q("c5", "کدام عنصر در جدول تناوبی یک گاز نجیب است؟", ["آهن", "سدیم", "نئون", "کلر"], 2, "نئون از گازهای نجیب گروه ۱۸ است."),
        q("c6", "تغییر شیمیایی کدام است؟", ["خرد کردن چوب", "ذوب یخ", "سوختن کاغذ", "حل شدن شکر در آب"], 2, "سوختن مادهٔ جدید تولید می‌کند."),
        q("c7", "کدام ذره در هسته بار ندارد؟", ["الکترون", "پروتون", "نوترون", "یون"], 2, "نوترون خنثی است."),
        q("c8", "یک مول گاز کامل در شرایط استاندارد چند لیتر حجم دارد؟", ["۱۱٫۲", "۲۲٫۴", "۲۴", "۳۶"], 1, "حجم مولی در STP حدود ۲۲٫۴ لیتر است.")
      ]
    };

    const lit = {
      id: "ex_lit",
      title: "آزمون ادبیات فارسی",
      subject: "ادبیات",
      grade: "دهم تجربی",
      description: "آرایه، معنی واژه و درک مطلب.",
      openAt: atDay(-7, 8, 0),
      closeAt: atDay(-7, 20, 0),
      durationMin: 30,
      questions: [
        q("l1", "آرایهٔ «سرو مانند قد اوست» کدام است؟", ["تشبیه", "جناس", "تلمیح", "اغراق"], 0, "مشبه‌به و ادات مانند وجود دارد؛ تشبیه است."),
        q("l2", "معنی واژهٔ «صبا» کدام است؟", ["باد شمال", "باد بهاری ملایم", "ابر پاییزی", "باران تند"], 1, "صبا باد لطیف بهاری است."),
        q("l3", "کدام اثر از سعدی است؟", ["شاهنامه", "گلستان", "دیوان شمس", "منطق‌الطیر"], 1, "گلستان اثر سعدی است."),
        q("l4", "وزن عروضی مربوط به کدام حوزه است؟", ["نثر اداری", "شعر", "دستور زبان", "آیین نگارش نامه"], 1, "وزن از ویژگی‌های شعر کلاسیک است."),
        q("l5", "مترادف «غنیمت» کدام است؟", ["زیان", "فرصت ارزشمند", "خشم", "تأخیر"], 1, "غنیمت به معنای بهره و فرصت نیکوست."),
        q("l6", "کدام جمله نهاد و گزاره کامل دارد؟", ["اگر فردا", "دانش‌آموز کتاب را خواند", "با دقت خیلی", "اما وقتی که"], 1, "نهاد دانش‌آموز و گزاره کتاب را خواند."),
        q("l7", "آرایهٔ تکرار صامت‌های آغازین چه نام دارد؟", ["سجع", "واج‌آرایی", "تضاد", "ایهام"], 1, "تکرار صامت‌ها واج‌آرایی است."),
        q("l8", "نویسندهٔ شاهنامه کیست؟", ["حافظ", "مولانا", "فردوسی", "خیام"], 2, "شاهنامه سرودهٔ فردوسی است.")
      ]
    };

    const attempts = [
      mkAttempt("ex_phys", "u_ali", { p1: 2, p2: 1, p3: 1, p4: 2, p5: 2, p6: 1, p7: 1, p8: 1 }, -1),
      mkAttempt("ex_phys", "u_sara", { p1: 2, p2: 1, p3: 1, p4: 0, p5: 2, p6: 1, p7: 0, p8: 1 }, -1),
      mkAttempt("ex_phys", "u_reza", { p1: 0, p2: 1, p3: 3, p4: 2, p5: 0, p6: 1, p7: 1, p8: 0 }, -1),
      mkAttempt("ex_phys", "u_maryam", { p1: 2, p2: 1, p3: 1, p4: 2, p5: 2, p6: 1, p7: 1, p8: 0 }, -1),
      mkAttempt("ex_phys", "u_amir", { p1: 2, p2: 0, p3: 1, p4: 1, p5: 2, p6: 0, p7: 1, p8: 1 }, -1),
      mkAttempt("ex_phys", "u_narges", { p1: 2, p2: 1, p3: 1, p4: 2, p5: 2, p6: 1, p7: 1, p8: 1 }, -1),
      mkAttempt("ex_phys", "u_hossein", { p1: 1, p2: 1, p3: 2, p4: 2, p5: 1, p6: 1, p7: 3, p8: 1 }, -1),
      mkAttempt("ex_lit", "u_ali", { l1: 0, l2: 1, l3: 1, l4: 1, l5: 1, l6: 1, l7: 0, l8: 2 }, -7),
      mkAttempt("ex_lit", "u_sara", { l1: 0, l2: 0, l3: 1, l4: 1, l5: 1, l6: 1, l7: 1, l8: 2 }, -7),
      mkAttempt("ex_lit", "u_reza", { l1: 2, l2: 1, l3: 0, l4: 1, l5: 0, l6: 1, l7: 1, l8: 0 }, -7),
      mkAttempt("ex_lit", "u_maryam", { l1: 0, l2: 1, l3: 1, l4: 2, l5: 1, l6: 1, l7: 1, l8: 2 }, -7),
      mkAttempt("ex_lit", "u_amir", { l1: 0, l2: 1, l3: 1, l4: 1, l5: 3, l6: 0, l7: 1, l8: 2 }, -7),
      mkAttempt("ex_lit", "u_fatemeh", { l1: 0, l2: 1, l3: 1, l4: 1, l5: 1, l6: 1, l7: 1, l8: 2 }, -7)
    ];

    return {
      settings: { siteName: "آزمون‌سرا", clockOverride: null },
      users: [admin, ...students],
      exams: [math, phys, chem, lit],
      attempts
    };
  }

  function mkAttempt(examId, userId, answers, dayOffset) {
    const start = new Date();
    start.setDate(start.getDate() + dayOffset);
    start.setHours(9, 10, 0, 0);
    const end = new Date(start.getTime() + 28 * 60000);
    return {
      id: "at_" + examId + "_" + userId,
      examId,
      userId,
      answers,
      startedAt: start.toISOString(),
      submittedAt: end.toISOString()
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        const data = seed();
        localStorage.setItem(KEY, JSON.stringify(data));
        return data;
      }
      return JSON.parse(raw);
    } catch (err) {
      const data = seed();
      localStorage.setItem(KEY, JSON.stringify(data));
      return data;
    }
  }

  function save(db) {
    localStorage.setItem(KEY, JSON.stringify(db));
    return db;
  }

  function reset() {
    const data = seed();
    localStorage.setItem(KEY, JSON.stringify(data));
    return data;
  }

  function session() {
    const id = sessionStorage.getItem(SESSION) || localStorage.getItem(SESSION);
    if (!id) return null;
    return load().users.find((u) => u.id === id) || null;
  }

  function login(username, password) {
    const user = load().users.find((u) => u.username === username && u.password === password);
    if (!user) return null;
    sessionStorage.setItem(SESSION, user.id);
    localStorage.setItem(SESSION, user.id);
    return user;
  }

  function logout() {
    sessionStorage.removeItem(SESSION);
    localStorage.removeItem(SESSION);
  }

  function examStatus(exam, t) {
    const time = t || now();
    const open = new Date(exam.openAt);
    const close = new Date(exam.closeAt);
    if (time < open) return "upcoming";
    if (time > close) return "closed";
    return "open";
  }

  function attemptOf(examId, userId) {
    return load().attempts.find((a) => a.examId === examId && a.userId === userId) || null;
  }

  function score(exam, answers) {
    let correct = 0, wrong = 0, blank = 0;
    exam.questions.forEach((question) => {
      const picked = answers[question.id];
      if (picked === undefined || picked === null || picked === "") blank += 1;
      else if (Number(picked) === Number(question.correct)) correct += 1;
      else wrong += 1;
    });
    const total = exam.questions.length;
    const percent = total ? ((correct * 3 - wrong) / (total * 3)) * 100 : 0;
    const raw = total ? (correct / total) * 100 : 0;
    return {
      correct,
      wrong,
      blank,
      total,
      percent: Math.round(percent * 10) / 10,
      raw: Math.round(raw * 10) / 10
    };
  }

  function submittedAttempts(examId) {
    return load().attempts.filter((a) => a.examId === examId && a.submittedAt);
  }

  function ranking(examId) {
    const exam = load().exams.find((e) => e.id === examId);
    if (!exam) return [];
    return submittedAttempts(examId)
      .map((a) => ({ ...a, ...score(exam, a.answers) }))
      .sort((x, y) => y.percent - x.percent || x.wrong - y.wrong || x.blank - y.blank);
  }

  function rankOf(examId, userId) {
    const list = ranking(examId);
    const i = list.findIndex((a) => a.userId === userId);
    return { rank: i >= 0 ? i + 1 : null, total: list.length, list };
  }

  function classAverage(examId) {
    const list = ranking(examId);
    if (!list.length) return 0;
    return Math.round((list.reduce((s, a) => s + a.percent, 0) / list.length) * 10) / 10;
  }

  function upsertAttempt(partial) {
    const db = load();
    const i = db.attempts.findIndex((a) => a.id === partial.id);
    if (i >= 0) db.attempts[i] = { ...db.attempts[i], ...partial };
    else db.attempts.push(partial);
    save(db);
    return partial;
  }

  function saveExam(exam) {
    const db = load();
    const i = db.exams.findIndex((e) => e.id === exam.id);
    if (i >= 0) db.exams[i] = exam;
    else db.exams.unshift(exam);
    save(db);
    return exam;
  }

  function deleteExam(id) {
    const db = load();
    db.exams = db.exams.filter((e) => e.id !== id);
    db.attempts = db.attempts.filter((a) => a.examId !== id);
    save(db);
  }

  function saveUser(user) {
    const db = load();
    const i = db.users.findIndex((u) => u.id === user.id);
    if (i >= 0) db.users[i] = user;
    else db.users.push(user);
    save(db);
    return user;
  }

  function deleteUser(id) {
    const db = load();
    db.users = db.users.filter((u) => u.id !== id);
    db.attempts = db.attempts.filter((a) => a.userId !== id);
    save(db);
  }

  function setClock(isoOrNull) {
    const db = load();
    db.settings.clockOverride = isoOrNull;
    save(db);
  }

  function remainingMs(exam, startedAt) {
    const t = now();
    const close = new Date(exam.closeAt).getTime();
    const endByDuration = new Date(startedAt).getTime() + exam.durationMin * 60000;
    return Math.max(0, Math.min(close, endByDuration) - t.getTime());
  }

  return {
    uid, fa, now, load, save, reset, session, login, logout,
    formatDateTime, formatTime, formatDate, formatClock,
    examStatus, attemptOf, score, ranking, rankOf, classAverage,
    upsertAttempt, saveExam, deleteExam, saveUser, deleteUser, setClock, remainingMs,
    submittedAttempts, pad
  };
})();
