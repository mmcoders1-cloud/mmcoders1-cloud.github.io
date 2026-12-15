/* ===== منطق صفحه‌به‌صفحه دموی رشدانه ===== */
'use strict';

const DOW = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const SLOTS = ['09:00', '10:30', '12:00', '15:00', '16:30', '17:30'];

/* ---------- خانه ---------- */
function homeInit() {
  $('#featured-grid').innerHTML = COURSES.slice(0, 3).map(courseCard).join('');
  $('#inst-grid').innerHTML = Object.keys(INSTRUCTORS).map(instructorCard).join('');
  $('#quotes-grid').innerHTML = TESTIMONIALS.map(t => `
    <div class="quote-card">
      ${starsHtml()}
      <p>${esc(t.text)}</p>
      <div class="quote-who"><img src="${t.img}" alt="${esc(t.name)}"><div><b>${esc(t.name)}</b><span>${esc(t.role)}</span></div></div>
    </div>`).join('');
  $('#posts-grid').innerHTML = POSTS.slice(0, 3).map(postCard).join('');
}

/* ---------- فهرست دوره‌ها ---------- */
function coursesInit() {
  const cats = ['همه', ...new Set(COURSES.map(c => c.cat))];
  const state = { cat: 'all', q: qparam('q') || '', sort: 'pop' };
  $('#course-chips').innerHTML = cats.map(c => `<button class="f-chip ${c === 'همه' ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('');
  $('#course-q').value = state.q;

  function apply() {
    let list = COURSES.filter(c => (state.cat === 'all' || c.cat === state.cat) && (!state.q || (c.title + c.cat + c.intro[0]).includes(state.q)));
    if (state.sort === 'cheap') list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === 'exp') list = [...list].sort((a, b) => b.price - a.price);
    if (state.sort === 'pop') list = [...list].sort((a, b) => b.students - a.students);
    const box = $('#courses-grid');
    if (!list.length) {
      box.innerHTML = `<div style="text-align:center;padding:60px 20px;color:var(--muted)" class="empty-box">${ico('search', 'ico-lg')}<p style="margin:12px 0 18px">دوره‌ای با این شرایط پیدا نشد؛ عبارت دیگری را امتحان کنید.</p><button class="btn btn-outline btn-sm" id="reset-filters">حذف فیلترها</button></div>`;
    } else box.innerHTML = list.map(courseCard).join('');
    Cart.sync();
  }
  $('#course-chips').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    $$('#course-chips .f-chip').forEach(x => x.classList.remove('on')); b.classList.add('on');
    state.cat = b.dataset.cat; apply();
  });
  $('#course-q').addEventListener('input', e => { state.q = e.target.value.trim(); apply(); });
  $('#course-sort').addEventListener('change', e => { state.sort = e.target.value; apply(); });
  document.addEventListener('click', e => { if (e.target.closest('#reset-filters')) { state.cat = 'all'; state.q = ''; $('#course-q').value = ''; $$('#course-chips .f-chip').forEach((x, i) => x.classList.toggle('on', i === 0)); apply(); } });
  apply();
}

/* ---------- جزئیات دوره ---------- */
function courseInit() {
  const c = COURSES.find(x => x.id === qparam('c'));
  if (!c) { location.replace('courses.html'); return; }
  const i = INSTRUCTORS[c.instructor];
  const off = c.old ? Math.round((1 - c.price / c.old) * 100) : 0;
  document.title = c.title + ' | ' + SITE.full;
  $('#crumb-cur').textContent = c.title;
  $('#course-root').innerHTML = `
  <div class="detail-cover"><img src="${c.img}" alt="${esc(c.title)}"><span class="chip">${esc(c.cat)}</span>${c.badge ? `<span class="chip chip-accent" style="inset-inline-start:auto;inset-inline-end:16px">${esc(c.badge)}</span>` : ''}</div>
  <div class="detail-grid">
    <div>
      <h1 class="d-title">${esc(c.title)}</h1>
      <div class="d-meta">
        <span>${starsHtml()}<b>${toFa(c.rating)}</b><span style="color:var(--muted)">(${toFa(c.reviews)} نظر)</span></span>
        <span>${ico('users')}${toFa(c.students.toLocaleString('en-US'))} دانش‌پذیر</span>
        <span>${ico('video')}${toFa(c.lessons)} درس</span>
        <span>${ico('clock')}${toFa(c.hours)} ساعت ویدیو</span>
        <span>${ico('bars')}سطح: ${esc(c.level)}</span>
      </div>
      <div class="d-instr">
        <img src="${i.img}" alt="${esc(i.name)}">
        <div><b>مدرس: ${esc(i.name)}</b><span>${esc(i.role)}</span></div>
        <a class="btn btn-outline btn-sm" href="about.html#team">درباره مدرس</a>
      </div>
      <div class="tabs" id="detail-tabs">
        <button class="tab-btn on" data-tab="t-intro">معرفی دوره</button>
        <button class="tab-btn" data-tab="t-curr">سرفصل‌ها (${toFa(c.curr.reduce((s, m) => s + m.ls.length, 0))} درس)</button>
        <button class="tab-btn" data-tab="t-inst">مدرس</button>
        <button class="tab-btn" data-tab="t-faq">پرسش‌های متداول</button>
      </div>
      <div class="tab-panel on" id="t-intro">
        <div class="prose">${c.intro.map(p => `<p>${esc(p)}</p>`).join('')}</div>
        <h3 style="font-size:17px;font-weight:800;margin:24px 0 12px">در این دوره چه چیزهایی یاد می‌گیرید؟</h3>
        <ul class="checklist">${c.learn.map(l => `<li>${ico('check')}<span>${esc(l)}</span></li>`).join('')}</ul>
        <h3 style="font-size:17px;font-weight:800;margin:24px 0 12px">این دوره برای چه کسانی مناسب است؟</h3>
        <ul class="checklist">${c.who.map(l => `<li>${ico('user')}<span>${esc(l)}</span></li>`).join('')}</ul>
      </div>
      <div class="tab-panel" id="t-curr">
        ${c.curr.map((m, mi) => `
        <div class="curr-module ${mi === 0 ? 'open' : ''}">
          <button type="button" class="curr-head">${ico('chev')}<span>${esc(m.t)}</span><span class="cnt">${toFa(m.ls.length)} درس</span></button>
          <div class="curr-lessons" ${mi === 0 ? '' : 'style="display:none"'}>
            ${m.ls.map((l, li) => `
            <div class="lesson ${l.free ? 'free-l' : ''}" ${l.free ? `data-video="${esc(l.t)}" data-poster="${c.img}" role="button" tabindex="0"` : ''}>
              <span class="lic ${l.free ? 'free' : ''}">${ico(l.free ? 'play' : 'lock')}</span>
              <span style="flex:1">${toFa(mi + 1)}.${toFa(li + 1)}. ${esc(l.t)}</span>
              ${l.free ? '<b>پیش‌نمایش رایگان</b>' : ''}<span class="dur">${l.d}</span>
            </div>`).join('')}
          </div>
        </div>`).join('')}
        <div class="guarantee" style="margin-top:16px">${ico('video')}<span>درس‌ها به‌صورت HD ضبط شده‌اند و بعد از ثبت‌نام، بلافاصله و با دسترسی مادام‌العمر در پنل شما فعال می‌شوند.</span></div>
      </div>
      <div class="tab-panel" id="t-inst">
        <div class="d-instr" style="margin-top:0"><img src="${i.img}" alt="${esc(i.name)}" style="width:76px;height:76px"><div><b>${esc(i.name)}</b><span>${esc(i.role)}</span></div></div>
        <div class="prose"><p>${esc(i.bio)}</p><p>مدرس در کنار تدریس، پروژه‌های مشاوره واقعی را در حوزه تخصص خود انجام می‌دهد و مثال‌های دوره از همین پروژه‌ها انتخاب شده‌اند تا محتوای آموزشی به دنیای واقعی کسب‌وکار نزدیک باشد.</p></div>
      </div>
      <div class="tab-panel" id="t-faq">
        ${c.faq.map(f => `<div class="faq-item"><button type="button">${esc(f.q)}${ico('chev')}</button><div class="ans">${esc(f.a)}</div></div>`).join('')}
      </div>
    </div>
    <aside>
      <div class="aside-card">
        <div class="price-box">
          ${c.price ? `<div class="big">${money(c.price)} <span class="unit">تومان</span></div>${off ? `<div class="off-line"><del>${money(c.old)}</del> — ${toFa(off)}٪ تخفیف دوره معرفی</div>` : ''}` : `<div class="big" style="color:var(--ok)">رایگان!</div><div class="off-line">بدون نیاز به پرداخت</div>`}
        </div>
        <button class="btn btn-primary btn-lg btn-block" data-add="${c.id}">${c.price ? 'افزودن به سبد خرید' : 'ثبت‌نام رایگان'}</button>
        ${c.price ? `<button class="btn btn-accent btn-block" style="margin-top:10px" data-buy="${c.id}">خرید سریع و پرداخت</button>` : ''}
        <ul class="aside-list" style="margin-top:20px">
          <li>${ico('video')}<span>${toFa(c.lessons)} درس ویدیویی HD</span></li>
          <li>${ico('clock')}<span>${toFa(c.hours)} ساعت محتوا — ${esc(c.weeks)} برنامه</span></li>
          <li>${ico('doc')}<span>قالب‌ها و برگه‌های تمرین قابل دانلود</span></li>
          <li>${ico('users')}<span>پرسش‌وپاسخ با مدرس + جلسه ماهانه</span></li>
          <li>${ico('award')}<span>گواهی پایان دوره (دوره‌های پولی)</span></li>
          <li>${ico('shield')}<span>ضمانت بازگشت وجه تا ۷ روز</span></li>
        </ul>
        <div class="guarantee">${ico('shield')}<span>اگر بعد از مشاهده ۳ درس اول احساس کردید دوره به دردتان نمی‌خورد، کل مبلغ بدون پرسش برگردانده می‌شود.</span></div>
      </div>
    </aside>
  </div>
  <section class="section" style="padding-bottom:0">
    <div class="sec-head"><div><span class="kicker">پیشنهاد مرتبط</span><h2 class="sec-title">دوره‌های دیگری که به کارتان می‌آیند</h2></div></div>
    <div class="grid grid-3" id="related-grid"></div>
  </section>`;
  $('#related-grid').innerHTML = COURSES.filter(x => x.id !== c.id).slice(0, 3).map(courseCard).join('');

  /* تب‌ها */
  $('#detail-tabs').addEventListener('click', e => {
    const b = e.target.closest('.tab-btn'); if (!b) return;
    $$('#detail-tabs .tab-btn').forEach(x => x.classList.remove('on')); b.classList.add('on');
    $$('#course-root .tab-panel').forEach(p => p.classList.toggle('on', p.id === b.dataset.tab));
  });
  /* خرید سریع */
  $('#course-root').addEventListener('click', e => {
    const b = e.target.closest('[data-buy]');
    if (b) { const id = b.dataset.buy; if (!Cart.ids().includes(id)) Cart.add(id); setTimeout(() => location.href = 'checkout.html', 400); }
  });
}

/* ---------- رزرو مشاوره ---------- */
function consultingInit() {
  const bk = { step: 1, svc: null, date: null, dateLabel: '', slot: null, code: null };
  const S = () => SERVICES.find(s => s.id === bk.svc);
  const faDay = new Intl.DateTimeFormat('fa-IR', { weekday: 'long', day: 'numeric', month: 'long' });
  const faDayN = new Intl.DateTimeFormat('fa-IR', { day: 'numeric' });
  const faMonth = new Intl.DateTimeFormat('fa-IR', { month: 'long', year: 'numeric' });
  const today = new Date(); today.setHours(0, 0, 0, 0);

  function stepsHtml() {
    const names = ['انتخاب خدمت', 'تاریخ و ساعت', 'اطلاعات شما'];
    return `<div class="steps" id="bk-steps">${names.map((n, i) => `<div class="step ${bk.step === i + 1 ? 'on' : bk.step > i + 1 ? 'done' : ''}"><span class="dot">${bk.step > i + 1 ? ico('check') : toFa(i + 1)}</span><span>${n}</span></div>`).join('')}</div>`;
  }
  function render() {
    const root = $('#bk-root');
    if (bk.step === 4) {
      root.innerHTML = `<div class="bk-confirm">
        <div class="ok-mark">${ico('check')}</div>
        <h2 style="font-size:22px;font-weight:900;margin-bottom:8px">نوبت شما با موفقیت ثبت شد</h2>
        <p style="color:var(--muted);font-size:14px">جزئیات نوبت به‌صورت نمونه ثبت شد. در نسخه اصلی، پیامک تایید و یادآوری ۲۴ ساعت قبل ارسال می‌شود.</p>
        <div class="track-code">${bk.code}</div>
        <p style="font-size:12.5px;color:var(--muted)">کد رهگیری نوبت</p>
        <div class="bk-summary" style="text-align:right;margin:22px auto;max-width:430px">
          <div class="sum-row"><span>خدمت</span><b>${esc(S().t)}</b></div>
          <div class="sum-row"><span>زمان</span><b>${esc(bk.dateLabel)} — ساعت ${bk.slot}</b></div>
          <div class="sum-row"><span>نام</span><b>${esc(bk.name)}</b></div>
          <div class="sum-row"><span>مبلغ جلسه</span><b>${money(S().p)} تومان</b></div>
        </div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <a class="btn btn-primary" href="index.html">صفحه اصلی</a>
          <button class="btn btn-outline" id="bk-again">رزرو نوبت جدید</button>
        </div>
      </div>`;
      $('#bk-steps-wrap').innerHTML = '';
      $('#bk-again').addEventListener('click', () => { bk.step = 1; bk.svc = bk.date = bk.slot = bk.code = null; render(); });
      return;
    }
    $('#bk-steps-wrap').innerHTML = stepsHtml();
    if (bk.step === 1) {
      root.innerHTML = `
        <p class="sec-sub" style="margin-bottom:22px">نوع جلسه مشاوره را انتخاب کنید. همه جلسات با مشاوران رسمی رشدانه برگزار می‌شود و خلاصه اقدامات، بعد از جلسه برایتان ارسال می‌شود.</p>
        ${SERVICES.map(s => `
        <div class="svc-card ${bk.svc === s.id ? 'on' : ''}" data-svc="${s.id}" role="button" tabindex="0">
          <span class="fic">${ico('briefcase')}</span>
          <div style="flex:1"><b>${esc(s.t)} <span class="chip chip-line" style="font-size:11px">${esc(s.dur)}</span></b><p>${esc(s.d)}</p></div>
          <span class="pr">${s.p ? money(s.p) + '<br><small style="font-weight:500;color:var(--muted);font-size:11px">تومان</small>' : 'رایگان'}</span>
        </div>`).join('')}
        <div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn btn-primary" id="bk-next" ${bk.svc ? '' : 'disabled'}>مرحله بعد ${ico('arrow')}</button></div>`;
      root.querySelectorAll('[data-svc]').forEach(el => el.addEventListener('click', () => { bk.svc = el.dataset.svc; $('#bk-next').disabled = false; root.querySelectorAll('.svc-card').forEach(x => x.classList.toggle('on', x.dataset.svc === bk.svc)); }));
      $('#bk-next').addEventListener('click', () => { bk.step = 2; render(); });
    }
    if (bk.step === 2) {
      root.innerHTML = `
        <div class="cal" id="bk-cal"></div>
        <div id="bk-slots"></div>
        <div style="display:flex;justify-content:space-between;margin-top:18px">
          <button class="btn btn-ghost" id="bk-back">${ico('arrow')} مرحله قبل</button>
          <button class="btn btn-primary" id="bk-next" ${bk.date && bk.slot ? '' : 'disabled'}>مرحله بعد ${ico('arrow')}</button>
        </div>`;
      buildCalendar($('#bk-cal'));
      $('#bk-back').addEventListener('click', () => { bk.step = 1; render(); });
      $('#bk-next').addEventListener('click', () => { bk.step = 3; render(); });
    }
    if (bk.step === 3) {
      root.innerHTML = `
        <form id="bk-form" novalidate>
          <div class="form-row">
            <div class="field"><label>نام و نام خانوادگی <span class="req">*</span></label><input name="name" type="text" value="${esc(store.get('rd_user', {}).name || '')}" placeholder="مثلاً: رضا کریمی"><div class="err-msg">نام را وارد کنید</div></div>
            <div class="field"><label>شماره موبایل <span class="req">*</span></label><input name="mobile" type="tel" style="direction:ltr;text-align:left" placeholder="09123456789"><div class="err-msg">شماره معتبر وارد کنید</div></div>
          </div>
          <div class="field"><label>موضوع مشاوره <span class="req">*</span></label><input name="subject" type="text" placeholder="مثلاً: قیمت‌گذاری محصولات تولیدی"><div class="err-msg">موضوع را بنویسید</div></div>
          <div class="field"><label>توضیح کوتاه (اختیاری)</label><textarea name="note" placeholder="چند خط درباره وضعیت فعلی کسب‌وکار و پرسش اصلی شما"></textarea></div>
          <label class="check-line" style="margin-bottom:18px"><input type="checkbox" name="agree"><span>قوانین لغو و جابه‌جایی نوبت را خوانده‌ام؛ لغو نوبت تا ۲۴ ساعت قبل امکان‌پذیر است.</span></label>
          <div style="display:flex;justify-content:space-between">
            <button type="button" class="btn btn-ghost" id="bk-back">${ico('arrow')} مرحله قبل</button>
            <button class="btn btn-primary btn-lg" type="submit">ثبت نهایی نوبت</button>
          </div>
        </form>`;
      $('#bk-back').addEventListener('click', () => { bk.step = 2; render(); });
      $('#bk-form').addEventListener('submit', e => {
        e.preventDefault();
        const f = e.target;
        setErr(f.name, f.name.value.trim().length < 3);
        setErr(f.mobile, !/^09\d{9}$/.test(f.mobile.value.trim()));
        setErr(f.subject, f.subject.value.trim().length < 3);
        if (!$('#bk-form .error')) {
          bk.name = f.name.value.trim();
          bk.code = 'RD-' + toFa(String(Math.floor(100000 + Math.random() * 900000)));
          bk.step = 4; render(); toast('نوبت مشاوره ثبت شد ✓');
        } else toast('لطفاً خطاهای فرم را برطرف کنید', 'err');
      });
    }
    renderSummary();
  }
  function renderSummary() {
    const s = S();
    const box = $('#bk-summary-box');
    if (bk.step === 4) { box.innerHTML = ''; return; }
    box.innerHTML = `
      <h3>خلاصه نوبت شما</h3>
      <div class="sum-row"><span>خدمت انتخابی</span><b>${s ? esc(s.t) : '—'}</b></div>
      <div class="sum-row"><span>تاریخ</span><b>${bk.dateLabel || '—'}</b></div>
      <div class="sum-row"><span>ساعت</span><b>${bk.slot || '—'}</b></div>
      <div class="sum-row"><span>مدت جلسه</span><b>${s ? esc(s.dur) : '—'}</b></div>
      <div class="total"><span class="lbl">مبلغ قابل پرداخت</span><b>${s ? (s.p ? money(s.p) + ' تومان' : 'رایگان') : '—'}</b></div>
      <div class="guarantee" style="margin-top:16px">${ico('clock')}<span>تا ۲۴ ساعت قبل از جلسه می‌توانید نوبت را رایگان جابه‌جا کنید.</span></div>`;
  }
  function buildCalendar(el) {
    const days = [];
    for (let i = 0; i < 42; i++) { const d = new Date(today); d.setDate(d.getDate() + i); days.push(d); }
    const months = []; let cur = null;
    days.forEach(d => { const k = faMonth.format(d); if (!cur || cur.label !== k) { cur = { label: k, days: [] }; months.push(cur); } cur.days.push(d); });
    el.innerHTML = months.map(m => {
      const pad = (m.days[0].getDay() + 1) % 7;
      const cells = [];
      for (let j = 0; j < pad; j++) cells.push('<span></span>');
      m.days.forEach(d => {
        const dow = (d.getDay() + 1) % 7, fri = dow === 6, isToday = d.getTime() === today.getTime();
        const key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
        cells.push(`<button type="button" class="cal-day ${isToday ? 'today' : ''} ${fri ? 'holiday' : ''} ${bk.date === key ? 'sel' : ''}" data-date="${key}" data-label="${faDay.format(d)}" ${fri ? 'disabled' : ''}>${faDayN.format(d)}<span class="fr">${isToday ? 'امروز' : fri ? 'تعطیل' : ''}</span></button>`);
      });
      return `<div class="cal-head" style="margin-top:18px"><b>${m.label}</b><span style="font-size:12px;color:var(--muted)">${ico('calendar')} روزهای جمعه تعطیل است</span></div><div class="cal-grid">${DOW.map(x => `<span class="cal-dow">${x}</span>`).join('')}${cells.join('')}</div>`;
    }).join('');
    el.addEventListener('click', e => {
      const b = e.target.closest('.cal-day[data-date]');
      if (!b || b.disabled) return;
      $$('.cal-day.sel', el).forEach(x => x.classList.remove('sel'));
      b.classList.add('sel');
      bk.date = b.dataset.date; bk.dateLabel = b.dataset.label; bk.slot = null; renderSlots(); $('#bk-next').disabled = true;
    });
    renderSlots();
  }
  function renderSlots() {
    const box = $('#bk-slots');
    if (!bk.date) { box.innerHTML = `<p style="text-align:center;color:var(--muted);font-size:13.5px;margin-top:16px">ابتدا یک روز را از تقویم انتخاب کنید تا ساعت‌های آزاد نمایش داده شود.</p>`; return; }
    const seed = Number(bk.date.split('-')[2]);
    box.innerHTML = `<h3 style="font-size:15px;font-weight:800;margin:18px 0 12px">ساعت‌های آزاد — ${esc(bk.dateLabel)}</h3><div class="slots">` +
      SLOTS.map((s, i) => {
        const busy = (seed * 7 + i * 5) % 3 === 0;
        return `<button type="button" class="slot ${bk.slot === s ? 'sel' : ''}" data-slot="${s}" ${busy ? 'disabled' : ''}>${s}</button>`;
      }).join('') + `</div><p style="font-size:12px;color:var(--muted);margin-top:10px">ساعت‌های خط‌خورده قبلاً رزرو شده‌اند.</p>`;
    box.querySelector('.slots').addEventListener('click', e => {
      const b = e.target.closest('.slot'); if (!b || b.disabled) return;
      $$('.slot', box).forEach(x => x.classList.remove('sel')); b.classList.add('sel');
      bk.slot = b.dataset.slot; $('#bk-next').disabled = false; renderSummary();
    });
    renderSummary();
  }
  render();
}

