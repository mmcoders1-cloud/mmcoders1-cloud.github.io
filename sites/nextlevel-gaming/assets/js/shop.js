/* ============================================================
   نکست‌لِوِل — صفحه فروشگاه (فیلتر، جستجو، مرتب‌سازی)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('shopGrid');
  const emptyBox = document.getElementById('shopEmpty');
  const searchInput = document.getElementById('shopSearch');
  const sortSelect = document.getElementById('sortSelect');
  const countEl = document.getElementById('resultCount');
  const maxRange = document.getElementById('priceRange');
  const rangeVal = document.getElementById('rangeVal');
  const catList = document.getElementById('catFilter');

  if (!grid) return;

  const PRICE_CAP = 40000000;
  const state = {
    q: NL.param('q') || '',
    cat: NL.param('cat') || 'all',
    sort: 'new',
    max: PRICE_CAP
  };

  /* ساخت فیلتر دسته‌بندی‌ها */
  if (catList) {
    const all = { id: 'all', name: 'همه محصولات' };
    const items = [all, ...NL_CATEGORIES].map(c => {
      const cnt = c.id === 'all' ? NL_PRODUCTS.length : NL_PRODUCTS.filter(p => p.cat === c.id).length;
      return `<li><button type="button" data-cat="${c.id}" class="${state.cat === c.id ? 'active' : ''}">
        ${c.name} <span class="cnt">${NL.faNum(cnt)}</span>
      </button></li>`;
    });
    catList.innerHTML = items.join('');
    catList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.cat = btn.getAttribute('data-cat');
      catList.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
      render();
      syncURL();
    });
  }

  /* جستجو */
  if (searchInput) {
    searchInput.value = state.q;
    let t;
    searchInput.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(() => { state.q = searchInput.value.trim(); render(); syncURL(); }, 250);
    });
  }

  /* مرتب‌سازی */
  if (sortSelect) {
    sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; render(); });
  }

  /* بازه قیمت */
  if (maxRange) {
    maxRange.max = PRICE_CAP;
    maxRange.step = 500000;
    maxRange.value = PRICE_CAP;
    maxRange.addEventListener('input', () => {
      state.max = parseInt(maxRange.value, 10);
      rangeVal.innerHTML = 'حداکثر: <b>' + NL.price(state.max) + '</b>';
      render();
    });
    rangeVal.innerHTML = 'حداکثر: <b>' + NL.price(PRICE_CAP) + '</b>';
  }

  /* دکمه فیلتر موبایل */
  const fToggle = document.getElementById('filterToggle');
  const fPanel = document.getElementById('filtersPanel');
  if (fToggle && fPanel) {
    fToggle.addEventListener('click', () => {
      const open = fPanel.classList.toggle('open');
      fToggle.querySelector('span').textContent = open ? 'بستن فیلترها' : 'فیلترها و دسته‌بندی‌ها';
    });
  }

  function filtered() {
    let list = [...NL_PRODUCTS];
    if (state.cat !== 'all') list = list.filter(p => p.cat === state.cat);
    if (state.q) {
      const q = state.q.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        NL.catName(p.cat).includes(state.q) ||
        p.short.includes(state.q)
      );
    }
    list = list.filter(p => p.price <= state.max);
    switch (state.sort) {
      case 'cheap': list.sort((a, b) => a.price - b.price); break;
      case 'expensive': list.sort((a, b) => b.price - a.price); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating); break;
      case 'popular': list.sort((a, b) => b.reviews - a.reviews); break;
      default: list.sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0));
    }
    return list;
  }

  function render() {
    const list = filtered();
    grid.innerHTML = list.map(productCard).join('');
    initReveal(grid);
    if (countEl) countEl.innerHTML = 'نمایش <b>' + NL.faNum(list.length) + '</b> محصول از مجموع <b>' + NL.faNum(NL_PRODUCTS.length) + '</b> محصول فروشگاه';
    if (emptyBox) emptyBox.classList.toggle('hide', list.length > 0);
    grid.classList.toggle('hide', list.length === 0);
  }

  function syncURL() {
    const params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.cat !== 'all') params.set('cat', state.cat);
    const qs = params.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
  }

  render();
});
