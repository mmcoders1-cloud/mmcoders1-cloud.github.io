/* ==========================================
   موتور یدک - جاوااسکریپت کامل دمو
   ========================================== */

const CART_KEY = 'motoryadak_cart';
const WISH_KEY = 'motoryadak_wishlist';
const COUPON_CODE = 'YADAK20';

document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initScrollTop();
    initFadeIn();
    updateBadges();
    initAddToCartButtons();
    initProductGallery();
    initTabs();
    initQuantitySelector();
    initSearch();
    initWishlistButtons();
    initNewsletter();

    if (document.getElementById('featuredProducts')) renderFeaturedProducts();
    if (document.getElementById('shopProducts')) initShopPage();
    if (document.getElementById('productDetailRoot')) initProductPage();
    if (document.getElementById('cartItems')) initCartPage();
    if (document.getElementById('checkoutForm')) initCheckoutPage();
    if (document.getElementById('relatedProducts')) renderRelatedProducts();
});

/* ---------- UI پایه ---------- */
function initMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const menuOverlay = document.getElementById('menuOverlay');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    if (!mobileMenuBtn || !mobileMenu) return;

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.add('open');
        menuOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    });

    const closeMenu = () => {
        mobileMenu.classList.remove('open');
        menuOverlay.classList.remove('open');
        document.body.style.overflow = '';
    };

    if (closeMenuBtn) closeMenuBtn.addEventListener('click', closeMenu);
    if (menuOverlay) menuOverlay.addEventListener('click', closeMenu);
}

function initScrollTop() {
    const scrollTopBtn = document.getElementById('scrollTop');
    if (!scrollTopBtn) return;
    window.addEventListener('scroll', () => {
        scrollTopBtn.classList.toggle('visible', window.scrollY > 300);
    });
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function initFadeIn() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

function showToast(message, type = 'success') {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        toast.innerHTML = '<i class="fas fa-check-circle"></i><span></span>';
        document.body.appendChild(toast);
    }
    const icon = toast.querySelector('i');
    icon.className = type === 'error' ? 'fas fa-exclamation-circle' : 'fas fa-check-circle';
    icon.style.color = type === 'error' ? '#ef4444' : '';
    toast.querySelector('span').textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ---------- سبد خرید ---------- */
function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
    catch { return []; }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateBadges();
}

function getCartCount() {
    return getCart().reduce((sum, item) => sum + (item.qty || 1), 0);
}

function addToCart(product, qty = 1) {
    const cart = getCart();
    const existing = cart.find(i => i.id === product.id);
    if (existing) {
        existing.qty = Math.min((existing.qty || 1) + qty, 99);
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            oldPrice: Number(product.oldPrice || 0),
            image: product.image,
            category: product.category || '',
            qty: qty
        });
    }
    saveCart(cart);
    showToast(`${product.name} به سبد اضافه شد`);
}

function removeFromCart(id) {
    saveCart(getCart().filter(i => i.id !== id));
    showToast('محصول از سبد حذف شد');
}

function updateCartQty(id, qty) {
    const cart = getCart();
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty = Math.max(1, Math.min(99, qty));
    saveCart(cart);
}

function clearCart() {
    saveCart([]);
    showToast('سبد خرید خالی شد');
}

function getCartTotals(discountPercent = 0) {
    const cart = getCart();
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const oldTotal = cart.reduce((s, i) => s + (i.oldPrice || i.price) * i.qty, 0);
    const productDiscount = Math.max(0, oldTotal - subtotal);
    const couponDiscount = Math.round(subtotal * (discountPercent / 100));
    const shipping = subtotal >= 500000 || subtotal === 0 ? 0 : 45000;
    const payable = Math.max(0, subtotal - couponDiscount + shipping);
    return { cart, subtotal, productDiscount, couponDiscount, shipping, payable };
}

function updateBadges() {
    const count = getCartCount();
    document.querySelectorAll('#cartBadge, .js-cart-badge').forEach(badge => {
        badge.textContent = formatPrice(count).replace(/٬/g, '') || count;
        // keep persian digits via toLocaleString on number when displaying
        badge.textContent = count.toLocaleString('fa-IR');
        badge.style.display = count > 0 ? 'flex' : 'none';
    });

    const wish = getWishlist().length;
    document.querySelectorAll('#wishBadge, .js-wish-badge').forEach(badge => {
        badge.textContent = wish.toLocaleString('fa-IR');
        badge.style.display = wish > 0 ? 'flex' : 'none';
    });
}

