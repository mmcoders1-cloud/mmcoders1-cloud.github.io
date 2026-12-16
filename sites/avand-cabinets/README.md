# وب‌سایت کارگاه کابینت آوند

وب‌سایت چندصفحه‌ای کامل برای یک کارگاه کابینت‌سازی، ساخته‌شده با **HTML/CSS/JS خالص** — بدون هیچ فریم‌ورک، بیلد و CDN خارجی. راست‌به‌چپ (`dir="rtl" lang="fa"`)، واکنش‌گرا و آمادهٔ تحویل به کارفرما.

## اجرای سایت

هیچ بیلدی لازم نیست. دو راه:

```bash
# راه پیشنهادی (برای درست کار کردن همهٔ چیزها از جمله query string):
cd avand-cabinets
python3 -m http.server 8000
# سپس http://localhost:8000 را باز کنید
```

یا فایل `index.html` را مستقیم در مرورگر باز کنید (همهٔ صفحات از طریق file:// هم کار می‌کنند).

---

## ۱) سبک بصری انتخابی و دلیلش

سبک انتخابی: **«کارگاهی، گرم و مدرن» (Warm Workshop Modern)** — ترکیب نوستالژی کارگاه نجاری با نظم گریدهای امروزی.

| عنصر | مقدار | چرا |
| --- | --- | --- |
| پس‌زمینهٔ اصلی | `#F7F3EC` (کرم گرم) | رنگ کاغذ و تختهٔ خام؛ حس کارگاه دست‌ساز، نه استارتاپ |
| پس‌زمینهٔ تناوبی | `#EFE8DC` | تفکیک بخش‌ها با نوارهای زمردیِ ملایم به‌جای کارت‌های شیشه‌ای |
| متن | `#1F1B16` (زغالی گرم) | کنتراست بالا با پس‌زمینه؛ خوانایی درست |
| متن فرعی | `#6B6259` | سلسله‌مراتب متن بدون خاکستریِ سرد |
| تأکید | `#B4652A` (برنجی/چوبی) | **فقط** CTA، لینک فعال و برچسب‌ها — تا چشم همیشه به «کارِ بعدی» برسد |
| خطوط | `#D9CFC0` — افقی ۱ پیکسلی | خطوط باریک به‌جای کادرهای سنگین؛ حس چاپ و ستون‌بندی روزنامه‌ای |
| گردی گوشه | ۲px | تقریباً تیز؛ دقیق و نجاری |
| سایه | فقط `6px 6px 0 #1F1B16` روی کارت‌های نمونه‌کار | سایهٔ سختِ افست چاپ؛ هیچ سایهٔ نرم، گرادیان و شیشه‌ای وجود ندارد |

**تایپوگرافی:** تیترها با فونت سریف سنگین و متن با سنس خوانا. فایل‌های فونت **داخل پروژه**اند (`assets/fonts/`) و هیچ درخواستی به Google Fonts یا CDN نمی‌رود:

- تیترها: **Amiri Bold** (سریف، لایسنس OFL) — انتخاب شد چون Morabba فونتی **تجاری** است و نمی‌توان آن را در پروژه قرار داد. در `style.css` بلوک `@font-face` آمادهٔ Morabba به‌صورت کامنت گذاشته شده؛ اگر کارفرما لایسنس Morabba را خرید و فایل `Morabba.woff2` را در `assets/fonts/` گذاشت، با برداشتن کامنت تیترها خودکار به Morabba سوئیچ می‌شوند (استک فونت همیشه `'Morabba','Amiri',serif` است).
- متن: **Vazirmatn** با چهار وزن (Regular/Medium/SemiBold/Bold، لایسنس OFL).
- فایل‌های لایسنس OFL هر دو فونت در همان پوشه هست.

**جزئیات امضادار طراحی:** تیترهای سریف بزرگ با اعداد فارسی درشت (تایم‌لاین فرآیند، نوار اعداد)، چیدمان نامتقارن هیرو (پنل متن + کارت شناور «۱۸ سال تجربه» روی عکس)، خطوط افقی ۱ پیکسلی به‌جای کادر، و سایهٔ سخت فقط روی کارت نمونه‌کار که با hover کمی جابه‌جا می‌شود — حرکتی محدود و مکانیکی، نه پرشی.

---

## ۲) ساختار فایل‌ها

```
avand-cabinets/
├── index.html          صفحهٔ اصلی
├── about.html          دربارهٔ ما
├── services.html       خدمات + جدول مقایسهٔ متریال
├── portfolio.html      گالری ۱۲ نمونه‌کار + فیلتر + لایت‌باکس
├── project.html        قالب جزئیات پروژه (?id=)
├── process.html        تایم‌لاین فرآیند + پرسش‌های متداول
├── contact.html        فرم مشاوره + اطلاعات تماس + نقشهٔ placeholder
├── blog.html           فهرست مقالات
├── article-1.html      مقاله: MDF یا پلی‌وود؟
├── article-2.html      مقاله: پنج اشتباه رایج در سفارش کابینت
├── article-3.html      مقاله: نگهداری از هایگلاس و روکش چوب
├── 404.html            صفحهٔ خطا
├── assets/
│   ├── css/style.css   کل استایل (توکن‌های رنگ بالا در :root)
│   ├── js/main.js      تمام تعامل‌ها
│   ├── js/projects-data.js  دادهٔ ۱۲ نمونه‌کار
│   ├── img/            ۲۵ عکس سایت (جدول پایین)
│   └── fonts/          Vazirmatn + Amiri + متن لایسنس OFL
└── README.md           همین فایل
```

## ۳) تعامل‌های JS (در `assets/js/main.js`)

منوی موبایل (باز/بسته، Esc، کلیک بیرون) · انیمیشن ظهور ملایم با IntersectionObserver (با احترام به prefers-reduced-motion و بدون شکستن سایت در حالت بدون JS) · دکمهٔ بازگشت به بالا · آکاردئون FAQ · فیلتر گالری با شمارندهٔ فارسی · لایت‌باکس (Esc، فلش‌های قبلی/بعدی با منطق راست‌به‌چپ، کلیک روی پس‌زمینه، شمارندهٔ «۳ از ۱۲») · اعتبارسنجی فرم تماس با پیام‌های خطای فارسی و پشتیبانی از ارقام فارسی در شمارهٔ تلفن · رندر صفحهٔ پروژه از `?id=` با حالت «پروژه یافت نشد» و ناوبری قبلی/بعدی. هیچ کتابخانهٔ خارجی استفاده نشده است.

---

## ۴) عکس‌ها — همگی داخل پروژه قرار گرفته‌اند

کد فقط مسیر نسبی محلی را صدا می‌زند؛ هیچ URL خارجی‌ای در کد نیست. **هر ۲۵ عکس جدول زیر همین حالا در `assets/img/` موجود است** (JPG بهینه‌شده، برش‌خورده به نسبت هر اسلات، مجموعاً حدود ۳ مگابایت).

عکس‌ها با جست‌وجوی عکسِ واقعی از وب بر اساس همین عبارت‌های جستجو پیدا شده و از بین چند نامزد، به‌صورت دستی و پس از بازبینی بصری انتخاب شده‌اند تا با توضیح هر اسلات یکی باشند (بدون واترمارک، بدون تصویر تبلیغاتی).

**نکتهٔ مهم برای انتشار نهایی:** این عکس‌ها عکس‌های نمایشی از وب‌اند، نه عکس کارهای واقعی کارفرما. پیش از انتشار، عکس‌های پروژه‌های واقعی کارگاه را با همین نام فایل‌ها جایگزین کنید — جدول زیر و ستون «توضیح عکس» راهنمای محتوای هر فایل است و کد هیچ تغییری نمی‌خواهد.

| # | نام فایل | صفحه‌ای که استفاده شده | توضیح عکس | عبارت جستجوی پیشنهادی (Unsplash/Pexels) |
| --- | --- | --- | --- | --- |
| 1 | `hero-kitchen.jpg` | index | عکس هیرو تمام‌عرض: آشپزخانهٔ مدرن روشن با کابینت‌های چوبی/روشن | `modern kitchen cabinets wood natural light` |
| 2 | `kitchen-01.jpg` | index، portfolio، project | آشپزخانهٔ سفید مات با دستگیرهٔ مخفی و صفحهٔ کورین | `white matte kitchen cabinets modern` |
| 3 | `kitchen-02.jpg` | portfolio، project | آشپزخانهٔ هایگلاس مشکی با جزیرهٔ مرکزی | `black glossy kitchen island` |
| 4 | `kitchen-03.jpg` | portfolio، project | آشپزخانهٔ کلاسیک با روکش چوب بلوط | `oak wood kitchen classic interior` |
| 5 | `wardrobe-01.jpg` | index، portfolio، project | کمد دیواری سفید با درب آینه‌دار تا سقف | `white wardrobe mirror bedroom built in` |
| 6 | `wardrobe-02.jpg` | portfolio، project | کمد با درب کشویی آینه و چوب | `sliding door wardrobe mirror` |
| 7 | `wardrobe-03.jpg` | portfolio، project | اتاق لباس واک‌این با قفسه و کشو | `walk in closet shelving` |
| 8 | `office-01.jpg` | index، portfolio، project | کانتر پذیرش اداری با چوب و صفحهٔ تیره | `office reception desk wood design` |
| 9 | `office-02.jpg` | portfolio، project | ایستگاه‌های کار و فایلینگ اداری | `office workstation desk cabinets` |
| 10 | `office-03.jpg` | portfolio، project | بوفه و ویترین اتاق جلسات با نور مخفی | `office meeting room shelving cabinet` |
| 11 | `corian-01.jpg` | portfolio، project | صفحهٔ کورین سفید با سینک یکپارچهٔ بدون درز | `solid surface countertop integrated sink` |
| 12 | `corian-02.jpg` | portfolio، project | کانتر بار/کافه با صفحهٔ یکپارچه | `cafe counter bar interior minimal` |
| 13 | `corian-03.jpg` | portfolio، project | دیوار و روشویی کورین در حمام | `solid surface bathroom vanity` |
| 14 | `workshop.jpg` | about | فضای داخل کارگاه نجاری با میز کار و ابزار | `carpentry workshop interior tools` |
| 15 | `workshop-visit.jpg` | process | اندازه‌گیری دیوار با متر لیزری در محل پروژه | `laser measure tape renovation interior` |
| 16 | `team-1.jpg` | about | پرترهٔ استادکار مرد در کارگاه (عمودی ۴:۵) | `carpenter portrait workshop` |
| 17 | `team-2.jpg` | about | پرترهٔ طراح زن جلوی رایانهٔ طراحی (عمودی ۴:۵) | `female interior designer portrait` |
| 18 | `team-3.jpg` | about | پرترهٔ تکنسین نصب با ابزار (عمودی ۴:۵) | `craftsman handyman portrait` |
| 19 | `service-design.jpg` | services، process | رندر سه‌بعدی کابینت روی مانیتور | `3d interior design rendering computer` |
| 20 | `service-build.jpg` | services، process | استادکار در حال پرداخت قطعهٔ چوب روی میز کار | `woodworker sanding furniture workshop` |
| 21 | `service-install.jpg` | services، process | نصاب در حال ترازکردن بدنهٔ کابینت | `installing kitchen cabinets worker` |
| 22 | `service-support.jpg` | services | تنظیم لولای درب کابینت با پیچ‌گوشتی | `adjusting cabinet hinge screwdriver` |
| 23 | `blog-1.jpg` | blog، article-1 | برش ورق MDF/پلی‌وود روی ارهٔ پنل | `cutting MDF board panel saw` |
| 24 | `blog-2.jpg` | blog، article-2 | جلسهٔ طراحی با کارفرما روی نقشه | `interior designer client meeting plan` |
| 25 | `blog-3.jpg` | blog، article-3 | تمیزکردن سطح براق با دستمال نرم | `cleaning glossy surface cloth home` |

نکته: از هر عکس ممکن است در چند صفحه استفاده شود (ستون دوم) — یک فایل، چند مصرف. در مجموع **۲۵ عکس یکتا** لازم است (بیشتر از حداقل ۱۵ مورد درخواستی).

---

## ۵) چک‌لیست کامل لینک‌ها

اعتبارسنجی‌شده با اسکریپت (`scripts/linkcheck.py`): **صفر لینک مرده**؛ هدر و فوتر هر ۱۲ صفحه یکسان و همهٔ مقصدهای `#...` دارای id واقعی هستند.

### لینک‌های مشترک (در همهٔ ۱۲ صفحه)
| متن لینک | مقصد |
| --- | --- |
| لوگوی «کارگاه کابینت آوند» | `index.html` |
| ناوبری: خانه / نمونه‌کارها / خدمات / فرآیند کار / دربارهٔ ما / مقالات / تماس | `index.html` / `portfolio.html` / `services.html` / `process.html` / `about.html` / `blog.html` / `contact.html` |
| دکمهٔ «دریافت مشاوره» (هدر) | `contact.html` |
| فوتر «دسترسی سریع» | همان ۷ صفحهٔ بالا |
| فوتر «خدمات ما» | `services.html#design` / `#build` / `#install` / `#support` / `#materials` |
| فوتر تلفن / ایمیل | `tel:+982177451234` / `mailto:info@avand-cabinets.ir` |
| فوتر اینستاگرام / تلگرام / واتس‌اپ | `#` (جای‌نگه‌دار — با آدرس واقعی جایگزین شود) |

### لینک‌های اختصاصی هر صفحه
| صفحه | لینک‌های ویژه | مقصد |
| --- | --- | --- |
| index | هیرو «مشاهدهٔ نمونه‌کارها» / «دریافت مشاوره» | `portfolio.html` / `contact.html` |
| index | ۳ کارت منتخب (عنوان + «جزئیات پروژه») | `project.html?id=kitchen-01` / `?id=wardrobe-01` / `?id=office-01` |
| index | «مشاهدهٔ همهٔ نمونه‌کارها» / «روایت کامل فرآیند» / «جزئیات خدمت» ×۳ / CTA پایانی | `portfolio.html` / `process.html` / `services.html#design` `#build` `#install` / `contact.html` |
| about | «داستان کارگاه» CTA دو دکمه | `portfolio.html` / `contact.html` |
| services | CTA پایانی + breadcrumb | `contact.html` / `index.html` |
| portfolio | «جزئیات پروژه» ×۱۲ | `project.html?id=` به‌ترتیب: kitchen-01، kitchen-02، kitchen-03، wardrobe-01، wardrobe-02، wardrobe-03، office-01، office-02، office-03، corian-01، corian-02، corian-03 |
| portfolio | عکس هر کارت / CTA | همان فایل عکس (لایت‌باکس) / `contact.html` |
| project | breadcrumb + «پروژه یافت نشد» | `index.html`، `portfolio.html`، `contact.html` |
| project | «پروژهٔ قبلی/بعدی» | با JS از `projects-data.js` پر می‌شود (حلقهٔ کامل ۱۲ پروژه) |
| process | CTA پایانی | `contact.html` |
| contact | لینک تلفن داخل پیام موفقیت + جای‌نگه‌دارهای شبکهٔ اجتماعی | `tel:` / `#` |
| blog | «ادامهٔ مطلب» ×۳ | `article-1.html` / `article-2.html` / `article-3.html` |
| article-1/2/3 | «مطالب مرتبط» + لینک‌های درون‌متن | دیگر مقاله‌ها، `process.html`، `services.html#materials`، `contact.html` |
| 404 | «بازگشت به خانه» / «مشاهدهٔ نمونه‌کارها» | `index.html` / `portfolio.html` |

### شناسه‌های لنگر (`id`) موجود
`services.html`: design · build · install · support · materials — `process.html`: faq — `about.html`: story · values · team · licenses — `contact.html`: map — `project.html`: project-root — همهٔ صفحات: `content`.

---

## ۶) بخش‌هایی که باید با اطلاعات واقعی کارفرما جایگزین شوند

> این‌ها دادهٔ نمایشیِ معقول‌اند؛ پیش از انتشار واقعی جایگزین کنید.

1. **نام کارگاه**: «آوند» در لوگو، تیترها، فوتر و همهٔ صفحات (جست‌وجوی «آوند» کافی است).
2. **تلفن**: `۰۲۱–۷۷۴۵۱۲۳۴` و لینک `tel:+982177451234` (هدرِ فوتر، contact.html و پیام موفقیت فرم).
3. **ایمیل**: `info@avand-cabinets.ir` و لینک `mailto:`.
4. **آدرس کارگاه**: «تهران، خیابان دماوند، نبش کوچهٔ صدف، پلاک ۱۲» (فوتر، contact، باکس نقشه).
5. **ساعات کاری** در فوتر و aside صفحهٔ تماس.
6. **شبکه‌های اجتماعی**: هر سه لینک `#` با `aria-label` (فوتر همهٔ صفحات + صفحهٔ تماس).
7. **نام اعضای تیم و سوابق‌شان**: رضا محمدی، سارا احمدی، حسین کریمی در about.html و نویسندگان مقاله‌ها.
8. **متن نظرات مشتریان** در index.html (مریم موسوی و امیر رحیمی ساختگی‌اند).
9. **آمارها**: ۱۸ سال، ۲۴۰ پروژه، ۶ نفر، ضمانت ۵ سال — در index و about مطابق واقعیت تنظیم شود.
10. **مجوزها و گواهی‌ها** در about.html (فهرست بر اساس مدارک رایج تنظیم شده و باید با مدارک واقعی تطبیق یابد).
11. **محل/سال نمونه‌کارها** در `assets/js/projects-data.js` اگر بخواهید پروژه‌های واقعی جایگزین شوند.
12. **تاریخ مقالات** و در صورت نیاز خود متن‌های مقاله.
13. **باکس نقشه** در contact.html فعلاً placeholder استاتیک است؛ نسخهٔ تعاملی (مثلاً نشان اینترنتی) در صورت تمایل اضافه شود.
14. **اتصال فرم تماس به بک‌اند یا سرویس ایمیل** — فعلاً اعتبارسنجی سمت کلاینت است و پیام موفقیت نمایشی.

---

## ۷) نکات فنی

- بدون گرادیان، گلاس‌مورفیسم، اسلایدر خودکار، پاپ‌آپ و ایموجی در ناوبری — مطابق فهرست ممنوعه.
- همهٔ متن‌ها فارسی با ارقام فارسی؛ `dir="rtl"` و `lang="fa"`.
- واکنش‌گرا: شکست‌های 1020 / 940 / 900 / 860 / 640 پیکسل؛ منوی موبایل زیر ۹۴۰px.
- دسترس‌پذیری: skip-link، aria-current و aria-expanded، aria-label برای جای‌نگه‌دارها، فokus-visible برنجی، متن جایگزین فارسی برای همهٔ عکس‌ها.
- عکس‌ها `loading="lazy"` به‌جز هیرو (`fetchpriority="high"`).
