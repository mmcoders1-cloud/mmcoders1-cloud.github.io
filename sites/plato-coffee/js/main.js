/* ===== Plato Coffee - Shared JavaScript ===== */

// ===== State =====
let cart = JSON.parse(localStorage.getItem('plato_cart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('plato_wishlist') || '[]');

// ===== DOM Ready =====
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    updateWishlistCount();
    initHeaderScroll();
    initRevealOnScroll();
    initSmoothScroll();
    initEscKey();
    initNewsletterForm();
    initHeroSlider();
});

// ===== Header scroll effect =====
function initHeaderScroll() {
    const header = document.getElementById('header');
    if (!header) return;
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// ===== Search toggle =====
function toggleSearch() {
    const overlay = document.getElementById('search-overlay');
    if (overlay) overlay.classList.toggle('active');
}

// ===== Mobile menu =====
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const overlay = document.getElementById('mobile-menu-overlay');
    if (!menu) return;
    menu.classList.toggle('open');
    if (overlay) overlay.classList.toggle('hidden');
    document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
}

// ===== Cart =====
function openCart() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (!drawer) return;
    drawer.classList.add('open');
    if (overlay) overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    renderCart();
}

function closeCart() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (!drawer) return;
    drawer.classList.remove('open');
    if (overlay) overlay.classList.add('hidden');
    document.body.style.overflow = '';
}

function addToCart(name, price, image) {
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, image: image || '', qty: 1 });
    }
    saveCart();
    updateCartCount();
    showToast('به سبد خرید اضافه شد', name);
}

function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    saveCart();
    updateCartCount();
    renderCart();
}

function changeQty(name, delta) {
    const item = cart.find(i => i.name === name);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
            removeFromCart(name);
        } else {
            saveCart();
            updateCartCount();
            renderCart();
        }
    }
}

function saveCart() {
    localStorage.setItem('plato_cart', JSON.stringify(cart));
}

function updateCartCount() {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const fa = toFaDigits(count);
    document.querySelectorAll('.cart-count').forEach(el => el.textContent = fa);
}

function updateWishlistCount() {
    const fa = toFaDigits(wishlist.length);
    document.querySelectorAll('.wishlist-count').forEach(el => el.textContent = fa);
}

function toggleWishlist(name, image, price, btn) {
    const idx = wishlist.findIndex(i => i.name === name);
    if (idx > -1) {
        wishlist.splice(idx, 1);
        if (btn) {
            btn.querySelector('i').classList.remove('fas');
            btn.querySelector('i').classList.add('far');
            btn.querySelector('i').classList.remove('text-red-500');
        }
        showToast('از علاقه‌مندی حذف شد', name);
    } else {
        wishlist.push({ name, image, price });
        if (btn) {
            btn.querySelector('i').classList.remove('far');
            btn.querySelector('i').classList.add('fas', 'text-red-500');
        }
        showToast('به علاقه‌مندی اضافه شد', name);
    }
    localStorage.setItem('plato_wishlist', JSON.stringify(wishlist));
    updateWishlistCount();
}

function renderCart() {
    const itemsEl = document.getElementById('cart-items');
    const footerEl = document.getElementById('cart-footer');
    if (!itemsEl) return;

    if (cart.length === 0) {
        itemsEl.innerHTML = `
            <div class="text-center py-12">
                <div class="w-20 h-20 bg-cream-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i class="fas fa-shopping-bag text-3xl text-coffee-300"></i>
                </div>
                <p class="text-coffee-500 font-medium">سبد خرید شما خالی است</p>
                <p class="text-coffee-400 text-sm mt-1">محصولات مورد علاقه را به سبد اضافه کنید</p>
            </div>
        `;
        if (footerEl) footerEl.classList.add('hidden');
        return;
    }

    const total = cart.reduce((s, i) => s + i.qty * i.price, 0);
    itemsEl.innerHTML = cart.map(item => `
        <div class="bg-white rounded-2xl p-3 mb-3 flex items-center gap-3 shadow-soft">
            <div class="w-16 h-16 bg-cream-100 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                ${item.image
                    ? `<img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover">`
                    : `<i class="fas fa-mug-hot text-coffee-400 text-xl"></i>`}
            </div>
            <div class="flex-1 min-w-0">
                <h4 class="text-sm font-bold text-coffee-900 truncate">${item.name}</h4>
                <div class="text-xs text-coffee-500 mt-1">${formatPrice(item.price)}</div>
                <div class="flex items-center gap-2 mt-2">
                    <button onclick="changeQty('${escapeQuotes(item.name)}', -1)" class="qty-btn w-6 h-6 bg-cream-100 rounded-full text-coffee-700 text-sm flex items-center justify-center">−</button>
                    <span class="text-sm font-bold text-coffee-900 w-6 text-center">${toFaDigits(item.qty)}</span>
                    <button onclick="changeQty('${escapeQuotes(item.name)}', 1)" class="qty-btn w-6 h-6 bg-cream-100 rounded-full text-coffee-700 text-sm flex items-center justify-center">+</button>
                    <button onclick="removeFromCart('${escapeQuotes(item.name)}')" class="mr-auto text-red-400 hover:text-red-600 text-xs">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    document.getElementById('cart-total').textContent = formatPrice(total);
    if (footerEl) footerEl.classList.remove('hidden');
}