function initAddToCartButtons() {
    document.querySelectorAll('.btn-add-cart, [data-add-cart]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const id = btn.dataset.id;
            let product;
            if (id && typeof PRODUCTS !== 'undefined') {
                product = getProductById(id);
            } else {
                product = {
                    id: btn.dataset.id || ('custom-' + Date.now()),
                    name: btn.dataset.name || 'محصول',
                    price: Number(btn.dataset.price || 0),
                    image: btn.dataset.image || 'images/products/brake-pad.webp',
                    category: btn.dataset.category || ''
                };
            }
            const qtyInput = document.getElementById('qtyInput');
            const qty = qtyInput ? (parseInt(qtyInput.value) || 1) : 1;
            addToCart(product, qty);
            btn.classList.add('added');
            setTimeout(() => btn.classList.remove('added'), 300);
        });
    });
}

/* ---------- علاقه‌مندی ---------- */
function getWishlist() {
    try { return JSON.parse(localStorage.getItem(WISH_KEY) || '[]'); }
    catch { return []; }
}

function toggleWishlist(id) {
    let list = getWishlist();
    if (list.includes(id)) {
        list = list.filter(x => x !== id);
        showToast('از علاقه‌مندی‌ها حذف شد');
    } else {
        list.push(id);
        showToast('به علاقه‌مندی‌ها اضافه شد');
    }
    localStorage.setItem(WISH_KEY, JSON.stringify(list));
    updateBadges();
}

function initWishlistButtons() {
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-wishlist]');
        if (!btn) return;
        e.preventDefault();
        toggleWishlist(btn.dataset.wishlist);
        btn.classList.toggle('active');
    });
}

/* ---------- کارت محصول ---------- */
function productCardHTML(p) {
    const badgeClass = p.badgeType === 'new' ? 'new' : '';
    const badge = p.badge ? `<span class="product-badge ${badgeClass}">${p.badge}</span>` : '';
    const old = p.oldPrice ? `<div class="product-old-price">${formatPrice(p.oldPrice)} تومان</div>` : '';
    return `
    <div class="product-card" data-category="${p.categorySlug}" data-brand="${p.brand}" data-part="${p.partBrand}" data-price="${p.price}" data-name="${p.name}">
        <div class="product-image-wrapper">
            ${badge}
            <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='images/products/placeholder.svg'">
            <div class="product-actions">
                <a href="#" class="action-icon" data-wishlist="${p.id}" title="علاقه‌مندی"><i class="fas fa-heart"></i></a>
                <a href="product.html?id=${p.id}" class="action-icon" title="مشاهده"><i class="fas fa-eye"></i></a>
            </div>
        </div>
        <div class="product-info">
            <div class="product-category">${p.category}</div>
            <a href="product.html?id=${p.id}"><h3 class="product-name">${p.name}</h3></a>
            <div class="product-rating">
                <span class="rating-stars">${stars(p.rating)}</span>
                <span class="rating-count">(${p.reviews.toLocaleString('fa-IR')})</span>
            </div>
            <div class="product-price-row">
                <div>
                    ${old}
                    <div class="product-price">${formatPrice(p.price)}</div>
                </div>
                <button class="btn-add-cart" data-id="${p.id}" data-name="${p.name}" data-price="${p.price}" data-image="${p.image}" data-category="${p.category}">
                    <i class="fas fa-cart-plus"></i>
                </button>
            </div>
        </div>
    </div>`;
}

function renderFeaturedProducts() {
    const el = document.getElementById('featuredProducts');
    if (!el || typeof PRODUCTS === 'undefined') return;
    el.innerHTML = PRODUCTS.slice(0, 8).map(productCardHTML).join('');
    initAddToCartButtons();
}

