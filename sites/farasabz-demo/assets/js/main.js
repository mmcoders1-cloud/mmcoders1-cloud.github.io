'use strict';
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const normalize = s => s.toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[‌\s-]/g, '');
  const menu = $('#mega-menu');
  const megaButton = $('.mega-toggle');
  const closeMega = () => { if (menu) { menu.hidden = true; megaButton.setAttribute('aria-expanded', 'false'); } };
  megaButton?.addEventListener('click', () => {
    const opening = menu.hidden;
    menu.hidden = !opening;
    megaButton.setAttribute('aria-expanded', String(opening));
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.mega-wrap')) closeMega();
    if (!e.target.closest('.language')) $$('.language[open]').forEach(el => el.removeAttribute('open'));
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (menu && !menu.hidden) { closeMega(); megaButton.focus(); }
      $$('.language[open]').forEach(el => { el.removeAttribute('open'); $('summary', el).focus(); });
    }
  });
  $('.mega-wrap')?.addEventListener('focusout', e => { if (!e.currentTarget.contains(e.relatedTarget)) closeMega(); });
  const openDialog = (dialog, focusSelector) => {
    if (!dialog || dialog.open) return;
    closeMega();
    const trigger = document.activeElement;
    dialog.showModal();
    requestAnimationFrame(() => $(focusSelector, dialog)?.focus());
    dialog.addEventListener('close', () => trigger?.focus(), { once: true });
  };
  $$('dialog').forEach(dialog => {
    $('.dialog-close', dialog)?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
      }
    });
    dialog.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const items = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex="0"]', dialog).filter(el => el.getClientRects().length);
      const first = items[0], last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  });
  $('.mobile-toggle')?.addEventListener('click', () => openDialog($('#mobile-drawer'), '.dialog-close'));
  let searchData;
  async function loadSearch() {
    const results = $('#search-results');
    if (!searchData) {
      try {
        const response = await fetch(new URL('assets/js/search-data.json', document.baseURI));
        if (!response.ok) throw new Error('Unavailable');
        searchData = await response.json();
      } catch {
        results.replaceChildren();
        const p = document.createElement('p');
        p.textContent = 'جست‌وجو در دسترس نیست؛ سایت را با وب‌سرور محلی باز کنید.';
        results.append(p);
        return;
      }
    }
    renderSearch();
  }
  function renderSearch() {
    if (!searchData) return;
    const value = normalize($('#site-search').value.trim());
    const results = $('#search-results');
    const matches = searchData.filter(item => !value || normalize(item.title + ' ' + item.keywords).includes(value)).slice(0, 12);
    results.replaceChildren();
    if (!matches.length) {
      const p = document.createElement('p'); p.textContent = 'نتیجه‌ای یافت نشد. نام محصول یا مادهٔ دیگری را امتحان کنید.'; results.append(p);
    }
    matches.forEach(item => {
      const a = document.createElement('a'); a.href = item.url; a.textContent = item.title; results.append(a);
    });
  }
  const startSearch = () => { openDialog($('#search-dialog'), '#site-search'); loadSearch(); };
  $$('.search-open').forEach(b => b.addEventListener('click', startSearch));
  $('#site-search')?.addEventListener('input', renderSearch);
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); startSearch(); }
  });
  $$('.faq-toggle').forEach(button => button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    document.getElementById(button.getAttribute('aria-controls')).hidden = expanded;
    $('span', button).textContent = expanded ? '+' : '−';
  }));
  const filterForm = $('#product-filters');
  if (filterForm) {
    const cards = $$('#catalog-grid .product-card');
    const query = $('#product-search'), industry = $('#industry-filter'), type = $('#type-filter');
    const update = () => {
      const text = normalize(query.value.trim());
      let count = 0;
      cards.forEach(card => {
        const show = (!text || normalize(card.dataset.name).includes(text)) && (industry.value === 'all' || card.dataset.industry.split(' ').includes(industry.value)) && (type.value === 'all' || card.dataset.type === type.value);
        card.hidden = !show;
        if (show) count++;
      });
      $('#result-count').textContent = `${count.toLocaleString('fa-IR')} محصول از ${cards.length.toLocaleString('fa-IR')} محصول`;
      $('#no-results').hidden = count !== 0;
    };
    filterForm.addEventListener('input', update);
    filterForm.addEventListener('change', update);
    filterForm.addEventListener('submit', e => e.preventDefault());
    filterForm.addEventListener('reset', () => requestAnimationFrame(update));
    update();
  }
  const tabs = $$('.product-tabs [role="tab"]');
  function activateTab(tab, focus = false) {
    tabs.forEach(item => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', e => {
      const rtl = document.documentElement.dir === 'rtl';
      let next;
      if (e.key === 'ArrowRight') next = (i + (rtl ? tabs.length - 1 : 1)) % tabs.length;
      if (e.key === 'ArrowLeft') next = (i + (rtl ? 1 : tabs.length - 1)) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { e.preventDefault(); activateTab(tabs[next], true); }
    });
  });
  const tocLinks = $$('.toc nav a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) tocLinks.forEach(a => {
        const active = new URL(a.href).hash === '#' + entry.target.id;
        a.classList.toggle('active', active);
        if (active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    }), { rootMargin: '-15% 0px -60% 0px' });
    $$('.article-content section[id]').forEach(s => observer.observe(s));
  }
  const form = $('#consultation-form');
  if (form) {
    const params = new URLSearchParams(location.search);
    [['product', '#contact-product'], ['industry', '#contact-industry'], ['request', '#request-type']].forEach(([name, selector]) => {
      const value = params.get(name);
      const field = $(selector);
      if (value && [...field.options].some(o => o.value === value)) field.value = value;
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const status = $('#form-status');
      status.textContent = 'اطلاعات فرم از نظر ساختار کامل است. این نسخه نمایشی است؛ هیچ اطلاعاتی ارسال یا ذخیره نشده است. برای ثبت درخواست واقعی با ۰۲۱۴۶۸۹۲۶۱۲ تماس بگیرید.';
      status.focus();
    });
  }
})();
