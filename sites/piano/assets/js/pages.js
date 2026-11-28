/* Piano Gallery — data-driven pages */

function faNumber(n) {
    return String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
}

function formatPrice(price) {
    return Number(price).toLocaleString('en-US') + ' تومان';
}

function renderStars(rating) {
    let html = '';
    for (let i = 1; i <= 5; i++) {
        if (rating >= i) html += '<i class="fas fa-star"></i>';
        else if (rating >= i - 0.5) html += '<i class="fas fa-star-half-alt"></i>';
        else html += '<i class="far fa-star"></i>';
    }
    return html;
}

function qs(name) {
    return new URLSearchParams(location.search).get(name) || '';
}

function catName(cat) {
    const c = window.PIANO.CATEGORIES[cat];
    return c ? c.name : cat;
}

function productCard(p, extraBadge) {
    const badges = [];
    if (p.discount > 0) badges.push(`<span class="product-badge discount">٪${faNumber(p.discount)} تخفیف</span>`);
    if (p.is_new) badges.push('<span class="product-badge new">جدید</span>');
    if (p.badge) badges.push(`<span class="product-badge">${p.badge}</span>`);
    if (extraBadge) badges.push(extraBadge);
    if (!p.in_stock) badges.push('<span class="product-badge" style="background:var(--color-text-soft)">ناموجود</span>');
    return `
    <div class="product-card fade-up">
        <div class="product-image">
            <a href="product.html?id=${p.id}"><img src="${p.image}" alt="${p.name}"></a>
            <div class="product-badges">${badges.join('')}</div>
            <div class="product-actions">
                <button class="product-action-btn" title="علاقه‌مندی"><i class="far fa-heart"></i></button>
                <a href="product.html?id=${p.id}" class="product-action-btn" title="مشاهده"><i class="fas fa-eye"></i></a>
            </div>
        </div>
        <div class="product-info">
            <div class="product-brand">${p.brand}</div>
            <h3 class="product-name"><a href="product.html?id=${p.id}">${p.name}</a></h3>
            <div class="product-rating">
                <span class="stars">${renderStars(p.rating)}</span>
                <span>${faNumber(p.rating.toFixed(1))} (${faNumber(p.reviews)})</span>
            </div>
            <p class="product-short-desc">${p.short_desc}</p>
            <div class="product-price-row">
                <div>
                    ${p.old_price > 0 ? `<span class="product-old-price">${formatPrice(p.old_price)}</span>` : ''}
                    <span class="product-price">${formatPrice(p.price)}</span>
                </div>
                <button class="btn-add-cart" data-id="${p.id}" data-name="${p.name}" ${!p.in_stock ? 'disabled style="opacity:0.5"' : ''}>
                    <i class="fas fa-cart-plus"></i> ${p.in_stock ? 'افزودن' : 'ناموجود'}
                </button>
            </div>
        </div>
    </div>`;
}

function teacherCard(t) {
    return `
    <div class="teacher-card fade-up">
        <div class="teacher-image">
            <img src="${t.image}" alt="${t.name}">
            <div class="teacher-overlay">
                <div class="teacher-overlay-content">
                    <div><i class="fas fa-graduation-cap"></i> ${faNumber(t.students)} دانشجو</div>
                    <div><i class="fas fa-briefcase"></i> ${faNumber(t.experience)} سال تجربه</div>
                </div>
            </div>
        </div>
        <div class="teacher-info">
            <h3 class="teacher-name">${t.name}</h3>
            <p class="teacher-title">${t.title}</p>
            <div class="teacher-meta">
                <div><i class="fas fa-star"></i> ${faNumber(t.rating.toFixed(1))}</div>
                <div><i class="fas fa-user-graduate"></i> ${faNumber(t.students)}</div>
            </div>
            <div class="teacher-specialties">
                ${t.specialty.slice(0, 3).map(s => `<span class="teacher-specialty">${s}</span>`).join('')}
            </div>
            <a href="teacher.html?id=${t.id}" class="btn-teacher-profile">مشاهده پروفایل</a>
        </div>
    </div>`;
}

