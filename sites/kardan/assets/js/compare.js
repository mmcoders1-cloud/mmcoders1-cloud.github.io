/* ============================================================
   کاردان — صفحه مقایسه متخصص‌ها
   ============================================================ */
'use strict';

function yesNo(v, yesTxt, noTxt) {
  return v
    ? '<b class="yes"><svg class="icon icon--stroke" style="width:17px;height:17px;vertical-align:-3px"><use href="#i-check"/></svg> ' + yesTxt + '</b>'
    : '<b class="no"><svg class="icon icon--stroke" style="width:17px;height:17px;vertical-align:-3px"><use href="#i-x"/></svg> ' + noTxt + '</b>';
}

function renderCompare() {
  const area = $('#cmp-area');
  const ids = cmp.list();
  const list = ids.map(getProvider);

  if (list.length < 2) {
    area.innerHTML =
      '<div class="empty">' +
      '<svg class="icon icon--stroke"><use href="#i-swap"/></svg>' +
      '<b>برای شروع مقایسه، حداقل دو متخصص انتخاب کنید</b>' +
      '<p>در صفحه خدمات، روی گزینه «مقایسه» هر کارت بزنید تا اینجا کنار هم قرار بگیرند.</p>' +
      '<a class="btn btn--primary btn--sm" href="services.html" style="margin-top:14px">رفتن به خدمات<svg class="icon icon--stroke icon--fwd"><use href="#i-arrow"/></svg></a>' +
      '</div>';
    return;
  }

  const bestRating = Math.max.apply(null, list.map(p => p.rating));
  const minPrice = Math.min.apply(null, list.map(p => p.from));
  const maxExp = Math.max.apply(null, list.map(p => p.exp));

  const rows = [
    { th: 'امتیاز کاربران', cell: p => '<span class="star-line"><svg class="icon icon--fill"><use href="#i-star"/></svg>' + faNum(p.rating) + '</span>' + (p.rating === bestRating ? '<br><span class="cmp-best">بهترین امتیاز</span>' : '') },
    { th: 'تعداد نظرات', cell: p => '<b class="num">' + faNum(p.reviews) + ' نظر</b>' },
    { th: 'دسته‌بندی', cell: p => '<b>' + getCat(p.cat).name + '</b>' },
    { th: 'شهر و منطقه', cell: p => p.city + '، ' + p.area },
    { th: 'سابقه فعالیت', cell: p => '<b class="num">' + faNum(p.exp) + ' سال</b>' + (p.exp === maxExp ? '<br><span class="cmp-best">باتجربه‌ترین</span>' : '') },
    { th: 'قیمت شروع خدمات', cell: p => '<b class="num">' + faPrice(p.from) + '</b>' + (p.from === minPrice ? '<br><span class="cmp-best">اقتصادی‌تر</span>' : '') },
    { th: 'زمان پاسخ‌گویی', cell: p => p.response },
    { th: 'احراز هویت', cell: p => yesNo(p.verified, 'احراز شده', 'در حال بررسی') },
    { th: 'ضمانت رضایت', cell: p => yesNo(p.warranty, 'دارد', 'ندارد') },
    { th: 'رزرو آنلاین', cell: () => yesNo(true, 'فعال', 'غیرفعال') },
    { th: '', cell: p =>
      '<div class="cmp-actions">' +
      '<a class="btn btn--primary btn--sm" href="provider.html?id=' + p.id + '">رزرو نوبت</a>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-cmp-remove="' + p.id + '">حذف از مقایسه</button>' +
      '</div>' },
  ];

  const html =
    '<div class="cmp-wrap reveal in"><table class="cmp-table">' +
    '<thead><tr><th style="width:170px"></th>' +
    list.map(p =>
      '<th><span class="th-ava" style="background:linear-gradient(135deg,' + p.grad[0] + ',' + p.grad[1] + ')">' + p.name.charAt(0) + '</span><b>' + p.name + '</b><small>' + p.title + '</small></th>'
    ).join('') +
    '</tr></thead><tbody>' +
    rows.map(r =>
      '<tr><th>' + r.th + '</th>' + list.map(p => '<td>' + r.cell(p) + '</td>').join('') + '</tr>'
    ).join('') +
    '</tbody></table></div>';

  area.innerHTML = html;
  $$('[data-cmp-remove]', area).forEach(b => b.addEventListener('click', () => {
    cmp.toggle(b.dataset.cmpRemove);
    renderCompare();
  }));
}

document.addEventListener('DOMContentLoaded', renderCompare);