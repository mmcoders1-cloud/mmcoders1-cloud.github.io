/* ============================================================
   غرفه‌آرا | dashboard.js — کارتابل: سفارش‌ها، فیلترها، پیامک‌ها
   ============================================================ */
(function(){
  const icon = GH.icon, esc = GH.utils.esc, fa = GH.utils.fa, money = GH.utils.money;
  const icoMap = {'data-ico-layers':'layers','data-ico-pen':'pen','data-ico-ruler':'ruler','data-ico-package':'package','data-ico-user':'user','data-ico-sms':'sms','data-ico-check':'checkCircle'};
  Object.entries(icoMap).forEach(([a, n]) => document.querySelectorAll('[' + a + ']').forEach(el => el.innerHTML = icon(n)));
  document.querySelectorAll('.m-close').forEach(b => { if(!b.innerHTML.trim()) b.innerHTML = icon('x'); });
  document.querySelectorAll('[data-slider-prev]').forEach(b => b.innerHTML = icon('chevronRight'));
  document.querySelectorAll('[data-slider-next]').forEach(b => b.innerHTML = icon('chevronLeft'));

  const user = GH.db.get().user;
  document.getElementById('dashName').textContent = user ? user.name : 'کاربر دمو';
  document.getElementById('dashPhone').textContent = user && user.phone ? user.phone : '۰۹۱۲۰۰۰۰۰۰۰';
  /* آواتار با عکس واقعی در HTML ثابت است */

  const content = document.getElementById('dashContent');
  const title = document.getElementById('dashTitle');
  const typeNames = {design:'طراحی غرفه', map:'نقشه اجرایی', plan:'طرح آماده', project:'پروژه طراح'};
  const typeIcons = {design:'pen', map:'ruler', plan:'package', project:'user'};
  let filter = 'all';

  function escrowTotal(){
    return GH.db.orders().filter(o => o.escrow && o.status !== 'تحویل شده').reduce((s, o) => s + (o.price || 0), 0);
  }

  function renderCounts(){
    const orders = GH.db.orders();
    document.querySelector('[data-count="all"]').textContent = fa(orders.length);
    ['design','map','plan','project'].forEach(t => {
      document.querySelector('[data-count="' + t + '"]').textContent = fa(orders.filter(o => o.type === t).length);
    });
    document.querySelector('[data-count="sms"]').textContent = fa(GH.db.get().sms.length);
    document.getElementById('walletAmount').textContent = money(escrowTotal());
  }

  function orderCard(o){
    const meta = GH.statusMeta(o.status);
    const ready = (o.progress || 0) >= 100;
    const actions = [];
    if(o.type === 'design' && o.status === 'تحویل شده')
      actions.push('<a class="btn btn-ghost btn-sm" href="order-map.html">' + icon('ruler') + ' سفارش نقشه اجرایی</a>');
    if(ready)
      actions.push('<button class="btn btn-success btn-sm" data-preview="' + o.id + '">' + icon('eye') + ' مشاهده و دانلود</button>');
    else if(o.type === 'project')
      actions.push('<span class="badge badge-amber">' + icon('wallet') + ' امانت نزد سایت</span>');
    else
      actions.push('<button class="btn btn-ghost btn-sm" disabled>' + icon('clock') + ' در انتظار آماده‌سازی</button>');
    return `
      <article class="card hover order-card reveal in">
        <div class="o-head">
          <div class="flex" style="gap:12px">
            <span class="pt-ico" style="width:42px;height:42px;border-radius:13px;background:rgba(139,92,246,.14);border:1px solid rgba(139,92,246,.4);display:flex;align-items:center;justify-content:center;color:var(--primary)">${icon(typeIcons[o.type] || 'file')}</span>
            <div>
              <h4>${esc(o.title)}</h4>
              <span class="o-code">کد سفارش: ${esc(o.id)} · ثبت: ${esc(o.date || '')}</span>
            </div>
          </div>
          <span class="badge ${meta.cls}">${esc(o.status)}</span>
        </div>
        <div class="o-specs">
          <span>${icon('package')} ${typeNames[o.type] || o.type}</span>
          ${o.area ? '<span>' + icon('ruler') + ' ' + fa(o.area) + ' متر مربع</span>' : ''}
          ${o.designer ? '<span>' + icon('user') + ' طراح: ' + esc(o.designer) + '</span>' : ''}
          ${o.style ? '<span>' + icon('sparkles') + ' ' + esc(o.style) + '</span>' : ''}
          <span>${icon('wallet')} ${money(o.price || o.amount || 0)}</span>
        </div>
        <div>
          <div class="prog-row"><span>پیشرفت پروژه</span><b>${fa(o.progress || 0)}٪</b></div>
          <div class="progress"><i style="width:${o.progress || 0}%"></i></div>
        </div>
        <div class="o-foot">
          <div class="o-price">${money(o.price || o.amount || 0)}</div>
          <div class="flex" style="gap:8px;flex-wrap:wrap">${actions.join('')}</div>
        </div>
      </article>`;
  }

  function render(){
    renderCounts();
    const orders = GH.db.orders();
    if(filter === 'sms'){
      title.textContent = 'پیامک‌های اطلاع‌رسانی';
      const sms = GH.db.get().sms;
      content.innerHTML = '<div class="sms-feed">' + (sms.length ? sms.map(s => `
        <div class="sms-item reveal in">
          <span class="s-ico">${icon('sms')}</span>
          <div style="flex:1"><b>${esc(s.title)}</b><p>${esc(s.body)}</p></div>
          <span class="s-date">${esc(s.date)}</span>
        </div>`).join('') : '<div class="empty-state"><span class="e-ico">' + icon('sms') + '</span><h4>پیامکی ثبت نشده</h4><p>پس از ثبت سفارش‌ها، اطلاع‌رسانی‌ها اینجا نمایش داده می‌شوند.</p></div>') + '</div>';
      return;
    }
    const list = filter === 'all' ? orders : orders.filter(o => o.type === filter);
    title.textContent = filter === 'all' ? 'همه سفارش‌ها' : typeNames[filter];
    content.innerHTML = list.length
      ? '<div class="order-list">' + list.map(orderCard).join('') + '</div>'
      : '<div class="empty-state"><span class="e-ico">' + icon('package') + '</span><h4>سفارشی در این دسته ندارید</h4><p>با اولین سفارش، وضعیت و فایل‌های پروژه همین‌جا نمایش داده می‌شود.</p><a class="btn btn-primary" href="order-design.html">ثبت اولین سفارش</a></div>';
    bindActions();
  }

  function bindActions(){
    content.querySelectorAll('[data-preview]').forEach(b => b.onclick = () => {
      const o = GH.db.orders().find(x => x.id === b.dataset.preview);
      document.getElementById('pvTitle').textContent = 'تحویل سفارش ' + o.id;
      GH.modal.open('preview');
    });
  }
  document.getElementById('pvDownload').onclick = () => GH.toast('دانلود آغاز شد (دمو)', 'در نسخه واقعی، بسته ZIP فایل‌های نهایی دانلود می‌شود.', 'info');

  document.getElementById('dashMenu').addEventListener('click', e => {
    const btn = e.target.closest('[data-filter]');
    if(!btn) return;
    document.querySelectorAll('#dashMenu button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    render();
  });

  document.getElementById('resetDemo').onclick = () => {
    GH.db.clearAll();
    GH.toast('داده‌ها بازنشانی شد', 'سفارش‌های نمونه دوباره بارگذاری می‌شوند.', 'info', 2000);
    setTimeout(() => location.reload(), 900);
  };

  render();

  /* اگر با پارامتر paid=1 آمدیم (بازگشت از پرداخت موفق) */
  if(new URLSearchParams(location.search).get('paid')){
    GH.toast('پرداخت موفق', 'سفارش شما ثبت شد و در کارتابل قابل پیگیری است.', 'success');
  }
})();
