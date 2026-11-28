/* طلافرو — تکمیل سفارش و پرداخت نمایشی */
(function () {
  var T = window.TALAFRO;
  var fa = window.faNum, money = window.faMoney;
  var SHIP_COST = 850000;
  var shipMethod = 'post', payMethod = 'online';

  function itemsTotal() { return window.tfCart.total(); }
  function shipCost() { return shipMethod === 'post' ? SHIP_COST : 0; }

  function refresh() {
    var t = itemsTotal();
    document.getElementById('cs-items').textContent = money(t);
    document.getElementById('cs-ship').textContent = shipMethod === 'post' ? money(SHIP_COST) : 'رایگان';
    document.getElementById('cs-total').textContent = money(t + shipCost());
  }

  function makeCode() {
    var d = new Date();
    var y = 1405, m = d.getMonth() + 1, day = d.getDate();
    var s = 'TF-1405' + String(m).padStart(2, '0') + String(day).padStart(2, '0') + String(Math.floor(Math.random() * 900 + 100));
    return s;
  }

  function successScreen(order) {
    document.getElementById('co-forms').innerHTML =
      '<div class="form-card" style="text-align:center;padding:44px 26px">' +
      '<div class="empty-ic" style="border-color:rgba(127,174,114,.5);color:var(--ok)"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12.5 9.5 18 20 6.5"/></svg></div>' +
      '<h3 style="font-size:18px;margin:16px 0 8px">پرداخت با موفقیت انجام شد (دمو)</h3>' +
      '<p class="mut small" style="margin-bottom:18px">سفارش شما ثبت شد و در پنل مشتری قابل پیگیری است. شناسنامه کالا و رسید پرداخت به‌صورت خودکار صادر شدند.</p>' +
      '<div class="info-grid" style="grid-template-columns:1fr 1fr;text-align:right">' +
      '<div class="info-cell"><small>کد رهگیری سفارش</small><b class="num gold">' + order.code + '</b></div>' +
      '<div class="info-cell"><small>مبلغ پرداخت‌شده</small><b class="num">' + money(order.total) + '</b></div>' +
      '<div class="info-cell"><small>روش تحویل</small><b>' + (order.ship === 'post' ? 'ارسال بیمه‌شده' : 'تحویل حضوری گالری') + '</b></div>' +
      '<div class="info-cell"><small>روش پرداخت</small><b>' + (order.pay === 'online' ? 'درگاه بانکی' : 'پرداخت حضوری') + '</b></div>' +
      '</div>' +
      '<div style="display:flex;gap:12px;justify-content:center;margin-top:22px;flex-wrap:wrap">' +
      '<a class="btn" href="panel/order-detail.html?code=' + order.code + '">پیگیری سفارش</a>' +
      '<a class="btn btn-o" href="panel/orders.html">سفارش‌های من</a>' +
      '<a class="btn btn-ghost" href="shop.html">بازگشت به فروشگاه</a>' +
      '</div></div>';
    document.getElementById('co-sum').style.display = 'none';
    toast('سفارش با کد ' + order.code + ' ثبت شد.', 'ok');
  }

  function validate() {
    var f = {
      name: document.getElementById('f-name'), phone: document.getElementById('f-phone'),
      prov: document.getElementById('f-prov'), city: document.getElementById('f-city'),
      addr: document.getElementById('f-addr')
    };
    if (!window.tfCart.count()) { toast('سبد خرید خالی است؛ ابتدا محصولی انتخاب کنید.', 'bad'); return null; }
    for (var k in f) {
      if (!f[k].value.trim()) {
        f[k].style.borderColor = 'var(--bad)'; f[k].focus();
        toast('تکمیل فیلدهای ستاره‌دار الزامی است.', 'bad'); return null;
      }
      f[k].style.borderColor = '';
    }
    return { name: f.name.value, phone: f.phone.value, prov: f.prov.value, city: f.city.value, addr: f.addr.value };
  }

  document.addEventListener('change', function (e) {
    if (e.target.name === 'ship') {
      shipMethod = e.target.value;
      document.querySelectorAll('input[name="ship"]').forEach(function (r) { r.closest('.radio-line').classList.toggle('on', r.checked); });
      refresh();
    }
    if (e.target.name === 'pay') {
      payMethod = e.target.value;
      document.querySelectorAll('input[name="pay"]').forEach(function (r) { r.closest('.radio-line').classList.toggle('on', r.checked); });
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    refresh();

    document.getElementById('co-pay').addEventListener('click', function () {
      var data = validate();
      if (!data) return;
      if (payMethod === 'office') {
        finish(data, 'office');
        return;
      }
      var t = itemsTotal() + shipCost();
      document.getElementById('gw-amount').textContent = money(t);
      document.getElementById('gw-order').textContent = makeCode().slice(3);
      document.getElementById('gw').classList.add('show');
    });

    document.getElementById('gw-x').addEventListener('click', function () { document.getElementById('gw').classList.remove('show'); });
    document.getElementById('gw').addEventListener('click', function (e) { if (e.target.id === 'gw') e.target.classList.remove('show'); });

    document.getElementById('gw-pay').addEventListener('click', function () {
      var b = this;
      b.disabled = true; b.textContent = 'در حال پردازش…';
      setTimeout(function () {
        b.disabled = false; b.textContent = 'پرداخت';
        document.getElementById('gw').classList.remove('show');
        finish(null, 'online');
      }, 1600);
    });

    function finish(data, pay) {
      var total = itemsTotal() + shipCost();
      var order = {
        code: makeCode(),
        date: '۱۴۰۵/۰۹/۲۷',
        items: window.tfCart.get().map(function (x) {
          var p = T.products.find(function (pp) { return pp.id === x.id; });
          return p ? { name: p.name, qty: x.qty, w: x.w || p.weight, img: p.img, total: window.tfBreakdown(p, x.w || p.weight, x.qty).total } : null;
        }).filter(Boolean),
        total: total, status: 0, pay: pay,
        ship: shipMethod, customer: data || { name: 'مشتری حضوری' }
      };
      try {
        var l = JSON.parse(localStorage.getItem('tf_orders') || '[]');
        l.unshift(order);
        localStorage.setItem('tf_orders', JSON.stringify(l));
      } catch (e) { }
      window.tfCart.clear();
      successScreen(order);
    }
  });
})();