/* ---------- بلاگ ---------- */
function blogInit() { $('#blog-grid').innerHTML = POSTS.map(postCard).join(''); }

/* ---------- مقاله ---------- */
const BASE_COMMENTS = {
  'quarterly-growth-plan': [
    { n: 'شهاب نیک‌پور', t: 'ممنون از مقاله. دقیقاً مشکل ما بود؛ اهداف زیاد و بازبینی نداشتن. جلسه بازبینی ماهانه را از همین هفته اجرا می‌کنیم.', d: '۲ روز پیش' },
    { n: 'لیلا فرهادی', t: 'قالب برنامه فصلی دوره استراتژی واقعاً کمک‌کننده است؛ پیشنهاد می‌کنم حتماً استفاده کنید.', d: '۵ روز پیش' },
  ],
  'pricing-mistakes': [
    { n: 'علی‌رضا صادقی', t: 'اشتباه شماره ۳ دقیقاً داستان ما بود؛ تخفیف دائمی که عملاً قیمت واقعی شد. ممنون.', d: '۱ روز پیش' },
  ],
  'content-to-sales': [
    { n: 'نیما آذری', t: 'لایه‌بندی محتوا خیلی منطقی است. تقویم سه‌لایه را از دوره بازاریابی برداشتم و جواب داده.', d: '۳ روز پیش' },
  ],
  'first-hire': [
    { n: 'مریم جلالی', t: 'دوره آزمایشی با بازخورد هفتگی را تجربه کردم؛ هم منصفانه است هم ریسک استخدام را کم می‌کند.', d: '۱ هفته پیش' },
  ],
};
function postInit() {
  const p = POSTS.find(x => x.id === qparam('p'));
  if (!p) { location.replace('blog.html'); return; }
  document.title = p.title + ' | ' + SITE.full;
  $('#crumb-cur').textContent = p.title;
  const bodyHtml = p.body.map(([k, v]) => k === 'h3' ? `<h3>${esc(v)}</h3>` : k === 'q' ? `<blockquote>${esc(v)}</blockquote>` : `<p>${esc(v)}</p>`).join('');
  $('#post-root').innerHTML = `
    <div class="post-meta" style="margin-bottom:6px"><span>${ico('doc')}${esc(p.cat)}</span><span>${ico('calendar')}${esc(p.date)}</span><span>${ico('clock')}زمان مطالعه: ${toFa(p.read)} دقیقه</span></div>
    <h1 style="font-size:clamp(22px,3vw,30px);font-weight:900;line-height:1.7;margin-bottom:8px">${esc(p.title)}</h1>
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">
      <img src="${INSTRUCTORS.amir.img}" alt="نویسنده" style="width:42px;height:42px;border-radius:99px;object-fit:cover">
      <div style="font-size:13px"><b>نویسنده: تیم رشدانه</b><div style="color:var(--muted)">بازبینی‌شده توسط مشاوران آکادمی</div></div>
    </div>
    <div class="post-hero"><img src="${p.img}" alt="${esc(p.title)}"></div>
    <div class="prose">${bodyHtml}</div>
    <div class="tag-row">${p.tags.map(t => `<a href="blog.html">${ico('doc')} ${esc(t)}</a>`).join('')}</div>
    <div style="display:flex;gap:8px;align-items:center;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:14px 0;margin:8px 0 26px">
      <span style="font-size:13px;color:var(--muted)">اشتراک‌گذاری:</span>
      <button class="icon-btn" data-demo="telegram" aria-label="تلگرام">${ico('telegram')}</button>
      <button class="icon-btn" data-demo="whatsapp" aria-label="واتساپ">${ico('whatsapp')}</button>
      <button class="icon-btn" data-demo="linkedin" aria-label="لینکدین">${ico('linkedin')}</button>
    </div>
    <h3 style="font-size:18px;font-weight:900;margin-bottom:16px">دیدگاه‌ها (<span id="c-count">۰</span>)</h3>
    <div id="comments"></div>
    <form id="comment-form" style="background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px;margin-top:20px" novalidate>
      <b style="display:block;margin-bottom:12px;font-size:15px">دیدگاه خود را بنویسید</b>
      <div class="field"><label>نام <span class="req">*</span></label><input name="name" placeholder="نام شما"><div class="err-msg">نام را وارد کنید</div></div>
      <div class="field"><label>متن دیدگاه <span class="req">*</span></label><textarea name="text" placeholder="تجربه یا پرسش شما درباره این موضوع"></textarea><div class="err-msg">متن دیدگاه را بنویسید</div></div>
      <button class="btn btn-primary" type="submit">ارسال دیدگاه</button>
    </form>
    <section class="section" style="padding-bottom:0;margin-top:40px">
      <div class="sec-head"><div><span class="kicker">مطالب مرتبط</span><h2 class="sec-title">از بلاگ رشدانه</h2></div></div>
      <div class="grid grid-2" id="related-posts"></div>
    </section>`;
  $('#related-posts').innerHTML = POSTS.filter(x => x.id !== p.id).slice(0, 2).map(postCard).join('');

  const key = 'rd_c_' + p.id;
  function renderComments() {
    const list = [...(BASE_COMMENTS[p.id] || []), ...store.get(key, [])];
    $('#c-count').textContent = toFa(list.length);
    $('#comments').innerHTML = list.map(c => `
      <div class="comment"><span class="av">${esc((c.n || '؟').trim()[0])}</span>
      <div><div style="display:flex;gap:10px;align-items:baseline"><b>${esc(c.n)}</b><span class="when">${esc(c.d)}</span></div><p>${esc(c.t)}</p></div></div>`).join('');
  }
  renderComments();
  $('#comment-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    setErr(f.name, f.name.value.trim().length < 2);
    setErr(f.text, f.text.value.trim().length < 5);
    if ($('#comment-form .error')) { toast('لطفاً فیلدهای مشخص‌شده را کامل کنید', 'err'); return; }
    const arr = store.get(key, []);
    arr.push({ n: f.name.value.trim(), t: f.text.value.trim(), d: 'همین حالا' });
    store.set(key, arr); f.reset(); renderComments(); toast('دیدگاه شما منتشر شد ✓');
  });
}