function renderHome() {
    const D = window.PIANO;
    const featured = D.PRODUCTS.filter(p => p.is_featured).slice(0, 8);
    const newsP = D.PRODUCTS.filter(p => p.is_new).slice(0, 4);
    const fg = document.getElementById('featured-grid');
    if (fg) fg.innerHTML = featured.map(p => productCard(p)).join('');
    const ng = document.getElementById('new-grid');
    if (ng) ng.innerHTML = newsP.map(p => productCard(p)).join('');
    const tg = document.getElementById('home-teachers');
    if (tg) tg.innerHTML = D.TEACHERS.slice(0, 4).map(teacherCard).join('');
    const rg = document.getElementById('home-reviews');
    if (rg) {
        rg.innerHTML = D.REVIEWS.slice(0, 3).map(r => `
            <div class="review-card fade-up">
                <div class="review-rating">${renderStars(r.rating)}</div>
                <p class="review-text">${r.text}</p>
                <div class="review-author">
                    <div class="review-author-avatar">${r.name.charAt(0)}</div>
                    <div class="review-author-info">
                        <h5>${r.name}</h5>
                        <span>خریدار ${r.product} - ${r.date}</span>
                    </div>
                </div>
            </div>`).join('');
    }
    const bg = document.getElementById('brands-grid');
    if (bg) bg.innerHTML = D.BRANDS.map(b => `<div class="brand-item">${b}</div>`).join('');
}

function renderProducts() {
    const D = window.PIANO;
    const cat = qs('cat');
    const brand = qs('brand');
    const q = qs('q');
    const sort = qs('sort') || 'default';
    const minPrice = parseInt(qs('min_price') || '0', 10) || 0;
    const maxPrice = parseInt(qs('max_price') || '0', 10) || 0;
    let list = D.PRODUCTS.slice();
    if (cat) list = list.filter(p => p.category === cat);
    if (brand) list = list.filter(p => p.brand === brand);
    if (q) {
        const ql = q.toLowerCase();
        list = list.filter(p => (p.name + p.brand + p.short_desc).toLowerCase().includes(ql));
    }
    if (minPrice > 0) list = list.filter(p => p.price >= minPrice);
    if (maxPrice > 0) list = list.filter(p => p.price <= maxPrice);
    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    if (sort === 'newest') list.sort((a, b) => (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0));

    const title = document.getElementById('shop-title');
    if (title) {
        if (cat && D.CATEGORIES[cat]) title.textContent = D.CATEGORIES[cat].name;
        else if (brand) title.textContent = 'برند ' + brand;
        else if (q) title.textContent = 'نتایج جستجو: ' + q;
        else title.textContent = 'همه محصولات';
    }
    const crumb = document.getElementById('shop-crumb-cat');
    if (crumb) crumb.innerHTML = cat && D.CATEGORIES[cat] ? `<span>${D.CATEGORIES[cat].name}</span>` : '';

    const catBox = document.getElementById('filter-cats');
    if (catBox) {
        catBox.innerHTML = Object.entries(D.CATEGORIES).map(([key, c]) => {
            const count = D.PRODUCTS.filter(p => p.category === key).length;
            return `<label><input type="radio" name="cat" value="${key}" ${cat === key ? 'checked' : ''}><span>${c.name}</span><span class="count">(${faNumber(count)})</span></label>`;
        }).join('') + `<label><input type="radio" name="cat" value="" ${!cat ? 'checked' : ''}><span>همه دسته‌ها</span></label>`;
    }
    const brandBox = document.getElementById('filter-brands');
    if (brandBox) {
        brandBox.innerHTML = D.BRANDS.map(b => {
            const count = D.PRODUCTS.filter(p => p.brand === b).length;
            if (!count) return '';
            return `<label><input type="radio" name="brand" value="${b}" ${brand === b ? 'checked' : ''}><span>${b}</span><span class="count">(${faNumber(count)})</span></label>`;
        }).join('') + `<label><input type="radio" name="brand" value="" ${!brand ? 'checked' : ''}><span>همه برندها</span></label>`;
    }
    const countEl = document.getElementById('shop-count');
    if (countEl) countEl.innerHTML = `نمایش <strong>${faNumber(list.length)}</strong> محصول`;
    const sortSel = document.getElementById('sort-select');
    if (sortSel) sortSel.value = sort;
    const qHidden = document.getElementById('filter-q');
    if (qHidden) qHidden.value = q;
    const minEl = document.querySelector('input[name="min_price"][type="number"]');
    const maxEl = document.querySelector('input[name="max_price"]');
    if (minEl && minPrice) minEl.value = minPrice;
    if (maxEl && maxPrice) maxEl.value = maxPrice;

    const grid = document.getElementById('products-grid');
    const empty = document.getElementById('products-empty');
    if (!list.length) {
        if (grid) grid.innerHTML = '';
        if (empty) empty.style.display = '';
    } else {
        if (empty) empty.style.display = 'none';
        if (grid) grid.innerHTML = list.map(p => productCard(p)).join('');
    }

    const form = document.getElementById('filterForm');
    if (form) {
        form.addEventListener('change', function () { this.submit(); });
    }
}

