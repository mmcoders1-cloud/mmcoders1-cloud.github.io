/* ============================================================
   شب‌تاب — داده‌های نمایشی (کاملاً فارسی و ساختگی)
   همهٔ داده‌ها محلی هستند؛ هیچ درخواست شبکه‌ای وجود ندارد.
   ============================================================ */
"use strict";

const Data = (() => {

  /* ---------- کاربران ---------- */
  const users = [
    { id: "u1",  name: "سارا محمدی",   handle: "sara.m",   seed: 11, followers: 8421,  following: 312, verified: false, bio: "عکاس و فیلم‌ساز؛ عاشق نور، شب و خیابان‌های بی‌سروصدا" },
    { id: "u2",  name: "امیر رضایی",    handle: "amirrz",   seed: 27, followers: 24500, following: 187, verified: true,  bio: "گیمر و استریمر | هر شب ساعت ۹ لایو دارم" },
    { id: "u3",  name: "نگار کریمی",    handle: "negar.k",  seed: 43, followers: 51200, following: 96,  verified: true,  bio: "منتقد سریال و سینما؛ نقد یعنی احترام به تماشاگر" },
    { id: "u4",  name: "رضا قاسمی",     handle: "reza.q",   seed: 58, followers: 3400,  following: 540, verified: false, bio: "آشپز خانه‌ای؛ دستورهای سریع برای شام‌های بی‌دردسر" },
    { id: "u5",  name: "مینا احمدی",    handle: "mina.a",   seed: 74, followers: 18700, following: 230, verified: true,  bio: "خواننده و ترانه‌سرا؛ آلبوم «شب‌های بارانی» به‌زودی" },
    { id: "u6",  name: "پارسا نوری",    handle: "parsa.n",  seed: 91, followers: 6120,  following: 415, verified: false, bio: "توسعه‌دهندهٔ بازی مستقل | سازندهٔ «شهر سایه‌ها»" },
    { id: "u7",  name: "درسا عزیزی",    handle: "dorsa.a",  seed: 108, followers: 2900, following: 380, verified: false, bio: "دویدن صبحگاهی، یوگا، و یک فنجان چای پررنگ" },
    { id: "u8",  name: "سامان تهرانی",  handle: "saman.t",  seed: 125, followers: 9800, following: 148, verified: false, bio: "پادکستر | میزبان «شب‌های کدنویسی»" },
    { id: "u9",  name: "آوا شریفی",     handle: "ava.sh",   seed: 142, followers: 22400, following: 118, verified: true,  bio: "تصویرساز دیجیتال؛ رنگ‌های سرد، داستان‌های گرم" },
    { id: "u10", name: "بردیا کیانی",   handle: "bardia.k", seed: 159, followers: 1750, following: 490, verified: false, bio: "فوتبال، قهوه، و تحلیل‌های وسط شب" },
    { id: "u11", name: "تارا موسوی",    handle: "tara.m",   seed: 176, followers: 7300,  following: 260, verified: false, bio: "سفرنویس | از هر شهر فقط یک خاطرهٔ خوب" },
    { id: "u12", name: "کیان صادقی",    handle: "kian.s",   seed: 193, followers: 4450,  following: 301, verified: false, bio: "گجت‌باز؛ نقد تکنولوژی بدون تعارف" }
  ];

  /* ---------- پست‌های فید ---------- */
  // ts = فاصله تا الان بر حسب دقیقه؛ art = بذر تصویر تولیدشده محلی (0 یعنی بدون تصویر)
  const posts = [
    { id: "p1",  uid: "u3",  ts: 46,   likes: 1284, art: 0,    tags: ["سریال", "نقد"], text: "فصل دوم سریال «دلتنگی» فراتر از انتظارم بود؛ قسمت پایانی‌اش بی‌تردید بهترین قسمت امسال است. بازیگری، تدوین و آن پایان‌بندیِ بی‌صدا... حتماً ببینید و بعد بیایید درباره‌اش حرف بزنیم." },
    { id: "p2",  uid: "u2",  ts: 130,  likes: 842,  art: 331,  tags: ["لایو", "بازی"], text: "امشب ساعت ۹ لایو گیمینگ داریم؛ قرار است رکورد شخصی‌ام را در «تاپ‌تاپ» بشکنم. اگر جایی هستید، بیایید شانس‌تان را در چالش امتیازگیری امتحان کنید!" },
    { id: "p3",  uid: "u4",  ts: 220,  likes: 519,  art: 472,  tags: ["آشپزی"], text: "این ماکارونی تندِ ده‌دقیقه‌ای، نجات‌دهندهٔ شام‌های بی‌حوصلهٔ من است. سه قاشق سس، یک مشت سبزی تازه و همه‌چیز آماده است. دستور کامل را در ویدیوی جدید ببینید." },
    { id: "p4",  uid: "u5",  ts: 300,  likes: 1930, art: 0,    tags: ["موسیقی"], text: "ترانهٔ تازه‌ام «باران شهری» امشب منتشر می‌شود. ساعت ۱۱ در اتاق زندهٔ رسمی هستیم؛ چند قطعهٔ بدون‌میکس هم می‌خوانم. شما هم بیایید 🎶" },
    { id: "p5",  uid: "u6",  ts: 415,  likes: 967,  art: 615,  tags: ["بازی", "گیم‌اندیش"], text: "بعد از هشت ماه شب‌بیداری، نسخهٔ نمایشی بازی «شهر سایه‌ها» بالاخره آماده است. سبک: معمایی دوبعدی با نورِ کم و جزئیات زیاد. بازخورد شما برای من طلاست." },
    { id: "p6",  uid: "u7",  ts: 520,  likes: 233,  art: 0,    tags: ["ورزش", "چالش"], text: "سی روز دویدن صبحگاهی — روز دوازدهم. هوا خنک بود و خیابان‌ها هنوز خواب. اگر شما هم چالش دارید، زیر همین پست بنویسید تا هم‌مسیر شویم؛ شمارش معکوس با هم قشنگ‌تر است." },
    { id: "p7",  uid: "u9",  ts: 640,  likes: 1712, art: 780,  tags: ["هنر", "تصویرسازی"], text: "آخرین تصویرسازی‌ام را برای جلد پادکست «شب‌های کدنویسی» کشیدم. از نور آبیِ مانیتور و سکوت ساعت‌های پایانی شب الهام گرفتم. کدام رنگ‌بندی را بیشتر می‌پسندید؟" },
    { id: "p8",  uid: "u10", ts: 760,  likes: 401,  art: 0,    tags: ["فوتبال"], text: "ورزشگاه امشب جنگشده بود؛ چه بازی‌ای و چه شبِ‌ای! تا دقیقهٔ هشتادم فکر نمی‌کردم برگردیم، اما آن ضربهٔ سر... سه امتیاز مال ما شد. بچه‌ها، هفتهٔ بعد هم می‌رویم." },
    { id: "p9",  uid: "u11", ts: 980,  likes: 688,  art: 944,  tags: ["سفر", "کاشان"], text: "سه روز در کاشان؛ خانه‌های تاریخی، بادگیرهای آبی‌رنگ و چای تازه‌دم عصرگاهی در حیاط. سفرنامهٔ کامل با نقشهٔ گشتی‌های پیاده را نوشتم؛ لینکش را در اولین فرصت می‌گذارم." },
    { id: "p10", uid: "u1",  ts: 1240, likes: 1043, art: 1105, tags: ["عکاسی", "نئون"], text: "پروژهٔ جدید: پرتره‌های خیابانی با نور نئون. سراغ کوچه‌های کم‌نور رفتم و اجازه گرفتم از آدم‌ها؛ قاب‌های ساده اما پرحرف. کدام قاب را برای چاپ انتخاب کنم؟" },
    { id: "p11", uid: "u8",  ts: 1500, likes: 547,  art: 0,    tags: ["پادکست", "فناوری"], text: "قسمت ۴۲ پادکست «شب‌های کدنویسی»: دربارهٔ وب‌سایت‌هایی که بدون اینترنت هم کار می‌کنند حرف زدیم؛ از فناوری PWA تا ذخیرهٔ محلی داده‌ها. شنیدنش را از دست ندهید." },
    { id: "p12", uid: "u12", ts: 1900, likes: 312,  art: 1330, tags: ["گجت", "نقد"], text: "یک هفته است با هدفون بی‌سیمِ نویزکنسلینگ تازه زندگی می‌کنم؛ در مترو معجزه می‌کند اما باتری‌اش فقط سه روز دوام می‌آورد. نقد کامل و بدون تعارف را در پست بعدی می‌نویسم." }
  ];

  /* ---------- دیدگاه‌های نمونه ---------- */
  const comments = {
    p1: [
      { uid: "u8",  ts: 38,  text: "فقط قسمت ششم برای من بهترین بود؛ آن صحنهٔ گفتگو توی ماشین تکانم داد." },
      { uid: "u12", ts: 30,  text: "بعد از نقد تو شروعش کردم و هنوز نخوابیده‌ام. مرسی!" },
      { uid: "u1",  ts: 20,  text: "فیلم‌برداری‌اش هم واقعاً درخشان بود؛ هر قاب قابل عکاسی." }
    ],
    p2: [
      { uid: "u6",  ts: 110, text: "رکوردت را می‌شکنم امشب، فقط صبر کن 😄" },
      { uid: "u10", ts: 92,  text: "یادم رفت پریشب لایو بیام؛ امشب قطعاً هستم." }
    ],
    p3: [
      { uid: "u11", ts: 200, text: "دیشب درست کردم؛ فقط کمی فلفلش بیشتر شد 😅 باز هم عالی بود." },
      { uid: "u7",  ts: 180, text: "نسخهٔ بدون سس هم می‌شود؟" }
    ],
    p4: [
      { uid: "u3",  ts: 280, text: "قطعهٔ بدون‌میکس قبلی‌ات هنوز توی گوشی من است." },
      { uid: "u2",  ts: 250, text: "لایو را از اتاق بازی می‌شنوم، هم‌زمان!" },
      { uid: "u9",  ts: 240, text: "جلد ترانه هم که خودت کشیدی؟ چشم‌نواز است." }
    ],
    p5: [
      { uid: "u2",  ts: 380, text: "دو مرحلهٔ اول را رفتم؛ صداگذاری‌اش خیلی خوبه." },
      { uid: "u8",  ts: 350, text: "برای قسمت بعدی پادکست حتماً دعوتت می‌کنم." }
    ],
    p7: [
      { uid: "u3",  ts: 600, text: "آبیِ سرد با آن نارنجی کوچک توی قاب، ترکیبش حرفه‌ای است." },
      { uid: "u1",  ts: 560, text: "شب‌های کدنویسی با جلد تو قشنگ‌تر شد!" }
    ],
    p9: [
      { uid: "u4",  ts: 900, text: "قسمت بادگیرها را دوست داشتم؛ عکس‌ها هم عالی." }
    ],
    p10: [
      { uid: "u9",  ts: 1200, text: "قاب دوم برای چاپ؛ نور روی صورتش بی‌نظیره." },
      { uid: "u3",  ts: 1150, text: "چه پروژهٔ جالبی؛ منتظر نمایشگاهش هستم." }
    ],
    p12: [
      { uid: "u6",  ts: 1800, text: "من هم همین را گرفتم؛ میکروفونش برای جلسه‌های آنلاین خوبه." }
    ]
  };

  /* ---------- دسته‌های بخش کشف ---------- */
  const cats = [
    { id: "all",    label: "همه" },
    { id: "game",   label: "بازی",      icon: "gamepad" },
    { id: "video",  label: "ویدیو",     icon: "video" },
    { id: "quiz",   label: "کوییز",     icon: "quiz" },
    { id: "live",   label: "اتاق زنده", icon: "mic" },
    { id: "music",  label: "موسیقی",    icon: "music" },
    { id: "podcast",label: "پادکست",    icon: "podcast" }
  ];

  /* ---------- محتواهای سرگرمی ---------- */
  const explore = [
    { id: "e1",  type: "game",   uid: "u2",  seed: 201, title: "تاپ‌تاپ — چالش سرعت",        meta: "۲۰ ثانیه · رکورد: ۳۷",            gkey: "tap" },
    { id: "e2",  type: "video",  uid: "u4",  seed: 215, title: "آشپزی ۱۰ دقیقه‌ای: ماکارونی تند", meta: "۱۰:۲۴ · ۲٫۱ هزار بازدید",   dur: 34 },
    { id: "e3",  type: "quiz",   uid: "u8",  seed: 229, title: "کوییز دانش عمومی ایران",      meta: "۴ پرسش · سطح متوسط",             qid: "q1" },
    { id: "e4",  type: "live",   uid: "u2",  seed: 243, title: "لایو گیمینگ با امیر",         meta: "۱٫۲ هزار تماشاگر",               room: "لایو گیمینگ با امیر" },
    { id: "e5",  type: "music",  uid: "u5",  seed: 257, title: "باران شهری — مینا احمدی",     meta: "۳:۴۵ · تازه منتشر شده",          dur: 28 },
    { id: "e6",  type: "video",  uid: "u6",  seed: 271, title: "پشت‌صحنهٔ «شهر سایه‌ها»",      meta: "۰۸:۰۲ · ۹۴۰ بازدید",             dur: 30 },
    { id: "e7",  type: "game",   uid: "u6",  seed: 285, title: "حافظهٔ رنگ‌ها",               meta: "۲۵ ثانیه · آرام‌تر اما حرفه‌ای",  gkey: "calm" },
    { id: "e8",  type: "podcast",uid: "u8",  seed: 299, title: "شب‌های کدنویسی — قسمت ۴۲",    meta: "۵۲:۱۱ · موضوع: وب آفلاین",       dur: 40 },
    { id: "e9",  type: "live",   uid: "u5",  seed: 313, title: "اتاق زندهٔ کنسرت مینا",       meta: "۸۶۰ تماشاگر",                    room: "کنسرت کوچک مینا" },
    { id: "e10", type: "video",  uid: "u1",  seed: 327, title: "۵ ترفند عکاسی موبایل",        meta: "۰۶:۱۷ · ۳٫۴ هزار بازدید",        dur: 26 },
    { id: "e11", type: "quiz",   uid: "u12", seed: 341, title: "کوییز سینما و سریال",         meta: "۴ پرسش · برای فیلم‌دوست‌ها",      qid: "q2" },
    { id: "e12", type: "game",   uid: "u2",  seed: 355, title: "چالش واکنش",                  meta: "۱۵ ثانیه · فقط برای ماهرها",     gkey: "fast" },
    { id: "e13", type: "video",  uid: "u10", seed: 369, title: "خلاصهٔ بازی امشب",            meta: "۰۴:۵۹ · ۵٫۸ هزار بازدید",        dur: 22 },
    { id: "e14", type: "live",   uid: "u8",  seed: 383, title: "پرسش‌وپاسخ شب‌تاب",            meta: "۴۱۰ تماشاگر",                    room: "پرسش‌وپاسخ تیم شب‌تاب" },
    { id: "e15", type: "music",  uid: "u9",  seed: 397, title: "بی‌سام (سمفونی کوچه)",        meta: "۲:۵۸ · موسیقی تمرینی",           dur: 25 },
    { id: "e16", type: "quiz",   uid: "u8",  seed: 411, title: "کوییز فناوری و وب",           meta: "۴ پرسش · برای کنجکاوها",         qid: "q3" }
  ];

  /* ---------- کوییز‌های قابل بازی ---------- */
  const quizzes = {
    q1: {
      title: "کوییز دانش عمومی ایران",
      items: [
        { q: "بلندترین قلهٔ ایران کدام است؟", opts: ["سابلان", "دماوند", "زردکوه"], a: 1, why: "قلهٔ دماوند با ۵۶۱۰ متر ارتفاع، بلندترین قلهٔ ایران و خاورمیانه است." },
        { q: "کدام دریا در شمال ایران قرار دارد؟", opts: ["خزر", "عمان", "مرمره"], a: 0, why: "دریای خزر در شمال ایران است؛ در جنوب، خلیج‌فارس و دریای عمان قرار دارند." },
        { q: "کدام استان پرجمعیت‌ترین استان ایران است؟", opts: ["اصفهان", "فارس", "تهران"], a: 2, why: "استان تهران پرجمعیت‌ترین استان ایران است." },
        { q: "پادشاهی که تخت جمشید را تکمیل کرد چه نام داشت؟", opts: ["داریوش بزرگ", "اردشیر یکم", "خشایارشا"], a: 2, why: "تخت جمشید را داریوش آغاز کرد و خشایارشا آن را تکمیل کرد." }
      ]
    },
    q2: {
      title: "کوییز سینما و سریال",
      items: [
        { q: "کارگردان فیلم «جدایی نادر از سیمین» کیست؟", opts: ["داریوش مهرجویی", "اصغر فرهادی", "مسعود کیمیایی"], a: 1, why: "این فیلم ساختهٔ اصغر فرهادی است و اسکار بهترین فیلم غیرانگلیسی‌زبان را گرفت." },
        { q: "کدام فیلم ایرانی برندهٔ اسکار شد؟", opts: ["قهرمان", "شهرزاد", "فروشنده"], a: 2, why: "«فروشنده» در سال ۲۰۱۷ اسکار بهترین فیلم بین‌الملل را دریافت کرد." },
        { q: "کدام‌یک از این آثار یک سریال است؟", opts: ["شهرزاد", "جدایی نادر از سیمین", "فروشنده"], a: 0, why: "«شهرزاد» یک سریال تاریخی است؛ دو مورد دیگر فیلم سینمایی‌اند." },
        { q: "خوانندهٔ ترانهٔ «باران شهری» در شب‌تاب کیست؟", opts: ["نگار کریمی", "مینا احمدی", "آوا شریفی"], a: 1, why: "در شبکهٔ نمایشی شب‌تاب، «باران شهری» ترانهٔ تازهٔ مینا احمدی است." }
      ]
    },
    q3: {
      title: "کوییز فناوری و وب",
      items: [
        { q: "PWA مخفف کدام عبارت است؟", opts: ["Public Web App", "Progressive Web App", "Private Web Address"], a: 1, why: "PWA یعنی Progressive Web App؛ وب‌اپلیکیشنی که مانند اپ نصب و آفلاین کار می‌کند." },
        { q: "در PWA، کدام فایل ذخیرهٔ آفلاین را مدیریت می‌کند؟", opts: ["service-worker.js", "index.html", "styles.css"], a: 0, why: "Service Worker کش‌کردن و سروِ آفلاین فایل‌ها را بر عهده دارد." },
        { q: "کدام زبان درون مرورگر اجرا می‌شود؟", opts: ["C++", "JavaScript", "SQL"], a: 1, why: "جاوااسکریپت زبان اصلی مرورگرهاست؛ C++ و SQL سمت سرور یا پایگاه‌داده‌اند." },
        { q: "کدام‌یک «localStorage» را توصیف می‌کند؟", opts: ["ذخیرهٔ محلی در مرورگر", "سرویس ابری", "قلم وب"], a: 0, why: "localStorage یک حافظهٔ کوچک داخل مرورگر است که در همین دمو هم استفاده شده است." }
      ]
    }
  };

  /* ---------- گفتگوها ---------- */
  const chats = [
    {
      id: "c1", uid: "u2", unread: 2, msgs: [
        { from: "them", ts: 240, text: "سلام! پریشب لایو گیمینگ یادت نرفت که؟" },
        { from: "me",   ts: 235, text: "نه این‌بار جا نمیزنم، ساعت ۹ هستم ⏰" },
        { from: "them", ts: 120, text: "رکورد من در «تاپ‌تاپ» شد ۳۷! می‌تونی بشکنی؟" },
        { from: "them", ts: 15,  text: "امشب چالش داریم؛ جایزه‌ش هم یه دعوت‌نامهٔ استریم 😄" }
      ]
    },
    {
      id: "c2", uid: "u5", unread: 1, msgs: [
        { from: "them", ts: 400, text: "ترانهٔ جدید رو شنیدی؟ هنوز میکس نهایی‌اش رو نذاشتم." },
        { from: "me",   ts: 390, text: "دیشب شنیدم، قطعهٔ وسطش فوق‌العاده بود!" },
        { from: "them", ts: 25,  text: "مرسی 🙏 امشب ساعت ۱۱ تو اتاق زندهٔ رسمی چند تا بدون‌میکس می‌خونم." }
      ]
    },
    {
      id: "c3", uid: "u3", unread: 0, msgs: [
        { from: "me",   ts: 900, text: "نقد «دلتنگی» رو خوندم، عالی بود. سراغ فصل دوم برم؟" },
        { from: "them", ts: 880, text: "حتماً؛ ولی اول فصل اول رو تموم کن، گره‌هاش همه به هم وصلن." },
        { from: "them", ts: 870, text: "قسمت ششم رو حتماً با دقت ببین 👀" }
      ]
    },
    {
      id: "c4", uid: "u1", unread: 0, msgs: [
        { from: "them", ts: 1400, text: "برای پروژهٔ نئون، مدل می‌شی؟ فقط یک ساعت عکس می‌گیریم." },
        { from: "me",   ts: 1380, text: "می‌شم! جمعه ساعت ۶ خونه؟" },
        { from: "them", ts: 1370, text: "قشنگه؛ جاش رو برات می‌فرستم." }
      ]
    },
    {
      id: "c5", uid: "u8", unread: 0, msgs: [
        { from: "them", ts: 2000, text: "سلام؛ برای قسمت بعدی پادکست می‌خوام دربارهٔ وب آفلاین حرف بزنیم. مهمانت هستم؟" },
        { from: "me",   ts: 1980, text: "وای چه جالب، حتماً! کی؟" },
        { from: "them", ts: 1970, text: "هفتهٔ بعد ظهرا ساعت ۱۲ هماهنگ می‌کنیم." }
      ]
    },
    {
      id: "c6", uid: "u11", unread: 0, msgs: [
        { from: "them", ts: 1100, text: "سفرنامهٔ کاشان رو دیدی؟ عکس بادگیرها رو دیر شب گرفتم." },
        { from: "me",   ts: 1090, text: "دیدم، اون قاب آبی‌رنگ عالیه! نقشهٔ گشتی رو هم گذاشتی؟" },
        { from: "them", ts: 1080, text: "گذاشتم؛ مسیر پیاده‌روی رو خط کشیدم که گم نشی 😊" }
      ]
    }
  ];

  /* ---------- اعلان‌ها ---------- */
  const notifs = [
    { id: "n1", type: "like",    ts: 12,   read: false, text: "رضا قاسمی پست شما را پسندید." },
    { id: "n2", type: "comment", ts: 40,   read: false, text: "نگار کریمی روی پست شما نظر گذاشت: «عالی بود!»" },
    { id: "n3", type: "follow",  ts: 95,   read: false, text: "پارسا نوری شما را دنبال کرد." },
    { id: "n4", type: "live",    ts: 130,  read: false, text: "لایو گیمینگ امیر رضایی امشب ساعت ۹ شروع می‌شود." },
    { id: "n5", type: "follow",  ts: 260,  read: true,  text: "آوا شریفی شما را دنبال کرد." },
    { id: "n6", type: "system",  ts: 400,  read: true,  text: "به شب‌تاب خوش آمدید! این نسخهٔ نمایشی است؛ همهٔ داده‌ها ساختگی‌اند." },
    { id: "n7", type: "comment", ts: 640,  read: true,  text: "سامان تهرانی در پادکست از شما نام برد." },
    { id: "n8", type: "like",    ts: 900,  read: true,  text: "درسا عزیزی پست شما را پسندید." }
  ];

  /* ---------- پیشنهادها، برچسب‌های پرطرفدار و پاسخ‌های ساختگی ---------- */
  const trending = ["چالش تاپ‌تاپ", "سریال دلتنگی", "آشپزی سریع", "شهر سایه‌ها", "باران شهری", "عکاسی نئون", "لایو شبانه"];

  const replies = [
    "آره حتماً! هر وقت باشه 👌",
    "دمت گرم، خیلی لطف داری 🙌",
    "الان یه کم سرم شلوغه، نیم ساعت دیگه جواب می‌دم.",
    "چه خوب! خوشحالش می‌شم 😊",
    "منم دقیقاً همین فکر رو می‌کردم!",
    "فردا هماهنگ می‌کنیم، باشه؟",
    "😂😂 این یکی شوخی بود دیگه!",
    "راست می‌گی، حتماً.",
    "مرسی که خبر دادی 🙏",
    "قشنگه؛ پس قرار شد!"
  ];

  const liveMsgs = [
    "سلام از تبریز 🙌",
    "کیفیت تصویر عالیه!",
    "این قسمت رو خیلی دوست داشتم",
    "ادامه بده، تعطیل نشو!",
    "از شیراز سلام به همه",
    "صدات خیلی گرمه",
    "اولین باره اومدم؛ خوش اومد به من 😄",
    "می‌تونم یه سوال بپرسم؟",
    "چه شب خوبی امشب",
    "من با اینترنت آفلاین اینجا هستم 😎",
    "قراره فردا هم باشه؟",
    "🔥🔥🔥"
  ];

  const liveNames = ["کاربرِ شب", "آرش", "سپیده", "میلاد", "پوپک", "بهنام", "لاله", "کاوه"];

  /* ---------- اسلایدهای آشنایی ---------- */
  const slides = [
    { title: "به شب‌تاب خوش آمدید", text: "شبکهٔ اجتماعی و سرگرمی فارسی‌زبان؛ دوست‌ها، گفتگوها و سرگرمی — همه در یک اپلیکیشن." },
    { title: "بازی، لایو و کوییز", text: "در چالش‌های بازی امتیاز بگیر، اتاق‌های زنده را تماشا کن و در کوییزها دانش‌ات را بسنج." },
    { title: "همه‌جا آفلاین", text: "این نسخهٔ نمایشی بدون اینترنت هم کامل کار می‌کند؛ نصبش کن و همین‌طور دم‌کشیده سرگرم شو." }
  ];

  /* ---------- چندزبانه (فارسی / انگلیسی) ---------- */
  const i18n = {
    fa: {
      brand: "شب‌تاب", tagline: "شبکهٔ اجتماعی و سرگرمی",
      demo_badge: "نسخهٔ نمایشی",
      nav_home: "خانه", nav_explore: "کشف", nav_chat: "گفتگو", nav_notifs: "اعلان‌ها", nav_profile: "من", nav_settings: "تنظیمات",
      title_feed: "خانه", title_explore: "کشف سرگرمی", title_chat: "گفتگوها", title_notifs: "اعلان‌ها", title_profile: "پروفایل", title_settings: "تنظیمات", title_login: "شب‌تاب",
      act_new_post: "پست جدید", act_publish: "انتشار", act_cancel: "انصراف", act_save: "ذخیره", act_close: "بستن", act_send: "ارسال",
      act_share: "اشتراک", act_follow: "دنبال‌کردن", act_unfollow: "دنبال می‌کنید", act_message: "پیام", act_edit_profile: "ویرایش پروفایل",
      act_share_profile: "اشتراک پروفایل", act_install: "نصب اپلیکیشن", act_clear_cache: "پاک‌سازی کش آفلاین", act_reset: "بازنشانی داده‌های دمو",
      act_mark_all: "خواندن همه", act_clear_all: "پاک‌کردن همه", act_start: "شروع", act_next: "بعدی", act_finish: "دیدن نتیجه",
      act_restart: "دوباره", act_replay: "پخش دوباره", act_skip: "رد‌کردن", act_login: "ورود به شب‌تاب", act_guest: "ورود مهمان",
      ph_search: "جست‌وجو در کشف...", ph_comment: "نظرت را بنویس...", ph_message: "پیام...", ph_name: "نام شما (مثلاً: آریا)", ph_bio: "یک جملهٔ کوتاه دربارهٔ خودت", ph_compose: "چه خبر؟ با بقیه به اشتراک بگذار...",
      lbl_theme: "زمینهٔ رنگی", lbl_light: "روشن", lbl_dark: "تیره", lbl_auto: "خودکار",
      lbl_language: "زبان رابط", lbl_app: "اپلیکیشن", lbl_data: "داده و حافظه", lbl_about: "دربارهٔ شب‌تاب",
      lbl_posts: "پست‌ها", lbl_saves: "ذخیره‌شده‌ها", lbl_followers: "دنبال‌کننده", lbl_following: "دنبال‌شده",
      lbl_suggested: "افراد پیشنهادی", lbl_trending: "پرطرفدارها", lbl_best: "رکورد شما", lbl_score: "امتیاز", lbl_time: "زمان",
      lbl_viewers: "تماشاگر", lbl_online: "آنلاین", lbl_typing: "در حال نوشتن...", lbl_correct: "درست است!", lbl_wrong: "نادرست",
      lbl_your_score: "امتیاز شما", lbl_comments: "دیدگاه‌ها", lbl_question: "پرسش", lbl_of: "از", install_hint_status: "آمادهٔ نصب! روی دکمه بزنید.",
      empty_saves_t: "هنوز چیزی ذخیره نکرده‌اید", empty_saves_d: "پست‌هایی که ذخیره می‌کنید، این‌جا برای بازخوانی جمع می‌شوند.",
      empty_search_t: "نتیجه‌ای پیدا نشد", empty_search_d: "عبارت دیگری را امتحان کن یا دسته‌ها را مرور کن.",
      empty_notifs_t: "اعلانی ندارید", empty_notifs_d: "وقتی کسی با شما تعامل کند، خبرش را همین‌جا می‌بینید.",
      empty_posts_t: "پستی نیست", empty_posts_d: "این کاربر هنوز پستی منتشر نکرده است.",
      demo_note: "این یک نسخهٔ نمایشی آفلاین است؛ همهٔ کاربران و محتواها ساختگی‌اند.",
      install_hint: "در این مرورگر دکمهٔ نصب فعال نیست. اگر از کروم استفاده می‌کنید، از منوی مرورگر گزینهٔ «نصب برنامه» را بزنید. برای فعال‌شدن کامل، ابتدا پروژه را با سرور محلی باز کنید.",
      file_note: "شما فایل را مستقیم باز کرده‌اید (file://). برای نصب و حالت آفلاین کامل، آن را با یک سرور محلی اجرا کنید.",
      confirm_reset_t: "بازنشانی داده‌های دمو؟", confirm_reset_d: "همهٔ پسندها، گفتگوها و تنظیمات ذخیره‌شده پاک می‌شوند و برنامه از نو شروع می‌شود.",
      confirm_ok: "بله، بازنشانی کن",
      toast_liked: "پست را پسندیدید", toast_unliked: "پسندیدن لغو شد", toast_saved: "در ذخیره‌شده‌ها ثبت شد", toast_unsaved: "از ذخیره‌شده‌ها حذف شد",
      toast_followed: "کاربر دنبال شد", toast_unfollowed: "دنبال‌کردن لغو شد", toast_copied: "لینک کپی شد", toast_shared: "اشتراک‌گذاری (دمو) انجام شد",
      toast_published: "پست شما منتشر شد", toast_profile_saved: "پروفایل به‌روزرسانی شد", toast_welcome: "خوش آمدید",
      toast_cache: "کش آفلاین پاک شد", toast_reset: "داده‌ها بازنشانی شد", toast_marked: "همهٔ اعلان‌ها خوانده شد", toast_cleared: "اعلان‌ها پاک شد",
      toast_installed: "اپلیکیشن نصب شد!", toast_reply: "پیام فرستاده شد", toast_reaction: "واکنش شما فرستاده شد",
      toast_record: "رکورد تازه ثبت شد!", quiz_done: "کوییز تمام شد؛ آفرین!", quiz_again: "می‌خواهی دوباره امتحان کنی؟",
      game_over: "وقت تمام!", player_end: "پخش به پایان رسید (نسخهٔ نمایشی)"
    },
    en: {
      brand: "Shabtab", tagline: "Persian social & entertainment",
      demo_badge: "Demo",
      nav_home: "Home", nav_explore: "Explore", nav_chat: "Chats", nav_notifs: "Alerts", nav_profile: "Me", nav_settings: "Settings",
      title_feed: "Home", title_explore: "Explore", title_chat: "Chats", title_notifs: "Notifications", title_profile: "Profile", title_settings: "Settings", title_login: "Shabtab",
      act_new_post: "New post", act_publish: "Publish", act_cancel: "Cancel", act_save: "Save", act_close: "Close", act_send: "Send",
      act_share: "Share", act_follow: "Follow", act_unfollow: "Following", act_message: "Message", act_edit_profile: "Edit profile",
      act_share_profile: "Share profile", act_install: "Install app", act_clear_cache: "Clear offline cache", act_reset: "Reset demo data",
      act_mark_all: "Mark all read", act_clear_all: "Clear all", act_start: "Start", act_next: "Next", act_finish: "See result",
      act_restart: "Retry", act_replay: "Replay", act_skip: "Skip", act_login: "Enter Shabtab", act_guest: "Continue as guest",
      ph_search: "Search entertainment...", ph_comment: "Write a comment...", ph_message: "Message...", ph_name: "Your name (e.g. Aria)", ph_bio: "One short line about you", ph_compose: "What's happening? Share it...",
      lbl_theme: "Theme", lbl_light: "Light", lbl_dark: "Dark", lbl_auto: "Auto",
      lbl_language: "Interface language", lbl_app: "App", lbl_data: "Data & storage", lbl_about: "About Shabtab",
      lbl_posts: "Posts", lbl_saves: "Saved", lbl_followers: "Followers", lbl_following: "Following",
      lbl_suggested: "Suggested people", lbl_trending: "Trending", lbl_best: "Your best", lbl_score: "Score", lbl_time: "Time",
      lbl_viewers: "watching", lbl_online: "Online", lbl_typing: "typing...", lbl_correct: "Correct!", lbl_wrong: "Wrong",
      lbl_your_score: "Your score", lbl_comments: "Comments", lbl_question: "Question", lbl_of: "of", install_hint_status: "Ready to install! Click the button.",
      empty_saves_t: "Nothing saved yet", empty_saves_d: "Posts you bookmark will be collected here for later.",
      empty_search_t: "No results found", empty_search_d: "Try another phrase or browse the categories.",
      empty_notifs_t: "No notifications", empty_notifs_d: "Interactions with you will show up here.",
      empty_posts_t: "No posts yet", empty_posts_d: "This user hasn't posted anything yet.",
      demo_note: "This is an offline demo; all users and content are fictional.",
      install_hint: "The install button isn't available in this browser. In Chrome, use the browser menu → “Install app”. To enable it fully, first serve the project over a local server.",
      file_note: "You opened the file directly (file://). Run it through a local server to enable install & full offline mode.",
      confirm_reset_t: "Reset demo data?", confirm_reset_d: "All likes, chats and saved settings will be wiped and the app restarts fresh.",
      confirm_ok: "Yes, reset",
      toast_liked: "Post liked", toast_unliked: "Like removed", toast_saved: "Saved to bookmarks", toast_unsaved: "Removed from bookmarks",
      toast_followed: "User followed", toast_unfollowed: "Unfollowed", toast_copied: "Link copied", toast_shared: "Shared (demo)",
      toast_published: "Your post was published", toast_profile_saved: "Profile updated", toast_welcome: "Welcome",
      toast_cache: "Offline cache cleared", toast_reset: "Data reset", toast_marked: "All notifications read", toast_cleared: "Notifications cleared",
      toast_installed: "App installed!", toast_reply: "Message sent", toast_reaction: "Reaction sent",
      toast_record: "New record set!", quiz_done: "Quiz finished; well done!", quiz_again: "Want to try again?",
      game_over: "Time's up!", player_end: "Playback finished (demo)"
    }
  };

  /* ---------- پست‌های آغازین کاربر تازه‌وارد ---------- */
  const starterMePosts = [
    { id: "me1", uid: "me", ts: 60, likes: 21, art: 1555, tags: ["سلام"], text: "سلام شب‌تاب! تازه عضو شدم؛ ظاهراً این‌جا همه‌چیز آفلاین کار می‌کند که خیلی جالب است. منتظر دوست‌های تازه‌ام." },
    { id: "me2", uid: "me", ts: 350, likes: 8, art: 0, tags: ["معرفی"], text: "از «تاپ‌تاپ» امتحان گرفتم؛ توصیه می‌کنم. فعلاً رکوردم ۱۲ است و می‌دانم بیشتر می‌شود." }
  ];

  const gameNames = {
    tap:  { dur: 20, spawn: 640, r: 30 },
    calm: { dur: 25, spawn: 900, r: 36 },
    fast: { dur: 15, spawn: 470, r: 24 }
  };

  return { users, posts, comments, cats, explore, quizzes, chats, notifs, trending, replies, liveMsgs, liveNames, slides, i18n, starterMePosts, gameNames };
})();
