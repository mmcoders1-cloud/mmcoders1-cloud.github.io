/* Boomrah page renderers — query routing and list filters */

function catalog() {
    return window.BOOMRAH_DATA || window.BOOMRAH;
}

function qs(name) {
    return new URLSearchParams(window.location.search).get(name);
}

function imgUrl(path) {
    return 'assets/images/' + path.replace(/^\/+/, '');
}

function badgeClass(badge) {
    if (badge === 'پرفروش') return 'badge-best';
    if (badge === 'جدید') return 'badge-new';
    return 'badge-discount';
}

function diffColor(d) {
    return { 'آسان': 'bg-green-500', 'متوسط': 'bg-amber-500', 'سخت': 'bg-red-500' }[d] || 'bg-gray-500';
}

function renderIndex() {
    const D = catalog();
    const cats = document.getElementById('home-categories');
    if (cats) {
        cats.innerHTML = D.HOME_CATEGORIES.map(c => `
            <a href="adventures.html" class="card-hover bg-white rounded-2xl p-6 text-center shadow-card" data-reveal>
                <div class="w-14 h-14 mx-auto mb-4 bg-sand-100 rounded-2xl flex items-center justify-center">
                    <i data-lucide="${c.icon}" class="w-7 h-7 text-forest-800"></i>
                </div>
                <h3 class="font-bold text-forest-800 text-sm md:text-base mb-1">${c.name}</h3>
                <p class="text-xs text-gray-500">${c.count}</p>
            </a>`).join('');
    }

    const featured = D.ADVENTURES[0];
    const featEl = document.getElementById('home-featured');
    if (featEl && featured) {
        featEl.innerHTML = `
            <div class="card-hover image-zoom relative rounded-3xl overflow-hidden h-[400px] md:h-[560px] shadow-card" data-reveal>
                <img src="${imgUrl(featured.image)}" alt="${featured.title}" class="absolute inset-0 w-full h-full object-cover">
                <div class="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-900/40 to-transparent"></div>
                <div class="absolute top-6 right-6"><span class="badge badge-best">پرفروش‌ترین سفر</span></div>
                <div class="absolute bottom-0 right-0 left-0 p-6 md:p-8 text-white">
                    <div class="flex items-center gap-2 text-sand-300 text-sm mb-2">
                        <i data-lucide="map-pin" class="w-4 h-4"></i>
                        <span>${featured.location}</span><span>•</span><span>${featured.duration}</span>
                    </div>
                    <h3 class="text-2xl md:text-3xl font-bold mb-3">${featured.title}</h3>
                    <div class="flex items-center justify-between flex-wrap gap-3">
                        <div>
                            <p class="text-sand-300 text-xs">شروع از</p>
                            <p class="text-xl md:text-2xl font-bold">${formatPrice(featured.price)}</p>
                        </div>
                        <div class="flex items-center gap-3 text-sm">
                            <span class="flex items-center gap-1"><i data-lucide="star" class="w-4 h-4 text-terra-400 fill-terra-400"></i>${faNum(featured.rating)}</span>
                            <span class="flex items-center gap-1"><i data-lucide="users" class="w-4 h-4"></i>${featured.group_size}</span>
                            <a href="adventure-detail.html?id=${featured.id}" class="bg-terra-400 hover:bg-terra-500 text-white font-semibold px-5 py-2 rounded-full transition">جزئیات بیشتر</a>
                        </div>
                    </div>
                </div>
            </div>`;
    }

    const side = document.getElementById('home-side-adventures');
    if (side) {
        side.innerHTML = D.ADVENTURES.slice(1, 3).map(adv => `
            <div class="card-hover image-zoom relative rounded-3xl overflow-hidden h-[200px] md:h-[270px] shadow-card" data-reveal>
                <img src="${imgUrl(adv.image)}" alt="${adv.title}" class="absolute inset-0 w-full h-full object-cover">
                <div class="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-900/40 to-transparent"></div>
                <div class="absolute bottom-0 right-0 left-0 p-5 md:p-6 text-white">
                    <div class="flex items-center gap-2 text-sand-300 text-xs mb-1">
                        <i data-lucide="map-pin" class="w-3 h-3"></i>
                        <span>${adv.location}</span><span>•</span><span>${adv.duration}</span>
                    </div>
                    <h3 class="text-lg md:text-xl font-bold mb-2">${adv.title}</h3>
                    <div class="flex items-center justify-between">
                        <p class="text-terra-400 font-bold">${formatPrice(adv.price)}</p>
                        <a href="adventure-detail.html?id=${adv.id}" class="text-white/80 hover:text-white text-sm flex items-center gap-1">مشاهده <i data-lucide="arrow-left" class="w-3 h-3"></i></a>
                    </div>
                </div>
            </div>`).join('');
    }

    const feats = document.getElementById('home-features');
    if (feats) {
        feats.innerHTML = D.FEATURES.map(f => `
            <div class="bg-white rounded-2xl p-6 shadow-card card-hover" data-reveal>
                <div class="w-14 h-14 mb-5 bg-forest-800 rounded-2xl flex items-center justify-center">
                    <i data-lucide="${f.icon}" class="w-7 h-7 text-terra-400"></i>
                </div>
                <h3 class="font-bold text-forest-800 text-lg mb-2">${f.title}</h3>
                <p class="text-gray-600 text-sm leading-6">${f.desc}</p>
            </div>`).join('');
    }

    const faqs = document.getElementById('home-faqs');
    if (faqs) {
        faqs.innerHTML = D.FAQS.map(faq => `
            <div class="bg-sand-100 rounded-2xl overflow-hidden" data-faq data-reveal>
                <button class="w-full flex items-center justify-between p-5 text-right">
                    <span class="font-semibold text-forest-800">${faq.q}</span>
                    <i data-lucide="chevron-down" class="w-5 h-5 text-forest-500 transition-transform" data-faq-icon></i>
                </button>
                <div class="hidden px-5 pb-5 text-gray-600 text-sm leading-7" data-faq-content>${faq.a}</div>
            </div>`).join('');
    }
}