function renderProduct() {
    const D = window.PIANO;
    const id = parseInt(qs('id') || '0', 10);
    const p = D.PRODUCTS.find(x => x.id === id);
    if (!p) { location.href = 'products.html'; return; }
    document.title = p.name + ' | ' + D.SITE_NAME + ' - ' + D.SITE_TAGLINE;
    const related = D.PRODUCTS.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
    const root = document.getElementById('product-root');
    if (!root) return;
    const specsRows = Object.entries(p.specs).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
    const thumbs = p.gallery.map((img, i) => `
        <div class="product-thumbnail ${i === 0 ? 'active' : ''}">
            <img src="assets/images/products/${img}" alt="گالری ${i + 1}">
        </div>`).join('');
    const tags = (p.tags || []).map(t => `<span style="background: var(--color-bg-alt); padding: 4px 12px; border-radius: 12px; font-size: 0.82rem; color: var(--color-text-soft);"><i class="fas fa-tag" style="color: var(--color-accent);"></i> ${t}</span>`).join('');
    const reviews = D.REVIEWS.slice(0, 3).map(r => `
        <div class="review-card">
            <div class="review-rating">${renderStars(r.rating)}</div>
            <p class="review-text">${r.text}</p>
            <div class="review-author">
                <div class="review-author-avatar">${r.name.charAt(0)}</div>
                <div class="review-author-info"><h5>${r.name}</h5><span>${r.date}</span></div>
            </div>
        </div>`).join('');
    root.innerHTML = `
    <div class="page-header" style="padding: 30px 0;">
        <div class="container page-header-content">
            <h1 style="font-size: 1.8rem;">${p.name}</h1>
            <div class="breadcrumb">
                <span><a href="index.html">خانه</a></span>
                <span><a href="products.html">محصولات</a></span>
                <span><a href="products.html?cat=${p.category}">${catName(p.category)}</a></span>
                <span>${p.name}</span>
            </div>
        </div>
    </div>
    <section class="product-detail">
        <div class="container">
            <div class="product-detail-grid">
                <div class="product-gallery">
                    <div class="product-main-image"><img src="${p.image}" alt="${p.name}" id="mainProductImage"></div>
                    <div class="product-thumbnails">${thumbs}</div>
                    <div style="margin-top: 20px; border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow);">
                        <video autoplay muted loop playsinline style="width: 100%; display: block;"><source src="assets/videos/product-demo.mp4" type="video/mp4"></video>
                    </div>
                </div>
                <div class="product-info-detail">
                    <div class="product-brand">${p.brand} - ${catName(p.category)}</div>
                    <h1>${p.name}</h1>
                    <div class="product-meta-row">
                        <div class="product-rating">
                            <span class="stars" style="color: #f5b50a;">${renderStars(p.rating)}</span>
                            <span>${faNumber(p.rating.toFixed(1))} از ۵</span>
                            <span style="color: var(--color-text-light);">|</span>
                            <span>${faNumber(p.reviews)} نظر</span>
                        </div>
                        <div class="stock-status ${p.in_stock ? 'in-stock' : 'out-stock'}">
                            <i class="fas fa-${p.in_stock ? 'check-circle' : 'times-circle'}"></i>
                            ${p.in_stock ? 'موجود در انبار' : 'ناموجود'}
                        </div>
                    </div>
                    <p class="product-detail-desc">${p.description}</p>
                    <div class="product-price-detail">
                        ${p.discount > 0 ? `<span class="discount-tag">٪${faNumber(p.discount)} تخفیف</span><span class="old-price">${formatPrice(p.old_price)}</span>` : ''}
                        <span class="current-price">${formatPrice(p.price)}</span>
                    </div>
                    <div style="margin-bottom: 20px;"><h5 style="margin-bottom: 10px;">برچسب‌ها:</h5><div style="display: flex; gap: 8px; flex-wrap: wrap;">${tags}</div></div>
                    <div class="product-options">
                        <h5>تعداد:</h5>
                        <div class="qty-selector">
                            <button type="button"><i class="fas fa-minus"></i></button>
                            <input type="number" value="1" min="1" id="qtyInput">
                            <button type="button"><i class="fas fa-plus"></i></button>
                        </div>
                    </div>
                    <div class="product-actions-detail">
                        <button class="btn btn-primary btn-lg btn-add-cart-detail" data-id="${p.id}" data-name="${p.name}"><i class="fas fa-cart-plus"></i> افزودن به سبد</button>
                        <button class="btn btn-dark btn-lg"><i class="fas fa-bolt"></i> خرید سریع</button>
                        <button class="btn-wishlist"><i class="far fa-heart"></i></button>
                    </div>
                    <div class="product-extra-info">
                        <div><i class="fas fa-shield-alt"></i> <span>ضمانت اصالت کالا و گارانتی ${p.specs['ضمانت'] || 'شرکت'}</span></div>
                        <div><i class="fas fa-truck"></i> <span>ارسال رایگان به سراسر کشور (۳ تا ۵ روز کاری)</span></div>
                        <div><i class="fas fa-undo"></i> <span>۷ روز ضمانت بازگشت بدون هیچ سوالی</span></div>
                        <div><i class="fas fa-credit-card"></i> <span>امکان پرداخت اقساطی ۶ ماهه بدون پیش‌پرداخت</span></div>
                        <div><i class="fas fa-headset"></i> <span>مشاوره تخصصی رایگان قبل از خرید</span></div>
                    </div>
                </div>
            </div>
            <div class="product-tabs">
                <div class="tabs-nav">
                    <button class="tab-btn active" data-tab="tab-desc">توضیحات کامل</button>
                    <button class="tab-btn" data-tab="tab-specs">مشخصات فنی</button>
                    <button class="tab-btn" data-tab="tab-reviews">نظرات (${faNumber(p.reviews)})</button>
                    <button class="tab-btn" data-tab="tab-shipping">ارسال و ضمانت</button>
                </div>
                <div class="tab-content active" id="tab-desc">
                    <h3 style="margin-bottom: 16px;">درباره ${p.name}</h3>
                    <p style="line-height: 1.9; margin-bottom: 16px;">${p.description}</p>
                    <p style="line-height: 1.9; margin-bottom: 16px;">این محصول با برند <strong>${p.brand}</strong> در دسته <strong>${catName(p.category)}</strong> قرار می‌گیرد. محصولاتی که این برند ارائه می‌دهد، همواره به دلیل کیفیت ساخت بالا و صدای استثنایی شناخته می‌شوند.</p>
                    <p style="line-height: 1.9;">تمامی محصولات پیانو گالری دارای ضمانت اصالت بوده و به‌صورت مستقیم از نمایندگی رسمی برندهای جهانی تأمین می‌شوند.</p>
                </div>
                <div class="tab-content" id="tab-specs"><table class="specs-table"><tbody>${specsRows}</tbody></table></div>
                <div class="tab-content" id="tab-reviews">
                    <h3 style="margin-bottom: 24px;">نظرات کاربران</h3>
                    <div class="reviews-grid">${reviews}</div>
                </div>
                <div class="tab-content" id="tab-shipping">
                    <h3 style="margin-bottom: 20px;">اطلاعات ارسال و ضمانت</h3>
                    <table class="specs-table">
                        <tr><td>زمان ارسال</td><td>۳ تا ۵ روز کاری در تهران، ۵ تا ۷ روز کاری در شهرستان‌ها</td></tr>
                        <tr><td>هزینه ارسال</td><td>رایگان به سراسر کشور</td></tr>
                        <tr><td>گارانتی</td><td>${p.specs['ضمانت'] || 'گارانتی شرکتی'}</td></tr>
                        <tr><td>بازگشت کالا</td><td>۷ روز ضمانت بازگشت بدون سوء استفاده</td></tr>
                    </table>
                </div>
            </div>
            ${related.length ? `<div style="margin-top: 60px;"><h2 class="section-title">محصولات مرتبط</h2><p class="section-subtitle">سایر پیانوهای دسته ${catName(p.category)}</p><div class="products-grid">${related.map(r => productCard(r)).join('')}</div></div>` : ''}
        </div>
    </section>`;
}