/* ---------- سبد خرید و پرداخت ---------- */
let discount = 0;
function checkoutInit() {
  const items = Cart.items();
  if (!items.length) {
    $('#checkout-root').innerHTML = `<div class="bk-confirm" style="text-align:center">
      <div class="ok-mark">${ico('cart')}</div>
      <h2 style="font-size:20px;font-weight:900">سبد خرید شما خالی است</h2>
      <p style="color:var(--muted);margin:8px 0 20px">برای شروع، از فهرست دوره‌ها انتخاب کنید؛ دوره رایگان «راه‌اندازی کسب‌وکار از صفر» هم می‌تواند شروع خوبی باشد.</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn btn-primary" href="courses.html">مشاهده دوره‌ها</a><a class="btn btn-outline" href="course.html?c=start-from-zero">دوره رایگان</a></div>
    </div>`;
    return;
  }
  const box = $('#checkout-root');
  box.innerHTML = `
  <div class="co-grid">
    <div>
      <h2 style="font-size:19px;font-weight:900;margin-bottom:14px">دوره‌های انتخابی شما</h2>
      ${items.map(c => `
      <div class="cart-row">
        <img src="${c.img}" alt="${esc(c.title)}">
        <div><span class="cat">${esc(c.cat)}</span><b>${esc(c.title)}</b>
          <div style="font-size:12px;color:var(--muted);margin-top:3px">${ico('clock')} ${toFa(c.hours)} ساعت — ${ico('video')} ${toFa(c.lessons)} درس</div>
        </div>
        <div class="p">${priceHtml(c)}</div>
        <button class="rm" data-rm="${c.id}" title="حذف">${ico('trash')}</button>
      </div>`).join('')}
      <div class="guarantee" style="margin-top:18px">${ico('shield')}<span>پرداخت امن از طریق درگاه‌های رسمی بانکی — دسترسی فوری به دوره بعد از پرداخت — ضمانت بازگشت وجه ۷ روزه.</span></div>
      <h2 style="font-size:19px;font-weight:900;margin:26px 0 14px">روش پرداخت</h2>
      <div class="gateway on" data-gw="درگاه پرداخت اینترنتی (نمونه ۱)" role="button" tabindex="0">
        <span class="g-logo" style="background:var(--brand-soft);color:var(--brand-2)">${ico('card', 'ico-lg')}</span>
        <div><b>درگاه پرداخت اینترنتی نمونه ۱</b><span>در نسخه اصلی: اتصال به درگاه بانکی (زرین‌پال / سامان / آیدی‌پی)</span></div>
        <span class="radio"></span>
      </div>
      <div class="gateway" data-gw="درگاه پرداخت اینترنتی (نمونه ۲)" role="button" tabindex="0">
        <span class="g-logo" style="background:var(--accent-soft);color:var(--accent-dark)">${ico('card', 'ico-lg')}</span>
        <div><b>درگاه پرداخت اینترنتی نمونه ۲</b><span>در نسخه اصلی: درگاه دوم برای پشتیبان‌گیری از فروش</span></div>
        <span class="radio"></span>
      </div>
    </div>
    <aside class="sum-card">
      <h3>خلاصه سفارش</h3>
      <div class="sum-row"><span>تعداد دوره</span><b>${toFa(items.length)} دوره</b></div>
      <div class="sum-row"><span>جمع دوره‌ها</span><b id="co-sub">—</b></div>
      <div class="sum-row" id="co-disc-row" style="display:none"><span>تخفیف</span><b id="co-disc" style="color:var(--ok)">—</b></div>
      <div class="coupon">
        <input id="coupon-in" placeholder="کد تخفیف (مثلاً ROSHD10)">
        <button class="btn btn-outline btn-sm" id="coupon-btn">اعمال</button>
      </div>
      <div class="total"><span class="lbl">مبلغ نهایی</span><b id="co-total">—</b></div>
      <button class="btn btn-accent btn-lg btn-block" id="pay-btn" style="margin-top:18px">${ico('card')}پرداخت و دسترسی فوری</button>
      <p style="font-size:11.5px;color:var(--muted);margin-top:12px;line-height:1.9">با کلیک روی پرداخت، به صفحه درگاه بانکی (شبیه‌سازی‌شده در دمو) منتقل می‌شوید.</p>
    </aside>
  </div>`;
  function calc() {
    const sub = Cart.total();
    const disc = Math.round(sub * discount);
    $('#co-sub').textContent = money(sub) + ' تومان';
    if (discount) { $('#co-disc-row').style.display = 'flex'; $('#co-disc').textContent = '−' + money(disc) + ' تومان'; }
    $('#co-total').textContent = money(sub - disc) + ' تومان';
    return { sub, disc, total: sub - disc };
  }
  calc();
  box.addEventListener('click', e => {
    const rm = e.target.closest('[data-rm]'); if (rm) { Cart.remove(rm.dataset.rm); setTimeout(() => location.reload(), 300); return; }
    const gw = e.target.closest('.gateway'); if (gw) { $$('.gateway', box).forEach(x => x.classList.remove('on')); gw.classList.add('on'); }
  });
  $('#coupon-btn').addEventListener('click', () => {
    const v = $('#coupon-in').value.trim().toUpperCase();
    if (v === 'ROSHD10') { discount = 0.10; calc(); toast('کد تخفیف ۱۰٪ اعمال شد ✓'); }
    else { discount = 0; calc(); toast('کد تخفیف معتبر نیست', 'err'); }
  });
  $('#pay-btn').addEventListener('click', () => {
    const user = store.get('rd_user', null);
    if (!user) { openModal('login-modal'); toast('برای پرداخت ابتدا وارد حساب شوید', 'err'); return; }
    const gw = $('.gateway.on', box);
    const { sub, disc, total } = calc();
    const order = {
      code: 'RD' + String(Math.floor(100000 + Math.random() * 900000)),
      gateway: gw ? gw.dataset.gw : 'درگاه نمونه', sub, disc, total,
      items: items.map(c => ({ id: c.id, title: c.title, price: c.price, img: c.img })),
    };
    sessionStorage.setItem('rd_order', JSON.stringify(order));
    if (total === 0) { location.href = 'success.html'; return; }
    location.href = 'pay.html';
  });
}

