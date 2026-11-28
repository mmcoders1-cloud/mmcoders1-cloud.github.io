/* ============================================================
   کاردان — پروفایل متخصص و رزرو نوبت
   ============================================================ */
'use strict';

const FOLIO_ICONS = {
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.4L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.6L19 15z" opacity=".7"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  cap: '<path d="M22 9L12 4 2 9l10 5 10-5z"/><path d="M6 11.5V16c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.5"/><path d="M22 9v6"/>',
  pulse: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/><polyline points="6.5 12 9.5 12 11 9.5 13 14.5 14.5 12 17.5 12"/>',
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  dumbbell: '<path d="M4 9v6M20 9v6M7 6v12M17 6v12M7 12h10"/>',
  medal: '<circle cx="12" cy="15" r="5"/><path d="M8.5 10.5L5 3h4l3 6 3-6h4l-3.5 7.5"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6C9.5 14.5 12 13 13 12"/>',
  gauge: '<path d="M3.3 19a10 10 0 1 1 17.4 0"/><path d="M12 14l4-4"/><circle cx="12" cy="14" r="1.3"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>',
};
const folioSvg = name => '<svg class="icon icon--stroke" style="width:52px;height:52px;color:rgba(255,255,255,.92)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (FOLIO_ICONS[name] || FOLIO_ICONS.sparkles) + '</svg>';

const SLOTS = ['۰۹:۰۰', '۱۰:۳۰', '۱۲:۰۰', '۱۵:۰۰', '۱۶:۳۰', '۱۸:۰۰', '۱۹:۳۰'];
const SLOTS_EN = ['09:00', '10:30', '12:00', '15:00', '16:30', '18:00', '19:30'];

let BK = { service: null, dateIdx: 0, time: null };

function starsHtml(n) {
  let s = '';
  for (let i = 0; i < 5; i++) {
    s += '<svg class="icon icon--fill" style="width:17px;height:17px;color:' + (i < n ? 'var(--gold)' : '#E2DED4') + '" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
  }
  return s;
}

function renderHead(p) {
  $('#crumb-name').textContent = p.name;
  document.title = p.name + ' — ' + p.title + ' | کاردان';
  const va = p.verified ? '<svg class="icon icon--fill" style="width:24px;height:24px;color:var(--brand)" viewBox="0 0 24 24"><use href="#i-badge"/></svg>' : '';
  $('#pv-head').innerHTML =
    '<div class="p-ava pv-ava" style="background:linear-gradient(135deg,' + p.grad[0] + ',' + p.grad[1] + ')">' + p.name.charAt(0) +
    (p.verified ? '<span class="p-va"><svg class="icon icon--stroke"><use href="#i-check"/></svg></span>' : '') + '</div>' +
    '<div class="pv-info">' +
      '<h1>' + p.name + va + '</h1>' +
      '<div class="p-card__title">' + p.title + '</div>' +
      '<div class="p-card__rate">' + starsHtml(Math.round(p.rating)) + '<span class="num">' + faNum(p.rating) + '</span> <span>(' + faNum(p.reviews) + ' نظر)</span></div>' +
      '<div class="pv-badges">' +
        '<span class="tag tag--brand"><svg class="icon icon--stroke" style="width:13px;height:13px;display:inline-block;vertical-align:-2px"><use href="#i-badge"/></svg> ' + (p.verified ? 'احراز هویت شده' : 'در حال بررسی') + '</span>' +
        (p.warranty ? '<span class="tag"><svg class="icon icon--stroke" style="width:13px;height:13px;display:inline-block;vertical-align:-2px"><use href="#i-shield"/></svg> ضمانت رضایت</span>' : '') +
        '<span class="tag"><svg class="icon icon--stroke" style="width:13px;height:13px;display:inline-block;vertical-align:-2px"><use href="#i-clock"/></svg> پاسخ‌گویی ' + p.response + '</span>' +
        '<span class="tag"><svg class="icon icon--stroke" style="width:13px;height:13px;display:inline-block;vertical-align:-2px"><use href="#i-pin"/></svg> ' + p.city + '، ' + p.area + '</span>' +
      '</div>' +
      '<div class="pv-stats">' +
        '<div><b class="num">' + faNum(p.rating) + '</b><small>امتیاز</small></div>' +
        '<div><b class="num">' + faNum(p.reviews) + '</b><small>نظر ثبت‌شده</small></div>' +
        '<div><b class="num">' + faNum(p.exp) + ' سال</b><small>سابقه فعالیت</small></div>' +
        '<div><b class="num">' + faNum(p.services.length) + '</b><small>خدمت فعال</small></div>' +
      '</div>' +
      '<div style="display:flex;gap:10px;margin-top:18px;align-items:center;flex-wrap:wrap">' +
        '<button type="button" class="icon-btn heart" data-fav="' + p.id + '" aria-label="افزودن به علاقه‌مندی‌ها"><svg class="icon icon--stroke"><use href="#i-heart"/></svg></button>' +
        '<label class="cmp-check" data-cmp="' + p.id + '"><input type="checkbox"><span class="box"><svg class="icon icon--stroke"><use href="#i-check"/></svg></span>افزودن به مقایسه</label>' +
      '</div>' +
    '</div>';
}

