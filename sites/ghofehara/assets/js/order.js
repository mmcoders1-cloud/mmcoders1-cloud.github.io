/* ============================================================
   غرفه‌آرا | order.js — ویزارد ۵ مرحله‌ای سفارش طراحی + قیمت زنده
   ============================================================ */
(function(){
  const icon = GH.icon, esc = GH.utils.esc, fa = GH.utils.fa, money = GH.utils.money;

  /* آیکون‌های استاتیک */
  const icoMap = {'data-ico-pen':'pen','data-ico-sparkles':'sparkles','data-ico-palette':'palette','data-ico-upload':'upload','data-ico-wallet':'wallet','data-ico-info':'info','data-ico-check':'checkCircle','data-ico-package':'package'};
  Object.entries(icoMap).forEach(([attr, name]) => document.querySelectorAll('[' + attr + ']').forEach(el => el.innerHTML = icon(name)));
  document.querySelectorAll('.m-close').forEach(b => { if(!b.innerHTML.trim()) b.innerHTML = icon('x'); });

  /* ---------- وضعیت سفارش ---------- */
  const state = {
    title:'', expo:'', industry:'فناوری و IT', desc:'',
    styles:[], types:[], palette:GH.DATA.palettes[0].id, paletteName:GH.DATA.palettes[0].name,
    colors:['#8B5CF6','#22D3EE','#0B1020'],
    files:{plan:[], logo:[]},
    area:36, addons:[]
  };

  /* ---------- رندر تراشه‌های سبک و خروجی ---------- */
  const stylesBox = document.getElementById('odStyles');
  stylesBox.innerHTML = GH.DATA.styles.map(s =>
    '<label class="chip-check"><input type="checkbox" value="' + esc(s) + '"><span>' + icon('sparkles') + esc(s) + '</span></label>').join('');
  stylesBox.addEventListener('change', () => {
    state.styles = Array.from(stylesBox.querySelectorAll('input:checked')).map(i => i.value);
    updateSummary();
  });

  const typesBox = document.getElementById('odTypes');
  typesBox.innerHTML = GH.DATA.designTypes.map(t =>
    '<label class="chip-check"><input type="checkbox" value="' + esc(t) + '"><span>' + icon('layers') + esc(t) + '</span></label>').join('');
  typesBox.addEventListener('change', () => { state.types = Array.from(typesBox.querySelectorAll('input:checked')).map(i => i.value); });

  /* ---------- پالت‌های رنگ ---------- */
  const palBox = document.getElementById('odPalettes');
  palBox.innerHTML = GH.DATA.palettes.map(p => `
    <div class="palette-item ${p.id === state.palette ? 'selected' : ''}" data-pal="${p.id}">
      <div class="swatches">${p.c.map(c => '<i style="background:' + c + '"></i>').join('')}</div>
      <div class="p-name">${esc(p.name)}</div>
    </div>`).join('');
  palBox.addEventListener('click', e => {
    const item = e.target.closest('.palette-item');
    if(!item) return;
    palBox.querySelectorAll('.palette-item').forEach(i => i.classList.remove('selected'));
    item.classList.add('selected');
    const p = GH.DATA.palettes.find(x => x.id === item.dataset.pal);
    state.palette = p.id; state.paletteName = p.name; state.colors = p.c.slice(0,3);
    document.getElementById('cPrimary').value = p.c[0];
    document.getElementById('cSecondary').value = p.c[1] || '#ffffff';
    document.getElementById('cBase').value = p.c[2] || '#111111';
    updateSummary();
  });
  [['cPrimary',0],['cSecondary',1],['cBase',2]].forEach(([id, idx]) => {
    document.getElementById(id).addEventListener('input', e => {
      state.colors[idx] = e.target.value;
      state.palette = 'custom'; state.paletteName = 'سفارشی (برند شما)';
      palBox.querySelectorAll('.palette-item').forEach(i => i.classList.remove('selected'));
      updateSummary();
    });
  });

  /* ---------- آپلود فایل‌ها ---------- */
  function bindUpload(zoneId, inputId, listId, key){
    const input = document.getElementById(inputId), list = document.getElementById(listId), zone = document.getElementById(zoneId);
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('drag'); if(e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });
    input.addEventListener('change', () => addFiles(input.files));
    function addFiles(fl){
      Array.from(fl).forEach(f => {
        state.files[key].push({name:f.name, size:f.size});
        const row = document.createElement('div');
        row.className = 'file-item';
        row.innerHTML = icon('file') + '<span>' + esc(f.name) + '</span><span class="f-size">' + GH.utils.fileKB(f.size) + '</span><button class="f-del" aria-label="حذف">' + icon('trash') + '</button>';
        row.querySelector('.f-del').onclick = () => {
          const i = state.files[key].indexOf(fObj); state.files[key].splice(i,1); row.remove(); updateSummary();
        };
        const fObj = state.files[key][state.files[key].length - 1];
        list.appendChild(row);
      });
      input.value = '';
      updateSummary();
      GH.toast('فایل ضمیمه شد', key === 'plan' ? 'پلان غرفه دریافت شد.' : 'فایل هویت بصری دریافت شد.', 'success', 2600);
    }
  }
  bindUpload('upPlan', 'filePlan', 'listPlan', 'plan');
  bindUpload('upLogo', 'fileLogo', 'listLogo', 'logo');

  /* ---------- متراژ و افزودنی‌ها ---------- */
  const range = document.getElementById('areaRange'), areaVal = document.getElementById('areaVal');
  range.addEventListener('input', () => { state.area = +range.value; areaVal.textContent = fa(state.area); updateSummary(); });

  const addonsBox = document.getElementById('odAddons');
  addonsBox.innerHTML = GH.DATA.addons.map(a =>
    '<label class="chip-check"><input type="checkbox" data-addon="' + a.id + '" value="' + esc(a.name) + '"><span>' + icon('plus') + esc(a.name) + ' <b style="color:var(--amber);font-size:.78rem">(' + a.price + ')</b></span></label>').join('');
  addonsBox.addEventListener('change', () => {
    state.addons = Array.from(addonsBox.querySelectorAll('input:checked')).map(i => i.value);
    updateSummary();
  });

  /* ---------- محاسبه قیمت ---------- */
  function calc(){
    const per = GH.utils.tierPer(GH.DATA.tiers.design, state.area);
    let total = per * state.area;
    let rush = false;
    state.addons.forEach(name => {
      const a = GH.DATA.addons.find(x => x.name === name);
      if(!a) return;
      if(a.rate) rush = true; else total += a.flat;
    });
    if(rush) total = Math.round(total * 1.35);
    return {per, total};
  }

  /* ---------- خلاصه زنده ---------- */
  function updateSummary(){
    const {per, total} = calc();
    document.getElementById('sumStyle').textContent = state.styles.length ? (state.styles.length > 1 ? state.styles[0] + ' +' : state.styles[0]) : '—';
    document.getElementById('sumPalette').textContent = state.paletteName;
    const fc = state.files.plan.length + state.files.logo.length;
    document.getElementById('sumFiles').textContent = fa(fc) + ' فایل';
    document.getElementById('sumPer').textContent = money(per) + ' / متر';
    document.getElementById('sumAddons').textContent = state.addons.length ? (state.addons.length === 1 ? state.addons[0] : state.addons[0] + ' +…') : '—';
    document.getElementById('sumTotal').textContent = money(total);
  }
  updateSummary();

  /* ---------- ناوبری ویزارد ---------- */
  let cur = 1;
  const total = 5;
  function goto(n){
    cur = n;
    document.querySelectorAll('[data-step-pane]').forEach(p => p.classList.toggle('active', +p.dataset.stepPane === n));
    document.querySelectorAll('[data-step-dot]').forEach(d => {
      const i = +d.dataset.stepDot;
      d.classList.toggle('active', i === n);
      d.classList.toggle('done', i < n);
      if(i < n) d.querySelector('.dot').innerHTML = icon('check');
      else d.querySelector('.dot').textContent = fa(i);
    });
    const lines = document.querySelectorAll('.wiz-line');
    lines.forEach((l, i) => l.classList.toggle('done', i < n - 1));
    document.querySelector('.wizard-main').scrollIntoView({behavior:'smooth', block:'start'});
  }
  function validateStep1(){
    let ok = true;
    [['odTitle'],['odExpo'],['odDesc']].forEach(([id]) => {
      const f = document.getElementById(id);
      const bad = !f.value.trim();
      f.classList.toggle('invalid', bad);
      const msg = f.parentElement.querySelector('.err-msg');
      if(msg) msg.classList.toggle('show', bad);
      if(bad) ok = false;
    });
    return ok;
  }
  document.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', () => {
    if(cur === 1){ state.title = document.getElementById('odTitle').value.trim(); state.expo = document.getElementById('odExpo').value.trim(); state.industry = document.getElementById('odIndustry').value; state.desc = document.getElementById('odDesc').value.trim(); if(!validateStep1()) return; }
    if(cur === 2 && !state.styles.length){ GH.toast('سبک انتخاب نشده', 'حداقل یک سبک طراحی را انتخاب کنید تا تیم مسیر را بشناسد.', 'warn'); return; }
    goto(Math.min(total, cur + 1));
  }));
  document.querySelectorAll('[data-prev]').forEach(b => b.addEventListener('click', () => goto(Math.max(1, cur - 1))));

  /* ---------- ثبت نهایی ---------- */
  document.getElementById('odSubmit').addEventListener('click', () => {
    if(cur === 1 && !validateStep1()) return;
    const {total: amount} = calc();
    const pending = {
      type:'design',
      title: state.title || 'سفارش طراحی غرفه',
      expo: state.expo,
      industry: state.industry,
      desc: state.desc,
      note: document.getElementById('odNote').value.trim(),
      style: state.styles.join('، '),
      types: state.types.join('، '),
      paletteName: state.paletteName,
      colors: state.colors,
      fileCount: state.files.plan.length + state.files.logo.length,
      area: state.area,
      addons: state.addons,
      per: calc().per,
      amount
    };
    localStorage.setItem('gh_pending', JSON.stringify(pending));
    GH.toast('بریف کامل شد', 'در حال انتقال به درگاه پرداخت امن…', 'success', 2200);
    setTimeout(() => location.href = 'checkout.html', 1200);
  });
})();
