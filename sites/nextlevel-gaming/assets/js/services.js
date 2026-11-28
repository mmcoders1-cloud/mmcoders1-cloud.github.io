/* ============================================================
   نکست‌لِوِل — صفحه خدمات و رزرو نوبت
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const svcGrid = document.getElementById('servicesGrid');
  const serviceSelect = document.getElementById('bkService');

  /* رندر کارت‌های خدمت */
  if (svcGrid) {
    svcGrid.innerHTML = NL_SERVICES.map((s, i) => `
      <article class="svc-detail reveal ${i % 2 ? 'flip' : ''}">
        <div class="sd-img"><img src="${s.img}" alt="${s.title}" width="640" height="420" loading="lazy"></div>
        <div class="sd-body">
          <div class="sd-head">
            <span class="svc-ico">${NL_SVC_ICONS[s.icon] || ''}</span>
            <div>
              <h3>${s.title}</h3>
              <span class="chip">${NL.icons.check} زمان تقریبی: ${s.time}</span>
            </div>
          </div>
          <p>${s.desc}</p>
          <ul class="sd-feats">${s.features.map(f => `<li>${NL.icons.check} ${f}</li>`).join('')}</ul>
          <div class="sd-foot">
            <span class="from">شروع قیمت<b>از ${NL.price(s.priceFrom)}</b></span>
            <a href="#booking" class="btn btn-primary btn-sm" data-book-service="${s.id}">رزرو این خدمت ${NL.icons.arrow}</a>
          </div>
        </div>
      </article>`).join('');
    initReveal(svcGrid);
  }

  /* پر کردن فهرست خدمات در فرم رزرو */
  if (serviceSelect) {
    serviceSelect.innerHTML = '<option value="">یک خدمت را انتخاب کنید…</option>' +
      NL_SERVICES.map(s => `<option value="${s.id}">${s.title}</option>`).join('');
  }

  /* پیش‌انتخاب خدمت هنگام کلیک روی دکمه کارت‌ها */
  document.querySelectorAll('[data-book-service]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (serviceSelect) serviceSelect.value = btn.getAttribute('data-book-service');
    });
  });

  /* ثبت نوبت */
  const form = document.getElementById('bookingForm');
  const msg = document.getElementById('bookingMsg');
  const listWrap = document.getElementById('bookingsList');

  function bookings() { return NL.store.get('nl_bookings', []); }

  function renderBookings() {
    if (!listWrap) return;
    const list = bookings();
    if (!list.length) {
      listWrap.innerHTML = '<div class="booking-empty">هنوز نوبتی ثبت نکرده‌اید. نوبت‌های شما پس از ثبت در این بخش نمایش داده می‌شوند.</div>';
      return;
    }
    listWrap.innerHTML = list.map(b => {
      const svc = NL_SERVICES.find(s => s.id === b.service);
      return `<div class="booking-item">
        <span class="bi-code">${b.code}</span>
        <div class="bi-info">
          <b>${svc ? svc.title : 'خدمت'} — ${b.device}</b>
          <span>${b.day}، بازه ${b.time} — وضعیت: <span class="badge badge-new">در انتظار تماس کارشناس</span></span>
        </div>
        <button type="button" class="btn btn-danger btn-sm" data-cancel="${b.code}">لغو نوبت</button>
      </div>`;
    }).join('');
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const device = form.device.value;
      const service = form.service.value;
      const day = form.day.value;
      const time = form.time.value;

      const showErr = (t) => { msg.className = 'form-msg err show'; msg.textContent = t; };
      if (name.length < 3) return showErr('نام و نام خانوادگی را کامل وارد کنید.');
      if (!/^09\d{9}$/.test(phone)) return showErr('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');
      if (!device) return showErr('نوع دستگاه را انتخاب کنید.');
      if (!service) return showErr('نوع خدمت مورد نیاز را انتخاب کنید.');
      if (!day) return showErr('روز مراجعه را انتخاب کنید.');
      if (!time) return showErr('بازه زمانی مراجعه را انتخاب کنید.');

      msg.className = 'form-msg';

      const list = bookings();
      const code = NL.code('NL');
      list.unshift({ code, name, phone, device, service, day, time, at: Date.now() });
      NL.store.set('nl_bookings', list);

      form.reset();
      renderBookings();
      msg.className = 'form-msg ok show';
      msg.textContent = 'نوبت شما با کد پیگیری ' + code + ' ثبت شد؛ کارشناسان ما برای هماهنگی نهایی تماس می‌گیرند.';
      toast('نوبت شما با موفقیت ثبت شد');
    });
  }

  /* لغو نوبت */
  if (listWrap) {
    listWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cancel]');
      if (!btn) return;
      const code = btn.getAttribute('data-cancel');
      NL.store.set('nl_bookings', bookings().filter(b => b.code !== code));
      renderBookings();
      toast('نوبت ' + code + ' لغو شد', 'info');
    });
  }

  renderBookings();
});

/* آیکون‌های خدمات */
const NL_SVC_ICONS = {
  console: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M7 12h2m-1-1v2m8.5-1h.01M17.5 9.5h.01"/></svg>',
  controller: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12h4m-2-2v4m8-1h.01M17 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>',
  custom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  install: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m14-9-5-5-5 5m5-5v12"/></svg>'
};
