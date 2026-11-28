/* ============================================================
   ایمن‌ران — داده‌های سایت (دوره‌ها، فیلم‌ها، اطلاعات تماس)
   ============================================================ */

const SITE = {
  name: 'آموزشگاه موتورسواری ایمن‌ران',
  phoneDisplay: '۰۹۱۲ ۳۴۵ ۶۷۸۹',
  phoneTel: '+989123456789',
  whatsapp: 'https://wa.me/989123456789',
  telegram: 'https://t.me/imaran_moto',
  instagram: 'https://instagram.com/imaran.moto',
  youtube: 'https://youtube.com/@imaran_moto',
  address: 'تهران، جاده مخصوص کرج، کیلومتر ۸، مجموعه ورزشی آرارات، زمین تمرین موتورسواری ایمن‌ران',
  hours: 'شنبه تا پنجشنبه، ۸ صبح تا ۸ شب',
  email: 'info@imaran.ir'
};

const COURSES = [
  { id: 'base',  label: 'دوره پایه (مبتدی)',        price: 2800000 },
  { id: 'adv',   label: 'دوره تکمیلی (پیشرفته)',    price: 3600000 },
  { id: 'vip',   label: 'دوره خصوصی VIP',           price: 5900000 }
];

const VIDEOS = [
  {
    id: 'slalom',
    title: 'دورزدن بین قوطی‌ها',
    desc: 'جلسه هفتم دوره پایه؛ تمرین کنترل فرمان و حفظ تعادل در سرعت آهسته بین مانع‌ها — مهم‌ترین مهارت برای رانندگی مطمئن در شهر.',
    student: 'امیر محمدی',
    level: 'پایه',
    levelClass: 'lv-base',
    src: 'assets/video/slalom.mp4',
    poster: 'assets/img/poster-slalom.png',
    duration: '۰:۱۰',
    date: '۱۴۰۵/۰۶/۰۲',
    baseViews: 412
  },
  {
    id: 'braking',
    title: 'ترمزگیری اضطراری',
    desc: 'تمرین توقف کامل در کوتاه‌ترین فاصله با ترکیب صحیح ترمز جلو و عقب — جلسه پنجم دوره تکمیلی با ثبت رد لاستیک روی آسفالت.',
    student: 'سارا کریمی',
    level: 'تکمیلی',
    levelClass: 'lv-adv',
    src: 'assets/video/braking.mp4',
    poster: 'assets/img/poster-braking.png',
    duration: '۰:۱۰',
    date: '۱۴۰۵/۰۵/۲۵',
    baseViews: 387
  },
  {
    id: 'hillstart',
    title: 'استارت روی شیب',
    desc: 'کنترل کلاچ در حرکت از روی شیب بدون عقب‌نشینی — تمرینی کلیدی برای عبور از پل‌ها و سربالایی‌های ترافیک شهری؛ دوره خصوصی.',
    student: 'رضا قاسمی',
    level: 'خصوصی',
    levelClass: 'lv-vip',
    src: 'assets/video/hillstart.mp4',
    poster: 'assets/img/poster-hillstart.png',
    duration: '۰:۱۰',
    date: '۱۴۰۵/۰۵/۱۸',
    baseViews: 295
  },
  {
    id: 'balance',
    title: 'حرکت آهسته و تعادل',
    desc: 'جلسه دوم دوره پایه؛ حرکت در کمترین سرعت ممکن روی خط راهنما بدون پایین آوردن پا — پایه‌ای‌ترین تمرین برای شروع موتورسواری.',
    student: 'نگین احمدی',
    level: 'پایه',
    levelClass: 'lv-base',
    src: 'assets/video/balance.mp4',
    poster: 'assets/img/poster-balance.png',
    duration: '۰:۱۰',
    date: '۱۴۰۵/۰۵/۱۰',
    baseViews: 356
  }
];

const LS = {
  regs: 'imaran_regs',
  msgs: 'imaran_msgs',
  likes: 'imaran_likes',
  views: 'imaran_views'
};

/* ---------- ابزارهای مشترک ---------- */
const faDigit = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const faNum = n => faDigit(Number(n).toLocaleString('en-US')).replace(/,/g, '٬');
function lsGet(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v === null || v === undefined ? fallback : v; }
  catch (e) { return fallback; }
}
function lsSet(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
