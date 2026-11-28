/* طلافرو — پیکربندی قیمت‌های نمایشی دمو (تماماً آفلاین) */
window.TALAFRO = {
  brand: 'طلافرو',
  updatedLabel: 'به‌روزرسانی: امروز، ساعت ۱۶:۳۰',
  // قیمت‌های پایه (تومان) — اعداد نمایشیِ دمو
  market: {
    ounceUsd: 4150,
    usdToman: 96500,
    gram24: 12880000,
    gram21: 11270000,
    gram18: 9660000,
    gram17: 9124000,
    mesghal: 39520000,
    coinEmami: 110000000,
    coinHalf: 62000000,
    coinQuarter: 35500000
  },
  // فرمول فروشگاه
  profitRate: 0.07,      // سود فروشنده روی قیمت پایه
  vatRate: 0.09,         // مالیات بر ارزش افزوده روی (اجرت + سود)
  products: [
    { id: 'gdn-01', name: 'گردنبند فیلیگران «پیرار»', cat: 'گردنبند', karat: 21, weight: 12.35, wage: 450000, img: 'images/p-necklace.jpg', desc: 'گردنبند دست‌ساز با نقش فیلیگران اصیل و قفل تقویت‌شده؛ مناسب استفاده روزمره و مجالس.' },
    { id: 'dst-02', name: 'دستبند حصیری چهارمیخ', cat: 'دستبند', karat: 21, weight: 18.20, wage: 380000, img: 'images/p-bracelet.jpg', desc: 'بافت حصیری درجه یک با ضخامت یکنواخت؛ لبه‌های صیقلی و قفل ایمنی دوبل.' },
    { id: 'ang-m-03', name: 'انگشتر مردانه طرح کلاسیک', cat: 'انگشتر', karat: 21, weight: 9.80, wage: 520000, img: 'images/p-ring-men.jpg', desc: 'انگشتر پهن مردانه با حکاکی ظریف بدنه؛ در سایزهای ۶۰ تا ۶۸ قابل سفارش.' },
    { id: 'gosh-04', name: 'گوشواره آبشاری زنجیری', cat: 'گوشواره', karat: 18, weight: 4.60, wage: 610000, img: 'images/p-earrings.jpg', desc: 'گوشواره سبک آبشاری با زنجیرهای ریز و قفل فنری؛ انتخابی مناسب مهمانی.' },
    { id: 'skh-05', name: 'سکه تمام بهار آزادی', cat: 'سکه', karat: 24, weight: 8.133, wage: 0, img: 'images/p-coin.jpg', coin: 'coinEmami', desc: 'سکه تمام امامی، بسته‌بندی پلمپ بانک مرکزی؛ تحویل حضوری یا ارسال امن.' },
    { id: 'aln-06', name: 'النگوی خالی هفت‌خط', cat: 'النگو', karat: 18, weight: 22.40, wage: 210000, img: 'images/p-bangles.jpg', desc: 'جفت النگوی هفت‌خط با پرداخت آینه‌ای؛ کمترین اجرت در بین محصولات دست‌ساز.' },
    { id: 'plk-07', name: 'پلاک مزون «نازنین»', cat: 'گردنبند', karat: 18, weight: 3.90, wage: 780000, img: 'images/p-pendant.jpg', desc: 'پلاک ظریف با زنجیر ایتالیایی؛ همراه با جعبه مخمل هدیه.' },
    { id: 'st-08', name: 'ست کامل «مریم»', cat: 'ست', karat: 18, weight: 31.60, wage: 430000, img: 'images/p-set.jpg', desc: 'ست گردنبند، گوشواره و انگشتر در یک طراحی هماهنگ؛ مناسب عروس.' },
    { id: 'ang-z-09', name: 'انگشتر زنانه نگین زمرد', cat: 'انگشتر', karat: 18, weight: 5.20, wage: 650000, img: 'images/p-ring-women.jpg', desc: 'انگشتر نگین‌دار با زمرد طبیعی و رینگ‌های الماس اطراف؛ گارانتی نگین.' }
  ],
  seededOrders: [
    { code: 'TF-14050901', date: '۱۴۰۵/۰۹/۰۱', items: 2, total: 94750000, status: 1, pay: 'online' },
    { code: 'TF-14050812', date: '۱۴۰۵/۰۸/۱۲', items: 1, total: 110000000, status: 3, pay: 'online' }
  ]
};