function renderTeachers() {
    const D = window.PIANO;
    const specialty = qs('specialty');
    const level = qs('level');
    const sort = qs('sort') || 'default';
    let list = D.TEACHERS.slice();
    if (specialty) list = list.filter(t => t.specialty.includes(specialty));
    if (level) list = list.filter(t => t.level.includes(level));
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    if (sort === 'experience') list.sort((a, b) => b.experience - a.experience);
    if (sort === 'students') list.sort((a, b) => b.students - a.students);
    const specs = [...new Set(D.TEACHERS.flatMap(t => t.specialty))].sort();
    const specSel = document.getElementById('specialty-select');
    if (specSel) specSel.innerHTML = '<option value="">همه</option>' + specs.map(s => `<option value="${s}" ${s === specialty ? 'selected' : ''}>${s}</option>`).join('');
    const levelSel = document.getElementById('level-select');
    if (levelSel) levelSel.value = level;
    const sortSel = document.getElementById('teacher-sort');
    if (sortSel) sortSel.value = sort;
    const count = document.getElementById('teacher-count');
    if (count) count.innerHTML = `<strong>${faNumber(list.length)}</strong> استاد یافت شد`;
    const grid = document.getElementById('teachers-grid');
    const empty = document.getElementById('teachers-empty');
    if (!list.length) {
        if (grid) grid.innerHTML = '';
        if (empty) empty.style.display = '';
    } else {
        if (empty) empty.style.display = 'none';
        if (grid) grid.innerHTML = list.map(teacherCard).join('');
    }
}

