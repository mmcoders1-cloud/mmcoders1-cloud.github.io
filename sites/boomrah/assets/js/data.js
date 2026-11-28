/**
 * Boomrah Platform - Sample Data
 * داده‌های نمونه برای دموی پلتفرم بومراه
 */
window.BOOMRAH_DATA = {
    CURRENCY: 'تومان',
    CATEGORIES: [
        { id: 1, name: 'چادر و سرپناه', icon: 'tent', count: 24, color: 'green' },
        { id: 2, name: 'کیسه خواب', icon: 'bed', count: 18, color: 'orange' },
        { id: 3, name: 'کفش کوهنوردی', icon: 'footprints', count: 32, color: 'green' },
        { id: 4, name: 'کوله پشتی', icon: 'briefcase', count: 27, color: 'orange' },
        { id: 5, name: 'آشپزخانه کمپ', icon: 'flame', count: 41, color: 'green' },
        { id: 6, name: 'روشنایی', icon: 'lightbulb', count: 19, color: 'orange' },
        { id: 7, name: 'لباس و پوشاک', icon: 'shirt', count: 56, color: 'green' },
        { id: 8, name: 'تجهیزات ایمنی', icon: 'shield', count: 22, color: 'orange' }
    ],
    PRODUCTS: [
        { id: 1, name: 'چادر کمپینگ دو نفره ضدآب پرومونه', category: 'چادر و سرپناه', price: 4850000, old_price: 6200000, image: 'products/tent-1.webp', rating: 4.8, reviews: 124, badge: 'پرفروش', description: 'چادر دو نفره حرفه‌ای با پایه فایبرگلاس، ضد آب و مقاوم در برابر باد. مناسب برای کمپینگ در فصول بهار، تابستان و پاییز. وزن سبک و حمل آسان.', specs: ['ظرفیت: ۲ نفر', 'وزن: ۳.۲ کیلوگرم', 'ضدآب تا ۲۰۰۰ میلی‌متر', 'نصب زیر ۱۰ دقیقه', 'گارانتی ۲ ساله'], in_stock: true },
        { id: 2, name: 'چادر خانوادگی ۴ نفره اکستریم', category: 'چادر و سرپناه', price: 7900000, old_price: null, image: 'products/tent-2.webp', rating: 4.9, reviews: 87, badge: 'جدید', description: 'چادر خانوادگی با اتاق خواب جداگانه، هال مرکزی و پنجره‌های مشبک. ایده‌آل برای سفرهای خانوادگی چند روزه.', specs: ['ظرفیت: ۴ نفر', 'وزن: ۶.۸ کیلوگرم', 'دو اتاق خواب', 'هال مرکزی', 'ضدآب ۳۰۰۰ میلی‌متر'], in_stock: true },
        { id: 3, name: 'کوله پشتی ۶۵ لیتری کوهنوردی', category: 'کوله پشتی', price: 3450000, old_price: 4100000, image: 'products/backpack.webp', rating: 4.7, reviews: 213, badge: 'تخفیف', description: 'کوله پشتی حرفه‌ای با سیستم تهویه پشت، بندهای کمری و سینه‌ای، جیب‌های متعدد و قابلیت حمل چادر و کیسه خواب.', specs: ['گنجایش: ۶۵ لیتر', 'وزن: ۱.۸ کیلوگرم', 'سیستم تهویه', 'بندهای تنظیم شونده', 'ضدآب'], in_stock: true },
        { id: 4, name: 'کیسه خواب چهارفصل پشم گوسفندی', category: 'کیسه خواب', price: 2680000, old_price: null, image: 'products/sleeping-bag.webp', rating: 4.6, reviews: 156, badge: null, description: 'کیسه خواب حرفه‌ای مناسب برای دمای منفی ۱۰ درجه. با رویه پشم گوسفندی طبیعی و آستر نرم.', specs: ['مناسب ۴ فصل', 'حداقل دما: ۱۰-', 'وزن: ۱.۵ کیلوگرم', 'آستر پشمی', 'کیف حمل'], in_stock: true },
        { id: 5, name: 'اجاق گاز کمپی پیک‌نیک', category: 'آشپزخانه کمپ', price: 1290000, old_price: 1580000, image: 'products/stove.webp', rating: 4.5, reviews: 98, badge: 'تخفیف', description: 'اجاق گاز کمپی سبک با شعله قابل تنظیم و مصرف بهینه گاز. مناسب برای پخت‌وپز در طبیعت.', specs: ['وزن: ۲۸۰ گرم', 'توان: ۳۰۰۰ وات', 'شعله قابل تنظیم', 'با کاور ضدضربه', 'سازگار با کارتریج استاندارد'], in_stock: true },
        { id: 6, name: 'چراغ پیشانی LED ضدآب', category: 'روشنایی', price: 685000, old_price: null, image: 'products/headlamp.webp', rating: 4.7, reviews: 187, badge: null, description: 'چراغ پیشانی حرفه‌ای با ۵ حالت نور، باتری قابل شارژ USB و بدنه ضدآب IPX4.', specs: ['توان: ۱۰۰۰ لومن', 'برد نور: ۱۵۰ متر', '۵ حالت روشنایی', 'ضدآب IPX4', 'باتری لیتیومی'], in_stock: true },
        { id: 7, name: 'کفش کوهنوردی ضدآب سالومون', category: 'کفش کوهنوردی', price: 4290000, old_price: 5100000, image: 'products/boots.webp', rating: 4.9, reviews: 142, badge: 'تخفیف', description: 'کفش کوهنوردی حرفه‌ای با رویه چرم طبیعی و گورتکس، ضدآب و تنفس‌پذیر. کف مقاوم ضدلغزش.', specs: ['رویه چرم طبیعی', 'غشای گورتکس', 'کف ضدلغزش', 'وزن: ۵۸۰ گرم', 'سایز: ۴۰ تا ۴۶'], in_stock: true },
        { id: 8, name: 'پالتو بادگیر کوهنوردی', category: 'لباس و پوشاک', price: 3850000, old_price: null, image: 'products/jacket.webp', rating: 4.6, reviews: 76, badge: null, description: 'پالتو بادگیر و ضدآب با لایه میانی گرمکن. مناسب برای ارتفاعات بالا و فصل سرد.', specs: ['ضدآب ۱۰۰٪', 'بادگیر', 'لایه میانی گرم', 'هود قابل تنظیم', 'جیب‌های متعدد'], in_stock: true },
        { id: 9, name: 'ست لوازم آشپزی کمپی ۸ پارچه', category: 'آشپزخانه کمپ', price: 980000, old_price: null, image: 'products/cooker.webp', rating: 4.4, reviews: 64, badge: null, description: 'ست کامل لوازم آشپزی شامل قابلمه، تابه، لیوان، بشقاب و قاشق و چنگال. همه از جنس آلومینیوم سبک.', specs: ['۸ پارچه', 'آلومینیوم سبک', 'ضدزنگ', 'کیف حمل', 'مناسب ۴ نفر'], in_stock: true },
        { id: 10, name: 'فلاسک آب ۱ لیتری ضدضربه', category: 'آشپزخانه کمپ', price: 425000, old_price: null, image: 'products/water-bottle.webp', rating: 4.5, reviews: 102, badge: null, description: 'فلاسک آب ۱ لیتری با بدنه دو جداره و ضدضربه. نگه‌دارنده دما تا ۱۲ ساعت.', specs: ['گنجایش: ۱ لیتر', 'دو جداره', 'نگه‌دارنده دما ۱۲ ساعت', 'ضدضربه', 'دهانه گشاد'], in_stock: true },
        { id: 11, name: 'قطب‌نمای حرفه‌ای نظامی', category: 'تجهیزات ایمنی', price: 540000, old_price: null, image: 'products/compass.webp', rating: 4.8, reviews: 89, badge: null, description: 'قطب‌نمای حرفه‌ای با بدنه فلزی، نشانه‌گر دوربین و سطح روغنی برای حرکت دقیق.', specs: ['بدنه فلزی', 'نشانه‌گر دوربین', 'سطح روغنی', 'درجه‌بندی ۳۶۰°', 'ضدآب'], in_stock: true },
        { id: 12, name: 'طناب کوهنوردی ۱۰ میلی دینامیک', category: 'تجهیزات ایمنی', price: 1850000, old_price: null, image: 'products/rope.webp', rating: 4.7, reviews: 54, badge: null, description: 'طناب دینامیک استاندارد UIAA با طول ۶۰ متر مناسب صعودهای فنی و ورزشی.', specs: ['قطر: ۱۰ میلی‌متر', 'طول: ۶۰ متر', 'استاندارد UIAA', 'بار شکست: ۸ کیلونیوتن', 'وزن: ۶۲ گرم/متر'], in_stock: true }
    ],
    ADVENTURES: [
        { id: 1, title: 'صعود قله طالب‌قوه و درکه', location: 'رودبار، گیلان', duration: '۳ روز و ۲ شب', price: 9000000, image: 'destinations/taleqah.webp', rating: 4.9, difficulty: 'متوسط', group_size: '۸ نفر', next_date: '۱۵ آبان', description: 'صعود به یکی از زیباترین قله‌های رشته‌کوه البرز با چشمه‌های طبیعی و جنگل‌های هیرکانی. مناسب برای طبیعت‌گردان با سطح متوسط.', includes: ['راهنمای حرفه‌ای', 'حمل ونقل', 'غذای کامل', 'چادر و کیسه خواب', 'بیمه مسافر'], featured: true },
        { id: 2, title: 'کویر ورجن و شاردونیه', location: 'اصفهان', duration: '۱ روز', price: 2000000, image: 'destinations/desert.webp', rating: 4.7, difficulty: 'آسان', group_size: '۱۲ نفر', next_date: '۲ آبان', description: 'تجربه شب‌نشینی در قلب کویر با آسمان پرستاره، تماشای غروب آفتاب و صبح‌بیداری در میان ریگ‌ها.', includes: ['راهنمای محلی', 'حمل ونقل ۴WD', 'شام و صبحانه', 'چای و تنقلات', 'تلسکوپ'], featured: true },
        { id: 3, title: 'پیاده‌روی در جنگل‌های سنبل', location: 'ساری، مازندران', duration: '۲ روز و ۱ شب', price: 6000000, image: 'destinations/forest.webp', rating: 4.8, difficulty: 'آسان', group_size: '۱۰ نفر', next_date: '۸ آبان', description: 'پیاده‌روی در دل جنگل‌های هیرکانی با تنوع زیست‌محیطی بالا، دیدار از آبشار و کمپینگ کنار رودخانه.', includes: ['راهنمای طبیعت‌گردی', 'حمل ونقل', 'غذای کامل', 'کمپینگ', 'عکاسی حرفه‌ای'], featured: true },
        { id: 4, title: 'صعود قله دماوند', location: 'مازندران', duration: '۵ روز و ۴ شب', price: 18000000, image: 'destinations/damavand.webp', rating: 5.0, difficulty: 'سخت', group_size: '۶ نفر', next_date: '۲۲ تیر', description: 'صعود به بام ایران، قله دماوند ۵۶۱۰ متر. تور کامل با برنامه‌ریزی فنی، کمپ در ارتفاع ۴۲۰۰ و راهنمای حرفه‌ای.', includes: ['راهنمای کوهنوردی حرفه‌ای', 'کمپ پایه و ارتفاع', 'اکسیژن اضطراری', 'غذای کامل', 'بیمه تخصصی'], featured: false },
        { id: 5, title: 'آلپ مرکزی و قله سنگ‌ماله', location: 'لرستان', duration: '۴ روز و ۳ شب', price: 12000000, image: 'destinations/central-alps.webp', rating: 4.8, difficulty: 'متوسط', group_size: '۸ نفر', next_date: '۱۸ مرداد', description: 'کاوش در منطقه آلپ مرکزی ایران با صعود به چندین قله و تجربه کمپینگ در ارتفاع بالا.', includes: ['راهنمای حرفه‌ای', 'حمل ونقل', 'غذای کامل', 'تجهیزات ایمنی', 'بیمه'], featured: false },
        { id: 6, title: 'جنگل‌های شمال و دریای خزر', location: 'گیلان و مازندران', duration: '۳ روز و ۲ شب', price: 7500000, image: 'destinations/north-forest.webp', rating: 4.6, difficulty: 'آسان', group_size: '۱۵ نفر', next_date: '۵ شهریور', description: 'سفر ترکیبی به جنگل و دریا با اقامت در کلبه چوبی، ماهیگیری و تجربه غذاهای محلی.', includes: ['اقامت در کلبه', 'راهنمای محلی', 'غذای محلی', 'حمل ونقل', 'فعالیت‌های تفریحی'], featured: false }
    ],
    GUIDES: [
        { id: 1, title: 'راهنمای کامل خرید چادر کمپ', excerpt: 'همه چیز درباره انواع چادر، نکات انتخاب و معرفی بهترین مدل‌های بازار برای هر بودجه.', image: 'guides/guide-1.webp', author: 'رضا محمدی', date: '۱۲ مهر ۱۴۰۳', read_time: '۸ دقیقه', category: 'تجهیزات' },
        { id: 2, title: 'ده نکته طلایی برای اولین کمپینگ', excerpt: 'اگر اولین بار است که به کمپ می‌روید، این نکات را از دست ندهید تا سفری امن و لذت‌بخش داشته باشید.', image: 'guides/guide-2.webp', author: 'مریم احمدی', date: '۸ مهر ۱۴۰۳', read_time: '۶ دقیقه', category: 'کمپینگ' },
        { id: 3, title: 'آمادگی بدنی برای صعودهای بلند', excerpt: 'برنامه تمرینی کامل برای آماده‌سازی بدن به منظور صعود قله‌های بلند و کوهنوردی فنی.', image: 'guides/guide-3.webp', author: 'علی کریمی', date: '۳ مهر ۱۴۰۳', read_time: '۱۰ دقیقه', category: 'آمادگی جسمانی' },
        { id: 4, title: 'تجهیزات ضروری برای کوهنوردی زمستانی', excerpt: 'معرفی کامل تجهیزات ایمنی و گرمایی که برای کوهنوردی در فصل سرد به آن نیاز دارید.', image: 'guides/guide-4.webp', author: 'سارا حسینی', date: '۲۸ شهریور ۱۴۰۳', read_time: '۷ دقیقه', category: 'تجهیزات' }
    ],
    FEATURES: [
        { icon: 'users', title: 'جامعه‌ای فعال', desc: 'با هزاران طبیعت‌دوست واقعی آشنا شو و از تجربیاتشان استفاده کن.' },
        { icon: 'headset', title: 'پشتیبانی ۲۴/۷', desc: 'تیم پشتیبانی ما در تمام طول سفر همراه توست و هیچ‌وقت تنها نیستی.' },
        { icon: 'route', title: 'برنامه‌ریزی اختصاصی', desc: 'سفرت رو سفارشی بساز بر اساس نیاز، بودجه و سطح فنی خودت.' },
        { icon: 'badge-percent', title: 'قیمت رقابتی', desc: 'بدون واسطه و هزینه اضافی، بهترین قیمت بازار رو بهت تضمین می‌کنیم.' }
    ],
    HOME_CATEGORIES: [
        { name: 'اردوگاه', icon: 'tent', count: '۱۲۰+ مقصد' },
        { name: 'پیاده‌روی و کوهنوردی', icon: 'mountain', count: '۸۵ مسیر' },
        { name: 'آفرود و ۴WD', icon: 'car', count: '۴۵ مسیر' },
        { name: 'سفر خانوادگی', icon: 'heart', count: '۶۰ برنامه' },
        { name: 'سفر دوستانه', icon: 'users', count: '۹۰ برنامه' },
        { name: 'تور چند روزه', icon: 'map', count: '۱۵۰ تور' }
    ],
    FAQS: [
        { q: 'چطور می‌تونم تور یا تجهیزات رزرو کنم؟', a: 'کافیه روی محصول یا تور مورد نظرت کلیک کنی، جزئیات رو بخونی و دکمه «رزرو» رو بزنی. تیم ما در کمتر از ۲۴ ساعت باهات تماس می‌گیره.' },
        { q: 'آیا امکان کنسلی و استرداد وجود داره؟', a: 'بله، تا ۷۲ ساعت قبل از شروع تور یا ارسال محصول می‌تونی سفارشت رو با بازگشت کامل مبلغ کنسل کنی.' },
        { q: 'تجهیزات اجاره‌ای هم دارید؟', a: 'بله، بیشتر تجهیزات کمپی مثل چادر، کیسه خواب و کوله پشتی قابلیت اجاره هم دارند. در صفحه محصول گزینه اجاره رو ببین.' },
        { q: 'راهنمایان شما چه تخصصی دارند؟', a: 'تمام راهنمایان بومراه دارای مدرک فدراسیون کوهنوردی، کمک‌های اولیه و حداقل ۵ سال تجربه هستند.' },
        { q: 'آیا بیمه مسافر ارائه می‌شه؟', a: 'بله، تمام تورهای بومروه شامل بیمه مسافرتی معتبر هستند و در صورت نیاز امکان خرید بیمه تکمیلی هم وجود داره.' }
    ]
};
