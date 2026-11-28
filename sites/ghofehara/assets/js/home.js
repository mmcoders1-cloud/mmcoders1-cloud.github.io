/* ============================================================
   غرفه‌آرا | home.js — نمونه‌کارها، طراحان، نظرات و مقالات صفحه اصلی
   ============================================================ */
(function(){
  const icon = GH.icon, esc = GH.utils.esc;

  /* تزریق آیکون‌های استاتیک */
  document.querySelectorAll('[data-ico]').forEach(el => el.innerHTML = icon(el.dataset.ico));
  document.querySelectorAll('[data-ico-inline]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icoInline)));
  document.querySelectorAll('.m-close').forEach(b => { if(!b.innerHTML.trim()) b.innerHTML = icon('x'); });
  document.querySelectorAll('[data-slider-prev]').forEach(b => b.innerHTML = icon('chevronRight'));
  document.querySelectorAll('[data-slider-next]').forEach(b => b.innerHTML = icon('chevronLeft'));

  /* مارکی: تکثیر برای حلقه بی‌وقفه */
  const track = document.querySelector('[data-marquee]');
  if(track) track.innerHTML += track.innerHTML;

  /* ---------- نمونه‌کارها ---------- */
  const portfolio = [
    {t:'غرفه جزیره پارس‌تک',       expo:'الکامپ ۱۴۰۴',            cat:'island',   thumb:'p1', area:'۳۶ متر'},
    {t:'غرفه کرو برند آرامیس',      expo:'ایران بیوتی ۱۴۰۴',       cat:'island',   thumb:'p2', area:'۲۴ متر'},
    {t:'غرفه دوطبقه آریا فولاد',    expo:'نمایشگاه ساختمان',       cat:'deck',     thumb:'p3', area:'۶۴ متر'},
    {t:'غرفه جزیره سبزِ چرخه',      expo:'آگروفود ۱۴۰۴',           cat:'island',   thumb:'p4', area:'۴۹ متر'},
    {t:'غرفه خطی مِدلاین',          expo:'نمایشگاه مد و پوشاک',    cat:'linear',   thumb:'p5', area:'۱۸ متر'},
    {t:'غرفه جزیره نوآور',          expo:'تله‌کام ۱۴۰۴',           cat:'island',   thumb:'p6', area:'۴۵ متر'},
    {t:'غرفه دوطبقه زرین گالری',    expo:'ایران هلث ۱۴۰۴',         cat:'deck',     thumb:'p7', area:'۸۰ متر'},
    {t:'غرفه ویترین گیم‌لند',       expo:'پلی‌کان تهران',          cat:'showcase', thumb:'p8', area:'۳۶ متر'}
  ];
  const grid = document.getElementById('pfGrid');
  const catName = {island:'جزیره', linear:'خطی', deck:'دوطبقه', showcase:'ویترین'};
  const renderPf = f => {
    grid.innerHTML = portfolio.filter(p => f === 'all' || p.cat === f).map((p,i) => `
      <article class="portfolio-card reveal in" data-tilt data-lb="${i}" style="transition-delay:${(i%3)*0.06}s">
        <div class="thumb"><img src="assets/img/portfolio/${p.thumb}.jpg" alt="نمونه طراحی ${esc(p.t)}" loading="lazy">
          <div class="overlay"><span class="view">${icon('eye')} مشاهده رندر</span></div>
        </div>
        <div class="meta">
          <div><h4>${esc(p.t)}</h4><span class="muted small">${esc(p.expo)}</span></div>
          <span class="chip">${catName[p.cat]} · ${p.area}</span>
        </div>
      </article>`).join('');
    bindLightbox();
  };
  function bindLightbox(){
    grid.querySelectorAll('[data-lb]').forEach(card => card.addEventListener('click', () => {
      const p = portfolio[+card.dataset.lb];
      document.getElementById('lbImg').src = 'assets/img/portfolio/' + p.thumb + '.jpg';
      document.getElementById('lbTitle').textContent = p.t;
      document.getElementById('lbMeta').textContent = p.expo + ' · ' + catName[p.cat] + ' · متراژ ' + p.area;
      GH.modal.open('lightbox');
    }));
  }
  renderPf('all');
  document.querySelectorAll('#pfFilters [data-pf]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('#pfFilters .tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    renderPf(btn.dataset.pf);
  }));

  /* ---------- اسلایدر طراحان ---------- */
  const dSlider = document.getElementById('designerSlider');
  if(dSlider){
    dSlider.innerHTML = GH.DATA.designers.slice(0,4).map(d => `
      <article class="card hover designer-card">
        <div class="d-top">
          <div class="avatar ${d.av.replace('avatar ','')} ${d.online?'online':''}"><img src="assets/img/team/${d.id}.jpg" alt="${esc(d.name)}" loading="lazy"></div>
          <div><h4>${esc(d.name)}</h4><span class="role">${esc(d.role)}</span>
            <div class="rating">${icon('star')} ${d.rating.toLocaleString('fa-IR')} <span class="muted">(${d.projects.toLocaleString('fa-IR')} پروژه)</span></div></div>
        </div>
        <div class="d-stats">
          <div><b>${d.years.toLocaleString('fa-IR')} سال</b><span>سابقه</span></div>
          <div><b>${d.win.toLocaleString('fa-IR')}٪</b><span>رضایت کارفرما</span></div>
          <div><b>${d.win.toLocaleString('fa-IR')}+</b><span>طرح موفق</span></div>
        </div>
        <div class="mini-thumbs">${d.thumbs.map(t => `<img src="assets/img/portfolio/${t}.jpg" alt="نمونه کار ${esc(d.name)}" loading="lazy">`).join('')}</div>
        <div class="d-foot">
          <div class="d-price">شروع از <b>${GH.utils.money(d.rate)}</b></div>
          <a class="btn btn-primary btn-sm" href="designers.html#d-${d.id}">شروع پروژه با ${esc(d.name.split(' ')[0])}</a>
        </div>
      </article>`).join('');
  }

  /* ---------- نظرات ---------- */
  const tSlider = document.getElementById('testiSlider');
  if(tSlider){
    tSlider.innerHTML = GH.DATA.testimonials.map((t,i) => `
      <article class="testimonial-card">
        <span class="quote-ico">${icon('message')}</span>
        <p>${esc(t.text)}</p>
        <div class="t-who">
          <div class="avatar ${['','a2','a3','a4'][i%4]}" style="width:44px;height:44px;font-size:.9rem;border-radius:13px">${t.name.charAt(0)}</div>
          <div><b>${esc(t.name)}</b><span>${esc(t.role)}</span></div>
          <div class="rating" style="margin-inline-start:auto">${icon('star')}۵٫۰</div>
        </div>
      </article>`).join('');
  }

  /* ---------- مقالات ---------- */
  const aGrid = document.getElementById('homeArticles');
  if(aGrid){
    aGrid.innerHTML = GH.DATA.articles.slice(0,3).map(a => `
      <article class="card hover article-card reveal in">
        <div class="thumb"><img src="assets/img/blog/${a.cover}.jpg" alt="کاور مقاله ${esc(a.title)}" loading="lazy"></div>
        <div class="a-body">
          <div class="a-meta"><span class="badge badge-violet">${esc(a.cat)}</span><span>${icon('clock')} ${a.mins.toLocaleString('fa-IR')} دقیقه مطالعه</span></div>
          <h4><a href="article.html?id=${a.id}">${esc(a.title)}</a></h4>
          <p>${esc(a.excerpt)}</p>
          <a class="more" href="article.html?id=${a.id}">ادامه مطلب ${icon('chevronLeft')}</a>
        </div>
      </article>`).join('');
  }
})();