function renderTeacher() {
    const D = window.PIANO;
    const id = parseInt(qs('id') || '0', 10);
    const t = D.TEACHERS.find(x => x.id === id);
    if (!t) { location.href = 'teachers.html'; return; }
    document.title = t.name + ' | ' + D.SITE_NAME + ' - ' + D.SITE_TAGLINE;
    const others = D.TEACHERS.filter(x => x.id !== t.id).slice(0, 4);
    const root = document.getElementById('teacher-root');
    if (!root) return;
    root.innerHTML = `
    <div class="page-header" style="padding: 30px 0;">
        <div class="container page-header-content">
            <h1 style="font-size: 1.8rem;">${t.name}</h1>
            <div class="breadcrumb">
                <span><a href="index.html">خانه</a></span>
                <span><a href="teachers.html">اساتید</a></span>
                <span>${t.name}</span>
            </div>
        </div>
    </div>
    <section class="teacher-detail">
        <div class="container">
            <div class="teacher-detail-grid">
                <div>
                    <div class="teacher-detail-image"><img src="${t.image}" alt="${t.name}"></div>
                    <div style="background: var(--color-white); padding: 24px; border-radius: var(--radius); border: 1px solid var(--color-border); margin-top: 20px;">
                        <h4 style="margin-bottom: 16px;"><i class="fas fa-calendar-check" style="color: var(--color-accent);"></i> رزرو وقت</h4>
                        <div style="font-size: 0.88rem; line-height: 1.9; color: var(--color-text-soft);">
                            <div><i class="fas fa-clock" style="color: var(--color-accent); margin-left: 6px;"></i> ${t.schedule}</div>
                            <div><i class="fas fa-map-marker-alt" style="color: var(--color-accent); margin-left: 6px;"></i> ${t.location}</div>
                            <div><i class="fas fa-phone" style="color: var(--color-accent); margin-left: 6px;"></i> ${D.SITE_PHONE}</div>
                        </div>
                        <a href="contact.html" class="btn btn-primary" style="width: 100%; margin-top: 16px;"><i class="fas fa-calendar-plus"></i> رزرو وقت آموزش</a>
                    </div>
                    <div style="margin-top: 20px; border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow);">
                        <video autoplay muted loop playsinline style="width: 100%; display: block;"><source src="assets/videos/showroom.mp4" type="video/mp4"></video>
                    </div>
                </div>
                <div class="teacher-detail-info">
                    <h1>${t.name}</h1>
                    <p class="teacher-detail-title">${t.title}</p>
                    <div class="teacher-detail-meta">
                        <div><i class="fas fa-briefcase"></i> ${faNumber(t.experience)} سال تجربه</div>
                        <div><i class="fas fa-user-graduate"></i> ${faNumber(t.students)} دانشجو</div>
                        <div><i class="fas fa-star"></i> ${faNumber(t.rating.toFixed(1))} امتیاز (${faNumber(t.reviews)} نظر)</div>
                        <div><i class="fas fa-graduation-cap"></i> ${t.education}</div>
                    </div>
                    <p class="teacher-detail-bio">${t.bio}</p>
                    <div class="teacher-specialties-detail">${t.specialty.map(s => `<span class="specialty-tag">${s}</span>`).join('')}</div>
                    <div class="achievements-list">
                        <h4><i class="fas fa-trophy"></i> دستاوردها و سوابق</h4>
                        <ul>${t.achievements.map(a => `<li>${a}</li>`).join('')}</ul>
                    </div>
                    <div style="background: var(--color-white); border-radius: var(--radius); padding: 24px; border: 1px solid var(--color-border); margin-bottom: 30px;">
                        <h4 style="margin-bottom: 20px;"><i class="fas fa-book-open" style="color: var(--color-accent);"></i> دوره‌های آموزشی این استاد</h4>
                        <div class="lessons-list">
                            ${t.lessons.map(l => `
                                <div class="lesson-card">
                                    <div class="lesson-info">
                                        <h5>${l.title}</h5>
                                        <div class="lesson-meta">
                                            <span><i class="fas fa-signal"></i> ${l.level}</span>
                                            <span><i class="fas fa-clock"></i> ${l.duration}</span>
                                            <span class="lesson-level-badge lesson-level-${l.level}">${l.level}</span>
                                        </div>
                                    </div>
                                    <div class="lesson-price">
                                        <div class="price">${formatPrice(l.price)}</div>
                                        <a href="contact.html" class="btn btn-outline btn-sm">ثبت‌نام</a>
                                    </div>
                                </div>`).join('')}
                        </div>
                    </div>
                </div>
            </div>
            <div style="margin-top: 60px;">
                <h2 class="section-title">سایر اساتید</h2>
                <p class="section-subtitle">با اساتید دیگر ما نیز آشنا شوید</p>
                <div class="teachers-grid">${others.map(teacherCard).join('')}</div>
            </div>
        </div>
    </section>`;
}

