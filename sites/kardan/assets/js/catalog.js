/* ============================================================
   کاردان — کاتالوگ خدمات
   جست‌وجو، فیلتر دسته‌بندی/شهر/احراز، مرتب‌سازی زنده
   ============================================================ */
'use strict';

const state = { q: '', cat: 'all', city: 'all', sort: 'popular', verified: false };

function applyFilters() {
  let list = PROVIDERS.slice();

  if (state.cat !== 'all') list = list.filter(p => p.cat === state.cat);
  if (state.city !== 'all') list = list.filter(p => p.city === state.city);
  if (state.verified) list = list.filter(p => p.verified);

  if (state.q) {
    const q = state.q.trim();
    list = list.filter(p => {
      const hay = [p.name, p.title, getCat(p.cat).name, p.city, p.area].concat(p.tags).concat(p.services.map(s => s.name)).join(' ');
      return hay.includes(q);
    });
  }

  switch (state.sort) {
    case 'rating': list.sort((a, b) => b.rating - a.rating); break;
    case 'price-asc': list.sort((a, b) => a.from - b.from); break;
    case 'price-desc': list.sort((a, b) => b.from - a.from); break;
    case 'exp': list.sort((a, b) => b.exp - a.exp); break;
    default: list.sort((a, b) => (b.rating * b.reviews) - (a.rating * a.reviews));
  }
  return list;
}

function renderResults() {
  const grid = $('#cards-grid');
  const list = applyFilters();
  const count = $('#result-count');
  count.textContent = faNum(list.length) + ' متخصص یافت شد';

  grid.innerHTML = '';
  if (!list.length) {
    grid.innerHTML =
      '<div class="empty">' +
      '<svg class="icon icon--stroke"><use href="#i-search"/></svg>' +
      '<b>متخصصی مطابق فیلترهای شما پیدا نشد</b>' +
      '<p>عبارت جست‌وجو را کوتاه‌تر کنید یا فیلترها را بازتر بگذارید.</p>' +
      '<button class="btn btn--ghost btn--sm" type="button" id="reset-filters" style="margin-top:14px">بازنشانی فیلترها</button>' +
      '</div>';
    $('#reset-filters').addEventListener('click', () => {
      state.q = ''; state.cat = 'all'; state.city = 'all'; state.verified = false;
      $('#q').value = '';
      $('#city').value = 'all';
      $$('#cat-chips .chip').forEach(c => c.classList.toggle('chip--on', c.dataset.cat === 'all'));
      $('#verified-only').classList.remove('chip--on');
      renderResults();
    });
    return;
  }
  const frag = document.createDocumentFragment();
  list.forEach((p, i) => {
    const card = renderProviderCard(p, { compare: true });
    card.style.setProperty('--d', (i % 6) * 0.06 + 's');
    frag.appendChild(card);
  });
  grid.appendChild(frag);
  observeReveals();
}

function initCatalog() {
  /* شهرها از داده */
  const cities = Array.from(new Set(PROVIDERS.map(p => p.city)));
  const citySel = $('#city');
  cities.forEach(c => {
    const o = document.createElement('option');
    o.value = c; o.textContent = c;
    citySel.appendChild(o);
  });

  /* پیش‌انتخاب دسته از آدرس (مثلاً از صفحه اصلی) */
  const params = new URLSearchParams(location.search);
  const catParam = params.get('cat');
  if (catParam && PROVIDERS.some(p => p.cat === catParam)) {
    state.cat = catParam;
    $$('#cat-chips .chip').forEach(c => c.classList.toggle('chip--on', c.dataset.cat === catParam));
  }

  /* رویدادها */
  let deb;
  $('#q').addEventListener('input', e => {
    clearTimeout(deb);
    deb = setTimeout(() => { state.q = e.target.value; renderResults(); }, 180);
  });
  $('#city').addEventListener('change', e => { state.city = e.target.value; renderResults(); });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; renderResults(); });
  $$('#cat-chips .chip[data-cat]').forEach(ch => ch.addEventListener('click', () => {
    $$('#cat-chips .chip[data-cat]').forEach(c => c.classList.remove('chip--on'));
    ch.classList.add('chip--on');
    state.cat = ch.dataset.cat;
    renderResults();
  }));
  $('#verified-only').addEventListener('click', () => {
    state.verified = !state.verified;
    $('#verified-only').classList.toggle('chip--on', state.verified);
    renderResults();
  });

  renderResults();
}

document.addEventListener('DOMContentLoaded', initCatalog);
if (typeof observeReveals === 'function') { /* همگام با هسته */ }