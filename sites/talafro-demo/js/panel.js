/* طلافرو — پنل مشتری: ورود، سفارش‌ها، پیگیری */
(function () {
  var T = window.TALAFRO;
  var fa = window.faNum, money = window.faMoney;
  var USER_KEY = 'tf_user';

  var STATUS = [
    { n: 'ثبت‌شده', cls: 's-new' },
    { n: 'در حال آماده‌سازی', cls: 's-run' },
    { n: 'ارسال شده', cls: 's-run' },
    { n: 'تحویل داده شده', cls: 's-ok' }
  ];

  /* سفارش‌های نمونه دمو (با جزئیات کامل) */
  var SEED = {
    'TF-14050901': {
      code: 'TF-14050901', date: '۱۴۰۵/۰۹/۰۱', status: 1, pay: 'online', ship: 'post',
      customer: 'مهدی رضایی',
      items: [
        { name: 'پلاک مزون «نازنین»', spec: 'عیار ۱۸ · ۳٫۹ گرم', img: 'images/p-pendant.jpg', total: 43860000 },
        { name: 'گوشواره آبشاری زنجیری', spec: 'عیار ۱۸ · ۴٫۶ گرم', img: 'images/p-earrings.jpg', total: 50890000 }
      ]
    },
    'TF-14050812': {
      code: 'TF-14050812', date: '۱۴۰۵/۰۸/۱۲', status: 3, pay: 'online', ship: 'office',
      customer: 'مهدی رضایی',
      items: [{ name: 'سکه تمام بهار آزادی', spec: 'پلمپ بانک مرکزی', img: 'images/p-coin.jpg', total: 110000000 }]
    }
  };

  function statusOf(s) { return STATUS[Math.min(s, 3)]; }

  function allOrders() {
    var local = [];
    try { local = JSON.parse(localStorage.getItem('tf_orders') || '[]'); } catch (e) { }
    var list = local.map(function (o) {
      var seeded = SEED[o.code] || {};
      return Object.assign({}, seeded, o, {
        items: (o.items && o.items.length ? o.items.map(function (it) {
          return { name: it.name, spec: 'مشخصات ثبت‌شده در فاکتور', img: it.img || 'images/p-set.jpg', total: it.total };
        }) : seeded.items || [])
      });
    });
    var have = {};
    list.forEach(function (o) { have[o.code] = 1; });
    (T.seededOrders || []).forEach(function (s) {
      if (!have[s.code]) list.push(Object.assign({}, SEED[s.code] || {}, s));
    });
    return list;
  }

  function requireLogin() {
    var u = null;
    try { u = JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { }
    if (!u && !/order-detail\.html/.test(location.pathname)) {
      location.href = 'login.html';
      return null;
    }
    return u || { name: 'مهمان دمو' };
  }

  /* ---------- ورود ---------- */
  function bindLogin() {
    if (!document.getElementById('l-btn')) return;
    try {
      if (localStorage.getItem(USER_KEY)) location.href = 'orders.html';
    } catch (e) { }
    document.getElementById('l-btn').addEventListener('click', function () {
      var u = document.getElementById('l-user').value.trim();
      var p = document.getElementById('l-pass').value.trim();
      if (u.replace(/\s/g, '').length < 10 || p.length < 4) {
        toast('شماره موبایل یا رمز عبور کامل نیست.', 'bad'); return;
      }
      localStorage.setItem(USER_KEY, JSON.stringify({ name: 'مهدی رضایی', phone: u }));
      toast('خوش آمدید! در حال انتقال به سفارش‌ها…', 'ok');
      setTimeout(function () { location.href = 'orders.html'; }, 700);
    });
  }

  /* ---------- لیست سفارش‌ها ---------- */
  window.renderOrders = function (id) {
    var u = requireLogin();
    if (!u) return;
    document.getElementById('who-name').textContent = u.name;
    var list = allOrders();
    if (!list.length) {
      document.getElementById(id).innerHTML = '<div class="empty-state"><div class="empty-ic">' + window.tfIcons.bag + '</div><h3>هنوز سفارشی ثبت نکرده‌اید</h3><p>اولین خرید خود را از فروشگاه طلافرو تجربه کنید.</p><a class="btn" href="../shop.html">رفتن به فروشگاه</a></div>';
      document.getElementById('st-active').textContent = '۰';
      document.getElementById('st-done').textContent = '۰';
      document.getElementById('st-sum').textContent = '۰ تومان';
      return;
    }
    var active = list.filter(function (o) { return o.status < 3; }).length;
    var done = list.length - active;
    var sum = list.reduce(function (s, o) { return s + (o.total || 0); }, 0);
    document.getElementById('st-active').textContent = fa(active) + ' سفارش';
    document.getElementById('st-done').textContent = fa(done) + ' سفارش';
    document.getElementById('st-sum').textContent = money(sum);

    document.getElementById(id).innerHTML = list.map(function (o) {
      var st = statusOf(o.status);
      return '<div class="order-card">' +
        '<div><div class="code num">' + o.code + '</div>' +
        '<div class="meta num"><span>ثبت: ' + (o.date || '—') + '</span><span>' + fa((o.items || []).length) + ' کالا</span><span>' + (o.pay === 'online' ? 'درگاه بانکی' : 'پرداخت حضوری') + '</span></div></div>' +
        '<div style="text-align:left"><div class="p-price num" style="font-size:16px">' + money(o.total || 0) + '</div></div>' +
        '<div style="display:flex;gap:10px;align-items:center;flex-direction:column">' +
        '<span class="st-pill ' + st.cls + '">' + st.n + '</span>' +
        '<a class="btn btn-o btn-sm" href="order-detail.html?code=' + o.code + '">جزئیات و پیگیری</a>' +
        '</div></div>';
    }).join('');
  };

  /* ---------- جزئیات سفارش ---------- */
  var TL = [
    ['ثبت سفارش و پرداخت', 'پرداخت تأیید و فاکتور رسمی صادر شد.'],
    ['تأیید و آماده‌سازی', 'اصالت و موجودی تأیید؛ بسته‌بندی امن و پلمپ بیمه‌ای.'],
    ['تحویل به ارسال', 'تحویل به پست بیمه‌شده / هماهنگی تحویل حضوری.'],
    ['تحویل نهایی به مشتری', 'تحویل با اخذ امضا و ثبت در سوابق سامانه.']
  ];

  window.renderOrderDetail = function () {
    var code = new URLSearchParams(location.search).get('code');
    var o = allOrders().find(function (x) { return x.code === code; }) || SEED[code];
    if (!o) {
      document.getElementById('o-code').textContent = code || '—';
      document.getElementById('o-info').innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>سفارشی با این کد یافت نشد</h3><p>کد رهگیری را بررسی کنید یا از لیست سفارش‌ها انتخاب نمایید.</p><a class="btn" href="orders.html">لیست سفارش‌ها</a></div>';
      document.getElementById('o-items').closest('.tbl-wrap').style.display = 'none';
      document.getElementById('o-timeline').closest('.box').style.display = 'none';
      return;
    }
    document.title = 'پیگیری سفارش ' + o.code + ' | طلافرو';
    document.getElementById('crumb-code').textContent = o.code;
    document.getElementById('o-code').textContent = o.code;
    var st = statusOf(o.status);
    document.getElementById('o-info').innerHTML =
      '<div class="info-cell"><small>وضعیت فعلی</small><span class="st-pill ' + st.cls + '">' + st.n + '</span></div>' +
      '<div class="info-cell"><small>تاریخ ثبت</small><b class="num">' + (o.date || '—') + '</b></div>' +
      '<div class="info-cell"><small>مبلغ کل</small><b class="num">' + money(o.total || o.items.reduce(function (s, x) { return s + x.total; }, 0)) + '</b></div>' +
      '<div class="info-cell"><small>روش تحویل</small><b>' + (o.ship === 'office' ? 'تحویل حضوری گالری' : 'پست بیمه‌شده و پلمپ') + '</b></div>' +
      '<div class="info-cell"><small>خریدار</small><b>' + (o.customer && o.customer.name ? o.customer.name : (o.customer || 'مهدی رضایی')) + '</b></div>' +
      '<div class="info-cell"><small>فاکتور رسمی</small><b class="gold">صادر شده — قابل دریافت در گالری</b></div>';

    document.getElementById('o-items').innerHTML = o.items.map(function (x) {
      return '<tr><td><b>' + x.name + '</b></td><td class="mut num">' + x.spec + '</td><td class="num">' + money(x.total) + '</td></tr>';
    }).join('');

    document.getElementById('o-timeline').innerHTML = TL.map(function (t, i) {
      var cls = i < o.status ? 'done' : (i === o.status && o.status < 3 ? 'now' : (o.status >= 3 ? 'done' : 'wait'));
      var time = i <= o.status ? '۱۴۰۵/۰۹/۰۲ — ساعت ' + fa(9 + i * 3) + ':۱۰' : 'در انتظار مراحل قبل';
      return '<div class="tl-step ' + cls + '"><h4>' + t[0] + (i === o.status && o.status < 3 ? ' <span class="gold small">(مرحله جاری)</span>' : '') + '</h4><p>' + t[1] + '</p><span class="t num">' + time + '</span></div>';
    }).join('');

    var pb = document.getElementById('print-btn');
    if (pb) pb.addEventListener('click', function () { window.print(); toast('برای چاپ رسید، از پنجره چاپ مرورگر استفاده کنید.'); });
  };

  document.addEventListener('DOMContentLoaded', function () {
    bindLogin();
    var lo = document.getElementById('logout');
    if (lo) lo.addEventListener('click', function () {
      localStorage.removeItem(USER_KEY);
      toast('از حساب خارج شدید.');
      setTimeout(function () { location.href = 'login.html'; }, 500);
    });
  });
})();
