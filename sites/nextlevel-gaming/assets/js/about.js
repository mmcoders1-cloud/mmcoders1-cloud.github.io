/* ============================================================
   نکست‌لِوِل — درباره ما و تماس
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  /* فرم تماس */
  const form = document.getElementById('contactForm');
  const msg = document.getElementById('contactMsg');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const subject = form.subject.value;
      const text = form.message.value.trim();

      const err = (t) => { msg.className = 'form-msg err show'; msg.textContent = t; };
      if (name.length < 3) return err('نام و نام خانوادگی را کامل وارد کنید.');
      if (!/^09\d{9}$/.test(phone)) return err('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');
      if (!subject) return err('موضوع پیام را انتخاب کنید.');
      if (text.length < 10) return err('متن پیام باید حداقل ۱۰ کاراکتر باشد.');
      msg.className = 'form-msg';

      const list = NL.store.get('nl_messages', []);
      list.unshift({ name, phone, subject, text, at: Date.now() });
      NL.store.set('nl_messages', list);
      form.reset();
      msg.className = 'form-msg ok show';
      msg.textContent = 'پیام شما با موفقیت ارسال شد؛ همکاران ما در اولین فرصت پاسخ می‌دهند.';
      toast('پیام شما ثبت شد');
    });
  }

  /* ساعت کاری زنده در صفحه تماس */
  const openBadge = document.getElementById('openBadge');
  if (openBadge) {
    const now = new Date();
    const day = now.getDay(); /* 5=جمعه */
    const hour = now.getHours();
    const open = day !== 5 && hour >= 10 && hour < 20;
    openBadge.textContent = open ? 'هم‌اکنون باز است — تا ۲۰:۰۰' : 'الان بسته است — ساعات کاری ۱۰ تا ۲۰';
    openBadge.className = 'badge ' + (open ? 'badge-success' : 'badge-danger');
  }
});