/* ---------- فروشگاه ---------- */
function initShopPage() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat') || '';
    const q = params.get('q') || '';

    if (cat) {
        document.querySelectorAll('.filter-cat').forEach(cb => {
            cb.checked = cb.value === cat;
        });
    }
    if (q) {
        const searchInputs = document.querySelectorAll('.search-box');
        searchInputs.forEach(inp => { if (inp) inp.value = q; });
    }

    renderShopProducts();
    document.querySelectorAll('.filter-option input, #priceRange').forEach(el => {
        el.addEventListener('change', renderShopProducts);
        el.addEventListener('input', () => {
            if (el.id === 'priceRange') {
                const display = document.getElementById('priceDisplay');
                if (display) display.textContent = formatPrice(el.value) + ' تومان';
            }
            renderShopProducts();
        });
    });

    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) sortSelect.addEventListener('change', renderShopProducts);

    const clearBtn = document.getElementById('clearFilters');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            document.querySelectorAll('.filter-option input').forEach(cb => { cb.checked = false; });
            const range = document.getElementById('priceRange');
            if (range) { range.value = range.max; }
            renderShopProducts();
            showToast('فیلترها پاک شد');
        });
    }

    const applyBtn = document.getElementById('applyFilters');
    if (applyBtn) applyBtn.addEventListener('click', () => {
        renderShopProducts();
        showToast('فیلتر اعمال شد');
    });
}

function getFilteredProducts() {
    let list = [...PRODUCTS];
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('q') || document.querySelector('.search-box')?.value || '').trim();

    const cats = [...document.querySelectorAll('.filter-cat:checked')].map(c => c.value);
    const brands = [...document.querySelectorAll('.filter-brand:checked')].map(c => c.value);
    const parts = [...document.querySelectorAll('.filter-part:checked')].map(c => c.value);
    const onlySale = document.getElementById('filterSale')?.checked;
    const onlyStock = document.getElementById('filterStock')?.checked;
    const maxPrice = Number(document.getElementById('priceRange')?.value || 5000000);

    if (cats.length) list = list.filter(p => cats.includes(p.categorySlug));
    if (brands.length) list = list.filter(p => brands.includes(p.brand));
    if (parts.length) list = list.filter(p => parts.includes(p.partBrand));
    if (onlySale) list = list.filter(p => p.oldPrice > 0);
    if (onlyStock) list = list.filter(p => p.stock > 0);
    list = list.filter(p => p.price <= maxPrice);

    if (q) {
        const qq = q.toLowerCase();
        list = list.filter(p =>
            p.name.includes(q) ||
            p.category.includes(q) ||
            p.brand.includes(q) ||
            p.partBrand.toLowerCase().includes(qq) ||
            p.sku.toLowerCase().includes(qq)
        );
    }

    const sort = document.getElementById('sortSelect')?.value || 'popular';
    if (sort === 'newest') list = list.slice().reverse();
    if (sort === 'cheap') list.sort((a, b) => a.price - b.price);
    if (sort === 'expensive') list.sort((a, b) => b.price - a.price);
    if (sort === 'bestseller') list.sort((a, b) => b.reviews - a.reviews);

    return list;
}

function renderShopProducts() {
    const el = document.getElementById('shopProducts');
    if (!el) return;
    const list = getFilteredProducts();
    const countEl = document.getElementById('shopCount');
    if (countEl) countEl.textContent = `${list.length.toLocaleString('fa-IR')} محصول`;

    if (!list.length) {
        el.innerHTML = `<div class="col-span-full text-center py-16 text-slate-500">
            <i class="fas fa-search text-4xl mb-4 text-slate-300"></i>
            <p class="font-bold mb-2">محصولی یافت نشد</p>
            <p class="text-sm">فیلترها را تغییر دهید یا جستجوی دیگری امتحان کنید</p>
        </div>`;
        return;
    }
    el.innerHTML = list.map(productCardHTML).join('');
    initAddToCartButtons();
}

