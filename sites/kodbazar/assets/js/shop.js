/* ============================================================
   کدبازار — صفحه فروشگاه
   ============================================================ */

const shopState = {
  q: param('q') || '',
  cat: param('cat') || '',
  max: 3000000,
  onlyDeal: false,
  sort: 'sales',
  mode: 'grid'
};

/* ---------- فهرست دسته‌بندی ---------- */
function renderCatList() {
  const box = $('#catList'); if (!box) return;
  const counts = {};
  KB.products.forEach(p => counts[p.cat] = (counts[p.cat] || 0) + 1);
  let html = `
    <label class="cat-radio">
      <input type="radio" name="cat" value="" ${shopState.cat === '' ? 'checked' : ''}>
      <span class="cr-dot"></span><span class="cr-tx">همه محصولات</span>
      <span class="cr-n">${fa(KB.products.length)}</span>
    </label>`;
  html += KB.categories.map(c => `
    <label class="cat-radio">
      <input type="radio" name="cat" value="${c.id}" ${shopState.cat === c.id ? 'checked' : ''}>
      <span class="cr-dot"></span><span class="cr-tx">${c.title}</span>
      <span class="cr-n">${fa(counts[c.id] || 0)}</span>
    </label>`).join('');
  box.innerHTML = html;
  $$('input[name="cat"]', box).forEach(r => r.addEventListener('change', () => {
    shopState.cat = r.value;
    renderShop();
  }));
}

/* ---------- اسلایدر قیمت ---------- */
function renderPrice() {
  const range = $('#priceRange'); if (!range) return;
  const setFill = () => range.style.setProperty('--fill', ((range.value - range.min) / (range.max - range.min) * 100) + '%');
  range.value = shopState.max;
  setFill();
  const out = $('#rangeOut');
  out.textContent = +range.value >= +range.max ? 'همه' : 'تا ' + money(+range.value) + ' تومان';
  range.addEventListener('input', () => {
    shopState.max = +range.value;
    setFill();
    out.textContent = +range.value >= +range.max ? 'همه' : 'تا ' + money(+range.value) + ' تومان';
    renderShop();
  });
  const chips = $('#priceChips');
  chips.innerHTML = [
    { v: 3000000, t: 'همه قیمت‌ها' },
    { v: 500000, t: 'تا ۵۰۰ هزار' },
    { v: 1000000, t: 'تا ۱ میلیون' },
    { v: 2000000, t: 'تا ۲ میلیون' }
  ].map(c => `<button type="button" data-v="${c.v}" class="${shopState.max === c.v && c.v === 3000000 ? 'on' : shopState.max === c.v ? 'on' : ''}">${c.t}</button>`).join('');
  $$('button', chips).forEach(b => b.addEventListener('click', () => {
    shopState.max = +b.dataset.v;
    range.value = shopState.max;
    setFill();
    out.textContent = shopState.max >= 3000000 ? 'همه' : 'تا ' + money(shopState.max) + ' تومان';
    $$('button', chips).forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    renderShop();
  }));
}

/* ---------- فیلتر و مرتب‌سازی ---------- */
function filteredProducts() {
  const norm = s => String(s).replace(/ي/g, 'ی').replace(/ك/g, 'ک').toLowerCase();
  let list = KB.products.filter(p => {
    if (shopState.cat && p.cat !== shopState.cat) return false;
    if (p.mprice > shopState.max) return false;
    if (shopState.onlyDeal && discountPct(p) < 40) return false;
    if (shopState.q) {
      const hay = norm(p.title + ' ' + catById(p.cat).title + ' ' + p.desc);
      if (!hay.includes(norm(shopState.q))) return false;
    }
    return true;
  });
  const s = shopState.sort;
  if (s === 'sales') list.sort((a, b) => b.sales - a.sales);
  if (s === 'new') list.sort((a, b) => new Date(b.updated) - new Date(a.updated));
  if (s === 'cheap') list.sort((a, b) => a.mprice - b.mprice);
  if (s === 'exp') list.sort((a, b) => b.mprice - a.mprice);
  if (s === 'rate') list.sort((a, b) => b.rating - a.rating);
  if (s === 'disc') list.sort((a, b) => discountPct(b) - discountPct(a));
  return list;
}