function renderNews() {
    const D = window.PIANO;
    const grid = document.getElementById('news-grid');
    if (!grid) return;
    grid.innerHTML = D.NEWS.map(n => `
        <article class="news-card fade-up">
            <div class="news-image"><img src="${n.image}" alt="${n.title}"></div>
            <div class="news-content">
                <span class="news-cat-badge">${n.category}</span>
                <h3><a href="#">${n.title}</a></h3>
                <p>${n.excerpt}</p>
                <div class="news-meta">
                    <span><i class="fas fa-user"></i> ${n.author}</span>
                    <span><i class="fas fa-calendar"></i> ${n.date}</span>
                </div>
            </div>
        </article>`).join('');
}

function renderCart() {
    const D = window.PIANO;
    const box = document.getElementById('cart-items');
    if (!box) return;
    const cart = (window.getPianoCart ? window.getPianoCart() : []).slice();
    const rows = cart.map(c => {
        const p = D.PRODUCTS.find(x => x.id === Number(c.id));
        return p ? { product: p, qty: c.qty || 1 } : null;
    }).filter(Boolean);
    if (!rows.length) {
        box.innerHTML = `<div class="empty-state"><i class="fas fa-shopping-cart"></i><h3>سبد خرید شما خالی است</h3><p>هنوز محصولی به سبد خرید اضافه نکرده‌اید</p><a href="products.html" class="btn btn-primary" style="margin-top: 20px;"><i class="fas fa-store"></i> مشاهده محصولات</a></div>`;
        const s1 = document.getElementById('cart-subtotal');
        const s2 = document.getElementById('cart-discount');
        const s3 = document.getElementById('cart-grand');
        if (s1) s1.textContent = formatPrice(0);
        if (s2) s2.textContent = formatPrice(0);
        if (s3) s3.textContent = formatPrice(0);
        return;
    }
    let total = 0;
    box.innerHTML = rows.map((item, idx) => {
        const p = item.product;
        total += p.price * item.qty;
        return `
        <div style="background: var(--color-white); border-radius: var(--radius); padding: 20px; margin-bottom: 16px; display: grid; grid-template-columns: 120px 1fr auto; gap: 20px; align-items: center; border: 1px solid var(--color-border);">
            <div style="aspect-ratio: 1; border-radius: var(--radius-sm); overflow: hidden; background: var(--color-bg-alt);">
                <img src="${p.image}" alt="${p.name}" style="width:100%; height:100%; object-fit: cover;">
            </div>
            <div>
                <div class="product-brand">${p.brand}</div>
                <h4 style="margin-bottom: 8px;"><a href="product.html?id=${p.id}">${p.name}</a></h4>
                <p style="font-size: 0.85rem; color: var(--color-text-soft); margin-bottom: 8px;">${p.short_desc}</p>
                <div class="qty-selector" style="display: inline-flex;" data-cart-index="${idx}">
                    <button type="button" class="cart-qty-minus"><i class="fas fa-minus"></i></button>
                    <input type="number" value="${item.qty}" min="1" style="width: 60px;" data-cart-id="${p.id}">
                    <button type="button" class="cart-qty-plus"><i class="fas fa-plus"></i></button>
                </div>
            </div>
            <div style="text-align: center;">
                <div style="font-size: 1.1rem; font-weight: 800; color: var(--color-accent); margin-bottom: 8px;">${formatPrice(p.price * item.qty)}</div>
                <button class="btn btn-sm cart-remove" data-id="${p.id}" style="background: var(--color-bg-alt); color: var(--color-danger);"><i class="fas fa-trash"></i> حذف</button>
            </div>
        </div>`;
    }).join('') + `<div style="margin-top: 20px;"><a href="products.html" class="btn btn-outline"><i class="fas fa-arrow-right"></i> ادامه خرید</a></div>`;
    const discount = total > 0 ? 5000000 : 0;
    const grand = Math.max(0, total - discount);
    const s1 = document.getElementById('cart-subtotal');
    const s2 = document.getElementById('cart-discount');
    const s3 = document.getElementById('cart-grand');
    if (s1) s1.textContent = formatPrice(total);
    if (s2) s2.textContent = discount ? ('- ' + formatPrice(discount)) : formatPrice(0);
    if (s3) s3.textContent = formatPrice(grand);

    box.querySelectorAll('.cart-remove').forEach(btn => {
        btn.addEventListener('click', function () {
            const id = Number(this.dataset.id);
            window.savePianoCart(window.getPianoCart().filter(i => Number(i.id) !== id));
            renderCart();
        });
    });
    box.querySelectorAll('input[data-cart-id]').forEach(inp => {
        inp.addEventListener('change', function () {
            const id = Number(this.dataset.cartId);
            let q = parseInt(this.value, 10) || 1;
            if (q < 1) q = 1;
            const cart = window.getPianoCart();
            const item = cart.find(i => Number(i.id) === id);
            if (item) item.qty = q;
            window.savePianoCart(cart);
            renderCart();
        });
    });
    box.querySelectorAll('.cart-qty-minus, .cart-qty-plus').forEach(btn => {
        btn.addEventListener('click', function () {
            const wrap = this.closest('.qty-selector');
            const inp = wrap.querySelector('input');
            let v = parseInt(inp.value, 10) || 1;
            if (this.classList.contains('cart-qty-minus')) v = Math.max(1, v - 1);
            else v += 1;
            inp.value = v;
            inp.dispatchEvent(new Event('change'));
        });
    });
}

document.addEventListener('DOMContentLoaded', function () {
    const page = document.body.getAttribute('data-page');
    if (page === 'index') renderHome();
    if (page === 'products') renderProducts();
    if (page === 'product') renderProduct();
    if (page === 'teachers') renderTeachers();
    if (page === 'teacher') renderTeacher();
    if (page === 'news') renderNews();
    if (page === 'cart') renderCart();
    if (typeof window.updateCartBadge === 'function') window.updateCartBadge();
});
