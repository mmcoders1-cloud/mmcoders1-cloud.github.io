/* ============================================================
   کاردان — حساب کاربری
   نوبت‌های من، علاقه‌مندی‌ها، اطلاعات من
   ============================================================ */
'use strict';

let activeTab = 'bookings';

function showTab(name) {
  activeTab = name;
  $$('.tab[data-tab]').forEach(t => t.classList.toggle('tab--on', t.dataset.tab === name));
  $('#panel-bookings').style.display = name === 'bookings' ? '' : 'none';
  $('#panel-favs').style.display = name === 'favs' ? '' : 'none';
  $('#panel-profile').style.display = name === 'profile' ? '' : 'none';
}

function renderBookings() {
  const box = $('#panel-bookings');
  const list = store.get('bookings', []);
  const cnt = $('[data-tab="bookings"] .cnt');
  if (cnt) cnt.textContent = faNum(list.length);

  if (!list.length) {
    box.innerHTML =
      '<div class="panel-box"><h2>نوبت‌های من</h2>' +
      '<div class="empty" style="border-style:dashed"><svg class="icon icon--stroke"><use href="#i-calendar"/></svg>' +
      '<b>هنوز نوبتی ثبت نکرده‌اید</b><p>اولین نوبت‌تان را از میان صدها متخصص احرازشده رزرو کنید.</p>' +
      '<a class="btn btn--primary btn--sm" href="services.html" style="margin-top:14px">مشاهده خدمات</a></div></div>';
    return;
  }

  box.innerHTML = '<div class="panel-box"><h2>نوبت‌های من <span class="muted" style="font-size:.85rem;font-weight:600">(' + faNum(list.length) + ' نوبت)</span></h2>' +
    list.map(b => {
      const p = getProvider(b.providerId);
      const st = b.status === 'pending'
        ? '<span class="status status--pending">در انتظار تایید</span>'
        : b.status === 'cancelled'
          ? '<span class="status status--cancelled">لغو شد</span>'
          : '<span class="status status--done">تایید شده</span>';
      return '<div class="bk-item">' +
        '<div class="bk-when"><b class="num">' + b.dateDay + '</b><small>' + b.dateLabel + '</small></div>' +
        '<div class="bk-info">' +
          '<b>' + b.service + ' با ' + p.name + '</b>' +
          '<div class="meta">' +
            '<span><svg class="icon icon--stroke"><use href="#i-calendar"/></svg>' + b.dateFull + '</span>' +
            '<span><svg class="icon icon--stroke"><use href="#i-clock"/></svg>ساعت <span class="num">' + b.time + '</span></span>' +
            '<span><svg class="icon icon--stroke"><use href="#i-wallet"/></svg><span class="num">' + faPrice(b.price) + '</span></span>' +
            '<span><svg class="icon icon--stroke"><use href="#i-user"/></svg>به نام ' + b.name + '</span>' +
          '</div>' +
        '</div>' +
        st +
        '<div style="display:flex;flex-direction:column;gap:8px">' +
          (b.status === 'pending' ? '<button class="btn btn--ghost btn--sm" type="button" data-cancel="' + b.id + '">لغو نوبت</button>' : '') +
          '<a class="btn btn--ghost btn--sm" href="provider.html?id=' + p.id + '">مشاهده متخصص</a>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>';

  $$('[data-cancel]', box).forEach(btn => btn.addEventListener('click', () => {
    const l = store.get('bookings', []);
    const item = l.find(x => x.id === btn.dataset.cancel);
    if (item) { item.status = 'cancelled'; store.set('bookings', l); toast('نوبت ' + item.id + ' لغو شد'); renderBookings(); }
  }));
}

function renderFavs() {
  const box = $('#panel-favs');
  const list = favs.list().map(getProvider);
  const cnt = $('[data-tab="favs"] .cnt');
  if (cnt) cnt.textContent = faNum(favs.list().length);

  if (!list.length) {
    box.innerHTML =
      '<div class="panel-box"><h2>علاقه‌مندی‌ها</h2>' +
      '<div class="empty" style="border-style:dashed"><svg class="icon icon--stroke"><use href="#i-heart"/></svg>' +
      '<b>لیست علاقه‌مندی‌هایتان خالی است</b><p>با زدن نشان قلب روی کارت متخصص‌ها، آن‌ها را برای مراجعه بعدی ذخیره کنید.</p>' +
      '<a class="btn btn--primary btn--sm" href="services.html" style="margin-top:14px">کشف متخصص‌ها</a></div></div>';
    return;
  }

  box.innerHTML = '<div class="panel-box"><h2>علاقه‌مندی‌ها <span class="muted" style="font-size:.85rem;font-weight:600">(' + faNum(list.length) + ' نفر)</span></h2>' +
    '<div class="cards-grid" style="margin-top:10px" id="favs-grid"></div></div>';
  const grid = $('#favs-grid');
  list.forEach(p => grid.appendChild(renderProviderCard(p, { compare: false })));
  observeReveals();
}

function renderProfile() {
  const u = user.get();
  if (!u) return;
  $('#pf-name').value = u.name;
  $('#pf-phone').value = faNum(u.phone);
  $('#pf-city').value = u.city || 'تهران';
}

function initAccount() {
  const u = user.get();
  const gate = $('#acct-gate');
  const layout = $('#acct-layout');

  if (!u) {
    gate.style.display = '';
    layout.style.display = 'none';
    return;
  }
  gate.style.display = 'none';
  layout.style.display = '';

  $('#acct-name').textContent = u.name;
  $('#acct-phone').textContent = faNum(toEnDigits(u.phone));
  $('#acct-ava').textContent = u.name.trim().charAt(0);

  $$('.tab[data-tab]').forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));

  $('#logout-btn').addEventListener('click', () => {
    user.clear();
    toast('از حساب خارج شدید؛ به امید دیدار');
    setTimeout(() => location.reload(), 700);
  });

  $('#pf-save').addEventListener('click', () => {
    const name = $('#pf-name').value.trim();
    const city = $('#pf-city').value;
    if (name.length < 3) { toast('نام باید حداقل ۳ حرف باشد', 'err'); return; }
    const phoneEn = toEnDigits($('#pf-phone').value).replace(/[\s-]/g, '');
    if (!/^09\d{9}$/.test(phoneEn)) { toast('شماره موبایل معتبر نیست', 'err'); return; }
    user.set({ name: name, phone: phoneEn, city: city });
    $('#acct-name').textContent = name;
    $('#acct-ava').textContent = name.charAt(0);
    toast('اطلاعات حساب به‌روزرسانی شد');
  });

  /* پس از ورود/خروج در همین صفحه، نمای حساب تازه‌سازی می‌شود */
  let reloading = false;
  document.addEventListener('kd:user-changed', () => {
    if (reloading) return;
    reloading = true;
    setTimeout(() => location.reload(), 550);
  });

  /* حذف علاقه‌مندی باید لیست را دوباره رندر کند */
  document.addEventListener('click', e => {
    const h = e.target.closest('#favs-grid [data-fav]');
    if (h && !favs.has(h.dataset.fav)) setTimeout(renderFavs, 120);
  });

  renderBookings();
  renderFavs();
  renderProfile();
  showTab('bookings');
}

document.addEventListener('DOMContentLoaded', initAccount);