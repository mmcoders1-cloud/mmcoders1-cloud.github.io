/* ============================================================
   غرفه‌آرا | main.js — ابزارها، آیکون‌ها، پایگاه‌داده دمو، تعاملات
   ============================================================ */
window.GH = window.GH || {};

/* ---------- آیکون‌ها (SVG داخلی) ---------- */
GH.ICONS = {
  cart:'<path d="M6 6h15l-1.5 9h-12L5 3H2"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  chevronDown:'<path d="m6 9 6 6 6-6"/>',
  chevronLeft:'<path d="m15 18-6-6 6-6"/>',
  chevronRight:'<path d="m9 18 6-6-6-6"/>',
  arrowLeft:'<path d="M19 12H5m7-7-7 7 7 7"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.6 2Z"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-10 6L2 7"/>',
  mapPin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  star:'<path fill="currentColor" stroke="none" d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21l1.2-6.9-5-4.9 6.9-1L12 2Z"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  checkCircle:'<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 12v4"/>',
  alert:'<path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
  sms:'<path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.3 8.9 8.9 0 0 1-3.9-.9L3 20l1.2-4.1a8 8 0 0 1-1.2-4.4A8.4 8.4 0 0 1 11.5 3.2 8.4 8.4 0 0 1 21 11.5Z"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 2.9-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 14.9c2.4.7 4 2.3 4 5.1"/>',
  wallet:'<rect x="2" y="6" width="20" height="14" rx="3"/><path d="M2 10h20M16 15h2"/>',
  home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 21v-7h6v7"/>',
  pen:'<path d="M12 19l7-7 3 3-7 7-3-3ZM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5ZM2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
  ruler:'<path d="M2 15 15 2l7 7L9 22Z"/><path d="m7 10 1.5 1.5M10.5 6.5 12 8M14.5 2.5 16 4M10 17l1.5 1.5M13.5 13.5 15 15"/>',
  package:'<path d="M21 8v8a2 2 0 0 1-1 1.7l-7 4a2 2 0 0 1-2 0l-7-4A2 2 0 0 1 3 16V8a2 2 0 0 1 1-1.7l7-4a2 2 0 0 1 2 0l7 4A2 2 0 0 1 21 8Z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
  trophy:'<path d="M6 3h12v5a6 6 0 0 1-12 0V3ZM6 5H3a3 3 0 0 0 3 5M18 5h3a3 3 0 0 1-3 5M9 21h6M12 14v7"/>',
  calendar:'<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/>',
  trash:'<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4-4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  sparkles:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
  award:'<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
  shield:'<path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z"/><path d="m9 11.5 2 2 4-4.5"/>',
  zap:'<path d="M13 2 3 14h8l-1 8 11-13h-8l1-7Z"/>',
  layers:'<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
  palette:'<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16" cy="10" r="1.2"/><path d="M12 21a2.5 2.5 0 0 1 0-5h1.5a2 2 0 0 0 0-4H12"/>',
  message:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
  instagram:'<rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/>',
  linkedin:'<rect x="2.5" y="2.5" width="19" height="19" rx="4"/><path d="M7.5 10.5V17M7.5 7.4v.1M11.5 17v-4a2.5 2.5 0 0 1 5 0v4"/>',
  telegram:'<path d="m22 3-3.5 17.5a1 1 0 0 1-1.6.5L12 17l-2.8 2.8a.7.7 0 0 1-1.2-.4L7 13 3.2 11.6a1 1 0 0 1 .1-1.9L21 3Z"/><path d="M21 3 7 13"/>',
  whatsapp:'<path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3Z"/><path d="M9 8.5c0 4 2.5 6.5 6.5 6.5l.9-1.8-2.2-1.2-1 .8a5.5 5.5 0 0 1-2-2l.8-1L10.8 7.6 9 8.5Z"/>',
  gift:'<rect x="3" y="8" width="18" height="4"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13M12 8s-1.5-5-4.5-5C5 3 5 6 7.5 7 9 7.7 12 8 12 8Zm0 0s1.5-5 4.5-5C19 3 19 6 16.5 7 15 7.7 12 8 12 8Z"/>'
};
GH.icon = (name, cls) => '<svg class="' + (cls||'') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (GH.ICONS[name]||'') + '</svg>';

/* ---------- ابزارها ---------- */
GH.utils = {
  fa: n => Number(n).toLocaleString('fa-IR'),
  money: n => Number(n).toLocaleString('fa-IR') + ' تومان',
  faOnly: n => Number(n).toLocaleString('fa-IR'),
  uid: p => p + '-' + Math.floor(1000 + Math.random()*9000),
  esc: s => String(s||'').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),
  qs: s => document.querySelector(s),
  qsa: s => Array.from(document.querySelectorAll(s)),
  tierPer(tiers, area){ for(const t of tiers){ if(area <= t.max) return t.per; } return tiers[tiers.length-1].per; },
  fileKB(b){ return b > 1048576 ? (b/1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b/1024)) + ' KB'; },
  debounce(fn, ms){ let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
};