function renderAdventures() {
    const D = catalog();
    const diff = qs('difficulty');
    const list = diff ? D.ADVENTURES.filter(a => a.difficulty === diff) : D.ADVENTURES;
    document.querySelectorAll('[data-diff-filter]').forEach(el => {
        const v = el.getAttribute('data-diff-filter');
        const on = (v === '' && !diff) || v === diff;
        el.className = 'whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition ' + (on ? 'bg-forest-800 text-white' : 'bg-sand-100 text-gray-700 hover:bg-sand-200');
    });
    const countEl = document.getElementById('adv-count');
    if (countEl) countEl.textContent = list.length + ' سفر فعال';
    const grid = document.getElementById('adventures-grid');
    if (!grid) return;
    grid.innerHTML = list.map(adv => `
        <div class="bg-white rounded-3xl overflow-hidden shadow-card card-hover" data-reveal>
            <a href="adventure-detail.html?id=${adv.id}" class="image-zoom relative block aspect-[4/3] overflow-hidden">
                <img src="${imgUrl(adv.image)}" alt="${adv.title}" class="w-full h-full object-cover">
                <div class="absolute top-3 right-3 flex gap-2">
                    <span class="badge ${diffColor(adv.difficulty)} text-white">${adv.difficulty}</span>
                    ${adv.featured ? '<span class="badge badge-best">ویژه</span>' : ''}
                </div>
                <div class="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md rounded-full px-3 py-1 text-xs font-medium text-forest-800 flex items-center gap-1">
                    <i data-lucide="star" class="w-3 h-3 text-terra-400 fill-terra-400"></i>
                    ${faNum(adv.rating)}
                </div>
            </a>
            <div class="p-5">
                <div class="flex items-center gap-2 text-xs text-gray-500 mb-2">
                    <i data-lucide="map-pin" class="w-3.5 h-3.5"></i><span>${adv.location}</span>
                </div>
                <a href="adventure-detail.html?id=${adv.id}"><h3 class="font-bold text-forest-800 text-lg mb-2 hover:text-terra-500 transition">${adv.title}</h3></a>
                <p class="text-gray-600 text-sm leading-6 mb-4 line-clamp-2">${adv.description}</p>
                <div class="flex items-center gap-3 text-xs text-gray-500 mb-4 pb-4 border-b border-sand-200">
                    <span class="flex items-center gap-1"><i data-lucide="clock" class="w-3.5 h-3.5"></i>${adv.duration}</span>
                    <span class="flex items-center gap-1"><i data-lucide="users" class="w-3.5 h-3.5"></i>${adv.group_size}</span>
                    <span class="flex items-center gap-1"><i data-lucide="calendar" class="w-3.5 h-3.5"></i>${adv.next_date}</span>
                </div>
                <div class="flex items-center justify-between">
                    <div><p class="text-xs text-gray-500">شروع از</p><p class="font-bold text-forest-800">${formatPrice(adv.price)}</p></div>
                    <a href="adventure-detail.html?id=${adv.id}" class="bg-terra-400 hover:bg-terra-500 text-white font-semibold px-5 py-2.5 rounded-full text-sm transition">جزئیات و رزرو</a>
                </div>
            </div>
        </div>`).join('');
}

