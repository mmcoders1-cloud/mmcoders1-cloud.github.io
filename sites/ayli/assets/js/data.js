/**
 * Creative Ayli — demo content from creativeayli.ir
 * Images hotlinked from the live site uploads CDN.
 */
(function () {
  const IMG = "assets/images";

  window.AYLI_DATA = {
    CDN: IMG,
    site: {
      name: "کریتیو آیلی",
      tagline: "دنیای خلاق",
      url: "https://creativeayli.ir",
      description:
        "کریتیو آیلی یه فروشگاه کوچیک و پر از رنگه؛ استیکر و محصولات هنری برای اینکه وسایلت شبیه خودت بشن.",
      telegram_cta:
        "برای سفارش و طراحی محصولات با طرح اختصاصی شما به تلگرام ما پیام بدین!",
      logo: IMG + "/p5.webp",
      smiley: IMG + "/p5.webp",
      hero: IMG + "/hero.webp",
      year: "۱۴۰۵",
    },
    banners: [
      {
        image: IMG + "/ban1.webp",
        title: "رنگِ خودت رو بچسبون",
        link: "#products",
      },
      {
        image: IMG + "/ban2.webp",
        title: "پک‌های ویژه استیکر",
        link: "#products",
      },
      {
        image: IMG + "/ban3.webp",
        title: "جدید و بامزه",
        link: "#cats",
      },
    ],
    categories: [
      {
        title: "استیکر دونه‌ای",
        url: "https://creativeayli.ir/product-category/sticker/single-sticker/",
        image: IMG + "/p1.webp",
        tint: "#FFE08A",
        slug: "sticker",
      },
      {
        title: "استیکر ورقه‌ای",
        url: "https://creativeayli.ir/product-category/sticker/sheet-sticker/",
        image: IMG + "/p2.webp",
        tint: "#FFB4D4",
        slug: "sticker",
      },
      {
        title: "پک استیکر",
        url: "https://creativeayli.ir/product-category/sticker/%d9%be%da%a9-%d8%a7%d8%b3%d8%aa%db%8c%da%a9%d8%b1/",
        image: IMG + "/p3.webp",
        tint: "#C8F0E0",
        slug: "pack",
      },
      {
        title: "بوک‌مارک",
        url: "https://creativeayli.ir/product-category/book-mark/",
        image: IMG + "/p4.webp",
        tint: "#D4E4FF",
        slug: "bookmark",
      },
      {
        title: "نوت‌پد",
        url: "https://creativeayli.ir/product-category/note-pad/",
        image: IMG + "/look.webp",
        tint: "#FFE0C8",
        slug: "notepad",
      },
      {
        title: "ناخن پرس‌آن",
        url: "https://creativeayli.ir/product-category/press-on-nails/",
        image: IMG + "/p6.webp",
        tint: "#F5D0FF",
        slug: "nails",
      },
    ],
    products: [
      {
        title: "استیکر ماندالا سه‌تایی",
        price: "۱۵٬۰۰۰",
        badge: "پرفروش",
        cat: "sticker",
        url: "https://creativeayli.ir/product/%d8%a7%d8%b3%d8%aa%db%8c%da%a9%d8%b1-%d9%85%d8%a7%d9%86%d8%af%d8%a7%d9%84%d8%a7-%d8%b3%d9%87-%d8%aa%d8%a7%db%8c%db%8c/",
        image: IMG + "/p5.webp",

      },
      {
        title: "استیکر ماندالا بنفش",
        price: "۱۵٬۰۰۰",
        badge: "جدید",
        cat: "sticker",
        url: "https://creativeayli.ir/product/%d8%a7%d8%b3%d8%aa%db%8c%da%a9%d8%b1-%d9%85%d8%a7%d9%86%d8%af%d8%a7%d9%84%d8%a7-%d8%a8%d9%86%d9%81%d8%b4/",
        image: IMG + "/p2.webp",

      },
      {
        title: "استیکر ماندالا آبی",
        price: "۱۵٬۰۰۰",
        badge: "",
        cat: "sticker",
        url: "https://creativeayli.ir/product/%d8%a7%d8%b3%d8%aa%db%8c%da%a9%d8%b1-%d9%85%d8%a7%d9%86%d8%af%d8%a7%d9%84%d8%a7-%d8%a2%d8%a8%db%8c/",
        image: IMG + "/p6.webp",

      },
      {
        title: "بوک‌مارک رنگی",
        price: "۲۵٬۰۰۰",
        badge: "محبوب",
        cat: "bookmark",
        url: "https://creativeayli.ir/product-category/book-mark/",
        image: IMG + "/p4.webp",
      },
      {
        title: "نوت‌پد آیلی",
        price: "۴۵٬۰۰۰",
        badge: "",
        cat: "notepad",
        url: "https://creativeayli.ir/product-category/note-pad/",
        image: IMG + "/look.webp",
      },
      {
        title: "پک استیکر ویژه",
        price: "۶۵٬۰۰۰",
        badge: "پیشنهاد",
        cat: "pack",
        url: "https://creativeayli.ir/product-category/sticker/%d9%be%da%a9-%d8%a7%d8%b3%d8%aa%db%8c%da%a9%d8%b1/",
        image: IMG + "/p3.webp",
      },
    ],
    filters: [
      { slug: "all", label: "همه" },
      { slug: "sticker", label: "استیکر" },
      { slug: "pack", label: "پک" },
      { slug: "bookmark", label: "بوک‌مارک" },
      { slug: "notepad", label: "نوت‌پد" },
    ],
    gallery: [
      {
        image: IMG + "/look.webp",
        label: "میز رنگی",
      },
      {
        image: IMG + "/p4.webp",
        label: "جزئیات استیکر",
      },
      {
        image: IMG + "/p3.webp",
        label: "پک استیکر",
      },
      {
        image: IMG + "/p4.webp",
        label: "بوک‌مارک",
      },
      {
        image: IMG + "/look.webp",
        label: "نوت‌پد",
      },
      {
        image: IMG + "/p5.webp",

        label: "ماندالا",
      },
    ],
    floaters: [
      IMG + "/p1.webp",
      IMG + "/p5.webp",
      IMG + "/p2.webp",
    ],
    steps: [
      {
        n: "۱",
        title: "انتخاب کن",
        text: "از دسته‌ها یا محصولات، همون چیزی که دوست داری رو پیدا کن",
      },
      {
        n: "۲",
        title: "سفارش بده",
        text: "اگه طرح اختصاصی می‌خوای، ایده و عکست رو بفرست",
      },
      {
        n: "۳",
        title: "بچسبون!",
        text: "بسته‌ت با عشق می‌رسه — وقتشه وسایلت شبیه خودت بشن",
      },
    ],
    marquee: [
      "استیکر دست‌ساز",
      "رنگِ خودت رو پیدا کن",
      "بوک‌مارک و نوت‌پد",
      "طرح اختصاصی",
      "کریتیو آیلی",
      "دنیای خلاق",
      "ناخن پرس‌آن",
      "پک‌های بامزه",
    ],
    features: [
      { icon: "✦", title: "ارسال سریع", text: "سفارش‌هات با عشق بسته‌بندی می‌شن" },
      { icon: "♡", title: "طرح اختصاصی", text: "استیکر با تصویر خودت سفارش بده" },
      { icon: "◎", title: "کیفیت چاپ", text: "رنگ زنده و دوام بالا روی هر سطح" },
      { icon: "★", title: "پشتیبانی گرم", text: "هر سوالی داشتی، همون‌جا جواب می‌دیم" },
    ],
  };
})();