/* ---------- صفحه محصول ---------- */
function initProductPage() {
    const root = document.getElementById('productDetailRoot');
    if (!root || typeof PRODUCTS === 'undefined') return;
    const id = new URLSearchParams(window.location.search).get('id') || 'p1';
    const p = getProductById(id);

    document.title = p.name + ' | موتور یدک';

    const crumb = document.getElementById('productCrumb');
    if (crumb) crumb.textContent = p.name;

    const mainImage = document.getElementById('mainImage');
    if (mainImage) { mainImage.src = p.image; mainImage.alt = p.name; }

    const thumbs = document.getElementById('thumbImages');
    if (thumbs) {
        thumbs.innerHTML = p.images.map((src, i) =>
            `<img src="${src}" alt="تصویر ${i + 1}" class="thumb-image ${i === 0 ? 'active' : ''}" data-src="${src}">`
        ).join('');
        initProductGallery();
    }

    const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    set('detailCategory', `${p.category} / ${p.brand}`);
    set('detailTitle', p.name);
    set('detailRating', `<span class="rating-stars">${stars(p.rating)}</span>
        <span class="text-sm font-bold">${p.rating.toLocaleString('fa-IR')}</span>
        <span class="text-sm text-slate-500">(${p.reviews.toLocaleString('fa-IR')} نظر)</span>
        <span class="text-slate-300">|</span>
        <span class="text-sm text-green-600 font-bold"><i class="fas fa-check-circle"></i> موجود در انبار</span>`);

    const priceEl = document.getElementById('productPrice');
    if (priceEl) {
        priceEl.dataset.price = p.price;
        priceEl.textContent = formatPrice(p.price);
    }
    const oldEl = document.getElementById('oldPrice');
    if (oldEl) {
        if (p.oldPrice) {
            oldEl.textContent = formatPrice(p.oldPrice) + ' تومان';
            oldEl.style.display = '';
        } else oldEl.style.display = 'none';
    }
    const discountBadge = document.getElementById('discountBadge');
    if (discountBadge) {
        if (p.oldPrice) {
            const pct = Math.round((1 - p.price / p.oldPrice) * 100);
            discountBadge.textContent = pct.toLocaleString('fa-IR') + '٪ تخفیف';
            discountBadge.style.display = '';
        } else discountBadge.style.display = 'none';
    }

    set('productDesc', p.desc);
    const tabDesc = document.getElementById('tabDescText');
    if (tabDesc) tabDesc.textContent = p.desc + ' این قطعه با استانداردهای روز دنیا تولید شده و دارای گارانتی شرکتی است.';
    set('metaBrand', p.brand + ' اصل');
    set('metaModel', p.brand);
    set('metaSku', p.sku);
    set('metaStock', p.stock.toLocaleString('fa-IR') + ' عدد در انبار');

    const addBtn = document.getElementById('addToCartDetail');
    if (addBtn) {
        addBtn.dataset.id = p.id;
        addBtn.dataset.name = p.name;
        addBtn.dataset.price = p.price;
        addBtn.dataset.image = p.image;
        addBtn.dataset.category = p.category;
    }

    const wishBtn = document.getElementById('wishDetail');
    if (wishBtn) wishBtn.dataset.wishlist = p.id;

    updateTotalPrice(parseInt(document.getElementById('qtyInput')?.value || '1'));
}

function renderRelatedProducts() {
    const el = document.getElementById('relatedProducts');
    if (!el) return;
    const id = new URLSearchParams(window.location.search).get('id') || 'p1';
    const current = getProductById(id);
    const related = PRODUCTS.filter(p => p.categorySlug === current.categorySlug && p.id !== current.id).slice(0, 4);
    const fallback = PRODUCTS.filter(p => p.id !== current.id).slice(0, 4);
    el.innerHTML = (related.length ? related : fallback).map(productCardHTML).join('');
    initAddToCartButtons();
}

function initProductGallery() {
    const mainImage = document.getElementById('mainImage');
    document.querySelectorAll('.thumb-image').forEach(thumb => {
        thumb.addEventListener('click', () => {
            if (mainImage) mainImage.src = thumb.dataset.src || thumb.src;
            document.querySelectorAll('.thumb-image').forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
        });
    });
}

function initTabs() {
    document.querySelectorAll('.tab-header').forEach(header => {
        header.addEventListener('click', () => {
            const target = header.dataset.tab;
            document.querySelectorAll('.tab-header').forEach(h => h.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            header.classList.add('active');
            document.getElementById(target)?.classList.add('active');
        });
    });
}

function initQuantitySelector() {
    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('.qty-input');
            if (!input) return;
            let value = parseInt(input.value) || 1;
            if (btn.dataset.action === 'increase') value = Math.min(value + 1, 99);
            else if (btn.dataset.action === 'decrease') value = Math.max(value - 1, 1);
            input.value = value;

            const cartId = btn.dataset.cartId;
            if (cartId) {
                updateCartQty(cartId, value);
                renderCartPage();
            } else {
                updateTotalPrice(value);
            }
        });
    });
}

function updateTotalPrice(qty) {
    const priceEl = document.getElementById('productPrice');
    const unitPrice = parseInt(priceEl?.dataset.price || '0');
    const totalEl = document.getElementById('totalPrice');
    if (totalEl && unitPrice) totalEl.textContent = formatPrice(unitPrice * qty) + ' تومان';
}