/* ---------- توست ---------- */
GH.toast = (title, body, type='info', ms=4600) => {
  let wrap = document.querySelector('.toast-wrap');
  if(!wrap){ wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  const iconName = type==='success' ? 'checkCircle' : type==='warn' ? 'alert' : type==='error' ? 'alert' : 'info';
  t.innerHTML = '<span class="t-ico">' + GH.icon(iconName) + '</span><div><b>' + GH.utils.esc(title) + '</b>' + (body ? '<p>' + GH.utils.esc(body) + '</p>' : '') + '</div><button class="t-x" aria-label="بستن">' + GH.icon('x') + '</button>';
  const kill = () => { t.style.opacity = '0'; t.style.transform = 'translateY(10px)'; setTimeout(() => t.remove(), 300); };
  t.querySelector('.t-x').onclick = kill;
  wrap.appendChild(t);
  if(ms) setTimeout(kill, ms);
};

/* ---------- مودال ---------- */
GH.modal = {
  open(id){ const m = document.getElementById('modal-' + id); if(!m) return; m.classList.add('open'); document.body.style.overflow = 'hidden'; },
  close(m){ const el = typeof m === 'string' ? document.getElementById('modal-' + m) : m; if(!el) return; el.classList.remove('open'); document.body.style.overflow = ''; }
};
document.addEventListener('click', e => {
  const opener = e.target.closest('[data-modal-open]');
  if(opener){ e.preventDefault(); GH.modal.open(opener.dataset.modalOpen); }
  if(e.target.classList.contains('m-backdrop') || e.target.closest('.m-close')){ GH.modal.close(e.target.closest('.modal')); }
});
document.addEventListener('keydown', e => { if(e.key === 'Escape') GH.modal.close(document.querySelector('.modal.open')); });

/* ---------- پایگاه‌داده دمو (localStorage) ---------- */
GH.db = {
  KEY: 'gh_demo_v1',
  load(){
    try{ const raw = localStorage.getItem(this.KEY); if(raw) return JSON.parse(raw); }catch(e){}
    return null;
  },
  save(d){ try{ localStorage.setItem(this.KEY, JSON.stringify(d)); }catch(e){} },
  init(){
    let d = this.load();
    if(!d){ d = {orders: JSON.parse(JSON.stringify(GH.DATA.seedOrders)), sms: JSON.parse(JSON.stringify(GH.DATA.seedSms)), user: {name:'کاربر دمو', phone:'۰۹۱۲۰۰۰۰۰۰۰'}, cart: [], seeded: true}; this.save(d); }
    return d;
  },
  get(){ return this.init(); },
  orders(){ return this.get().orders; },
  addOrder(o){ const d = this.get(); d.orders.unshift(o); this.save(d); this.addSms('ثبت سفارش', 'سفارش «' + o.title + '» با کد ' + o.id + ' در سیستم ثبت شد.', o.date || GH.now()); },
  updateOrder(id, patch){ const d = this.get(); const i = d.orders.findIndex(x => x.id === id); if(i > -1){ Object.assign(d.orders[i], patch); this.save(d); } },
  addSms(title, body, date){ const d = this.get(); d.sms.unshift({title, body, date: date || GH.now()}); this.save(d); },
  addToCart(code){ const d = this.get(); if(!d.cart.includes(code)){ d.cart.push(code); this.save(d); } GH.updateCartBadge(); },
  removeFromCart(code){ const d = this.get(); d.cart = d.cart.filter(c => c !== code); this.save(d); GH.updateCartBadge(); },
  clearAll(){ localStorage.removeItem(this.KEY); }
};
GH.now = () => {
  try{ return new Date().toLocaleDateString('fa-IR'); }catch(e){ return ''; }
};
GH.statusMeta = s => ({
  'در حال طراحی':{cls:'badge-violet', color:'var(--primary)'},
  'در حال ترسیم':{cls:'badge-cyan', color:'var(--cyan)'},
  'آماده تحویل':{cls:'badge-amber', color:'var(--amber)'},
  'آماده دانلود':{cls:'badge-green', color:'var(--green)'},
  'تحویل شده':{cls:'badge-green', color:'var(--green)'},
  'پرداخت امانی شد':{cls:'badge-amber', color:'var(--amber)'},
  'در انتظار تایید':{cls:'badge-gray', color:'var(--muted)'},
  'در انتظار پاسخ طراح':{cls:'badge-gray', color:'var(--muted)'},
  'لغو شده':{cls:'badge-rose', color:'var(--rose)'}
}[s] || {cls:'badge-gray', color:'var(--muted)'});

/* نمایش نشان سبد در هدر */
GH.updateCartBadge = () => {
  const el = document.querySelector('.cart-count');
  if(!el) return;
  const n = GH.db.get().cart.length;
  el.textContent = n.toLocaleString('fa-IR');
  el.style.display = n ? 'flex' : 'none';
};

/* ---------- تعاملات سراسری ---------- */
document.addEventListener('DOMContentLoaded', () => {
  GH.db.init();
  GH.updateCartBadge();

  /* حالت اسکرول هدر */
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if(header) header.classList.toggle('scrolled', window.scrollY > 10);
    const tt = document.querySelector('.to-top');
    if(tt) tt.classList.toggle('show', window.scrollY > 500);
  };
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  /* نمایش با اسکرول */
  const io = new IntersectionObserver(es => es.forEach(en => { if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } }), {threshold:.12});
  GH.utils.qsa('.reveal').forEach(el => io.observe(el));

  /* شمارنده آمار */
  const cio = new IntersectionObserver(es => es.forEach(en => {
    if(!en.isIntersecting) return;
    const el = en.target, target = +el.dataset.counter, dur = 1600, t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0)/dur), eased = 1 - Math.pow(1-p, 3);
      el.textContent = Math.round(target*eased).toLocaleString('fa-IR');
      if(p < 1) requestAnimationFrame(step); else el.textContent = target.toLocaleString('fa-IR') + (el.dataset.suffix || '');
    };
    requestAnimationFrame(step); cio.unobserve(el);
  }), {threshold:.5});
  GH.utils.qsa('[data-counter]').forEach(el => cio.observe(el));

  /* منوی موبایل */
  const mob = document.getElementById('mobileNav');
  if(mob){
    document.querySelectorAll('[data-mob-open]').forEach(b => b.onclick = () => mob.classList.add('open'));
    mob.addEventListener('click', e => { if(e.target === mob || e.target.closest('[data-mob-close]')) mob.classList.remove('open'); });
  }

  /* اسلایدرها */
  GH.utils.qsa('[data-slider]').forEach(wrap => {
    const track = wrap.querySelector('.slider');
    const step = () => track.querySelector(':scope > *') ? track.querySelector(':scope > *').getBoundingClientRect().width + 22 : 320;
    wrap.querySelector('[data-slider-prev]')?.addEventListener('click', () => track.scrollBy({left:-step(), behavior:'smooth'}));
    wrap.querySelector('[data-slider-next]')?.addEventListener('click', () => track.scrollBy({left:step(), behavior:'smooth'}));
  });

  /* آکاردئون */
  GH.utils.qsa('.acc-item').forEach(item => {
    const head = item.querySelector('.acc-head'), body = item.querySelector('.acc-body');
    head?.addEventListener('click', () => {
      const open = item.classList.contains('open');
      item.parentElement.querySelectorAll('.acc-item.open').forEach(o => { o.classList.remove('open'); o.querySelector('.acc-body').style.maxHeight = null; });
      if(!open){ item.classList.add('open'); body.style.maxHeight = body.scrollHeight + 'px'; }
    });
  });

  /* تب‌ها */
  document.addEventListener('click', e => {
    const tab = e.target.closest('[data-tab]');
    if(!tab) return;
    const group = tab.closest('[data-tab-group]') || document;
    const name = tab.dataset.tab;
    group.querySelectorAll('[data-tab]').forEach(t => t.classList.toggle('active', t === tab));
    const scope = tab.dataset.tabScope ? document.getElementById(tab.dataset.tabScope) : group;
    scope?.querySelectorAll('[data-tab-pane]').forEach(p => p.classList.toggle('active', p.dataset.tabPane === name));
  });

  /* اعتبارسنجی ساده فرم‌ها */
  GH.validate = form => {
    let ok = true;
    form.querySelectorAll('[required]').forEach(f => {
      const bad = !f.value.trim();
      f.classList.toggle('invalid', bad);
      const msg = f.parentElement.querySelector('.err-msg');
      if(msg) msg.classList.toggle('show', bad);
      if(bad) ok = false;
    });
    return ok;
  };

  /* فرم‌های نمایشی عمومی (data-demo-form) */
  GH.utils.qsa('form[data-demo-form]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    if(!GH.validate(f)) return;
    GH.toast('ثبت شد', 'اطلاعات شما با موفقیت ثبت گردید.', 'success');
    f.reset();
  }));

  /* سال فوتر */
  GH.utils.qsa('[data-year]').forEach(el => el.textContent = (new Date().getFullYear()).toLocaleString('fa-IR'));

  /* چرخش سه‌بعدی ملایم کارت‌های نمونه‌کار */
  if(window.matchMedia('(hover:hover)').matches){
    GH.utils.qsa('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left)/r.width - .5, y = (e.clientY - r.top)/r.height - .5;
        card.style.transform = 'translateY(-6px) rotateX(' + (-y*5) + 'deg) rotateY(' + (x*5) + 'deg)';
      });
      card.addEventListener('mouseleave', () => card.style.transform = '');
    });
  }

  /* بازکردن سفارش‌ها از طریق پارامتر انتخابی نقشه اجرایی */
  if(new URLSearchParams(location.search).get('pending')){
    GH.toast('پرداخت ناموفق', 'سفارش در انتظار پرداخت باقی ماند؛ می‌توانید دوباره تلاش کنید.', 'warn');
  }
});
