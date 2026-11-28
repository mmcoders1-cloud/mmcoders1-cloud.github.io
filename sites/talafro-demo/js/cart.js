/* طلافرو — سبد خرید */
(function () {
  var T = window.TALAFRO;
  var fa = window.faNum, money = window.faMoney;

  window.renderCart = function () {
    var list = window.tfCart.get();
    var box = document.getElementById('cart-list');
    var sum = document.getElementById('cart-sum');
    if (!list.length) {
      box.innerHTML = '<div class="empty-state">' +
        '<div class="empty-ic">' + window.tfIcons.bag + '</div>' +
        '<h3>سبد خرید شما خالی است</h3><p>از فروشگاه طلافرو، طلای دلخواهتان را با قیمت لحظه‌ای انتخاب کنید.</p>' +
        '<a class="btn" href="shop.html">رفتن به فروشگاه</a></div>';
      sum.style.display = 'none';
      return;
    }
    sum.style.display = '';
    var tBase = 0, tWage = 0, tVat = 0, tTotal = 0;
    box.innerHTML = list.map(function (x, i) {
      var p = T.products.find(function (pp) { return pp.id === x.id; });
      if (!p) return '';
      var d = window.tfBreakdown(p, x.w || p.weight, x.qty);
      tBase += d.base; tWage += d.wage + d.profit; tVat += d.vat; tTotal += d.total;
      return '<div class="cart-it">' +
        '<img src="' + p.img + '" alt="' + p.name + '">' +
        '<div><h4>' + p.name + '</h4>' +
        '<div class="small num">عیار ' + fa(p.karat) + ' · ' + fa(x.w || p.weight) + ' گرم × ' + fa(x.qty) + ' عدد</div>' +
        '<button class="rm" data-rm="' + i + '">حذف از سبد</button></div>' +
        '<div class="col-price" style="text-align:left"><div class="p-price num">' + money(d.total) + '</div>' +
        '<div class="small mut num">' + money(d.total / x.qty) + ' / عدد</div></div>' +
        '</div>';
    }).join('');
    document.getElementById('s-count').textContent = fa(list.reduce(function (s, x) { return s + x.qty; }, 0)) + ' عدد';
    document.getElementById('s-base').textContent = money(tBase);
    document.getElementById('s-wage').textContent = money(tWage);
    document.getElementById('s-vat').textContent = money(tVat);
    document.getElementById('s-total').textContent = money(tTotal);
    window.tfCart.save(list); // برای همگام‌سازی بج تعداد
  };

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm]');
    if (!b) return;
    window.tfCart.remove(parseInt(b.dataset.rm, 10));
    window.renderCart();
    toast('ردیف از سبد خرید حذف شد.');
  });

  document.addEventListener('DOMContentLoaded', window.renderCart);
})();
