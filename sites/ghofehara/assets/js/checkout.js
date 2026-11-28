/* ============================================================
   غرفه‌آرا | checkout.js — درگاه پرداخت نمایشی، صدور سفارش و رسید
   ============================================================ */
(function(){
  const icon = GH.icon, esc = GH.utils.esc, fa = GH.utils.fa, money = GH.utils.money;
  document.querySelectorAll('[data-ico-card]').forEach(el => el.innerHTML = icon('card'));
  document.querySelectorAll('[data-ico-card2]').forEach(el => el.innerHTML = icon('wallet'));
  document.querySelectorAll('[data-ico-check]').forEach(el => el.innerHTML = icon('checkCircle'));
  document.querySelectorAll('[data-ico-success]').forEach(el => el.innerHTML = icon('checkCircle'));
  document.querySelectorAll('.m-close').forEach(b => { if(!b.innerHTML.trim()) b.innerHTML = icon('x'); });

  const raw = localStorage.getItem('gh_pending');
  let pending = null;
  try{ pending = JSON.parse(raw); }catch(e){}
  const typeNames = {design:'طراحی غرفه نمایشگاهی', map:'ترسیم نقشه اجرایی', plan:'خرید طرح آماده', project:'پروژه با طراح اختصاصی'};
  const statusMap = {design:'در حال طراحی', map:'در حال ترسیم', plan:'آماده دانلود', project:'پرداخت امانی شد'};
  const progressMap = {design:15, map:20, plan:100, project:10};

  /* نبود سفارش در انتظار */
  if(!pending){
    document.getElementById('payArea').innerHTML = `
      <div class="empty-state">
        <span class="e-ico">${icon('cart')}</span>
        <h4>سفارشی در انتظار پرداخت نیست</h4>
        <p>برای ثبت سفارش جدید از صفحه سفارش طراحی آنلاین یا خدمات شروع کنید.</p>
        <div class="flex" style="justify-content:center;flex-wrap:wrap">
          <a class="btn btn-primary" href="order-design.html">سفارش طراحی آنلاین</a>
          <a class="btn btn-ghost" href="services.html#ready">خرید طرح آماده</a>
        </div>
      </div>`;
    document.getElementById('paySummary').style.display = 'none';
    return;
  }

  /* ---------- خلاصه سفارش ---------- */
  const rows = document.getElementById('summaryRows');
  const detailRows = [
    ['نوع سفارش', typeNames[pending.type] || pending.type],
    ['عنوان', (pending.title || '').length > 34 ? (pending.title || '').slice(0, 34) + '…' : (pending.title || '—')],
    pending.expo ? ['نمایشگاه', pending.expo] : null,
    pending.designer ? ['طراح', pending.designer] : null,
    pending.area ? ['متراژ', fa(pending.area) + ' متر مربع'] : null,
    pending.style ? ['سبک', pending.style] : null,
    pending.paletteName ? ['پالت رنگ', pending.paletteName] : null,
    pending.fileCount ? ['فایل‌های ضمیمه', fa(pending.fileCount) + ' فایل'] : null,
    pending.level ? ['سطح نقشه', pending.level === 'full' ? 'کامل (با دیتیل)' : 'پایه'] : null,
    pending.deadline ? ['مهلت تحویل', pending.deadline] : null
  ].filter(Boolean);
  rows.innerHTML = detailRows.map(([k, v]) => '<div class="sum-row"><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>').join('');
  document.getElementById('payTotal').textContent = money(pending.amount || 0);

  /* ---------- انتخاب درگاه ---------- */
  document.getElementById('gatewayList').addEventListener('click', e => {
    const g = e.target.closest('.gateway');
    if(!g) return;
    document.querySelectorAll('.gateway').forEach(x => x.classList.remove('selected'));
    g.classList.add('selected');
  });

  /* ---------- ورودی کارت ---------- */
  const cardNum = document.getElementById('cardNum'), cvNum = document.getElementById('cvNum');
  cardNum.addEventListener('input', () => {
    const digits = cardNum.value.replace(/\D/g, '').slice(0, 16);
    cardNum.value = digits.replace(/(.{4})/g, '$1 ').trim();
    cvNum.textContent = cardNum.value || '---- ---- ---- ----';
  });
  const cardCvv = document.getElementById('cardCvv');
  cardCvv.addEventListener('input', () => { document.getElementById('cvCvv').textContent = cardCvv.value || '---'; });
  const cardExp = document.getElementById('cardExp');
  cardExp.addEventListener('input', () => {
    let v = cardExp.value.replace(/\D/g, '').slice(0, 4);
    if(v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
    cardExp.value = v;
    document.getElementById('cvExp').textContent = v || '--/--';
  });

  /* رمز پویا (دمو) */
  document.getElementById('sendOtp').onclick = () => {
    document.getElementById('cardOtp').value = '123456';
    GH.toast('رمز پویا ارسال شد (دمو)', 'کد ۱۲۳۴۵۶ برای شما پیامک شد و در فرم قرار گرفت.', 'success');
  };

  /* ---------- پرداخت ---------- */
  const payBtn = document.getElementById('payBtn');
  document.getElementById('payForm').addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    [['cardNum', v => v.replace(/\D/g, '').length === 16],
     ['cardCvv', v => v.length >= 3],
     ['cardExp', v => /^\d{2}\/\d{2}$/.test(v)],
     ['cardOtp', v => v.length >= 4]].forEach(([id, fn]) => {
      const el = document.getElementById(id);
      const bad = !fn(el.value);
      el.classList.toggle('invalid', bad);
      const msg = el.parentElement.querySelector('.err-msg');
      if(msg) msg.classList.toggle('show', bad);
      if(bad) ok = false;
    });
    if(!ok) return;

    payBtn.disabled = true;
    payBtn.innerHTML = '<span class="spin"></span> در حال اتصال به درگاه…';
    setTimeout(() => {
      payBtn.innerHTML = '<span class="spin"></span> در حال ثبت تراکنش…';
      setTimeout(() => finalize(), 1400);
    }, 1600);
  });

  function finalize(){
    const d = GH.db.get();
    const oid = GH.utils.uid(pending.type === 'map' ? 'GM' : pending.type === 'plan' ? 'GB' : pending.type === 'project' ? 'GP' : 'GH');
    const trace = String(Math.floor(100000000 + Math.random() * 899999999));
    d.orders.unshift({
      id: oid, type: pending.type, title: pending.title, expo: pending.expo || '',
      area: pending.area || 0, price: pending.amount || 0, status: statusMap[pending.type],
      progress: progressMap[pending.type], date: GH.now(),
      style: pending.style || '', designer: pending.designer || '', escrow: pending.escrow || false,
      thumb: pending.thumb || 'p1'
    });
    const smsTitles = {design:'ثبت سفارش طراحی', map:'ثبت سفارش نقشه اجرایی', plan:'خرید طرح آماده', project:'پرداخت امانی پروژه'};
    const smsBodies = {
      design:'سفارش طراحی شما با کد ' + oid + ' وارد صف طراحی شد. اولین رندر حداکثر تا ۷۲ ساعت آینده در کارتابل قرار می‌گیرد.',
      map:'سفارش ترسیم نقشه اجرایی طرح ' + (pending.refId || '') + ' با کد ' + oid + ' ثبت شد. پس از آماده شدن، پیامک اطلاع‌رسانی ارسال می‌شود.',
      plan:'خرید طرح آماده با کد ' + oid + ' تأیید شد. بسته رندر و نقشه اجرایی هم‌اکنون در کارتابل شما آماده دانلود است.',
      project:'هزینه پروژه با طراح ' + (pending.designer || '') + ' به‌صورت امانی نزد غرفه‌آرا بلوکه شد. پس از تحویل و تأیید شما، تسویه انجام می‌شود.'
    };
    d.sms.unshift({title:smsTitles[pending.type] || 'پرداخت موفق', body:smsBodies[pending.type] || 'پرداخت شما با موفقیت انجام شد.', date:GH.now()});
    d.cart = [];
    GH.db.save(d);
    localStorage.removeItem('gh_pending');
    GH.updateCartBadge();

    /* نمایش رسید */
    document.getElementById('payArea').style.display = 'none';
    document.getElementById('paySummary').style.display = 'none';
    document.getElementById('successArea').style.display = 'block';
    document.getElementById('traceCode').textContent = trace.replace(/\d/g, x => '۰۱۲۳۴۵۶۷۸۹'[x]);
    document.getElementById('orderCode').textContent = oid;
    document.getElementById('paidAmount').textContent = money(pending.amount || 0);
    document.getElementById('successMsg').textContent = smsBodies[pending.type] || '';
    GH.toast('پرداخت موفق', 'رسید و کد پیگیری صادر شد. پیامک اطلاع‌رسانی هم ارسال گردید.', 'success');
    document.getElementById('successArea').scrollIntoView({behavior:'smooth'});
  }
})();