function renderBody(p) {
  $('#pv-about').textContent = p.about;
  $('#pv-services').innerHTML = p.services.map((s, i) =>
    '<div class="svc-row">' +
      '<div class="s-name"><b>' + s.name + '</b><small><svg class="icon icon--stroke" style="width:12px;height:12px"><use href="#i-clock"/></svg>' + s.dur + '</small></div>' +
      '<div class="svc-price"><b>' + faPrice(s.price) + '</b><small>قیمت هر جلسه/سرویس</small></div>' +
    '</div>').join('');

  $('#pv-folio').innerHTML = p.portfolio.map((f, i) => {
    const bg = i % 2 === 0
      ? 'linear-gradient(135deg,' + p.grad[0] + ',' + p.grad[1] + ')'
      : 'linear-gradient(45deg,' + p.grad[1] + ',' + p.grad[0] + ')';
    return '<div class="folio__item">' +
      '<div class="folio__art" style="background:' + bg + '">' + folioSvg(f.icon) + '</div>' +
      '<div class="folio__cap"><b>' + f.t + '</b><small>' + f.d + '</small></div>' +
    '</div>';
  }).join('');

  /* خلاصه امتیاز */
  $('#pv-rating-num').textContent = faNum(p.rating);
  $('#pv-rating-stars').innerHTML = starsHtml(Math.round(p.rating));
  $('#pv-rating-count').textContent = 'از مجموع ' + faNum(p.reviews) + ' نظر';

  const dist = Math.min(Math.max(Math.round((p.rating - 4) * 38 + 54), 50), 92);
  const rest = 100 - dist;
  const rows = [
    ['۵', dist],
    ['۴', Math.round(rest * 0.55)],
    ['۳', Math.round(rest * 0.28)],
    ['۲', Math.round(rest * 0.11)],
    ['۱', 0],
  ];
  $('#pv-bars').innerHTML = rows.map(r =>
    '<div class="bar"><b>' + r[0] + '</b><div class="bar__track"><div class="bar__fill" style="width:' + r[1] + '%"></div></div><span class="num">' + faNum(r[1]) + '٪</span></div>').join('');

  $('#pv-reviews').innerHTML = p.reviewsList.map(r =>
    '<div class="rev">' +
      '<div class="rev__head">' +
        '<span class="q-ava" style="background:linear-gradient(135deg,' + p.grad[0] + ',' + p.grad[1] + ')">' + r.n.charAt(0) + '</span>' +
        '<div><b>' + r.n + '</b><small>' + r.d + ' · رزرو تأییدشده</small></div>' +
        '<span class="rev__stars">' + starsHtml(r.rate) + '</span>' +
      '</div>' +
      '<p>' + r.txt + '</p>' +
    '</div>').join('');
}