function renderAdventureDetail() {
    const D = catalog();
    const id = parseInt(qs('id') || '1', 10);
    const adv = D.ADVENTURES.find(a => a.id === id);
    if (!adv) { window.location.href = 'adventures.html'; return; }
    document.title = adv.title + ' | بومراه | سفارش ماجراجویی و طبیعت‌گردی';
    const root = document.getElementById('adventure-detail-root');
    if (!root) return;
    root.innerHTML = `
        <section class="relative h-[400px] md:h-[500px] overflow-hidden">
            <img src="${imgUrl(adv.image)}" alt="${adv.title}" class="absolute inset-0 w-full h-full object-cover">
            <div class="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-900/50 to-forest-900/20"></div>
            <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-12">
                <nav class="text-sand-300 text-sm mb-3 flex items-center gap-2">
                    <a href="index.html" class="hover:text-terra-400">خانه</a>
                    <i data-lucide="chevron-left" class="w-4 h-4"></i>
                    <a href="adventures.html" class="hover:text-terra-400">سفرها</a>
                    <i data-lucide="chevron-left" class="w-4 h-4"></i>
                    <span class="text-sand-100 truncate max-w-[200px]">${adv.title}</span>
                </nav>
                <div class="flex flex-wrap gap-2 mb-3">
                    <span class="badge ${diffColor(adv.difficulty)} text-white">${adv.difficulty}</span>
                    <span class="badge bg-white/15 backdrop-blur-md text-white border border-white/30">
                        <i data-lucide="star" class="w-3 h-3 fill-terra-400 text-terra-400"></i> ${faNum(adv.rating)}
                    </span>
                </div>
                <h1 class="text-3xl md:text-5xl font-bold text-white mb-3">${adv.title}</h1>
                <div class="flex items-center gap-4 text-sand-200 text-sm flex-wrap">
                    <span class="flex items-center gap-1"><i data-lucide="map-pin" class="w-4 h-4"></i>${adv.location}</span>
                    <span class="flex items-center gap-1"><i data-lucide="clock" class="w-4 h-4"></i>${adv.duration}</span>
                    <span class="flex items-center gap-1"><i data-lucide="users" class="w-4 h-4"></i>${adv.group_size}</span>
                </div>
            </div>
        </section>
        <section class="py-12">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="grid lg:grid-cols-3 gap-8">
                    <div class="lg:col-span-2">
                        <h2 class="text-2xl font-bold text-forest-800 mb-4">درباره این سفر</h2>
                        <p class="text-gray-600 leading-8 mb-8">${adv.description}</p>
                        <div class="bg-white rounded-2xl p-6 shadow-card mb-8">
                            <h3 class="font-bold text-forest-800 mb-4 flex items-center gap-2"><i data-lucide="package-check" class="w-5 h-5 text-terra-400"></i> شامل این خدمات</h3>
                            <div class="grid md:grid-cols-2 gap-3">
                                ${adv.includes.map(inc => `<div class="flex items-center gap-2 text-sm text-gray-700"><i data-lucide="check-circle" class="w-4 h-4 text-forest-500"></i>${inc}</div>`).join('')}
                            </div>
                        </div>
                        <div class="bg-white rounded-2xl p-6 shadow-card mb-8">
                            <h3 class="font-bold text-forest-800 mb-4 flex items-center gap-2"><i data-lucide="route" class="w-5 h-5 text-terra-400"></i> برنامه سفر</h3>
                            <div class="space-y-4">
                                <div class="flex gap-4"><div class="flex-shrink-0 w-10 h-10 bg-forest-800 text-white rounded-full flex items-center justify-center font-bold text-sm">۱</div><div><h4 class="font-semibold text-forest-800">روز اول: حرکت و استقرار</h4><p class="text-gray-600 text-sm mt-1 leading-6">جمع‌آوری از نقطه مقرر، حرکت به سمت مقصد، استقرار در کمپ و آشنایی با راهنما و سایر اعضای گروه.</p></div></div>
                                <div class="flex gap-4"><div class="flex-shrink-0 w-10 h-10 bg-forest-800 text-white rounded-full flex items-center justify-center font-bold text-sm">۲</div><div><h4 class="font-semibold text-forest-800">روز دوم: فعالیت اصلی</h4><p class="text-gray-600 text-sm mt-1 leading-6">صرف صبحانه، شروع فعالیت اصلی (صعود/پیاده‌روی/آفرود)، ناهار در مسیر، بازگشت به کمپ و استراحت.</p></div></div>
                                <div class="flex gap-4"><div class="flex-shrink-0 w-10 h-10 bg-forest-800 text-white rounded-full flex items-center justify-center font-bold text-sm">۳</div><div><h4 class="font-semibold text-forest-800">روز آخر: بازگشت</h4><p class="text-gray-600 text-sm mt-1 leading-6">صبحانه، جمع‌آوری کمپ، حرکت بازگشت و رسیدن به مبدأ با خاطرات فراموش‌نشدنی.</p></div></div>
                            </div>
                        </div>
                        <div class="bg-sand-100 rounded-2xl p-6">
                            <h3 class="font-bold text-forest-800 mb-4 flex items-center gap-2"><i data-lucide="user-check" class="w-5 h-5 text-terra-400"></i> راهنمای سفر</h3>
                            <div class="flex items-center gap-4">
                                <div class="w-16 h-16 bg-forest-800 rounded-2xl flex items-center justify-center text-terra-400 text-2xl font-bold">ر</div>
                                <div>
                                    <h4 class="font-bold text-forest-800">رضا محمدی</h4>
                                    <p class="text-sm text-gray-600 mb-1">راهنای رسمی فدراسیون کوهنوردی</p>
                                    <div class="flex items-center gap-1 text-xs">
                                        <i data-lucide="star" class="w-3 h-3 text-terra-400 fill-terra-400"></i>
                                        <span class="font-medium">۴.۹</span>
                                        <span class="text-gray-400">(۱۲۴ سفر موفق)</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="lg:col-span-1">
                        <div class="sticky top-24">
                            <div class="bg-white rounded-3xl p-6 shadow-card">
                                <div class="mb-6 pb-6 border-b border-sand-200">
                                    <p class="text-sm text-gray-500 mb-1">شروع از</p>
                                    <p class="text-3xl font-bold text-forest-800">${formatPrice(adv.price)}</p>
                                    <p class="text-xs text-gray-500 mt-1">به ازای هر نفر</p>
                                </div>
                                <div class="space-y-3 mb-6">
                                    <div class="flex items-center justify-between text-sm"><span class="text-gray-500 flex items-center gap-2"><i data-lucide="calendar" class="w-4 h-4"></i>تاریخ بعدی</span><span class="font-medium text-forest-800">${adv.next_date}</span></div>
                                    <div class="flex items-center justify-between text-sm"><span class="text-gray-500 flex items-center gap-2"><i data-lucide="users" class="w-4 h-4"></i>ظرفیت گروه</span><span class="font-medium text-forest-800">${adv.group_size}</span></div>
                                    <div class="flex items-center justify-between text-sm"><span class="text-gray-500 flex items-center gap-2"><i data-lucide="gauge" class="w-4 h-4"></i>سختی</span><span class="font-medium text-forest-800">${adv.difficulty}</span></div>
                                </div>
                                <div class="mb-6">
                                    <label class="block text-sm text-gray-500 mb-2">تعداد نفرات</label>
                                    <div class="flex items-center justify-between bg-sand-100 rounded-full p-1">
                                        <button onclick="changePeople(-1)" class="w-9 h-9 rounded-full bg-white hover:bg-sand-200 text-forest-800 font-bold">-</button>
                                        <span id="people" class="font-bold text-forest-800">${faNum(1)}</span>
                                        <button onclick="changePeople(1)" class="w-9 h-9 rounded-full bg-white hover:bg-sand-200 text-forest-800 font-bold">+</button>
                                    </div>
                                </div>
                                <div class="bg-sand-100 rounded-2xl p-4 mb-6">
                                    <div class="flex justify-between text-sm mb-2"><span class="text-gray-600">قیمت پایه</span><span class="font-medium">${formatPrice(adv.price)}</span></div>
                                    <div class="flex justify-between text-sm mb-2"><span class="text-gray-600">بیمه مسافر</span><span class="font-medium text-green-600">رایگان</span></div>
                                    <div class="flex justify-between font-bold text-forest-800 pt-2 border-t border-sand-300"><span>جمع کل</span><span id="total-price">${formatPrice(adv.price)}</span></div>
                                </div>
                                <button onclick="bookTour()" class="w-full btn-primary font-bold py-3.5 rounded-full mb-3">رزرو سفر</button>
                                <a href="contact.html" class="w-full bg-sand-100 hover:bg-sand-200 text-forest-800 font-semibold py-3 rounded-full transition text-sm flex items-center justify-center gap-2"><i data-lucide="phone" class="w-4 h-4"></i> مشاوره رایگان</a>
                                <p class="text-xs text-gray-400 text-center mt-4">پرداخت امن • کنسلی تا ۷۲ ساعت قبل</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>`;
    window.ADV_PRICE = adv.price;
}

