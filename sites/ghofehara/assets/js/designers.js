/* ============================================================
   غرفه‌آرا | designers.js — لیست طراحان، رزومه، شروع پروژه، مسابقه
   ============================================================ */
(function(){
  const icon = GH.icon, esc = GH.utils.esc, fa = GH.utils.fa, money = GH.utils.money;

  /* آیکون‌ها */
  document.querySelectorAll('[data-ico-a]').forEach(el => el.innerHTML = icon('wallet'));
  document.querySelectorAll('[data-ico-b]').forEach(el => el.innerHTML = icon('pen'));
  document.querySelectorAll('[data-ico-c]').forEach(el => el.innerHTML = icon('checkCircle'));
  document.querySelectorAll('.m-close').forEach(b => { if(!b.innerHTML.trim()) b.innerHTML = icon('x'); });

  /* ---------- لیست طراحان ---------- */
  const grid = document.getElementById('designerGrid');
  const countEl = document.getElementById('dCount');
  let tag = 'all', q = '';

  function renderList(){
    const list = GH.DATA.designers.filter(d =>
      (tag === 'all' || d.tags.includes(tag)) &&
      (!q || d.name.includes(q) || d.role.includes(q) || d.skills.join(' ').includes(q)));
    countEl.textContent = fa(list.length) + ' طراح';
    if(!list.length){
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><span class="e-ico">' + icon('search') + '</span><h4>طراحی با این مشخصات پیدا نشد</h4><p>عبارت دیگری را جستجو کنید یا فیلتر تخصص را بردارید.</p></div>';
      return;
    }
    grid.innerHTML = list.map((d,i) => `
      <article class="card hover designer-card reveal in" id="d-${d.id}" style="transition-delay:${(i%2)*0.08}s">
        <div class="d-top">
          <div class="avatar ${d.av.replace('avatar ','')} ${d.online?'online':''}"><img src="assets/img/team/${d.id}.jpg" alt="${esc(d.name)}" loading="lazy"></div>
          <div style="flex:1">
            <div class="between"><h4>${esc(d.name)}</h4><span class="rating">${icon('star')} ${d.rating.toLocaleString('fa-IR')}</span></div>
            <span class="role">${esc(d.role)}</span>
          </div>
        </div>
        <p class="muted" style="font-size:.86rem">${esc(d.bio)}</p>
        <div class="skills">${d.tags.map(t => '<span class="chip">' + esc(t) + '</span>').join('')}${d.online ? '<span class="chip" style="color:var(--green)">آنلاین — پاسخ سریع</span>' : ''}</div>
        <div class="d-stats">
          <div><b>${d.projects.toLocaleString('fa-IR')}</b><span>پروژه موفق</span></div>
          <div><b>${d.years.toLocaleString('fa-IR')} سال</b><span>سابقه</span></div>
          <div><b>${d.win.toLocaleString('fa-IR')}٪</b><span>رضایت کارفرما</span></div>
        </div>
        <div class="mini-thumbs">${d.thumbs.map(t => `<img src="assets/img/portfolio/${t}.jpg" alt="نمونه کار ${esc(d.name)}" loading="lazy">`).join('')}</div>
        <div class="d-foot">
          <div class="d-price">شروع از <b>${money(d.rate)}</b></div>
          <div class="flex" style="gap:8px">
            <button class="btn btn-ghost btn-sm" data-resume="${d.id}">${icon('user')} رزومه</button>
            <button class="btn btn-primary btn-sm" data-hire="${d.id}">${icon('zap')} شروع پروژه</button>
          </div>
        </div>
      </article>`).join('');
    bindCards();
  }

  function bindCards(){
    grid.querySelectorAll('[data-resume]').forEach(b => b.onclick = () => openResume(b.dataset.resume));
    grid.querySelectorAll('[data-hire]').forEach(b => b.onclick = () => openHire(b.dataset.hire));
  }
  document.getElementById('dSearch').addEventListener('input', GH.utils.debounce(e => { q = e.target.value.trim(); renderList(); }, 200));
  document.querySelectorAll('#dTags [data-tag]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('#dTags .tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active'); tag = btn.dataset.tag; renderList();
  }));
  renderList();

  /* ---------- مودال رزومه ---------- */
  function openResume(id){
    const d = GH.DATA.designers.find(x => x.id === id);
    document.getElementById('resumeBox').innerHTML = `
      <div class="m-head"><h3>رزومه ${esc(d.name)}</h3><button class="m-close" aria-label="بستن"></button></div>
      <div class="resume-head">
        <div class="avatar ${d.av.replace('avatar ','')} ${d.online?'online':''}"><img src="assets/img/team/${d.id}.jpg" alt="${esc(d.name)}" loading="lazy"></div>
        <div>
          <h3 style="font-size:1.1rem">${esc(d.name)}</h3>
          <span class="role" style="color:var(--cyan);font-size:.85rem">${esc(d.role)}</span>
          <div class="rating mt-1">${icon('star')} ${d.rating.toLocaleString('fa-IR')} از ۵ <span class="muted small">(${d.projects.toLocaleString('fa-IR')} پروژه تکمیل‌شده)</span></div>
        </div>
      </div>
      <div class="resume-tabs" data-tab-group="resume">
        <button class="tab active" data-tab="bio">درباره من</button>
        <button class="tab" data-tab="resume">سوابق تحصیلی و شغلی</button>
        <button class="tab" data-tab="work">نمونه‌کارها</button>
      </div>
      <div>
        <div class="resume-pane active" data-tab-pane="bio">
          <p class="muted" style="font-size:.92rem">${esc(d.bio)}</p>
          <div class="skills mt-2">${d.skills.map(s => '<span class="chip">' + esc(s) + '</span>').join('')}</div>
        </div>
        <div class="resume-pane" data-tab-pane="resume">
          <div class="timeline">
            ${d.resume.map(r => `<div class="t-item"><span class="t-date">${esc(r.y)}</span><h5>${esc(r.t)}</h5><p>${esc(r.d)}</p></div>`).join('')}
          </div>
        </div>
        <div class="resume-pane" data-tab-pane="work">
          <div class="grid grid-2" style="gap:12px">
            ${d.thumbs.concat(d.thumbs.slice(0,1)).map(t => `<img src="assets/img/portfolio/${t}.jpg" alt="نمونه کار ${esc(d.name)}" style="border-radius:13px;border:1px solid var(--line)">`).join('')}
          </div>
        </div>
      </div>
      <div class="flex mt-3" style="justify-content:space-between;flex-wrap:wrap">
        <div class="d-price">نرخ شروع پروژه: <b style="color:var(--amber)">${money(d.rate)}</b></div>
        <button class="btn btn-primary" data-hire="${d.id}">${icon('zap')} شروع پروژه با ${esc(d.name.split(' ')[0])}</button>
      </div>`;
    document.getElementById('resumeBox').querySelectorAll('[data-hire]').forEach(b => b.onclick = () => { GH.modal.close('resume'); openHire(b.dataset.hire); });
    GH.modal.open('resume');
  }

  /* ---------- مودال شروع پروژه ---------- */
  function openHire(id){
    const d = GH.DATA.designers.find(x => x.id === id);
    document.getElementById('hireBox').innerHTML = `
      <div class="m-head"><h3>درخواست شروع پروژه با ${esc(d.name)}</h3><button class="m-close" aria-label="بستن"></button></div>
      <form id="hireForm">
        <div class="field"><label>عنوان پروژه <i class="req">*</i></label><input class="input" id="hTitle" placeholder="مثال: طراحی غرفه ۴۸ متری نمایشگاه اکسپو" required><span class="err-msg">عنوان پروژه را وارد کنید</span></div>
        <div class="field-row">
          <div class="field"><label>متراژ غرفه (متر مربع)</label><input class="input" id="hArea" type="number" min="6" max="500" placeholder="۴۸"></div>
          <div class="field"><label>بودجه پیشنهادی (تومان) <i class="req">*</i></label><input class="input" id="hBudget" type="number" min="1000000" placeholder="۱۵۰۰۰۰۰۰" required><span class="err-msg">بودجه را وارد کنید</span></div>
        </div>
        <div class="field"><label>مهلت تحویل</label>
          <select class="select" id="hDeadline">
            <option>۳ روز کاری (فوری)</option><option selected>۷ روز کاری</option><option>۱۴ روز کاری</option><option>ماه آینده</option>
          </select>
        </div>
        <div class="field"><label>توضیحات پروژه</label><textarea class="textarea" id="hDesc" placeholder="نام نمایشگاه، سبک موردنظر، محصولات نمایشی و هر نکته‌ای که طراح باید بداند…"></textarea></div>
        <label class="card" style="display:flex;gap:14px;align-items:flex-start;cursor:pointer;padding:16px">
          <input type="checkbox" id="hEscrow" checked style="accent-color:var(--primary);width:18px;height:18px;margin-top:5px">
          <span><b style="font-size:.9rem">پرداخت امانی (Escrow)</b>
          <span class="muted small" style="display:block">هزینه پروژه نزد غرفه‌آرا امانت می‌ماند و فقط پس از تحویل و رضایت شما به طراح پرداخت می‌شود. (پیشنهاد می‌شود)</span></span>
        </label>
        <button class="btn btn-primary btn-block mt-2" type="submit">ارسال درخواست پروژه</button>
        <p class="muted small mt-2 center">طراح حداکثر تا ۲۴ ساعت پاسخ می‌دهد؛ پس از توافق، پرداخت امانی انجام می‌شود.</p>
      </form>`;
    document.getElementById('hireForm').onsubmit = e => {
      e.preventDefault();
      const f = e.target;
      if(!GH.validate(f)) return;
      const title = document.getElementById('hTitle').value.trim();
      const area = +document.getElementById('hArea').value || 0;
      const budget = +document.getElementById('hBudget').value || 0;
      const deadline = document.getElementById('hDeadline').value;
      const desc = document.getElementById('hDesc').value.trim();
      const escrow = document.getElementById('hEscrow').checked;
      if(escrow && budget > 0){
        localStorage.setItem('gh_pending', JSON.stringify({
          type:'project', designer:d.name, title:'پروژه با طراح: ' + d.name + ' — ' + title,
          amount:budget, area, deadline, desc, escrow:true, thumb:d.thumbs[0]
        }));
        GH.modal.close('hire');
        GH.toast('بریف ثبت شد', 'در حال انتقال به درگاه برای بلوکه‌کردن امانی هزینه پروژه…', 'success', 2200);
        setTimeout(() => location.href = 'checkout.html', 1300);
      } else {
        GH.db.addOrder({
          id: GH.utils.uid('GD'), type:'project', designer:d.name, title:'پروژه با طراح: ' + d.name + ' — ' + title,
          area, price:budget, status:'در انتظار پاسخ طراح', progress:5, date:GH.now(), thumb:d.thumbs[0]
        });
        GH.modal.close('hire');
        GH.toast('درخواست ارسال شد', d.name + ' تا ۲۴ ساعت آینده به بریف شما پاسخ می‌دهد.', 'success');
        setTimeout(() => location.href = 'dashboard.html', 1600);
      }
    };
    GH.modal.open('hire');
  }

  /* ---------- مسابقه‌ها ---------- */
  const cGrid = document.getElementById('contestGrid');
  cGrid.innerHTML = GH.DATA.competitions.map(c => `
    <article class="card hover reveal in">
      <div class="between mb-2">
        <span class="badge badge-amber">${icon('trophy')} جایزه ${money(c.prize)}</span>
        <span class="badge badge-rose">${icon('clock')} ${esc(c.deadline)} تا مهلت</span>
      </div>
      <h3 class="h3" style="font-size:1.08rem">${esc(c.title)}</h3>
      <p class="muted" style="font-size:.87rem;margin-top:8px">${esc(c.desc)}</p>
      <div class="d-stats mt-2">
        <div><b>${c.entries.toLocaleString('fa-IR')}</b><span>طراح شرکت‌کننده</span></div>
        <div><b>${fa(c.area)}</b><span>متر مربع</span></div>
        <div><b>${esc(c.industry)}</b><span>صنعت</span></div>
      </div>
      <div class="mini-thumbs mt-2">${c.thumbs.map(t => `<img src="assets/img/portfolio/${t}.jpg" alt="آثار مسابقه" loading="lazy">`).join('')}</div>
      <div class="flex mt-2" style="justify-content:space-between;flex-wrap:wrap">
        <button class="btn btn-ghost btn-sm" data-entries="${c.id}">${icon('eye')} مشاهده آثار ارسالی</button>
        <span class="chip">امانت نزد سایت تا انتخاب برنده</span>
      </div>
    </article>`).join('');

  cGrid.querySelectorAll('[data-entries]').forEach(b => b.onclick = () => {
    const c = GH.DATA.competitions.find(x => x.id === b.dataset.entries);
    const thumbs = [];
    for(let i = 0; i < 6; i++) thumbs.push(c.thumbs[i % c.thumbs.length]);
    document.getElementById('entriesBox').innerHTML = `
      <div class="m-head"><h3>آثار ارسالی — ${esc(c.title)}</h3><button class="m-close" aria-label="بستن"></button></div>
      <p class="muted small mb-2">نمونه‌ای از کانسپت‌های دریافتی طراحان. به‌عنوان کارفرما، برنده را انتخاب کنید تا مراحل تسویه آغاز شود.</p>
      <div class="grid grid-2" style="gap:12px">
        ${thumbs.map((t, i) => `
          <div class="select-card" data-win="${i}">
            <span class="sc-check">${icon('check')}</span>
            <img class="sc-thumb" src="assets/img/portfolio/${t}.jpg" alt="اثر شماره ${fa(i+1)}">
            <h4>طراح میهمان ${fa(i+1)}</h4>
            <div class="sc-meta"><span>${icon('star')} امتیاز داوری ${((4.5 + (i%5)/10).toFixed(1)).replace('.','٫')}</span></div>
          </div>`).join('')}
      </div>`;
    document.getElementById('entriesBox').querySelectorAll('[data-win]').forEach(card => card.onclick = () => {
      GH.modal.close('entries');
      GH.toast('برنده انتخاب شد', 'پرداخت امانی پس از تحویل نهایی، به حساب طراح برنده آزاد می‌شود.', 'success');
    });
    GH.modal.open('entries');
  });

  /* فرم مسابقه جدید */
  document.getElementById('newContestForm').onsubmit = e => {
    e.preventDefault();
    if(!GH.validate(e.target)) return;
    GH.modal.close('newContest');
    GH.toast('مسابقه ثبت شد (نسخه نمایشی)', 'بریف شما پس از تأیید پشتیبانی منتشر و طراحان دعوت می‌شوند.', 'success');
  };
})();
