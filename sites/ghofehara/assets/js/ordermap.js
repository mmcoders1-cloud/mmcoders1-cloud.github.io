/* ============================================================
   غرفه‌آرا | ordermap.js — انتخاب طرح از کارتابل و ثبت سفارش نقشه
   ============================================================ */
(function(){
  const icon = GH.icon, esc = GH.utils.esc, fa = GH.utils.fa, money = GH.utils.money;
  const icoMap = {'data-ico-ruler':'ruler','data-ico-layers':'layers','data-ico-check':'checkCircle'};
  Object.entries(icoMap).forEach(([a, n]) => document.querySelectorAll('[' + a + ']').forEach(el => el.innerHTML = icon(n)));
  document.querySelectorAll('.m-close').forEach(b => { if(!b.innerHTML.trim()) b.innerHTML = icon('x'); });

  const host = document.getElementById('mapOrders');
  let selected = null, level = 'base';

  const orders = GH.db.orders().filter(o => o.type === 'design' && o.status !== 'لغو شده');

  if(!orders.length){
    host.innerHTML = `
      <div class="empty-state">
        <span class="e-ico">${icon('package')}</span>
        <h4>هنوز طرحی در کارتابل شما نیست</h4>
        <p>برای سفارش ترسیم نقشه اجرایی، ابتدا باید یک طرح را از طریق سفارش طراحی آنلاین بگیرید — چون نقشه دقیق، از روی لایه‌های فایل اصلی ترسیم می‌شود.</p>
        <a class="btn btn-primary" href="order-design.html">ثبت اولین سفارش طراحی</a>
      </div>`;
    document.getElementById('mapSubmit').disabled = true;
    return;
  }

  host.innerHTML = '<div class="select-grid">' + orders.map(o => `
    <div class="select-card" data-id="${o.id}">
      <span class="sc-check">${icon('check')}</span>
      <img class="sc-thumb" src="assets/img/portfolio/${o.thumb || 'p1'}.jpg" alt="طرح ${esc(o.title)}">
      <h4>${esc(o.title)}</h4>
      <div class="sc-meta">
        <span>${icon('file')} کد ${esc(o.id)}</span>
        <span>${icon('ruler')} ${fa(o.area || 0)} متر مربع</span>
        <span>${icon('info')} ${esc(o.status)}</span>
      </div>
    </div>`).join('') + '</div>';

  function summary(){
    const lvlName = level === 'full' ? 'کامل (با دیتیل)' : 'پایه';
    document.getElementById('msLevel').textContent = lvlName;
    if(!selected){
      ['msOrder','msArea','msPer','msTotal'].forEach(id => document.getElementById(id).textContent = '—');
      return;
    }
    const o = orders.find(x => x.id === selected);
    const per = GH.utils.tierPer(GH.DATA.tiers.map, o.area || 0) * (level === 'full' ? 1.18 : 1);
    document.getElementById('msOrder').textContent = o.title.length > 26 ? o.title.slice(0,26) + '…' : o.title;
    document.getElementById('msArea').textContent = fa(o.area || 0) + ' متر مربع';
    document.getElementById('msPer').textContent = money(Math.round(per)) + ' / متر';
    document.getElementById('msTotal').textContent = money(Math.round(per * (o.area || 0)));
  }

  host.addEventListener('click', e => {
    const card = e.target.closest('.select-card');
    if(!card) return;
    host.querySelectorAll('.select-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    selected = card.dataset.id;
    summary();
  });

  document.getElementById('mapLevel').addEventListener('change', e => {
    if(e.target.name === 'lvl'){ level = e.target.value; summary(); }
  });

  document.getElementById('mapSubmit').addEventListener('click', () => {
    if(!selected){ GH.toast('طرحی انتخاب نشده', 'ابتدا یکی از طرح‌های کارتابل را انتخاب کنید.', 'warn'); return; }
    const o = orders.find(x => x.id === selected);
    const per = GH.utils.tierPer(GH.DATA.tiers.map, o.area || 0) * (level === 'full' ? 1.18 : 1);
    const pending = {
      type:'map', refId:o.id, title:'نقشه اجرایی — ' + o.title, area:o.area, level,
      amount: Math.round(per * (o.area || 0)), thumb:o.thumb || 'p1'
    };
    localStorage.setItem('gh_pending', JSON.stringify(pending));
    GH.toast('سفارش آماده پرداخت', 'در حال انتقال به درگاه پرداخت امن…', 'success', 2200);
    setTimeout(() => location.href = 'checkout.html', 1200);
  });

  summary();
})();