/* ---------- درباره / تماس ---------- */
function contactInit() {
  $('#contact-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    setErr(f.name, f.name.value.trim().length < 3);
    setErr(f.email, !/^\S+@\S+\.\S+$/.test(f.email.value.trim()));
    setErr(f.message, f.message.value.trim().length < 10);
    if ($('#contact-form .error')) { toast('لطفاً خطاهای فرم را برطرف کنید', 'err'); return; }
    $('#contact-ok').style.display = 'block';
    $('#contact-code').textContent = 'MSG-' + toFa(String(Math.floor(100000 + Math.random() * 900000)));
    f.style.display = 'none';
    toast('پیام شما ثبت شد ✓');
  });
}

/* ---------- نتیجه پرداخت ---------- */
function successInit() {
  const order = JSON.parse(sessionStorage.getItem('rd_order') || 'null');
  const ok = qparam('status') !== 'cancel';
  const root = $('#success-root');
  if (!order) { location.replace('index.html'); return; }
  if (ok) {
    Cart.clear();
    root.innerHTML = `
    <div class="bk-confirm">
      <div class="ok-mark">${ico('check')}</div>
      <h2 style="font-size:22px;font-weight:900">پرداخت با موفقیت انجام شد</h2>
      <p style="color:var(--muted);font-size:14px;margin-top:6px">در نسخه اصلی، همین لحظه لینک فعال‌سازی دوره‌ها به پنل و پیامک شما ارسال می‌شود.</p>
      <div class="track-code">${toFa(order.code)}</div>
      <p style="font-size:12.5px;color:var(--muted)">کد پیگیری سفارش</p>
      <div class="bk-summary" style="text-align:right;margin:22px auto;max-width:460px">
        <div class="sum-row"><span>درگاه پرداخت</span><b>${esc(order.gateway)}</b></div>
        ${order.disc ? `<div class="sum-row"><span>تخفیف</span><b style="color:var(--ok)">−${money(order.disc)} تومان</b></div>` : ''}
        <div class="sum-row"><span>مبلغ پرداخت‌شده</span><b>${money(order.total)} تومان</b></div>
        <div class="sum-row"><span>دوره‌ها</span><b>${toFa(order.items.length)} دوره</b></div>
      </div>
      <div style="text-align:right;max-width:460px;margin:0 auto">
        ${order.items.map(c => `<div class="cart-row"><img src="${c.img}" alt="${esc(c.title)}"><div><b>${esc(c.title)}</b><div style="font-size:12px;color:var(--ok);margin-top:2px">${ico('check')} فعال شد — در پنل کاربری شما</div></div><a class="btn btn-outline btn-sm" href="course.html?c=${c.id}" style="margin-inline-start:auto">مشاهده</a></div>`).join('')}
      </div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:20px">
        <a class="btn btn-primary" href="courses.html">ادامه خرید</a>
        <a class="btn btn-outline" href="index.html">صفحه اصلی</a>
      </div>
    </div>`;
  } else {
    root.innerHTML = `
    <div class="bk-confirm">
      <div class="ok-mark fail">${ico('x')}</div>
      <h2 style="font-size:22px;font-weight:900">پرداخت انجام نشد یا لغو شد</h2>
      <p style="color:var(--muted);font-size:14px;margin:8px 0 4px">سفارش شما حذف نشده و می‌توانید دوباره تلاش کنید. در نسخه اصلی، اگر مبلغ کسر شده باشد تا ۷۲ ساعت به حساب شما برمی‌گردد.</p>
      <div class="bk-summary" style="text-align:right;margin:20px auto;max-width:420px">
        <div class="sum-row"><span>کد سفارش</span><b>${toFa(order.code)}</b></div>
        <div class="sum-row"><span>مبلغ</span><b>${money(order.total)} تومان</b></div>
      </div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        <a class="btn btn-primary" href="checkout.html">تلاش مجدد پرداخت</a>
        <a class="btn btn-outline" href="contact.html">تماس با پشتیبانی</a>
      </div>
    </div>`;
  }
  sessionStorage.removeItem('rd_order');
}

