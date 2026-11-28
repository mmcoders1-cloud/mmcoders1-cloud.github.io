/* ============================================================
   نکست‌لِوِل — صفحه اصلی
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  /* محصولات منتخب */
  const grid = document.getElementById('featuredGrid');
  if (grid) {
    const featured = [...NL_PRODUCTS].sort((a, b) => b.rating - a.rating).slice(0, 8);
    grid.innerHTML = featured.map(productCard).join('');
    initReveal(grid);
  }

  /* جستجوی هیرو */
  const heroSearch = document.getElementById('heroSearch');
  if (heroSearch) {
    heroSearch.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = heroSearch.querySelector('input').value.trim();
      location.href = 'shop.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    });
  }

  /* شمار سبد تا آمار سایت: بروزرسانی شمارش دسته‌بندی‌ها بر اساس داده واقعی */
  document.querySelectorAll('[data-cat-count]').forEach(el => {
    const id = el.getAttribute('data-cat-count');
    el.textContent = NL.faNum(NL_PRODUCTS.filter(p => p.cat === id).length) + ' محصول';
  });
});
