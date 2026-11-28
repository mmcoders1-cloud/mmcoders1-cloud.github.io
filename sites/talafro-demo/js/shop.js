/* طلافرو — فروشگاه: رندر کارت‌ها، فیلتر، جستجو، جدول نرخ */
(function () {
  var T = window.TALAFRO;
  var fa = window.faNum, money = window.faMoney;

  function card(p, big) {
    var bd = window.tfBreakdown(p, p.weight, 1);
    return '' +
      (big ? '<a class="feat-card big" href="product.html?id=' + p.id + '">' :
        '<a class="feat-card" href="product.html?id=' + p.id + '">') +
      '<img src="' + p.img + '" alt="' + p.name + '"><div class="ov">' +
      '<div class="mut small num">' + p.cat + ' · عیار ' + fa(p.karat) + ' · ' + fa(p.weight) + ' گرم</div>' +
      '<h3>' + p.name + '</h3>' +
      '<div class="small gold num" style="margin-top:6px">' + money(bd.total) + '</div>' +
      '</div></a>';
  }

  function pcard(p) {
    var bd = window.tfBreakdown(p, p.weight, 1);
    return '<div class="p-card">' +
      '<a class="p-img" href="product.html?id=' + p.id + '"><img src="' + p.img + '" alt="' + p.name + '" loading="lazy"><span class="p-tag">' + p.cat + '</span></a>' +
      '<div class="p-body">' +
      '<span class="p-cat">عیار ' + fa(p.karat) + ' عیار</span>' +
      '<a class="p-name" style="color:inherit" href="product.html?id=' + p.id + '">' + p.name + '</a>' +
      '<div class="p-specs"><span>وزن: <b class="num">' + fa(p.weight) + ' گرم</b></span><span>اجرت: <b class="num">' + (p.wage ? fa(p.wage) + ' ت/گرم' : 'بدون اجرت') + '</b></span></div>' +
      '<div class="p-foot"><div class="p-price num">' + money(bd.total) + '<small>قیمت لحظه‌ای</small></div>' +
      '<button class="add-btn" data-add="' + p.id + '" title="افزودن به سبد">' + window.tfIcons.plus + '</button></div>' +
      '</div></div>';
  }

  window.renderFeatured = function (id, ids) {
    var box = document.getElementById(id);
    if (!box) return;
    var list = ids.map(function (x) { return T.products.find(function (p) { return p.id === x; }); }).filter(Boolean);
    var html = card(list[0], true);
    list.slice(1).forEach(function (p) { html += card(p); });
    box.innerHTML = html;
  };

  window.renderNerkh = function (id) {
    var m = T.market, rows = [
      ['طلای ۲۴ عیار', m.gram24, 't/g', 'پایه محاسبه شمش'],
      ['طلای ۲۱ عیار', m.gram21, 't/g', 'محصولات مردانه و حصیری'],
      ['طلای ۱۸ عیار', m.gram18, 't/g', 'محصولات زنانه و ست‌ها'],
      ['مثقال طلا', m.mesghal, 't', 'معادل ۴٫۳۳ گرم ۱۷ عیار'],
      ['سکه امامی', m.coinEmami, 't', 'شامل حباب بازار'],
      ['نیم‌سکه', m.coinHalf, 't', '—'],
      ['ربع‌سکه', m.coinQuarter, 't', '—'],
      ['اونس جهانی', m.ounceUsd, '$', 'نرخ تسویه بانکی']
    ];
    document.getElementById(id).innerHTML = rows.map(function (r, i) {
      var ch = i % 3 === 1 ? 'dn' : 'up';
      var chv = ch === 'up' ? ['▲ ۰٫' + fa(2 + i % 4) + '٪', 'up'] : ['▼ ۰٫' + fa(1 + i % 3) + '٪', 'dn'];
      return '<tr><td>' + r[0] + '</td><td><b class="num">' + fa(r[1]) + '</b> ' + r[2] + '</td><td><span class="chg ' + chv[1] + ' num">' + chv[0] + '</span></td><td class="mut small">' + r[3] + '</td></tr>';
    }).join('');
  };

  /* ---------- صفحه فروشگاه ---------- */
  window.renderShop = function () {
    var grid = document.getElementById('shop-grid');
    var cnt = document.getElementById('shop-count');
    var q = (document.getElementById('shop-q') || {}).value || '';
    var sort = (document.getElementById('shop-sort') || {}).value || 'new';
    var cat = new URLSearchParams(location.search).get('cat') || '';
    var list = T.products.filter(function (p) {
      return (!cat || p.cat === cat) && (!q || p.name.indexOf(q) > -1 || p.cat.indexOf(q) > -1);
    });
    if (sort === 'cheap') list = list.slice().sort(function (a, b) { return window.tfUnitPrice(a) - window.tfUnitPrice(b); });
    if (sort === 'exp') list = list.slice().sort(function (a, b) { return window.tfUnitPrice(b) - window.tfUnitPrice(a); });
    if (sort === 'light') list = list.slice().sort(function (a, b) { return a.weight - b.weight; });
    grid.innerHTML = list.length ? list.map(pcard).join('') :
      '<div style="grid-column:1/-1" class="empty-state"><h3>محصولی یافت نشد</h3><p>فیلترها را تغییر دهید یا عبارت دیگری جستجو کنید.</p><a class="btn btn-o btn-sm" href="shop.html">حذف فیلترها</a></div>';
    cnt.textContent = fa(list.length) + ' محصول';

    document.querySelectorAll('[data-cat]').forEach(function (a) {
      var on = a.dataset.cat === cat;
      a.style.borderColor = on ? 'var(--gold)' : 'var(--line)';
      a.style.color = on ? 'var(--gold2)' : 'var(--mut)';
      a.style.background = on ? 'rgba(212,175,55,.08)' : 'transparent';
    });
  };

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]');
    if (!b) return;
    var p = T.products.find(function (x) { return x.id === b.dataset.add; });
    window.tfCart.add(p.id, 1, p.weight);
    toast('«' + p.name + '» به سبد خرید اضافه شد.', 'ok');
  });

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('shop-grid')) return;
    window.renderShop();
    var s = document.getElementById('shop-q');
    if (s) s.addEventListener('input', window.renderShop);
    var so = document.getElementById('shop-sort');
    if (so) so.addEventListener('change', window.renderShop);
    document.querySelectorAll('[data-cat]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var v = a.dataset.cat;
        var url = location.pathname + (v ? '?cat=' + encodeURIComponent(v) : '');
        history.replaceState(null, '', url);
        window.renderShop();
      });
    });
  });
})();