/* ---------- راه‌اندازی ---------- */
function boot() {
  renderChrome();

  /* آکاردئون‌ها (سرفصل‌ها و پرسش‌های متداول) به‌صورت سراسری */
  document.addEventListener('click', e => {
    const ch = e.target.closest('.curr-head');
    if (ch) { const m = ch.closest('.curr-module'); m.classList.toggle('open'); const ls = m.querySelector('.curr-lessons'); if (ls) ls.style.display = ls.style.display === 'none' ? '' : 'none'; return; }
    const fq = e.target.closest('.faq-item>button');
    if (fq) fq.closest('.faq-item').classList.toggle('open');
  });

  /* تزریق آیکون‌های SVG در نگه‌دارنده‌های data-ico */
  $$('[data-ico]').forEach(el => { el.innerHTML = ico(el.dataset.ico, el.dataset.cls || ''); });

  /* گرید مدرسان در هر صفحه‌ای که استفاده شده باشد */
  const instGrid = $('#inst-grid');
  if (instGrid && !instGrid.childElementCount) instGrid.innerHTML = Object.keys(INSTRUCTORS).map(instructorCard).join('');

  const map = { index: homeInit, courses: coursesInit, course: courseInit, consulting: consultingInit, blog: blogInit, post: postInit, contact: contactInit, checkout: checkoutInit, success: successInit };
  const fn = map[document.body.dataset.page];
  if (fn) fn();
}
document.addEventListener('DOMContentLoaded', boot);