/* ---------- صفحه سبد ---------- */
let appliedCoupon = 0;

function initCartPage() {
    const saved = sessionStorage.getItem('coupon_discount');
    appliedCoupon = saved ? Number(saved) : 0;
    renderCartPage();

    document.getElementById('clearCartBtn')?.addEventListener('click', () => {
        if (confirm('سبد خرید خالی شود؟')) {
            clearCart();
            appliedCoupon = 0;
            sessionStorage.removeItem('coupon_discount');
            renderCartPage();
        }
    });

    document.getElementById('applyCoupon')?.addEventListener('click', () => {
        const code = (document.getElementById('couponInput')?.value || '').trim().toUpperCase();
        if (code === COUPON_CODE) {
            appliedCoupon = 20;
            sessionStorage.setItem('coupon_discount', '20');
            showToast('کد تخفیف ۲۰٪ اعمال شد');
        } else if (!code) {
            showToast('کد تخفیف را وارد کنید', 'error');
        } else {
            showToast('کد تخفیف نامعتبر است', 'error');
        }
        renderCartPage();
    });

    document.getElementById('checkoutBtn')?.addEventListener('click', () => {
        if (!getCart().length) {
            showToast('سبد خرید خالی است', 'error');
            return;
        }
        window.location.href = 'checkout.html';
    });
}