/* ---------- رزرو ---------- */
function buildDates() {
  const out = [];
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const label = i === 0 ? 'امروز' : i === 1 ? 'فردا' : new Intl.DateTimeFormat('fa-IR', { weekday: 'long' }).format(d);
    out.push({
      date: d,
      label: label,
      day: new Intl.DateTimeFormat('fa-IR', { day: 'numeric' }).format(d),
      month: new Intl.DateTimeFormat('fa-IR', { month: 'long' }).format(d),
      iso: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'),
      full: new Intl.DateTimeFormat('fa-IR', { weekday: 'long', day: 'numeric', month: 'long' }).format(d),
    });
  }
  return out;
}
const DATES = buildDates();

function slotTaken(pid, iso, idx) {
  return (hashStr(pid + iso) + idx * 7) % 10 < 3;
}
function freeSlots(pid, iso) {
  const free = [];
  for (let i = 0; i < SLOTS_EN.length; i++) if (!slotTaken(pid, iso, i)) free.push(i);
  if (free.length < 3) { for (let i = 0; i < 3; i++) if (!free.includes(i)) free.push(i); }
  return free;
}

function renderBooking(p) {
  const card = $('#bk-card');
  const u = user.get();
  card.innerHTML =
    '<div class="bk-card__head"><svg class="icon icon--stroke"><use href="#i-calendar"/></svg><b>رزرو نوبت</b><span class="price">از ' + faPrice(p.from) + '</span></div>' +
    '<div class="field"><label for="bk-service">خدمت موردنظر</label><select class="input" id="bk-service">' +
      p.services.map((s, i) => '<option value="' + i + '">' + s.name + ' — ' + faPrice(s.price) + '</option>').join('') +
    '</select></div>' +
    '<div class="p-lbl" style="margin-bottom:8px;font-size:.82rem">انتخاب روز</div>' +
    '<div class="bk-dates" id="bk-dates">' +
      DATES.map((d, i) => '<button type="button" class="date-chip' + (i === 0 ? ' date-chip--on' : '') + '" data-idx="' + i + '"><b class="num">' + d.day + '</b>' + d.label + '</button>').join('') +
    '</div>' +
    '<div class="p-lbl" style="margin-bottom:8px;font-size:.82rem">ساعت خالی</div>' +
    '<div class="bk-times" id="bk-times"></div>' +
    '<div class="bk-note"><svg class="icon icon--stroke"><use href="#i-info"/></svg>لغو یا جابه‌جایی تا <span class="num">۲۴</span> ساعت قبل از نوبت رایگان است. آدرس و جزئیات پس از تایید، در اپلیکیشن نمایش داده می‌شود.</div>' +
    '<div class="field"><label for="bk-name">نام و نام خانوادگی</label><input class="input" id="bk-name" type="text" placeholder="نام کامل شما"' + (u ? ' value="' + u.name + '"' : '') + '></div>' +
    '<div class="field"><label for="bk-phone">شماره موبایل</label><input class="input" id="bk-phone" type="tel" inputmode="tel" placeholder="۰۹۱۲ ··· ····"' + (u ? ' value="' + faNum(u.phone) + '"' : '') + '></div>' +
    '<p class="form-err" id="bk-err">لطفاً روز، ساعت و اطلاعات تماس را کامل و صحیح وارد کنید.</p>' +
    '<button class="btn btn--primary btn--block" type="button" id="bk-submit"><svg class="icon icon--stroke"><use href="#i-calendar"/></svg>ثبت رزرو</button>';

  const sel = $('#bk-service');
  BK.service = 0;
  sel.addEventListener('change', () => { BK.service = +sel.value; });

  const renderTimes = () => {
    const iso = DATES[BK.dateIdx].iso;
    const free = freeSlots(p.id, iso);
    $('#bk-times').innerHTML = SLOTS.map((t, i) => {
      const taken = !free.includes(i);
      const on = BK.time === t;
      return '<button type="button" class="slot' + (taken ? ' slot--off' : on ? ' slot--on' : '') + '" data-time="' + t + '" data-idx="' + i + '" ' + (taken ? 'disabled' : '') + '>' + SLOTS[i] + '</button>';
    }).join('');
    $$('#bk-times .slot:not(.slot--off)').forEach(b => b.addEventListener('click', () => {
      BK.time = b.dataset.time;
      $$('#bk-times .slot').forEach(x => x.classList.remove('slot--on'));
      b.classList.add('slot--on');
    }));
  };
  renderTimes();

  $$('#bk-dates .date-chip').forEach(chip => chip.addEventListener('click', () => {
    $$('#bk-dates .date-chip').forEach(c => c.classList.remove('date-chip--on'));
    chip.classList.add('date-chip--on');
    BK.dateIdx = +chip.dataset.idx;
    BK.time = null;
    renderTimes();
  }));

  $('#bk-submit').addEventListener('click', () => {
    const err = $('#bk-err');
    const name = $('#bk-name').value.trim();
    const phone = toEnDigits($('#bk-phone').value).replace(/[\s-]/g, '');
    if (!BK.time || name.length < 3 || !/^09\d{9}$/.test(phone)) { err.classList.add('form-err--show'); return; }
    err.classList.remove('form-err--show');

    const svc = p.services[BK.service];
    const d = DATES[BK.dateIdx];
    const booking = {
      id: 'KD-' + String(1000 + Math.floor(Math.random() * 9000)),
      providerId: p.id,
      service: svc.name,
      price: svc.price,
      dateFull: d.full,
      dateDay: d.day,
      dateLabel: d.label,
      dateIso: d.iso,
      time: BK.time,
      name: name,
      phone: phone,
      status: 'pending',
      createdAt: Date.now(),
    };
    const list = store.get('bookings', []);
    list.unshift(booking);
    store.set('bookings', list);

    card.innerHTML =
      '<div class="bk-success">' +
        '<span class="ok-ring"><svg class="icon icon--stroke"><use href="#i-check"/></svg></span>' +
        '<b>نوبت شما ثبت شد</b>' +
        '<p>' + booking.service + ' با ' + p.name + '<br>' + booking.dateFull + '، ساعت ' + booking.time + '</p>' +
        '<span class="bk-code num">' + booking.id + '</span>' +
        '<div style="display:flex;flex-direction:column;gap:10px">' +
          '<a class="btn btn--primary btn--block" href="account.html">مشاهده نوبت‌های من</a>' +
          '<button class="btn btn--ghost btn--block" type="button" id="bk-again">رزرو نوبت دیگر</button>' +
        '</div>' +
      '</div>';
    toast('رزرو با موفقیت ثبت شد · کد ' + booking.id);
    $('#bk-again').addEventListener('click', () => { BK = { service: 0, dateIdx: 0, time: null }; renderBooking(p); });
  });
}

function renderSimilar(p) {
  const sims = PROVIDERS.filter(x => x.id !== p.id && x.cat === p.cat)
    .concat(PROVIDERS.filter(x => x.id !== p.id && x.cat !== p.cat).sort((a, b) => b.rating - a.rating))
    .slice(0, 3);
  const grid = $('#sim-grid');
  sims.forEach(s => grid.appendChild(renderProviderCard(s, { compare: false })));
  syncFavUI();
}

document.addEventListener('DOMContentLoaded', () => {
  const p = getProvider(new URLSearchParams(location.search).get('id'));
  renderHead(p);
  renderBody(p);
  renderBooking(p);
  renderSimilar(p);
  syncFavUI();
  syncCmpUI();
});