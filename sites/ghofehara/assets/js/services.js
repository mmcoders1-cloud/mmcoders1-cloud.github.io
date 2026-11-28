/* ============================================================
   غرفه‌آرا | services.js — گالری طرح‌های آماده، سبد خرید و آیکون‌ها
   ============================================================ */
(function(){
  const icon = GH.icon, esc = GH.utils.esc, money = GH.utils.money;

  /* آیکون‌های استاتیک */
  document.querySelectorAll('[data-ico-check]').forEach(el => el.outerHTML = icon('checkCircle'));
  document.querySelectorAll('[data-ico-plus]').forEach(el => el.innerHTML = icon('plus'));
  document.querySelectorAll('.m-close').forEach(b => { if(!b.innerHTML.trim()) b.innerHTML = icon('x'); });

  /* ---------- گالری طرح‌های آماده ---------- */
  const planGrid = document.getElementById('planGrid');
  const cart = GH.db.get().cart;

  const renderPlans = f => {
    planGrid.innerHTML = GH.DATA.plans.filter(p => f === 'all' || p.cat === f).map(p => `
      <article class="card hover plan-card reveal in">
        <div class="thumb">
          <img src="assets/img/portfolio/${p.thumb}.jpg" alt="طرح آماده ${esc(p.title)}" loading="lazy">
          <span class="plan-flag badge badge-cyan">${esc(p.cat)}</span>
        </div>
        <div class="plan-body">
          <div class="between"><h4 class="h3" style="font-size:1.02rem">${esc(p.title)}</h4><span class="chip">${esc(p.code)}</span></div>
          <p class="muted" style="font-size:.84rem;flex:1">${esc(p.desc)}</p>
          <div class="plan-specs">
            <div><b>${p.area.toLocaleString('fa-IR')}</b><span>متر مربع</span></div>
            <div><b>${p.floors.toLocaleString('fa-IR')}</b><span>طبقه</span></div>
            <div><b>۲ روز</b><span>زمان تحویل</span></div>
          </div>
          <div class="between">
            <div class="price">${money(p.price)}<br><small>پرداخت یک‌باره</small></div>
          </div>
          <div class="actions">
            <button class="btn btn-primary btn-sm" data-buy="${p.code}">${icon('card')} خرید فوری</button>
            <button class="btn btn-ghost btn-sm" data-add="${p.code}">${icon('cart')} افزودن به سبد</button>
          </div>
        </div>
      </article>`).join('');
    bindPlanButtons();
  };

  function bindPlanButtons(){
    planGrid.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
      GH.db.addToCart(b.dataset.add);
      GH.toast('به سبد اضافه شد', 'طرح ' + b.dataset.add + ' به سبد خرید اضافه شد.', 'success');
      b.innerHTML = icon('check') + ' در سبد';
      setTimeout(() => b.innerHTML = icon('cart') + ' افزودن به سبد', 1800);
    });
    planGrid.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
      const plan = GH.DATA.plans.find(p => p.code === b.dataset.buy);
      const pending = {
        type:'plan', title:'خرید طرح آماده ' + plan.code + ' — ' + plan.title,
        amount: plan.price, items:[{code:plan.code, title:plan.title, amount:plan.price}], thumb:plan.thumb
      };
      localStorage.setItem('gh_pending', JSON.stringify(pending));
      location.href = 'checkout.html';
    });
  }
  renderPlans('all');
  document.querySelectorAll('#planFilters [data-plan]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('#planFilters .tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    renderPlans(btn.dataset.plan);
  }));
})();