function renderCartPage() {
    const container = document.getElementById('cartItems');
    if (!container) return;

    const { cart, subtotal, productDiscount, couponDiscount, shipping, payable } = getCartTotals(appliedCoupon);
    const title = document.getElementById('cartTitle');
    if (title) title.textContent = `محصولات سبد (${getCartCount().toLocaleString('fa-IR')} مورد)`;

    if (!cart.length) {
        container.innerHTML = `
        <div class="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <i class="fas fa-shopping-cart text-5xl text-slate-300 mb-4"></i>
            <h3 class="font-bold text-xl mb-2">سبد خرید شما خالی است</h3>
            <p class="text-slate-500 mb-6 text-sm">هنوز محصولی به سبد اضافه نکرده‌اید</p>
            <a href="shop.html" class="btn-primary inline-flex"><i class="fas fa-store"></i> رفتن به فروشگاه</a>
        </div>`;
        updateSummaryUI(0, 0, 0, 0, 0);
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="flex-1 min-w-0">
                <div class="text-xs text-slate-500 mb-1">${item.category || ''}</div>
                <a href="product.html?id=${item.id}" class="font-bold text-sm md:text-base hover:text-primary block mb-2">${item.name}</a>
                <div class="flex items-center gap-3 flex-wrap">
                    <span class="text-primary font-bold">${formatPrice(item.price)} تومان</span>
                    ${item.oldPrice ? `<span class="text-xs text-slate-400 line-through">${formatPrice(item.oldPrice)} ت</span>` : ''}
                </div>
            </div>
            <div class="quantity-selector">
                <button class="qty-btn" data-action="decrease" data-cart-id="${item.id}">−</button>
                <input type="number" value="${item.qty}" min="1" max="99" class="qty-input" data-cart-id="${item.id}" readonly>
                <button class="qty-btn" data-action="increase" data-cart-id="${item.id}">+</button>
            </div>
            <div class="text-left">
                <div class="font-bold text-primary">${formatPrice(item.price * item.qty)}</div>
                <div class="text-xs text-slate-500">تومان</div>
            </div>
            <button class="icon-btn !bg-red-50 hover:!bg-red-500 remove-cart-item" data-id="${item.id}" title="حذف">
                <i class="fas fa-trash text-red-500"></i>
            </button>
        </div>
    `).join('');

    container.querySelectorAll('.remove-cart-item').forEach(btn => {
        btn.addEventListener('click', () => {
            removeFromCart(btn.dataset.id);
            renderCartPage();
        });
    });

    initQuantitySelector();
    updateSummaryUI(subtotal, productDiscount, couponDiscount, shipping, payable);
}

function updateSummaryUI(subtotal, productDiscount, couponDiscount, shipping, payable) {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('sumSubtotal', formatPrice(subtotal) + ' ت');
    set('sumDiscount', formatPrice(productDiscount + couponDiscount) + ' ت');
    set('sumShipping', shipping === 0 ? 'رایگان' : formatPrice(shipping) + ' ت');
    set('sumPayable', formatPrice(payable));
}

/* ---------- تسویه حساب ---------- */
function initCheckoutPage() {
    const { cart, subtotal, couponDiscount, shipping, payable } = getCartTotals(
        Number(sessionStorage.getItem('coupon_discount') || 0)
    );

    const list = document.getElementById('checkoutItems');
    if (list) {
        if (!cart.length) {
            list.innerHTML = '<p class="text-sm text-slate-500">سبد خالی است. <a href="shop.html" class="text-primary">فروشگاه</a></p>';
        } else {
            list.innerHTML = cart.map(i => `
                <div class="flex gap-3 items-center py-3 border-b border-slate-100">
                    <img src="${i.image}" class="w-14 h-14 rounded-lg object-cover" alt="">
                    <div class="flex-1 min-w-0">
                        <div class="text-sm font-bold truncate">${i.name}</div>
                        <div class="text-xs text-slate-500">${i.qty.toLocaleString('fa-IR')} × ${formatPrice(i.price)}</div>
                    </div>
                    <div class="text-sm font-bold text-primary">${formatPrice(i.price * i.qty)}</div>
                </div>
            `).join('');
        }
    }

    document.getElementById('coSubtotal') && (document.getElementById('coSubtotal').textContent = formatPrice(subtotal) + ' ت');
    document.getElementById('coShipping') && (document.getElementById('coShipping').textContent = shipping === 0 ? 'رایگان' : formatPrice(shipping) + ' ت');
    document.getElementById('coDiscount') && (document.getElementById('coDiscount').textContent = formatPrice(couponDiscount) + ' ت');
    document.getElementById('coPayable') && (document.getElementById('coPayable').textContent = formatPrice(payable));

    document.getElementById('checkoutForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!cart.length) {
            showToast('سبد خرید خالی است', 'error');
            return;
        }
        if (!validateForm('checkoutForm')) return;

        const orderId = 'MY-' + Date.now().toString().slice(-8);
        localStorage.setItem('last_order', JSON.stringify({
            id: orderId,
            total: payable,
            items: cart,
            date: new Date().toISOString()
        }));
        clearCart();
        sessionStorage.removeItem('coupon_discount');
        window.location.href = 'checkout.html?success=' + orderId;
    });

    const success = new URLSearchParams(window.location.search).get('success');
    if (success) {
        const box = document.getElementById('checkoutSuccess');
        const formWrap = document.getElementById('checkoutWrap');
        if (box) {
            box.classList.remove('hidden');
            document.getElementById('orderIdDisplay').textContent = success;
        }
        if (formWrap) formWrap.classList.add('hidden');
    }
}

/* ---------- جستجو ---------- */
function initSearch() {
    document.querySelectorAll('.search-form, form.search-form').forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = form.querySelector('input');
            const q = (input?.value || '').trim();
            window.location.href = q ? `shop.html?q=${encodeURIComponent(q)}` : 'shop.html';
        });
    });

    document.querySelectorAll('.search-box').forEach(input => {
        const btn = input.parentElement?.querySelector('button');
        if (btn && !btn.closest('form')) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const q = input.value.trim();
                window.location.href = q ? `shop.html?q=${encodeURIComponent(q)}` : 'shop.html';
            });
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    btn.click();
                }
            });
        }
    });
}

/* ---------- فرم‌ها ---------- */
function initNewsletter() {
    document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        validateForm('newsletterForm');
    });
}

function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;

    let valid = true;
    form.querySelectorAll('[required]').forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = '#dc2626';
            valid = false;
        } else {
            field.style.borderColor = '#e2e8f0';
        }
        if (field.type === 'email' && field.value) {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
                field.style.borderColor = '#dc2626';
                valid = false;
            }
        }
    });

    if (valid) {
        if (formId !== 'checkoutForm') {
            showToast('فرم با موفقیت ارسال شد');
            form.reset();
        }
    } else {
        showToast('لطفاً تمام فیلدهای ضروری را پر کنید', 'error');
    }
    return valid;
}

document.addEventListener('submit', (e) => {
    if (e.target.tagName === 'FORM' && e.target.id && e.target.id !== 'checkoutForm') {
        e.preventDefault();
        validateForm(e.target.id);
    }
});
