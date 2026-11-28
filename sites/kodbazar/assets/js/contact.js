/* ============================================================
   کدبازار — تماس با ما
   ============================================================ */

function initContactForm() {
  const form = $('#contactForm'); if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = en($('#ctName').value.trim());
    const phone = en($('#ctPhone').value.trim());
    const email = en($('#ctEmail').value.trim());
    const subject = $('#ctSubject').value;
    const msg = $('#ctMsg').value.trim();

    const errs = [];
    if (name.length < 3) errs.push(['ctName', 'نام را کامل وارد کنید']);
    if (!validPhone(phone)) errs.push(['ctPhone', 'شماره موبایل معتبر نیست']);
    if (!validEmail(email)) errs.push(['ctEmail', 'ایمیل معتبر نیست']);
    if (msg.length < 10) errs.push(['ctMsg', 'متن پیام باید حداقل ۱۰ نویسه باشد']);

    if (errs.length) {
      markErrors(errs);
      toast('لطفاً خطاهای فرم را برطرف کنید', 'error');
      return;
    }

    const btn = $('#ctSubmit');
    const old = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner" style="border-color:rgba(255,255,255,.4); border-top-color:#fff"></span> در حال ارسال پیام…`;
    setTimeout(() => {
      const all = store.get(K.msgs, []);
      all.unshift({ name, phone, email, subject, msg, ts: Date.now() });
      store.set(K.msgs, all);
      btn.disabled = false;
      btn.innerHTML = old;
      form.reset();
      openModal(`
        <div class="order-success">
          <div class="os-check">${icon('check', 40)}</div>
          <h3 style="font-size:1.25rem; font-weight:800">پیام شما ارسال شد</h3>
          <p>کد پیگیری: <b style="direction:ltr; display:inline-block">KB-M${String(1000 + Math.floor(Math.random() * 8999))}</b></p>
          <p style="margin-top:6px">کارشناسان ما حداکثر تا ۴ ساعت کاری پاسخ می‌دهند.</p>
          <button class="btn btn-primary" type="button" onclick="closeModal()" style="margin-top:18px">متوجه شدم</button>
        </div>`, { small: true });
      toast('پیام شما با موفقیت ثبت شد');
    }, 1200);
  });
}

initContactForm();
