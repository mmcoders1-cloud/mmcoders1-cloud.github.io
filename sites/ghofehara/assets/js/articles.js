/* ============================================================
   غرفه‌آرا | articles.js — لیست مقالات + صفحه تک‌مقاله
   ============================================================ */
(function(){
  const icon = GH.icon, esc = GH.utils.esc;
  const iconFill = {instagram:'instagram', linkedin:'linkedin', telegram:'telegram'};

  /* آیکون‌های اشتراک‌گذاری */
  const shareRow = document.getElementById('shareRow');
  if(shareRow){
    shareRow.querySelectorAll('a').forEach(a => {
      const label = a.getAttribute('aria-label');
      if(label && iconFill[label.toLowerCase()]) a.innerHTML = icon(iconFill[label.toLowerCase()]);
    });
    const cp = document.getElementById('copyLink');
    if(cp){ cp.innerHTML = icon('layers'); cp.onclick = e => { e.preventDefault(); GH.toast('لینک کپی شد', 'لینک مقاله برای اشتراک‌گذاری آماده است.', 'success', 2400); }; }
  }

  /* ---------- صفحه لیست مقالات ---------- */
  const grid = document.getElementById('artGrid');
  if(grid){
    const render = f => {
      grid.innerHTML = GH.DATA.articles.filter(a => f === 'all' || a.cat === f).map(a => `
        <article class="card hover article-card reveal in">
          <div class="thumb"><a href="article.html?id=${a.id}"><img src="assets/img/blog/${a.cover}.jpg" alt="کاور مقاله ${esc(a.title)}" loading="lazy"></a></div>
          <div class="a-body">
            <div class="a-meta"><span class="badge badge-violet">${esc(a.cat)}</span><span>${icon('clock')} ${a.mins.toLocaleString('fa-IR')} دقیقه</span><span>${icon('eye')} ${esc(a.views)}</span></div>
            <h4><a href="article.html?id=${a.id}">${esc(a.title)}</a></h4>
            <p>${esc(a.excerpt)}</p>
            <a class="more" href="article.html?id=${a.id}">ادامه مطلب ${icon('chevronLeft')}</a>
          </div>
        </article>`).join('');
    };
    render('all');
    document.querySelectorAll('#artFilters [data-art]').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('#artFilters .tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      render(btn.dataset.art);
    }));
  }

  /* ---------- صفحه تک‌مقاله ---------- */
  const body = document.getElementById('aBody');
  if(body){
    const id = +(new URLSearchParams(location.search).get('id')) || GH.DATA.articles[0].id;
    const a = GH.DATA.articles.find(x => x.id === id) || GH.DATA.articles[0];
    document.title = a.title + ' | مجله غرفه‌آرا';
    document.getElementById('aCrumb').textContent = a.title.length > 28 ? a.title.slice(0, 28) + '…' : a.title;
    document.getElementById('aCat').textContent = a.cat;
    document.getElementById('aTitle').textContent = a.title;
    document.getElementById('aCover').src = 'assets/img/blog/' + a.cover + '.jpg';
    document.getElementById('aCover').alt = 'کاور مقاله ' + a.title;
    document.getElementById('aDate').innerHTML = icon('calendar') + ' ' + esc(a.date);
    document.getElementById('aMins').innerHTML = icon('clock') + ' ' + a.mins.toLocaleString('fa-IR') + ' دقیقه مطالعه';
    document.getElementById('aViews').innerHTML = icon('eye') + ' ' + esc(a.views) + ' بازدید';
    body.innerHTML = a.content;

    const rel = GH.DATA.articles.filter(x => x.id !== a.id).slice(0, 3);
    document.getElementById('relatedGrid').innerHTML = rel.map(r => `
      <article class="card hover article-card">
        <div class="thumb"><a href="article.html?id=${r.id}"><img src="assets/img/blog/${r.cover}.jpg" alt="${esc(r.title)}" loading="lazy"></a></div>
        <div class="a-body">
          <div class="a-meta"><span class="badge badge-violet">${esc(r.cat)}</span><span>${icon('clock')} ${r.mins.toLocaleString('fa-IR')} دقیقه</span></div>
          <h4><a href="article.html?id=${r.id}">${esc(r.title)}</a></h4>
          <a class="more" href="article.html?id=${r.id}">ادامه مطلب ${icon('chevronLeft')}</a>
        </div>
      </article>`).join('');
  }
})();