function changePeople(delta) {
    const el = document.getElementById('people');
    if (!el) return;
    let v = parseInt(el.textContent.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) + delta;
    v = Math.max(1, Math.min(10, v));
    el.textContent = faNum(v);
    document.getElementById('total-price').textContent = formatPrice(window.ADV_PRICE * v);
}

function bookTour() {
    alert('دمو: در نسخه اصلی، فرم رزرو و پرداخت نمایش داده می‌شود.');
}

function renderGuides() {
    const D = catalog();
    const fg = D.GUIDES[0];
    const feat = document.getElementById('featured-guide');
    if (feat && fg) {
        feat.innerHTML = `
            <a href="guide-detail.html?id=${fg.id}" class="card-hover image-zoom relative block rounded-3xl overflow-hidden h-[340px] md:h-[420px] shadow-card" data-reveal>
                <img src="${imgUrl(fg.image)}" alt="${fg.title}" class="absolute inset-0 w-full h-full object-cover">
                <div class="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-900/50 to-transparent"></div>
                <div class="absolute bottom-0 right-0 left-0 p-6 md:p-10 text-white">
                    <span class="badge bg-terra-400 text-white mb-3">مقاله ویژه</span>
                    <h2 class="text-2xl md:text-4xl font-bold mb-3 max-w-2xl">${fg.title}</h2>
                    <p class="text-sand-200 max-w-xl mb-4 leading-7">${fg.excerpt}</p>
                    <div class="flex items-center gap-4 text-sand-300 text-sm">
                        <span class="flex items-center gap-1"><i data-lucide="user" class="w-4 h-4"></i>${fg.author}</span>
                        <span class="flex items-center gap-1"><i data-lucide="calendar" class="w-4 h-4"></i>${fg.date}</span>
                        <span class="flex items-center gap-1"><i data-lucide="clock" class="w-4 h-4"></i>${fg.read_time}</span>
                    </div>
                </div>
            </a>`;
    }
    const grid = document.getElementById('guides-grid');
    if (grid) {
        grid.innerHTML = D.GUIDES.slice(1).map(g => `
            <a href="guide-detail.html?id=${g.id}" class="bg-white rounded-2xl overflow-hidden shadow-card card-hover flex flex-col" data-reveal>
                <div class="image-zoom aspect-video overflow-hidden"><img src="${imgUrl(g.image)}" alt="${g.title}" class="w-full h-full object-cover"></div>
                <div class="p-5 flex-1 flex flex-col">
                    <span class="text-xs text-terra-500 font-medium mb-2">${g.category}</span>
                    <h3 class="font-bold text-forest-800 text-lg mb-2 leading-7 hover:text-terra-500 transition">${g.title}</h3>
                    <p class="text-gray-600 text-sm leading-6 mb-4 line-clamp-2">${g.excerpt}</p>
                    <div class="mt-auto flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-sand-200">
                        <span class="flex items-center gap-1"><i data-lucide="user" class="w-3.5 h-3.5"></i>${g.author}</span>
                        <span class="flex items-center gap-1"><i data-lucide="clock" class="w-3.5 h-3.5"></i>${g.read_time}</span>
                    </div>
                </div>
            </a>`).join('');
    }
}

