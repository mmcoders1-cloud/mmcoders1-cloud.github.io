/* ============================================================
   کدبازار — صفحه عضویت ویژه
   ============================================================ */

/* ---------- پلن‌ها ---------- */
function renderPlansPage() {
  const g = $('#plansGrid'); if (!g) return;
  g.innerHTML = KB.plans.map(pl => planCardHTML(pl)).join('');
}

/* ---------- جدول مقایسه ---------- */
function renderCompare() {
  const body = $('#compareBody'); if (!body) return;
  const ok = `<span class="ok">${icon('check', 18)}</span>`;
  const no = `<span class="no">${icon('close', 16)}</span>`;
  const rows = [
    ['هزینه اشتراک', 'رایگان', money(300000) + ' تومان', money(500000) + ' تومان'],
    ['دریافت محصول با قیمت ویژه', 'خرید با قیمت عادی', fa(5) + ' محصول', fa(10) + ' محصول'],
    ['مدت اعتبار', 'بدون محدودیت خرید عادی', fa(30) + ' روز', fa(60) + ' روز'],
    ['تخفیف عضویت روی محصولات', 'بدون تخفیف', 'تا ' + fa(46) + '٪', 'تا ' + fa(46) + '٪'],
    ['دانلود فوری و لایسنس دائمی', ok, ok, ok],
    ['بروزرسانی رایگان محصولات', ok, ok, ok],
    ['پشتیبانی فنی', 'در ساعات کاری', 'در ساعات کاری', 'اولویت‌دار؛ پاسخ زیر ۴ ساعت'],
    ['دسترسی زودهنگام به محصولات جدید', no, no, ok],
    ['تمدید و ارتقا در هر زمان', no, ok, ok]
  ];
  body.innerHTML = rows.map(r => `
    <tr>
      <th>${r[0]}</th>
      <td>${r[1]}</td>
      <td>${r[2]}</td>
      <td class="gold-col">${r[3]}</td>
    </tr>`).join('');
}

/* ---------- مراحل ---------- */
function renderSteps() {
  const g = $('#stepsGrid'); if (!g) return;
  g.innerHTML = KB.steps.map((s, i) => `
    <div class="step-card reveal" style="--d:${i * .07}s">
      <span class="step-num">${fa(i + 1)}</span>
      <h3>${s.title}</h3>
      <p>${s.desc}</p>
    </div>`).join('');
}

/* ---------- پرسش‌های متداول ---------- */
function renderFaq() {
  const box = $('#faqList'); if (!box) return;
  box.innerHTML = KB.faqs.map((f, i) => `
    <div class="faq-item${i === 0 ? ' open' : ''}">
      <button class="faq-q" type="button" aria-expanded="${i === 0}">
        ${icon('info', 18)}<span>${f.q}</span>${icon('chevron-down', 18)}
      </button>
      <div class="faq-a"><div><p>${f.a}</p></div></div>
    </div>`).join('');
  $$('.faq-item').forEach(item => {
    $('.faq-q', item).addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      $$('.faq-item').forEach(x => { x.classList.remove('open'); $('.faq-q', x).setAttribute('aria-expanded', 'false'); });
      if (!wasOpen) { item.classList.add('open'); $('.faq-q', item).setAttribute('aria-expanded', 'true'); }
    });
  });
}

/* ---------- اجرا ---------- */
renderPlansPage();
renderCompare();
renderSteps();
renderFaq();
scanReveal();
