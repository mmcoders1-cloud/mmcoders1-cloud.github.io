/* طلافرو — صفحه محصول: رندر، ماشین‌حساب زنده، افزودن به سبد */
(function () {
  var T = window.TALAFRO;
  var fa = window.faNum, money = window.faMoney;
  var P = '';

  function qtyRow() {
    return '<div class="calc-row"><div><label class="f-label">تعداد</label>' +
      '<div style="display:flex;gap:8px;align-items:center">' +
      '<button class="mini-btn" id="q-minus">−</button>' +
      '<input class="inp num" id="q" type="number" min="1" value="1" style="width:90px;text-align:center">' +
      '<button class="mini-btn" id="q-plus">+</button></div></div>' +
      '<div style="flex:1.4"><label class="f-label">موجودی این طرح</label>' +
      '<div style="padding:10px 0;color:var(--ok);font-size:13.5px">● موجود — آماده ارسال از انبار شعبه مرکزی</div></div></div>';
  }

  function render() {
    var root = document.getElementById('pd-root');
    var id = new URLSearchParams(location.search).get('id');
    var p = T.products.find(function (x) { return x.id === id; }) || T.products[0];
    document.title = p.name + ' | طلافرو';
    document.getElementById('crumb-name').textContent = p.cat + ' — ' + p.name;

    var bd = window.tfBreakdown(p, p.weight, 1);
    root.innerHTML =
      '<div class="pd-layout">' +
      '<div class="pd-photo"><img src="' + p.img + '" alt="' + p.name + '"><span class="pd-badge">' + p.cat + '</span></div>' +
      '<div class="pd-info">' +
      '<span class="p-cat">کد کالا: <span class="num">' + p.id.toUpperCase() + '</span></span>' +
      '<h1>' + p.name + '</h1>' +
      '<div class="pd-meta"><span>عیار: <b class="num">' + fa(p.karat) + '</b></span><span>وزن: <b class="num">' + fa(p.weight) + ' گرم</b></span><span>اجرت: <b class="num">' + (p.wage ? fa(p.wage) + ' ت/گرم' : 'بدون اجرت') + '</b></span><span><b class="gold">ضمانت اصالت</b></span></div>' +
      '<p class="pd-desc">' + p.desc + '</p>' +
      '<div class="calc-box"><h3>' + window.tfIcons.gem + ' محاسبه زنده قیمت</h3>' + qtyRow() +
      '<div class="price-lines">' +
      '<div class="pl"><span>قیمت پایه طلا <span class="small num">(وزن × ' + fa(T.market['gram' + p.karat]) + ' تومان)</span></span><b class="num" id="l-base">—</b></div>' +
      '<div class="pl"><span>اجرت ساخت</span><b class="num" id="l-wage">—</b></div>' +
      '<div class="pl"><span>سود فروشنده (۷٪)</span><b class="num" id="l-profit">—</b></div>' +
      '<div class="pl"><span>مالیات بر ارزش افزوده (۹٪)</span><b class="num" id="l-vat">—</b></div>' +
      '<div class="pl total"><span>مبلغ قابل پرداخت</span><b class="num" id="l-total">—</b></div>' +
      '</div>' +
      '<div class="pd-actions"><button class="btn" id="pd-add">' + window.tfIcons.cart + ' افزودن به سبد خرید</button>' +
      '<a class="btn btn-o" href="cart.html">مشاهده سبد</a></div>' +
      '<p class="pd-note">* قیمت بر اساس نرخ به‌روزرسانی‌شده امروز محاسبه شده است؛ در زمان صدور فاکتور، نرخ همان لحظه ملاک است. اعداد این دمو نمایشی هستند.</p>' +
      '</div>' +
      '<table class="spec-tbl">' +
      '<tr><td>دسته‌بندی</td><td>' + p.cat + '</td></tr>' +
      '<tr><td>عیار</td><td class="num">' + fa(p.karat) + ' عیار (' + fa(p.karat === 18 ? '750' : '875') + ') </td></tr>' +
      '<tr><td>وزن</td><td class="num">' + fa(p.weight) + ' گرم</td></tr>' +
      '<tr><td>اجرت ساخت</td><td class="num">' + (p.wage ? fa(p.wage) + ' تومان بر گرم' : 'معاف — خرید به نرخ سکه') + '</td></tr>' +
      '<tr><td>شناسنامه کالا</td><td>مهر و امضای گالری طلافرو + ضمانت‌نامه سه‌ساله ساخت</td></tr>' +
      '<tr><td>بازخرید</td><td>دائمی، به نرخ روز و با کسر حداکثر ۲٪ اجرت</td></tr>' +
      '<tr><td>ارسال</td><td>پلمپ و بیمه‌شده به سراسر کشور / تحویل حضوری گالری</td></tr>' +
      '</table>' +
      '</div></div>';

    function upd() {
      var q = Math.max(1, parseInt(document.getElementById('q').value || '1', 10));
      var d = window.tfBreakdown(p, p.weight, q);
      document.getElementById('l-base').textContent = money(d.base);
      document.getElementById('l-wage').textContent = money(d.wage);
      document.getElementById('l-profit').textContent = money(d.profit);
      document.getElementById('l-vat').textContent = money(d.vat);
      document.getElementById('l-total').textContent = money(d.total);
    }
    upd();
    document.getElementById('q').addEventListener('input', upd);
    document.getElementById('q-minus').addEventListener('click', function () {
      var el = document.getElementById('q'); el.value = Math.max(1, parseInt(el.value || '1', 10) - 1); upd();
    });
    document.getElementById('q-plus').addEventListener('click', function () {
      var el = document.getElementById('q'); el.value = parseInt(el.value || '1', 10) + 1; upd();
    });
    document.getElementById('pd-add').addEventListener('click', function () {
      var q = Math.max(1, parseInt(document.getElementById('q').value || '1', 10));
      window.tfCart.add(p.id, q, p.weight);
      toast(q > 1 ? fa(q) + ' عدد «' + p.name + '» به سبد اضافه شد.' : '«' + p.name + '» به سبد خرید اضافه شد.', 'ok');
    });

    /* محصولات مشابه */
    var rel = T.products.filter(function (x) { return x.cat === p.cat && x.id !== p.id; });
    if (rel.length < 3) T.products.forEach(function (x) {
      if (x.id !== p.id && rel.length < 3 && rel.indexOf(x) === -1) rel.push(x);
    });
    document.getElementById('related').innerHTML = rel.slice(0, 3).map(function (x) {
      return window.renderFeatured ? cardOnly(x) : '';
    }).join('');
  }

  function cardOnly(p) {
    var bd = window.tfBreakdown(p, p.weight, 1);
    return '<div class="p-card"><a class="p-img" href="product.html?id=' + p.id + '"><img src="' + p.img + '" alt="' + p.name + '" loading="lazy"><span class="p-tag">' + p.cat + '</span></a>' +
      '<div class="p-body"><span class="p-cat">عیار ' + fa(p.karat) + '</span>' +
      '<a class="p-name" style="color:inherit" href="product.html?id=' + p.id + '">' + p.name + '</a>' +
      '<div class="p-foot"><div class="p-price num">' + money(bd.total) + '</div>' +
      '<a class="mini-btn" href="product.html?id=' + p.id + '">مشاهده</a></div></div></div>';
  }

  /* ماشین‌حساب مستقل */
  function calc() {
    var w = parseFloat(document.getElementById('cw').value || '0');
    var k = document.getElementById('ck').value;
    var g = parseFloat(document.getElementById('cg').value || '0');
    var base = T.market['gram' + k] * w;
    var wage = g * w;
    var profit = base * T.profitRate;
    var vat = (wage + profit) * T.vatRate;
    document.getElementById('c-base').textContent = money(base);
    document.getElementById('c-wage').textContent = money(wage);
    document.getElementById('c-profit').textContent = money(profit);
    document.getElementById('c-vat').textContent = money(vat);
    document.getElementById('c-total').textContent = money(base + wage + profit + vat);
  }

  document.addEventListener('DOMContentLoaded', function () {
    P = window.TF_PREFIX || '';
    render();
    ['cw', 'ck', 'cg'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', calc);
      document.getElementById(id).addEventListener('change', calc);
    });
    calc();
  });
})();