function renderGuideDetail() {
    const D = catalog();
    const id = parseInt(qs('id') || '1', 10);
    const guide = D.GUIDES.find(g => g.id === id);
    if (!guide) { window.location.href = 'guides.html'; return; }
    document.title = guide.title + ' | بومراه | سفارش ماجراجویی و طبیعت‌گردی';
    const root = document.getElementById('guide-detail-root');
    if (!root) return;
    const others = D.GUIDES.filter(g => g.id !== guide.id).slice(0, 3);
    root.innerHTML = `
        <section class="relative h-[360px] md:h-[440px] overflow-hidden">
            <img src="${imgUrl(guide.image)}" alt="${guide.title}" class="absolute inset-0 w-full h-full object-cover">
            <div class="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-900/50 to-forest-900/20"></div>
            <div class="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-10">
                <nav class="text-sand-300 text-sm mb-3 flex items-center gap-2">
                    <a href="index.html" class="hover:text-terra-400">خانه</a>
                    <i data-lucide="chevron-left" class="w-4 h-4"></i>
                    <a href="guides.html" class="hover:text-terra-400">راهنماها</a>
                    <i data-lucide="chevron-left" class="w-4 h-4"></i>
                    <span class="text-sand-100 truncate">${guide.category}</span>
                </nav>
                <span class="badge bg-terra-400 text-white mb-3 self-start">${guide.category}</span>
                <h1 class="text-2xl md:text-4xl font-bold text-white mb-3 leading-10">${guide.title}</h1>
                <div class="flex items-center gap-4 text-sand-300 text-sm">
                    <span class="flex items-center gap-1"><i data-lucide="user" class="w-4 h-4"></i>${guide.author}</span>
                    <span class="flex items-center gap-1"><i data-lucide="calendar" class="w-4 h-4"></i>${guide.date}</span>
                    <span class="flex items-center gap-1"><i data-lucide="clock" class="w-4 h-4"></i>${guide.read_time}</span>
                </div>
            </div>
        </section>
        <section class="py-12">
            <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="prose-content">
                    <p class="text-lg text-gray-700 leading-8 mb-6 font-medium">${guide.excerpt}</p>
                    <p class="text-gray-600 leading-8 mb-6">طبیعت‌گردی یکی از محبوب‌ترین فعالیت‌های تفریحی در دهه‌های اخیر بوده است. با افزایش علاقه‌مندان به این فعالیت، نیاز به اطلاعات جامع و تخصصی برای انتخاب تجهیزات مناسب بیش از پیش احساس می‌شود. در این مقاله تلاش می‌کنیم تمام جنبه‌های انتخاب و خرید تجهیزات را به صورت کامل پوشش دهیم.</p>
                    <h2 class="text-2xl font-bold text-forest-800 mt-8 mb-4">نکات کلیدی انتخاب</h2>
                    <p class="text-gray-600 leading-8 mb-6">اولین نکته‌ای که باید به آن توجه کنید، نوع فعالیت و فصل استفاده است. یک چادر مناسب تابستان با چادر زمستانی تفاوت‌های اساسی دارد. وزن، مقاومت در برابر باد، سیستم تهویه و ضخامت رویه از جمله فاکتورهایی هستند که باید بر اساس نیاز خود انتخاب شوند.</p>
                    <h2 class="text-2xl font-bold text-forest-800 mt-8 mb-4">مقایسه مدل‌های مختلف</h2>
                    <p class="text-gray-600 leading-8 mb-6">در بازار ایران انواع مختلفی از تجهیزات با کیفیت و قیمت‌های متنوع موجود است. انتخاب بین برندهای خارجی و ایرانی، تازه‌وارد یا شناخته‌شده، نیازمند بررسی دقیق نظرات کاربران و تجربیات واقعی است. ما در بومراه تلاش می‌کنیم با ارائه نظرات معتبر و مقایسه‌های تخصصی، شما را در انتخاب بهترین گزینه یاری کنیم.</p>
                    <blockquote class="border-r-4 border-terra-400 bg-sand-100 p-6 rounded-l-2xl my-8">
                        <p class="text-forest-800 font-medium text-lg leading-8 mb-2">«طبیعت‌گردی فقط یک فعالیت نیست، یک سبک زندگی است. با تجهیزات درست، هر سفری به یک ماجراجویی فراموش‌نشدنی تبدیل می‌شود.»</p>
                        <cite class="text-gray-500 text-sm">— تیم بومراه</cite>
                    </blockquote>
                    <h2 class="text-2xl font-bold text-forest-800 mt-8 mb-4">جمع‌بندی</h2>
                    <p class="text-gray-600 leading-8 mb-6">در نهایت، انتخاب تجهیزات مناسب نیازمند زمان و بررسی است. از خرید هیجانی پرهیز کنید و حتماً با کارشناسان مشورت کنید. در فروشگاه بومروه، تیم متخصص ما آماده است تا به شما در انتخاب بهترین گزینه برای نیاز و بودجه شما کمک کند.</p>
                </div>
                <div class="flex items-center justify-between pt-8 mt-8 border-t border-sand-200">
                    <div class="flex items-center gap-2">
                        <span class="text-sm text-gray-500">اشتراک‌گذاری:</span>
                        <button class="w-9 h-9 rounded-full bg-sand-100 hover:bg-terra-400 hover:text-white flex items-center justify-center transition"><i data-lucide="share-2" class="w-4 h-4"></i></button>
                        <button class="w-9 h-9 rounded-full bg-sand-100 hover:bg-terra-400 hover:text-white flex items-center justify-center transition"><i data-lucide="link" class="w-4 h-4"></i></button>
                    </div>
                    <button class="flex items-center gap-1 text-sm text-gray-500 hover:text-terra-500"><i data-lucide="heart" class="w-4 h-4"></i> پسندیدن</button>
                </div>
            </div>
        </section>
        <section class="py-12 bg-white">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 class="text-2xl font-bold text-forest-800 mb-8">مقالات مرتبط</h2>
                <div class="grid md:grid-cols-3 gap-6">
                    ${others.map(g => `
                        <a href="guide-detail.html?id=${g.id}" class="bg-sand-50 rounded-2xl overflow-hidden card-hover">
                            <div class="image-zoom aspect-video overflow-hidden"><img src="${imgUrl(g.image)}" alt="${g.title}" class="w-full h-full object-cover"></div>
                            <div class="p-5">
                                <span class="text-xs text-terra-500 font-medium">${g.category}</span>
                                <h3 class="font-bold text-forest-800 mt-1 mb-2 leading-7">${g.title}</h3>
                                <p class="text-gray-500 text-xs flex items-center gap-1"><i data-lucide="clock" class="w-3 h-3"></i>${g.read_time}</p>
                            </div>
                        </a>`).join('')}
                </div>
            </div>
        </section>`;
}

