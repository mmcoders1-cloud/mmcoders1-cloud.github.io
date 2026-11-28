/* ==========================================================================
   Royal AutoLand — Demo data
   Prices, ratings and people are illustrative demo content.
   ========================================================================== */
(function () {
  "use strict";

  const cars = [
    {
      id: "mercedes-s500",
      title: "مرسدس بنز S 500 4MATIC",
      brand: "مرسدس بنز",
      brandEn: "Mercedes-Benz",
      model: "S-Class",
      year: 2023,
      km: 12400,
      price: 19500000000,
      change: 2.4,
      body: "سدان",
      fuel: "بنزینی",
      gear: "اتوماتیک",
      engine: "۶ سیلندر خطی توربوشارژ",
      power: 435,
      accel: 4.9,
      drive: "چهار چرخ محرک",
      color: "مشکی اوبسیدین",
      city: "تهران",
      art: "art--steel",
      badges: ["تک‌مالک", "بدون رنگ"],
      desc: "پرچم‌دار سدان‌های مرسدس بنز با موتور شش‌سیلندر خطی توربوشارژ، تعلیق بادی E-Active و کابین اجرایی با صندلی‌های ماساژور. این خودرو با سرویس کامل نمایندگی و سابقه شفاف ارائه می‌شود.",
      features: ["سرویس کامل نمایندگی", "تعلیق بادی", "سیستم صوتی Burmester", "صندلی ماساژور", "دوربین ۳۶۰", "گارانتی اصالت"]
    },
    {
      id: "bmw-m4",
      title: "بی‌ام‌و M4 کامپتیشن",
      brand: "بی‌ام‌و",
      brandEn: "BMW",
      model: "M4 Competition",
      year: 2023,
      km: 8900,
      price: 9850000000,
      change: -1.2,
      body: "کوپه",
      fuel: "بنزینی",
      gear: "اتوماتیک",
      engine: "۶ سیلندر خطی M TwinPower",
      power: 510,
      accel: 3.9,
      drive: "دیفرانسیل عقب",
      color: "سبز ایزل",
      city: "تهران",
      art: "art--emerald",
      badges: ["کم‌کارکرد"],
      desc: "کوپه پرفورمنس بی‌ام‌و با پیشرانه ۵۱۰ اسب بخاری، دیفرانسیل فعال M و صندلی‌های مسابقه‌ای کربنی. مناسب برای کسانی که هیجان رانندگی را با آپشن‌های لوکس می‌خواهند.",
      features: ["دیفرانسیل فعال M", "ترمز سرامیکی", "صندلی کربنی", "هداپ دیسپلی", "حالت رانندگی Sport+"]
    },
    {
      id: "porsche-911",
      title: "پورشه 911 کاررا ۴S",
      brand: "پورشه",
      brandEn: "Porsche",
      model: "911 Carrera 4S",
      year: 2022,
      km: 15600,
      price: 14200000000,
      change: 3.8,
      body: "کوپه",
      fuel: "بنزینی",
      gear: "اتوماتیک PDK",
      engine: "۶ سیلندر تخت ۳٫۰ لیتری",
      power: 450,
      accel: 3.6,
      drive: "چهار چرخ محرک",
      color: "سفید کرم",
      city: "تهران",
      art: "art--sand",
      badges: ["ویژه", "تک‌مالک"],
      desc: "آیکون اسپرت‌های آلمانی با گیربکس هشت‌سرعته PDK، سیستم تعلیق PASM و بسته Sport Chrono. بدنه بدون خط و خش و با سرویس‌های دوره‌ای کامل.",
      features: ["بسته Sport Chrono", "تعلیق PASM", "اگزوز اسپرت", "سان‌روف", "رینگ ۲۰ اینچ"]
    },
    {
      id: "range-rover",
      title: "رنج‌روور اتوبیوگرافی",
      brand: "لندروور",
      brandEn: "Land Rover",
      model: "Range Rover Autobiography",
      year: 2023,
      km: 21000,
      price: 16750000000,
      change: -0.8,
      body: "شاسی‌بلند",
      fuel: "بنزینی",
      gear: "اتوماتیک",
      engine: "۸ سیلندر توربوشارژ",
      power: 530,
      accel: 4.6,
      drive: "چهار چرخ محرک",
      color: "خاکستری شامپاین",
      city: "تهران",
      art: "art--violet",
      badges: ["فول‌آپشن"],
      desc: "لوکس‌ترین شاسی‌بلند بریتانیایی با کابین چرم نیم‌بند، سیستم صوتی Meridian و تعلیق بادی هوشمند. تجربه‌ای بی‌صدا و آرام در هر مسیر.",
      features: ["چرم نیم‌بند", "Meridian Signature", "تعلیق بادی", "پرده برقی", "یخچال وسط"]
    },
    {
      id: "audi-etron-gt",
      title: "آئودی RS e-tron GT",
      brand: "آئودی",
      brandEn: "Audi",
      model: "RS e-tron GT",
      year: 2023,
      km: 7200,
      price: 11400000000,
      change: 1.6,
      body: "سدان",
      fuel: "برقی",
      gear: "اتوماتیک",
      engine: "دو موتور الکتریکی",
      power: 646,
      accel: 3.3,
      drive: "چهار چرخ محرک",
      color: "خاکستری کوانتوم",
      city: "تهران",
      art: "art--steel",
      badges: ["برقی", "کم‌کارکرد"],
      desc: "گرن‌تورر الکتریکی آئودی با ۶۴۶ اسب بخار، شارژ سریع ۲۷۰ کیلووات و کابین ارگونومیک. ترکیبی از آرامش یک سدان لوکس و شتاب یک سوپراسپرت.",
      features: ["شارژ سریع ۲۷۰kW", "چهار چرخ فرمان‌پذیر", "هداپ دیسپلی", "تعلیق تطبیقی", "شارژر خانگی"]
    },
    {
      id: "lexus-lx600",
      title: "لکسوس LX 600",
      brand: "لکسوس",
      brandEn: "Lexus",
      model: "LX 600",
      year: 2022,
      km: 34800,
      price: 13900000000,
      change: -2.1,
      body: "شاسی‌بلند",
      fuel: "بنزینی",
      gear: "اتوماتیک",
      engine: "۶ سیلندر توئین‌توربو",
      power: 415,
      accel: 6.9,
      drive: "چهار چرخ محرک",
      color: "سفید مروارید",
      city: "اصفهان",
      art: "art--ember",
      badges: ["آفرود"],
      desc: "شاسی‌بلند پرچمدار لکسوس با سیستم تعلیق هیدرولیک E-KDSS و کابین چهارنفره VIP. انتخاب کسانی که هم آفرود می‌خواهند هم آرامش.",
      features: ["E-KDSS", "کابین VIP", "سیستم صوتی Mark Levinson", "دوربین آفرود", "سان‌روف"]
    },
    {
      id: "bentley-gt",
      title: "بنتلی کانتیننتال GT",
      brand: "بنتلی",
      brandEn: "Bentley",
      model: "Continental GT",
      year: 2021,
      km: 18700,
      price: 24500000000,
      change: 4.2,
      body: "کوپه",
      fuel: "بنزینی",
      gear: "اتوماتیک",
      engine: "W12 توربوشارژ ۶٫۰ لیتری",
      power: 626,
      accel: 3.7,
      drive: "چهار چرخ محرک",
      color: "آبی مروارید",
      city: "تهران",
      art: "art--violet",
      badges: ["کلکسیونی", "ویژه"],
      desc: "گرن‌تورر دست‌ساز بریتانیایی با چرم و چوب طبیعی، W12 افسانه‌ای و جزئیات سفارشی Mulliner. یک اثر هنری متحرک.",
      features: ["سفارشی‌سازی Mulliner", "چرم دست‌دوز", "W12", "سیستم صوتی Naim", "چرخ‌های ۲۲ اینچ"]
    },
    {
      id: "amg-g63",
      title: "مرسدس AMG G 63",
      brand: "مرسدس بنز",
      brandEn: "Mercedes-AMG",
      model: "G 63",
      year: 2023,
      km: 9800,
      price: 21300000000,
      change: -1.5,
      body: "شاسی‌بلند",
      fuel: "بنزینی",
      gear: "اتوماتیک",
      engine: "۸ سیلندر بای‌توربو",
      power: 585,
      accel: 4.5,
      drive: "چهار چرخ محرک",
      color: "مشکی ماته",
      city: "تهران",
      art: "art--ember",
      badges: ["آیکونیک", "تک‌مالک"],
      desc: "افسانه آفرود با قلب AMG؛ صدای V8، بدنه جعبه‌ای نمادین و کابینی که هیچ چیز کم ندارد. نسخه ۲۰۲۳ با آپشن Night Package.",
      features: ["Night Package", "اگزوز AMG", "قفل دیفرانسیل سه‌گانه", "صندلی ماساژور", "دوربین ۳۶۰"]
    },
    {
      id: "maserati-levante",
      title: "مازراتی لوانته",
      brand: "مازراتی",
      brandEn: "Maserati",
      model: "Levante",
      year: 2022,
      km: 27500,
      price: 8600000000,
      change: 0.9,
      body: "شاسی‌بلند",
      fuel: "بنزینی",
      gear: "اتوماتیک",
      engine: "۶ سیلندر توربوشارژ",
      power: 350,
      accel: 6.0,
      drive: "چهار چرخ محرک",
      color: "خاکستری گرانیتو",
      city: "شیراز",
      art: "art--steel",
      badges: ["ارزش خرید"],
      desc: "شاسی‌بلند اسپرت ایتالیایی با شخصیت صوتی متمایز و کابین چرم طبیعی. گزینه‌ای متفاوت در بازار شاسی‌بلندهای لوکس.",
      features: ["چرم طبیعی", "حالت Sport", "سان‌روف پانوراما", "رینگ ۲۱ اینچ"]
    },
    {
      id: "bmw-x7",
      title: "بی‌ام‌و X7 M60i",
      brand: "بی‌ام‌و",
      brandEn: "BMW",
      model: "X7 M60i",
      year: 2023,
      km: 14200,
      price: 12100000000,
      change: -0.6,
      body: "شاسی‌بلند",
      fuel: "بنزینی",
      gear: "اتوماتیک",
      engine: "۸ سیلندر توربوشارژ",
      power: 530,
      accel: 4.7,
      drive: "چهار چرخ محرک",
      color: "سفید آلپاین",
      city: "تهران",
      art: "art--sand",
      badges: ["خانوادگی", "فول‌آپشن"],
      desc: "بزرگ‌ترین SUV بی‌ام‌و با شش صندلی، تعلیق بادی و بسته آپشن Executive. ترکیب عملکرد و فضای خانوادگی در سطح لوکس.",
      features: ["شش صندلی", "تعلیق بادی", "Sky Lounge", "سیستم صوتی Bowers & Wilkins", "پارک هوشمند"]
    }
  ];

  const products = [
    { id: "p-turbo", name: "توربوشارژر اصلی مرسدس M256", brand: "Mercedes-Benz", cat: "قطعات موتور", icon: "cog", price: 148000000, old: 164000000, rating: 4.9, reviews: 18, stock: 3, tags: ["OEM", "گارانتی ۱۲ ماه"] },
    { id: "p-brake", name: "ست دیسک و لنت سرامیکی برمبو", brand: "Brembo", cat: "سیستم ترمز", icon: "brake", price: 42500000, old: 48000000, rating: 4.8, reviews: 34, stock: 9, tags: ["پرفورمنس", "اصلی"] },
    { id: "p-wheel", name: "رینگ آلیاژی ۲۱ اینچ BBS", brand: "BBS", cat: "چرخ و لاستیک", icon: "wheel", price: 96000000, old: 0, rating: 4.7, reviews: 12, stock: 5, tags: ["فورج", "مشکی ماته"] },
    { id: "p-oil", name: "روغن موتور فول‌سینتتیک Motul 5W-40", brand: "Motul", cat: "روغن و مایعات", icon: "droplet", price: 4850000, old: 5600000, rating: 4.9, reviews: 128, stock: 40, tags: ["۵ لیتری", "استر"] },
    { id: "p-light", name: "چراغ جلوی LED اصلی بی‌ام‌و سری ۷", brand: "BMW", cat: "برق و الکترونیک", icon: "light", price: 189000000, old: 0, rating: 4.8, reviews: 7, stock: 2, tags: ["OEM", "لیزر"] },
    { id: "p-filter", name: "فیلتر هوای پرفورمنس K&N", brand: "K&N", cat: "قطعات موتور", icon: "filter", price: 6200000, old: 7100000, rating: 4.6, reviews: 92, stock: 24, tags: ["قابل شست‌وشو"] },
    { id: "p-pedal", name: "ست پدال آلومینیومی AMG", brand: "Mercedes-AMG", cat: "اکسسوری", icon: "steering", price: 12400000, old: 0, rating: 4.5, reviews: 21, stock: 11, tags: ["اصلی", "نصب آسان"] },
    { id: "p-cover", name: "کاور بدنه ضدآب پارچه‌ای اختصاصی", brand: "Royal Care", cat: "مراقبت و دیتیلینگ", icon: "shield", price: 3900000, old: 4500000, rating: 4.4, reviews: 56, stock: 30, tags: ["ضدآب", "ضد UV"] },
    { id: "p-ceramic", name: "پکیج سرامیک نانوشیلد ۹H", brand: "Gyeon", cat: "مراقبت و دیتیلینگ", icon: "sparkle", price: 7600000, old: 8900000, rating: 4.8, reviews: 44, stock: 16, tags: ["۹H", "دوستدار محیط زیست"] },
    { id: "p-battery", name: "باتری AGM ۱۰۵ آمپر", brand: "Varta", cat: "برق و الکترونیک", icon: "battery", price: 21800000, old: 0, rating: 4.7, reviews: 63, stock: 12, tags: ["استارت-استاپ", "۲۴ ماه گارانتی"] },
    { id: "p-audio", name: "ست سیستم صوتی Burmester 3D", brand: "Burmester", cat: "برق و الکترونیک", icon: "speaker", price: 88000000, old: 96000000, rating: 4.9, reviews: 9, stock: 2, tags: ["High-End", "۱۶ کانال"] },
    { id: "p-tpms", name: "سنسور فشار باد تایر (بسته ۴ عددی)", brand: "Schrader", cat: "چرخ و لاستیک", icon: "gauge", price: 5400000, old: 0, rating: 4.6, reviews: 41, stock: 22, tags: ["OEM", "برنامه‌ریزی‌شده"] }
  ];

  const courses = [
    {
      id: "c-tuning", title: "مبانی تیونینگ حرفه‌ای خودروهای لوکس", level: "پیشرفته", hours: 12, lessons: 24, price: 4800000, old: 6200000,
      instructor: "آرش نیک‌پور", rating: 4.9, students: 1240, art: "art--ember", icon: "gauge",
      desc: "از نقشه‌خوانی ECU تا تنظیم تعلیق و اگزوز؛ مسیر کامل تبدیل یک خودروی لوکس به نسخه‌ای شخصی‌سازی‌شده و ایمن.",
      syllabus: ["شناخت پیشرانه و محدودیت‌ها", "نقشه‌خوانی و ریمپ ECU", "تنظیم تعلیق و ارتفاع", "سیستم اگزوز و صدا", "تست و اعتبارسنجی"]
    },
    {
      id: "c-care", title: "نگهداری و مراقبت از خودروهای لوکس", level: "مقدماتی", hours: 6, lessons: 14, price: 2400000, old: 0,
      instructor: "نگار سلطانی", rating: 4.8, students: 2860, art: "art--sand", icon: "sparkle",
      desc: "چک‌لیست نگهداری روزانه و فصلی، شناخت مایعات، لاستیک و ترمز؛ راهی برای افزایش عمر و حفظ ارزش خودرو.",
      syllabus: ["چک‌لیست روزانه", "مایعات و فیلترها", "لاستیک و رینگ", "سیستم ترمز", "آماده‌سازی سفر"]
    },
    {
      id: "c-diag", title: "عیب‌یابی تخصصی با دیاگ و OBD", level: "متوسط", hours: 9, lessons: 18, price: 3900000, old: 4500000,
      instructor: "سعید رحیمی", rating: 4.7, students: 970, art: "art--steel", icon: "chip",
      desc: "خواندن کدهای خطا، تفسیر داده‌های زنده و تشخیص ریشه‌ای ایرادهای الکترونیکی بدون تعویض بی‌مورد قطعات.",
      syllabus: ["پروتکل‌های OBD", "خواندن و تفسیر کدها", "داده‌های زنده", "نقشه‌های برق", "پرونده عیب‌یابی"]
    },
    {
      id: "c-detail", title: "دیتیلینگ و پولیش تخصصی", level: "متوسط", hours: 8, lessons: 16, price: 3200000, old: 3800000,
      instructor: "مهدی فراهانی", rating: 4.9, students: 1510, art: "art--violet", icon: "droplet",
      desc: "اصول شست‌وشوی دو سطلی، پولیش مرحله‌ای، پوشش سرامیک و محافظت از رنگ؛ استاندارد کارگاه‌های حرفه‌ای.",
      syllabus: ["شست‌وشوی ایمن", "خاک‌گیری و پولیش", "پوشش سرامیک", "داخل کابین", "کنترل کیفیت"]
    },
    {
      id: "c-drive", title: "رانندگی تدافعی و کنترل خودروی پرقدرت", level: "مقدماتی", hours: 5, lessons: 10, price: 1800000, old: 0,
      instructor: "کاوه امیری", rating: 4.6, students: 3420, art: "art--emerald", icon: "steering",
      desc: "مدیریت شتاب، ترمز اضطراری و کنترل در شرایط لغزان؛ مهارت‌هایی که قدرت خودرو را به ایمنی تبدیل می‌کند.",
      syllabus: ["وضعیت نشستن", "ترمز اضطراری", "کنترل زیرفرمان", "مسیر لغزان", "رانندگی در باران"]
    },
    {
      id: "c-deal", title: "اصول معامله و کارشناسی خودروی لوکس", level: "متوسط", hours: 7, lessons: 15, price: 2900000, old: 3400000,
      instructor: "لیلا مرادی", rating: 4.8, students: 1130, art: "art--sand", icon: "file",
      desc: "از بازرسی بدنه و تطبیق شماره‌ها تا مذاکره و تنظیم قرارداد؛ دانشی که خرید میلیاردی را ایمن می‌کند.",
      syllabus: ["بازرسی بدنه", "تطبیق مدارک", "ارزش‌گذاری بازار", "مذاکره حرفه‌ای", "قرارداد و انتقال"]
    }
  ];

  const providers = [
    { id: "pr-aria", name: "تعمیرگاه تخصصی آریا", specialty: "موتور و گیربکس", city: "تهران", rating: 4.9, jobs: 312, years: 12, response: "۸ دقیقه", verified: true, tags: ["مرسدس", "بی‌ام‌و", "پورشه"], initials: "آ" },
    { id: "pr-luxcar", name: "مرکز دیتیلینگ لوکس‌کار", specialty: "دیتیلینگ و سرامیک", city: "تهران", rating: 4.8, jobs: 540, years: 8, response: "۵ دقیقه", verified: true, tags: ["سرامیک", "پولیش", "نواب"], initials: "ل" },
    { id: "pr-persia", name: "برق و الکترونیک پرشیا", specialty: "برق و دیاگ", city: "تهران", rating: 4.7, jobs: 226, years: 9, response: "۱۲ دقیقه", verified: true, tags: ["دیاگ", "ECU", "چراغ"], initials: "پ" },
    { id: "pr-artcar", name: "صافکاری و رنگ آرت‌کار", specialty: "صافکاری و رنگ", city: "کرج", rating: 4.6, jobs: 184, years: 15, response: "۲۰ دقیقه", verified: false, tags: ["رنگ کوره‌ای", "بدون رنگ"], initials: "ر" },
    { id: "pr-rs", name: "تیونینگ استودیو RS", specialty: "تیونینگ و پرفورمنس", city: "تهران", rating: 4.9, jobs: 97, years: 6, response: "۶ دقیقه", verified: true, tags: ["ریمپ", "اگزوز", "تعلیق"], initials: "R" },
    { id: "pr-karako", name: "بازرسی فنی کاراکو", specialty: "کارشناسی و بازرسی", city: "تهران", rating: 4.8, jobs: 690, years: 10, response: "۴ دقیقه", verified: true, tags: ["بازرسی ۱۲۰ نقطه", "گزارش آنلاین"], initials: "ک" },
    { id: "pr-tire", name: "لاستیک و رینگ سنتر", specialty: "چرخ و لاستیک", city: "تهران", rating: 4.5, jobs: 430, years: 11, response: "۱۵ دقیقه", verified: true, tags: ["رینگ", "بالانس", "TPMS"], initials: "ت" },
    { id: "pr-ceramic", name: "سرامیک و کاور محافظ", specialty: "مراقبت و محافظت", city: "اصفهان", rating: 4.7, jobs: 152, years: 5, response: "۱۰ دقیقه", verified: false, tags: ["کاور PPF", "سرامیک"], initials: "س" }
  ];

  const categories = [
    { id: "repair", name: "تعمیر و نگهداری", icon: "cog", count: 48, desc: "موتور، گیربکس، تعلیق و سرویس دوره‌ای" },
    { id: "paint", name: "صافکاری و رنگ", icon: "shield", count: 26, desc: "ترمیم بدنه، رنگ کوره‌ای و بدون رنگ" },
    { id: "detail", name: "دیتیلینگ و سرامیک", icon: "sparkle", count: 34, desc: "پولیش، سرامیک، PPF و نظافت تخصصی" },
    { id: "electric", name: "برق و الکترونیک", icon: "chip", count: 31, desc: "دیاگ، ECU، سیستم صوتی و روشنایی" },
    { id: "tuning", name: "تیونینگ و پرفورمنس", icon: "gauge", count: 19, desc: "ریمپ، اگزوز، تعلیق و آپشن‌های اسپرت" },
    { id: "inspect", name: "بازرسی و کارشناسی", icon: "file", count: 22, desc: "بازرسی ۱۲۰ نقطه‌ای و گزارش فنی" }
  ];

  const testimonials = [
    { name: "امیرحسین کاظمی", role: "مالک پورشه ۹۱۱", text: "درخواست تعویض لنت را ساعت ۱۰ شب ثبت کردم و ۱۱ دقیقه بعد سه پیشنهاد داشتم. قیمت‌ها شفاف بود و فاکتور رسمی هم صادر شد. تجربه‌ای که انتظارش را از یک پلتفرم لوکس داشتم.", initials: "ا" },
    { name: "سارا ملکی", role: "مالک مرسدس GLC", text: "بخش آکادمی واقعاً کاربردی است. دوره عیب‌یابی را دیدم و حالا می‌دانم نمایندگی چه چیزی را دارد به من می‌فروشد. واترمارک روی ویدیوها هم خیالم را راحت کرد.", initials: "س" },
    { name: "بهراد نیک‌آیین", role: "خریدار بنتلی کانتیننتال", text: "نمودار تغییرات قیمت و کد پیگیری درخواست، دو چیزی بود که در هیچ سایت دیگری ندیدم. کل فرآیند از درخواست تا تحویل، شفاف و قابل پیگیری بود.", initials: "ب" }
  ];

  const faqs = [
    { q: "مناقصه معکوس دقیقاً چطور کار می‌کند؟", a: "شما مشخصات خودرو، نوع خدمت، عکس و موقعیت مکانی را ثبت می‌کنید. سیستم درخواست را برای سرویس‌دهندگان تأییدشده همان تخصص ارسال می‌کند و سه پیشنهاد با کمترین هزینه به‌صورت خودکار مرتب و برای شما پیامک می‌شود. انتخاب نهایی با شماست و هیچ هزینه‌ای بابت دریافت پیشنهاد پرداخت نمی‌کنید." },
    { q: "آیا قیمت‌های فروشگاه شامل گارانتی هستند؟", a: "همه قطعات اورجینال حداقل ۱۲ ماه گارانتی اصالت و سلامت دارند. قطعات پرفورمنس و آپشن‌ها بر اساس شرایط تولیدکننده گارانتی می‌شوند؛ جزئیات روی صفحه هر محصول درج شده است." },
    { q: "دوره‌های آکادمی چگونه محافظت می‌شوند؟", a: "ویدیوها با پلیر اختصاصی و واترمارک اطلاعات کاربر پخش می‌شوند. دانلود مستقیم غیرفعال است و دسترسی هر کاربر به دوره خریداری‌شده در پنل شخصی او ثبت می‌شود." },
    { q: "ثبت درخواست خرید خودرو چه مراحلی دارد؟", a: "خودرو را انتخاب می‌کنید، فرم درخواست را تکمیل می‌کنید و یک کد پیگیری دریافت می‌کنید. کارشناس فروش در اولین فرصت تماس می‌گیرد و وضعیت درخواست شما (در حال بررسی، تماس گرفته شد، مذاکره و...) از طریق پیامک اطلاع‌رسانی می‌شود." },
    { q: "روی موبایل هم نصب می‌شود؟", a: "بله، پلتفرم به‌صورت PWA طراحی شده است. با باز کردن سایت در مرورگر موبایل، گزینه «افزودن به صفحه اصلی» را انتخاب کنید تا آیکون اختصاصی روی دستگاه شما نصب شود." },
    { q: "پشتیبانی چت‌بات تا چه ساعتی فعال است؟", a: "دستیار هوشمند ۲۴ ساعته پاسخ‌گوی سوالات متداول درباره خدمات، محصولات، دوره‌ها و فرآیند ثبت درخواست است. در موارد تخصصی، گفتگو برای کارشناس انسانی ثبت می‌شود." }
  ];

  const brands = ["Mercedes-Benz", "BMW", "Porsche", "Audi", "Land Rover", "Lexus", "Bentley", "Maserati", "Volvo", "Jaguar"];

  window.RAL_DATA = { cars, products, courses, providers, categories, testimonials, faqs, brands };
})();
