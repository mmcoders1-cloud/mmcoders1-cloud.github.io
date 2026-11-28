/* ===========================
   Boomrah Platform - Main JS
   =========================== */

// Cart management using localStorage
const Cart = {
    get() {
        try {
            return JSON.parse(localStorage.getItem('boomrah_cart') || '[]');
        } catch (e) {
            return [];
        }
    },
    save(items) {
        localStorage.setItem('boomrah_cart', JSON.stringify(items));
        this.updateBadge();
    },
    add(productId, name, price, image) {
        const items = this.get();
        const existing = items.find(i => i.id === productId);
        if (existing) {
            existing.qty += 1;
        } else {
            items.push({ id: productId, name, price, image, qty: 1 });
        }
        this.save(items);
        this.flash();
    },
    remove(productId) {
        const items = this.get().filter(i => i.id !== productId);
        this.save(items);
    },
    updateQty(productId, qty) {
        const items = this.get();
        const item = items.find(i => i.id === productId);
        if (item) {
            item.qty = Math.max(1, qty);
            this.save(items);
        }
    },
    clear() {
        localStorage.removeItem('boomrah_cart');
        this.updateBadge();
    },
    count() {
        return this.get().reduce((sum, i) => sum + i.qty, 0);
    },
    total() {
        return this.get().reduce((sum, i) => sum + (i.price * i.qty), 0);
    },
    updateBadge() {
        const badges = document.querySelectorAll('[data-cart-count]');
        badges.forEach(b => {
            b.textContent = faNum(this.count());
            b.style.display = this.count() > 0 ? 'flex' : 'none';
        });
    },
    flash() {
        // Show a quick confirmation
        const toast = document.createElement('div');
        toast.className = 'fixed top-20 left-1/2 -translate-x-1/2 z-[100] bg-forest-800 text-white px-6 py-3 rounded-full shadow-card flex items-center gap-2 text-sm';
        toast.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> به سبد اضافه شد';
        document.body.appendChild(toast);
        setTimeout(() => toast.style.opacity = '0', 1500);
        setTimeout(() => toast.remove(), 2000);
    }
};

// Persian number helper
function faNum(n) {
    const persian = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(n).replace(/[0-9]/g, d => persian[d]);
}

// Format price with thousands separator
function formatPrice(n) {
    return faNum(Number(n).toLocaleString('en-US')) + ' تومان';
}

// Render cart on cart page
function renderCart() {
    const container = document.getElementById('cart-container');
    if (!container) return;
    const items = Cart.get();
    if (items.length === 0) {
        container.innerHTML = `
            <div class="text-center py-16">
                <div class="w-24 h-24 mx-auto mb-4 bg-sand-200 rounded-full flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#496B57" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>
                </div>
                <h3 class="text-xl font-bold text-forest-800 mb-2">سبد خرید شما خالی است</h3>
                <p class="text-gray-500 mb-6">برای شروع، از فروشگاه ما دیدن کنید</p>
                <a href="shop.html" class="inline-flex items-center gap-2 bg-terra-400 hover:bg-terra-500 text-white font-semibold px-6 py-3 rounded-full transition">مشاهده فروشگاه</a>
            </div>`;
        return;
    }
    let html = '<div class="space-y-4">';
    items.forEach(item => {
        html += `
        <div class="bg-white rounded-2xl p-4 shadow-card flex items-center gap-4" data-cart-item="${item.id}">
            <img src="assets/images/${item.image}" alt="${item.name}" class="w-20 h-20 rounded-xl object-cover">
            <div class="flex-1 min-w-0">
                <h3 class="font-semibold text-forest-800 truncate">${item.name}</h3>
                <p class="text-terra-500 font-bold text-sm mt-1">${formatPrice(item.price)}</p>
                <div class="flex items-center gap-2 mt-2">
                    <button onclick="Cart.updateQty(${item.id}, ${item.qty - 1}); renderCart();" class="w-7 h-7 rounded-full bg-sand-200 hover:bg-sand-300 text-forest-800">-</button>
                    <span class="w-8 text-center font-medium">${faNum(item.qty)}</span>
                    <button onclick="Cart.updateQty(${item.id}, ${item.qty + 1}); renderCart();" class="w-7 h-7 rounded-full bg-sand-200 hover:bg-sand-300 text-forest-800">+</button>
                    <button onclick="Cart.remove(${item.id}); renderCart();" class="mr-auto text-red-500 hover:text-red-600 text-sm flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        حذف
                    </button>
                </div>
            </div>
            <div class="text-left">
                <p class="text-xs text-gray-500">جمع</p>
                <p class="font-bold text-forest-800">${formatPrice(item.price * item.qty)}</p>
            </div>
        </div>`;
    });
    html += '</div>';
    const total = Cart.total();
    html += `
        <div class="bg-forest-800 rounded-2xl p-6 mt-6 text-sand-100">
            <div class="flex justify-between items-center mb-4">
                <span class="text-sand-300">جمع کل:</span>
                <span class="text-2xl font-bold">${formatPrice(total)}</span>
            </div>
            <button onclick="alert('دمو: در نسخه اصلی به درگاه پرداخت متصل می‌شود')" class="w-full bg-terra-400 hover:bg-terra-500 text-white font-bold py-3 rounded-full transition">تکمیل خرید</button>
        </div>`;
    container.innerHTML = html;
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', function() {
    Cart.updateBadge();
    renderCart();
});