function renderShop() {
    const D = catalog();
    const cat = qs('cat');
    const search = (qs('q') || '').trim();
    let list = D.PRODUCTS.slice();
    if (cat) list = list.filter(p => p.category === cat);
    if (search) list = list.filter(p => p.name.includes(search));

    const pills = document.getElementById('shop-cats');
    if (pills) {
        const allCls = !cat ? 'bg-forest-800 text-white' : 'bg-sand-100 text-gray-700 hover:bg-sand-200';
        pills.innerHTML = `<a href="shop.html" class="whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition ${allCls}">همه</a>` +
            D.CATEGORIES.map(c => {
                const on = cat === c.name;
                return `<a href="shop.html?cat=${encodeURIComponent(c.name)}" class="whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition ${on ? 'bg-forest-800 text-white' : 'bg-sand-100 text-gray-700 hover:bg-sand-200'}">${c.name}</a>`;
            }).join('');
    }
    const qInput = document.getElementById('shop-q');
    if (qInput) qInput.value = search;
    const countEl = document.getElementById('shop-count');
    if (countEl) countEl.textContent = list.length + ' محصول یافت شد';
    const grid = document.getElementById('shop-grid');
    if (!grid) return;
    if (!list.length) {
        grid.innerHTML = '<div class="col-span-full text-center py-16"><p class="text-gray-500">محصولی یافت نشد. جستجوی دیگری امتحان کنید.</p></div>';
        return;
    }
    grid.innerHTML = list.map(p => `
        <div class="bg-white rounded-2xl overflow-hidden shadow-card card-hover flex flex-col" data-reveal>
            <a href="product.html?id=${p.id}" class="image-zoom relative block aspect-square overflow-hidden bg-sand-100">
                <img src="${imgUrl(p.image)}" alt="${p.name}" class="w-full h-full object-cover">
                ${p.badge ? `<span class="absolute top-3 right-3 badge ${badgeClass(p.badge)}">${p.badge}</span>` : ''}
            </a>
            <div class="p-4 md:p-5 flex-1 flex flex-col">
                <span class="text-xs text-gray-500 mb-1">${p.category}</span>
                <a href="product.html?id=${p.id}"><h3 class="font-bold text-forest-800 text-sm md:text-base mb-2 line-clamp-2 hover:text-terra-500 transition leading-6">${p.name}</h3></a>
                <div class="flex items-center gap-1 mb-3 text-xs">
                    <i data-lucide="star" class="w-3.5 h-3.5 text-terra-400 fill-terra-400"></i>
                    <span class="font-medium text-forest-800">${faNum(p.rating)}</span>
                    <span class="text-gray-400">(${faNum(p.reviews)})</span>
                </div>
                <div class="mt-auto">
                    ${p.old_price ? `<p class="price-old">${formatPrice(p.old_price)}</p>` : ''}
                    <p class="font-bold text-forest-800 text-sm md:text-base mb-3">${formatPrice(p.price)}</p>
                    <button onclick='Cart.add(${p.id}, ${JSON.stringify(p.name)}, ${p.price}, ${JSON.stringify(p.image)})' class="w-full bg-sand-100 hover:bg-terra-400 hover:text-white text-forest-800 font-semibold py-2 rounded-full transition text-sm flex items-center justify-center gap-1.5">
                        <i data-lucide="shopping-bag" class="w-4 h-4"></i> افزودن به سبد
                    </button>
                </div>
            </div>
        </div>`).join('');
}