/* ---------- چیپ‌های فیلتر فعال ---------- */
function renderChips(list) {
  const box = $('#activeChips');
  const chips = [];
  if (shopState.q) chips.push(['q', `جستجو: ${esc(shopState.q)}`]);
  if (shopState.cat) chips.push(['cat', 'دسته: ' + catById(shopState.cat).title]);
  if (shopState.max < 3000000) chips.push(['max', 'تا ' + money(shopState.max) + ' تومان']);
  if (shopState.onlyDeal) chips.push(['deal', 'فقط تخفیف‌های بالای ۴۰٪']);
  box.hidden = chips.length === 0;
  box.innerHTML = chips.map(([k, t]) => `
    <span class="a-chip">${t}<button type="button" data-clear="${k}" aria-label="حذف فیلتر">${icon('close', 13)}</button></span>`).join('') +
    (chips.length ? `<button type="button" class="a-clear" data-clear="all">حذف همه</button>` : '');
  $$('[data-clear]', box).forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.clear;
    if (k === 'all' || k === 'q') shopState.q = '';
    if (k === 'all' || k === 'cat') { shopState.cat = ''; $$('input[name="cat"]').forEach(r => r.checked = r.value === ''); }
    if (k === 'all' || k === 'max') { shopState.max = 3000000; $('#priceRange').value = 3000000; $('#priceRange').dispatchEvent(new Event('input')); }
    if (k === 'all' || k === 'deal') { shopState.onlyDeal = false; $('#onlyDeal').checked = false; }
    renderShop();
  }));
}

/* ---------- نمایش نتایج ---------- */
function renderShop() {
  const grid = $('#shopGrid'); if (!grid) return;
  const list = filteredProducts();
  $('#tbCount').innerHTML = `<b>${fa(list.length)}</b> محصول یافت شد`;
  grid.classList.toggle('list-mode', shopState.mode === 'list');
  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1">${emptyState('search',
      'محصولی با این فیلترها پیدا نشد',
      'محدوده قیمت را تغییر دهید، دسته دیگری را انتخاب کنید یا عبارت جستجو را کوتاه‌تر کنید.',
      `<button class="btn btn-primary" type="button" id="emptyReset">حذف فیلترها و نمایش همه</button>`)}</div>`;
    const er = $('#emptyReset');
    if (er) er.addEventListener('click', () => {
      shopState.q = ''; shopState.cat = ''; shopState.max = 3000000; shopState.onlyDeal = false;
      $('#onlyDeal').checked = false;
      $$('input[name="cat"]').forEach(r => r.checked = r.value === '');
      const rg = $('#priceRange'); rg.value = 3000000;
      rg.dispatchEvent(new Event('input'));
      renderShop();
    });
    return;
  }
  grid.innerHTML = list.map((p, i) => productCard(p, i)).join('');
  scanReveal();
}

/* ---------- رویدادها ---------- */
function initShopEvents() {
  const sort = $('#sortSel');
  sort.value = shopState.sort;
  sort.addEventListener('change', () => { shopState.sort = sort.value; renderShop(); });

  $('#viewGrid').addEventListener('click', () => { shopState.mode = 'grid'; $('#viewGrid').classList.add('on'); $('#viewList').classList.remove('on'); renderShop(); });
  $('#viewList').addEventListener('click', () => { shopState.mode = 'list'; $('#viewList').classList.add('on'); $('#viewGrid').classList.remove('on'); renderShop(); });

  $('#onlyDeal').addEventListener('change', e => { shopState.onlyDeal = e.target.checked; renderShop(); });

  $('#resetFilters').addEventListener('click', () => {
    shopState.q = ''; shopState.cat = ''; shopState.max = 3000000; shopState.onlyDeal = false;
    $('#onlyDeal').checked = false;
    $$('input[name="cat"]').forEach(r => r.checked = r.value === '');
    const rg = $('#priceRange'); rg.value = 3000000; rg.dispatchEvent(new Event('input'));
    renderShop();
    toast('همه فیلترها حذف شد', 'info');
  });

  /* جستجوی زنده */
  const qbox = document.createElement('div');
  qbox.className = 'f-group';
  qbox.innerHTML = `
    <div class="f-group-title">${icon('search', 17)} جستجو</div>
    <input class="input" id="shopSearch" value="${esc(shopState.q)}" aria-label="جستجوی محصولات">`;
  const firstGroup = $('.f-group');
  firstGroup.parentNode.insertBefore(qbox, firstGroup);
  $('#shopSearch').addEventListener('input', debounce(e => { shopState.q = e.target.value.trim(); renderShop(); }, 220));

  /* فیلتر موبایل */
  const openBtn = $('#openFilters'), filters = $('#filters');
  openBtn.addEventListener('click', () => {
    const open = filters.classList.toggle('open');
    openBtn.setAttribute('aria-expanded', open);
  });
}

/* ---------- اجرا ---------- */
renderCatList();
renderPrice();
initShopEvents();
renderShop();
