/* ============ Sign Sanat demo — main logic ============ */
(function () {
  'use strict';
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const img = n => 'assets/img/' + n;
  let lang = 'fa';
  try { lang = localStorage.getItem('ss-lang') || 'fa'; } catch (e) {}

  /* ---------- i18n ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach(el => {
      const v = I18N[lang][el.dataset.i18n];
      if (v !== undefined) el.innerHTML = v;
    });
    $$('[data-i18n-ph]').forEach(el => {
      const v = I18N[lang][el.dataset.i18nPh];
      if (v !== undefined) el.placeholder = v;
    });
    $('#langToggle').setAttribute('aria-pressed', lang === 'en');
    $('.lang-fa').classList.toggle('on', lang === 'en');   // shows the *other* language to switch to
    $('.lang-en').classList.toggle('on', lang === 'fa');
    $$('.num').forEach(el => {                              // keep stat digits in the active language
      el.textContent = toFaDigits(el.dataset.count) + (el.dataset.suffix || '');
    });
    renderAll();
  }

  $('#langToggle').addEventListener('click', () => {
    lang = lang === 'fa' ? 'en' : 'fa';
    try { localStorage.setItem('ss-lang', lang); } catch (e) {}
    applyLang();
  });

  const T = (obj) => obj[lang] || obj.fa;
  const esc = s => s.replace(/</g, '&lt;');

  /* ---------- Renderers ---------- */
  function productCard(p) {
    return `<article class="card reveal">
      <div class="card-img"><img src="${img(p.img)}" alt="${esc(T(p).name)}" loading="lazy"><a class="card-tag" href="#/products?cat=${p.cat}">${esc(I18N[lang][CATS[p.cat]])}</a></div>
      <div class="card-body">
        <h3>${esc(T(p).name)}</h3>
        <p>${esc(T(p).desc)}</p>
        <button class="card-link" data-open="product" data-id="${p.id}">${I18N[lang].viewDetails} ←</button>
      </div>
    </article>`;
  }

  function projectCard(p) {
    return `<article class="card reveal">
      <div class="card-img"><img src="${img(p.img)}" alt="${esc(T(p).name)}" loading="lazy"><a class="card-tag amber" href="#/projects?ind=${p.ind}">${esc(industryName(p.ind))}</a></div>
      <div class="card-body">
        <h3>${esc(T(p).name)}</h3>
        <p>${esc(T(p).desc)}</p>
        <button class="card-link" data-open="project" data-id="${p.id}">${I18N[lang].viewDetails} ←</button>
      </div>
    </article>`;
  }

  function industryName(id) {
    const ind = INDUSTRIES.find(i => i.id === id);
    return ind ? ind[lang] : '';
  }

  function newsCard(n) {
    return `<article class="card news-card reveal">
      <div class="card-img"><img src="${img(n.img)}" alt="" loading="lazy"></div>
      <div class="card-body">
        <small>${esc(T(n.date))}</small>
        <h3>${esc(T(n).name)}</h3>
        <p>${esc(T(n).desc)}</p>
        <button class="card-link" data-open="news" data-id="${n.id}">${I18N[lang].readMore} ←</button>
      </div>
    </article>`;
  }

  function renderFilters() {
    $('#productFilters').innerHTML =
      `<button class="chip" data-pf="all">${I18N[lang].allFilter}</button>` +
      PRODUCT_FILTERS.filter(f => f !== 'all').map(f =>
        `<button class="chip" data-pf="${f}">${esc(I18N[lang][CATS[f]])}</button>`).join('');
    $('#projectFilters').innerHTML =
      `<button class="chip" data-jf="all">${I18N[lang].allProjects}</button>` +
      PROJECT_FILTERS.filter(f => f !== 'all').map(f =>
        `<button class="chip" data-jf="${f}">${esc(industryName(f))}</button>`).join('');
    syncChipActive();
  }

  function syncChipActive() {
    $$('#productFilters .chip').forEach(c => c.classList.toggle('active', c.dataset.pf === currentPF));
    $$('#projectFilters .chip').forEach(c => c.classList.toggle('active', c.dataset.jf === currentJF));
  }

  function renderProducts(filter = 'all') {
    const list = filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === filter);
    $('#productsGrid').innerHTML = list.map(productCard).join('');
    observeReveal();
  }

  function renderProjects(filter = 'all') {
    const list = filter === 'all' ? PROJECTS : PROJECTS.filter(p => p.ind === filter);
    $('#projectsGrid').innerHTML = list.map(projectCard).join('');
    observeReveal();
  }

  function renderStatic() {
    // home products (first 3) & featured projects (first 3)
    $('#homeProducts').innerHTML = PRODUCTS.slice(0, 3).map(productCard).join('');
    $('#homeProjects').innerHTML = PROJECTS.slice(0, 3).map(projectCard).join('');
    // industries (clickable → filtered projects page)
    $('#industries').innerHTML = INDUSTRIES.map(i => `
      <a class="ind reveal" href="#/projects?ind=${i.id}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${i.icon}"/></svg>
        <span>${esc(i[lang])}</span>
      </a>`).join('');
    // why checklist
    $('#whyList').innerHTML = WHY.map(w => `<li>${esc(w[lang])}</li>`).join('');
    $('#aboutList').innerHTML = ABOUT_POINTS.map(w => `<li>${esc(w[lang])}</li>`).join('');
    // values & services
    $('#valuesGrid').innerHTML = VALUES.map(v => `
      <div class="value-card reveal">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${v.icon}"/></svg>
        <h3>${esc(T(v).name)}</h3><p>${esc(T(v).desc)}</p>
      </div>`).join('');
    $('#servicesGrid').innerHTML = SERVICES.map(s => `
      <div class="value-card reveal">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${s.icon}"/></svg>
        <h3>${esc(T(s).name)}</h3><p>${esc(T(s).desc)}</p>
      </div>`).join('');
    // news
    $('#newsGrid').innerHTML = NEWS.map(newsCard).join('');
    // faqs
    $('#faqList').innerHTML = FAQS.map((f, i) => `
      <div class="faq-item reveal">
        <button class="faq-q" data-faq="${i}"><span>${esc(T(f).q)}</span><span class="chev">+</span></button>
        <div class="faq-a"><p>${esc(T(f).a)}</p></div>
      </div>`).join('');
    // catalogs
    $('#catalogsGrid').innerHTML = CATALOGS.map(c => `
      <div class="card reveal">
        <div class="card-body" style="align-items:flex-start">
          <svg viewBox="0 0 24 24" style="width:38px;height:38px;color:var(--navy);margin-bottom:.7rem" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M12 18v-6m0 6l-3-3m3 3l3-3"/></svg>
          <h3>${esc(T(c).name)}</h3><p><small>${esc(T(c).pages)}</small></p>
          <a class="card-link" href="assets/catalogs/${c.file}" download>${I18N[lang].catDownload} ←</a>
        </div>
      </div>`).join('');
    // contact cards
    $('#contactCards').innerHTML = `
      <div class="contact-card"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg><div><h4>${I18N[lang].contactCall}</h4><a href="tel:02122399433" class="ltr" dir="ltr">021-22399433 / 021-22012328</a><p>${esc(I18N[lang].contactCallT)}</p></div></div>
      <div class="contact-card"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg><div><h4>${I18N[lang].contactMail}</h4><a href="mailto:info@signsanat.com" class="ltr" dir="ltr">info@signsanat.com</a><p>${esc(I18N[lang].contactMailT)}</p></div></div>
      <div class="contact-card"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-10 10 9.9 9.9 0 001.6 5.4L2 22l4.8-1.5A10 10 0 1012 2zm5 13.5c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .1-1.6-.1a14 14 0 01-1.5-.6c-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1-1.4-1-2.6s.6-1.8.9-2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5s.8 1.9.8 2c.1.2.1.4 0 .6l-.4.7c-.2.2-.4.4-.2.8.2.4 1 1.6 2.1 2.6 1.4 1.3 2.6 1.7 3 1.8.4.2.6.1.8-.1l1-1.2c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.4 0 .1 0 .7-.3 1.4z"/></svg><div><h4>${I18N[lang].contactW}</h4><a href="tel:09125165157" class="ltr" dir="ltr">0912-5165157</a><p>${esc(I18N[lang].contactWT)}</p></div></div>
      <div class="contact-card"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 00-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z"/></svg><div><h4>${I18N[lang].contactLoc}</h4><p>${esc(I18N[lang].contactLocT)}</p></div></div>`;
    // addresses
    $('#addrCards').innerHTML = `
      <div class="addr-card"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 00-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z"/></svg><div><h4>${I18N[lang].officeTitle}</h4><p>${esc(I18N[lang].officeText)}</p></div></div>
      <div class="addr-card"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 8h-2V6a2 2 0 00-2-2H4a2 2 0 00-2 2v12h2a3 3 0 006 0h4a3 3 0 006 0h2v-6l-2-4zm-13 11a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm10 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm-9-6V7h4v6h-4z"/></svg><div><h4>${I18N[lang].factoryTitle}</h4><p>${esc(I18N[lang].factoryText)}</p></div></div>`;
    observeReveal();
  }

  function renderAll() {
    renderFilters();
    renderProducts(currentPF);
    renderProjects(currentJF);
    renderStatic();
  }

  /* ---------- Router ---------- */
  const PAGES = ['home', 'about', 'services', 'products', 'projects', 'contact'];
  function activateTab(name) {
    $$('.ftab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    $('#demoProduct').hidden = name !== 'demo';
  }
  function route() {
    const raw = (location.hash || '#/home').slice(2);
    const [page, qs] = raw.split('?');
    let h = PAGES.includes(page) ? page : 'home';
    const params = new URLSearchParams(qs || '');
    // deep-link filters: #/products?cat=led , #/projects?ind=hospital
    // (unknown values fall back to "all" so every industry/category link always shows a valid view)
    if (h === 'products' && params.has('cat')) currentPF = PRODUCT_FILTERS.includes(params.get('cat')) ? params.get('cat') : 'all';
    if (h === 'projects' && params.has('ind')) currentJF = PROJECT_FILTERS.includes(params.get('ind')) ? params.get('ind') : 'all';
    if (h === 'products' || h === 'projects') {
      syncChipActive();
      if (h === 'products') renderProducts(currentPF); else renderProjects(currentJF);
    }
    // deep-link form tab: #/contact?tab=consult|demo|contact
    if (h === 'contact' && ['contact', 'consult', 'demo'].includes(params.get('tab'))) activateTab(params.get('tab'));
    PAGES.forEach(p => { $('#page-' + p).hidden = p !== h; });
    $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === h));
    $('#mainNav').classList.remove('open');
    $('#burger').classList.remove('open');
    window.scrollTo({ top: 0 });
    document.title = (I18N[lang].brand + ' | ' + ({home:'', about:I18N[lang].navAbout, services:I18N[lang].navServices, products:I18N[lang].navProducts, projects:I18N[lang].navProjects, contact:I18N[lang].navContact}[h] || I18N[lang].navHome));
    observeReveal();
  }
  window.addEventListener('hashchange', route);

  /* ---------- Interactions ---------- */
  // burger
  $('#burger').addEventListener('click', () => {
    $('#burger').classList.toggle('open');
    $('#mainNav').classList.toggle('open');
  });
  // header shadow
  window.addEventListener('scroll', () => {
    $('.navbar').classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });

  // chips (delegated)
  document.addEventListener('click', e => {
    const pf = e.target.closest('[data-pf]');
    if (pf) { currentPF = pf.dataset.pf; $$('#productFilters .chip').forEach(c => c.classList.toggle('active', c === pf)); renderProducts(currentPF); return; }
    const jf = e.target.closest('[data-jf]');
    if (jf) { currentJF = jf.dataset.jf; $$('#projectFilters .chip').forEach(c => c.classList.toggle('active', c === jf)); renderProjects(currentJF); return; }
    // modal openers
    const op = e.target.closest('[data-open]');
    if (op) {
      const { open, id } = op.dataset;
      if (open === 'product') openProduct(id);
      else if (open === 'project') openProject(id);
      else if (open === 'news') openNews(id);
      return;
    }
    // faq accordion
    const fq = e.target.closest('[data-faq]');
    if (fq) {
      const item = fq.closest('.faq-item');
      const openNow = item.classList.contains('open');
      $$('.faq-item.open').forEach(i => { i.classList.remove('open'); $('.faq-a', i).style.maxHeight = null; });
      if (!openNow) { item.classList.add('open'); const a = $('.faq-a', item); a.style.maxHeight = a.scrollHeight + 'px'; }
      return;
    }
    // form tabs
    const ft = e.target.closest('[data-tab]');
    if (ft) activateTab(ft.dataset.tab);
  });

  // modal
  function openModal(html) { $('#modalBody').innerHTML = html; $('#modal').classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeModal() { $('#modal').classList.remove('open'); document.body.style.overflow = ''; }
  $('#modalClose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', e => { if (e.target === $('#modal')) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  function openProduct(id) {
    const p = PRODUCTS.find(x => x.id === id); if (!p) return;
    openModal(`<div class="modal-img"><img src="${img(p.img)}" alt=""></div>
      <div class="modal-body">
        <span class="kicker">${esc(I18N[lang][CATS[p.cat]])}</span>
        <h3>${esc(T(p).name)}</h3>
        <div class="modal-meta"><span>${I18N[lang].navProducts}</span><span>${I18N[lang].brand}</span></div>
        <p>${esc(T(p).desc)}</p>
        <p style="margin-top:.7rem">${esc(I18N[lang].ctaSub)}</p>
        <a href="#/contact?tab=consult" class="btn btn-amber" style="margin-top:1rem" onclick="document.getElementById('modal').classList.remove('open');document.body.style.overflow=''">${I18N[lang].heroCta1}</a>
      </div>`);
  }

  function openProject(id) {
    const p = PROJECTS.find(x => x.id === id); if (!p) return;
    openModal(`<div class="modal-img"><img src="${img(p.img)}" alt=""></div>
      <div class="modal-body">
        <span class="kicker">${esc(industryName(p.ind))}</span>
        <h3>${esc(T(p).name)}</h3>
        <div class="modal-meta">${(p.meta[lang] || p.meta.fa).map(m => `<span>${esc(m)}</span>`).join('')}</div>
        <p>${esc(T(p).desc)}</p>
        <p style="margin-top:.7rem">${esc(I18N[lang].ctaSub)}</p>
        <a href="#/contact?tab=consult" class="btn btn-amber" style="margin-top:1rem" onclick="document.getElementById('modal').classList.remove('open');document.body.style.overflow=''">${I18N[lang].heroCta1}</a>
      </div>`);
  }

  function openNews(id) {
    const n = NEWS.find(x => x.id === id); if (!n) return;
    const t = T(n);
    openModal(`<div class="modal-img"><img src="${img(n.img)}" alt=""></div>
      <div class="modal-body">
        <span class="kicker">${I18N[lang].newsKick}</span>
        <h3>${esc(t.name)}</h3>
        <small style="color:var(--amber);font-weight:600;font-size:.8rem">${esc(T(n.date))}</small>
        <div style="display:grid;gap:.8rem;margin-top:1rem">${t.body.map(p => `<p style="margin:0">${esc(p)}</p>`).join('')}</div>
        <a href="#/contact?tab=consult" class="btn btn-amber" style="margin-top:1.3rem" onclick="document.getElementById('modal').classList.remove('open');document.body.style.overflow=''">${I18N[lang].heroCta1}</a>
      </div>`);
  }

  // forms
  function bindForm(id) {
    $(id).addEventListener('submit', e => {
      e.preventDefault();
      e.target.reset();
      showToast(I18N[lang].toastOk);
    });
  }
  bindForm('#consultForm');
  bindForm('#mainForm');

  // toast
  let toastTimer;
  function showToast(html) {
    $('#toastMsg').innerHTML = html;
    $('#toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 4200);
  }

  // reveal on scroll
  let io;
  function observeReveal() {
    if (io) io.disconnect();
    io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.reveal:not(.in)').forEach(el => io.observe(el));
  }

  // animated counters
  function toFaDigits(n) {
    const fa = '۰۱۲۳۴۵۶۷۸۹';
    return lang === 'fa' ? String(n).replace(/\d/g, d => fa[d]) : String(n);
  }
  function animateNum(el) {
    const target = +el.dataset.count, suffix = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1200;
    function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = toFaDigits(Math.round(target * (0.2 + 0.8 * p))) + (lang === 'fa' ? { '+': '+' }[suffix] || suffix : suffix);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  let statsDone = false;
  new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !statsDone) {
      statsDone = true;
      $$('.num').forEach(animateNum);
    }
  }, { threshold: 0.4 }).observe($('.stats-band'));

  let currentPF = 'all', currentJF = 'all';

  /* ---------- Init ---------- */
  applyLang();
  route();
})();