function renderProduct() {
    const D = catalog();
    const id = parseInt(qs('id') || '1', 10);
    const product = D.PRODUCTS.find(p => p.id === id);
    if (!product) { window.location.href = 'shop.html'; return; }
    document.title = product.name + ' | بومراه | سفارش ماجراجویی و طبیعت‌گردی';
    const root = document.getElementById('product-root');
    if (!root) return;
    const related = D.PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
    const stars = [1,2,3,4,5].map(i => `<i data-lucide="star" class="w-4 h-4 ${i <= Math.round(product.rating) ? 'text-terra-400 fill-terra-400' : 'text-gray-300'}"></i>`).join('');
    const discount = product.old_price ? faNum(Math.round((1 - product.price / product.old_price) * 100)) + '٪ تخفیف' : '';
    root.innerHTML = `
        <section class="bg-sand-100 py-4 border-b border-sand-200">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <nav class="text-sm text-gray-500 flex items-center gap-2 flex-wrap">
                    <a href="index.html" class="hover:text-terra-500">خانه</a>
                    <i data-lucide="chevron-left" class="w-4 h-4"></i>
                    <a href="shop.html" class="hover:text-terra-500">فروشگاه</a>
                    <i data-lucide="chevron-left" class="w-4 h-4"></i>
                    <span class="text-forest-800 truncate">${product.name}</span>
                </nav>
            </div>
        </section>
        <section class="py-8 md:py-12">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="grid lg:grid-cols-2 gap-8 md:gap-12">
                    <div class="relative">
                        <div class="aspect-square rounded-3xl overflow-hidden bg-white shadow-card">
                            <img src="${imgUrl(product.image)}" alt="${product.name}" class="w-full h-full object-cover">
                        </div>
                        ${product.badge ? `<span class="absolute top-4 right-4 badge ${badgeClass(product.badge)} text-sm px-3 py-1.5">${product.badge}</span>` : ''}
                    </div>
                    <div>
                        <span class="text-sm text-terra-500 font-medium">${product.category}</span>
                        <h1 class="text-2xl md:text-3xl font-bold text-forest-800 mt-2 mb-4 leading-9">${product.name}</h1>
                        <div class="flex items-center gap-4 mb-6">
                            <div class="flex items-center gap-1">${stars}<span class="text-sm font-bold text-forest-800 mr-2">${faNum(product.rating)}</span></div>
                            <span class="text-gray-400">|</span>
                            <span class="text-sm text-gray-500">${faNum(product.reviews)} نظر</span>
                            ${product.in_stock ? '<span class="text-green-600 text-sm flex items-center gap-1"><i data-lucide="check-circle" class="w-4 h-4"></i>موجود</span>' : ''}
                        </div>
                        <p class="text-gray-600 leading-7 mb-6">${product.description}</p>
                        <div class="bg-sand-100 rounded-2xl p-5 mb-6">
                            <div class="flex items-end justify-between">
                                <div>
                                    ${product.old_price ? `<p class="price-old mb-1">${formatPrice(product.old_price)}</p><p class="text-2xl font-bold text-terra-500">${formatPrice(product.price)}</p><p class="text-xs text-green-600 mt-1">${discount}</p>` : `<p class="text-2xl font-bold text-forest-800">${formatPrice(product.price)}</p>`}
                                </div>
                                <div class="flex items-center gap-2 bg-white rounded-full p-1">
                                    <button onclick="changeQty(-1)" class="w-8 h-8 rounded-full hover:bg-sand-200 text-forest-800 font-bold">-</button>
                                    <span id="qty" class="w-8 text-center font-bold">${faNum(1)}</span>
                                    <button onclick="changeQty(1)" class="w-8 h-8 rounded-full hover:bg-sand-200 text-forest-800 font-bold">+</button>
                                </div>
                            </div>
                        </div>
                        <div class="flex flex-wrap gap-3 mb-8">
                            <button onclick='addToCart(${product.id}, ${JSON.stringify(product.name)}, ${product.price}, ${JSON.stringify(product.image)})' class="flex-1 btn-primary font-bold py-3.5 rounded-full flex items-center justify-center gap-2">
                                <i data-lucide="shopping-bag" class="w-5 h-5"></i> افزودن به سبد خرید
                            </button>
                            <button class="w-12 h-12 bg-white border border-sand-200 hover:border-terra-400 rounded-full flex items-center justify-center text-forest-800 transition"><i data-lucide="heart" class="w-5 h-5"></i></button>
                            <button class="w-12 h-12 bg-white border border-sand-200 hover:border-terra-400 rounded-full flex items-center justify-center text-forest-800 transition"><i data-lucide="share-2" class="w-5 h-5"></i></button>
                        </div>
                        <div class="bg-white border border-sand-200 rounded-2xl p-5">
                            <h3 class="font-bold text-forest-800 mb-4 flex items-center gap-2"><i data-lucide="list-checks" class="w-5 h-5 text-terra-400"></i> مشخصات محصول</h3>
                            <ul class="space-y-3">${product.specs.map(s => `<li class="flex items-start gap-3 text-sm"><i data-lucide="check" class="w-4 h-4 text-forest-500 mt-0.5 flex-shrink-0"></i><span class="text-gray-700">${s}</span></li>`).join('')}</ul>
                        </div>
                        <div class="grid grid-cols-3 gap-3 mt-6">
                            <div class="text-center p-3 bg-white rounded-xl border border-sand-200"><i data-lucide="truck" class="w-6 h-6 text-forest-500 mx-auto mb-1"></i><p class="text-xs text-gray-600">ارسال سریع</p></div>
                            <div class="text-center p-3 bg-white rounded-xl border border-sand-200"><i data-lucide="shield-check" class="w-6 h-6 text-forest-500 mx-auto mb-1"></i><p class="text-xs text-gray-600">ضمانت اصالت</p></div>
                            <div class="text-center p-3 bg-white rounded-xl border border-sand-200"><i data-lucide="refresh-ccw" class="w-6 h-6 text-forest-500 mx-auto mb-1"></i><p class="text-xs text-gray-600">۷ روز بازگشت</p></div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        ${related.length ? `
        <section class="py-12 md:py-16 bg-white">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 class="text-2xl font-bold text-forest-800 mb-8">محصولات مرتبط</h2>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    ${related.map(p => `
                        <a href="product.html?id=${p.id}" class="bg-sand-50 rounded-2xl overflow-hidden card-hover">
                            <div class="image-zoom aspect-square overflow-hidden bg-sand-100"><img src="${imgUrl(p.image)}" alt="${p.name}" class="w-full h-full object-cover"></div>
                            <div class="p-4"><h3 class="font-bold text-forest-800 text-sm mb-2 line-clamp-1">${p.name}</h3><p class="font-bold text-terra-500 text-sm">${formatPrice(p.price)}</p></div>
                        </a>`).join('')}
                </div>
            </div>
        </section>` : ''}`;
}

function changeQty(delta) {
    const el = document.getElementById('qty');
    if (!el) return;
    let v = parseInt(el.textContent.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) + delta;
    v = Math.max(1, v);
    el.textContent = faNum(v);
}

function addToCart(id, name, price, image) {
    const qtyEl = document.getElementById('qty');
    const qty = qtyEl ? parseInt(qtyEl.textContent.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) : 1;
    for (let i = 0; i < qty; i++) Cart.add(id, name, price, image);
}

document.addEventListener('DOMContentLoaded', function () {
    const page = document.body.getAttribute('data-page');
    if (page === 'index') renderIndex();
    if (page === 'adventures') renderAdventures();
    if (page === 'adventure-detail') renderAdventureDetail();
    if (page === 'guides') renderGuides();
    if (page === 'guide-detail') renderGuideDetail();
    if (page === 'shop') renderShop();
    if (page === 'product') renderProduct();
    if (typeof lucide !== 'undefined') lucide.createIcons();
    if (typeof initBoomrahChrome === 'function') initBoomrahChrome();
});