function escapeQuotes(str) {
    return str.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

function formatPrice(n) {
    return n.toLocaleString('fa-IR') + ' تومان';
}

function toFaDigits(n) {
    return String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
}

// ===== Toast =====
let toastTimer;
function showToast(title, message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    document.getElementById('toast-title').textContent = title;
    document.getElementById('toast-message').textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ===== Newsletter =====
function subscribeNewsletter(e) {
    e.preventDefault();
    showToast('عضویت موفقیت‌آمیز بود!', 'از عضویت شما سپاسگزاریم.');
    e.target.reset();
}
function initNewsletterForm() {
    document.querySelectorAll('form[data-newsletter]').forEach(form => {
        form.addEventListener('submit', subscribeNewsletter);
    });
}

// ===== Reveal on scroll =====
function initRevealOnScroll() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ===== Smooth scroll =====
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// ===== ESC key =====
function initEscKey() {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeCart();
            const so = document.getElementById('search-overlay');
            if (so) so.classList.remove('active');
            const mm = document.getElementById('mobile-menu');
            if (mm && mm.classList.contains('open')) toggleMobileMenu();
        }
    });
}

// ===== Hero slider =====
function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    if (slides.length <= 1) return;
    let current = 0;
    setInterval(() => {
        slides[current].classList.remove('active');
        current = (current + 1) % slides.length;
        slides[current].classList.add('active');
        // Update dots
        document.querySelectorAll('.hero-dot').forEach((dot, i) => {
            dot.classList.toggle('bg-coffee-800', i === current);
            dot.classList.toggle('bg-cream-300', i !== current);
        });
    }, 5000);
}

function goToSlide(index) {
    const slides = document.querySelectorAll('.hero-slide');
    slides.forEach(s => s.classList.remove('active'));
    slides[index].classList.add('active');
    document.querySelectorAll('.hero-dot').forEach((dot, i) => {
        dot.classList.toggle('bg-coffee-800', i === index);
        dot.classList.toggle('bg-cream-300', i !== index);
    });
}

// ===== Product detail page =====
function changeMainImage(src, thumb) {
    document.getElementById('main-product-image').src = src;
    document.querySelectorAll('.product-thumb').forEach(t => t.classList.remove('border-coffee-600'));
    thumb.classList.add('border-coffee-600');
}

function changeTab(tabId, btn) {
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).classList.remove('hidden');
    btn.classList.add('active');
}

function toggleAccordion(item) {
    item.classList.toggle('open');
}

// ===== Quantity selector (product page) =====
function changeProductQty(delta) {
    const input = document.getElementById('product-qty');
    if (!input) return;
    let val = parseInt(input.value) + delta;
    if (val < 1) val = 1;
    if (val > 99) val = 99;
    input.value = val;
}

// ===== Shop filters =====
function filterProducts(category, btn) {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    if (btn) btn.classList.add('active');
    document.querySelectorAll('.shop-product').forEach(p => {
        if (category === 'all' || p.dataset.category === category) {
            p.style.display = '';
        } else {
            p.style.display = 'none';
        }
    });
}

function sortProducts(value) {
    const grid = document.getElementById('products-grid');
    if (!grid) return;
    const products = Array.from(grid.querySelectorAll('.shop-product'));
    products.sort((a, b) => {
        if (value === 'price-low') return parseInt(a.dataset.price) - parseInt(b.dataset.price);
        if (value === 'price-high') return parseInt(b.dataset.price) - parseInt(a.dataset.price);
        if (value === 'name') return a.dataset.name.localeCompare(b.dataset.name, 'fa');
        return 0;
    });
    products.forEach(p => grid.appendChild(p));
}
