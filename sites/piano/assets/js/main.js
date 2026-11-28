/* Piano Gallery - Main JavaScript */

(function() {
    'use strict';

    window.PIANO_CART_KEY = 'piano_cart';
    window.getPianoCart = function () {
        try { return JSON.parse(localStorage.getItem(window.PIANO_CART_KEY) || '[]'); }
        catch (e) { return []; }
    };
    window.savePianoCart = function (cart) {
        localStorage.setItem(window.PIANO_CART_KEY, JSON.stringify(cart));
        window.updateCartBadge();
    };
    window.addToPianoCart = function (id, qty) {
        const cart = window.getPianoCart();
        const item = cart.find(i => Number(i.id) === Number(id));
        if (item) item.qty += qty || 1;
        else cart.push({ id: Number(id), qty: qty || 1 });
        window.savePianoCart(cart);
    };
    window.updateCartBadge = function () {
        const n = window.getPianoCart().reduce((s, i) => s + (i.qty || 0), 0);
        document.querySelectorAll('.cart-count').forEach(el => { el.textContent = String(n); });
    };

    document.addEventListener('DOMContentLoaded', function () {
        window.updateCartBadge();

    // ============= Header scroll effect =============
    const header = document.getElementById('siteHeader');
    let lastScroll = 0;
    window.addEventListener('scroll', function() {
        const scroll = window.pageYOffset;
        if (scroll > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        lastScroll = scroll;
    });

    // ============= Mobile menu toggle =============
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', function() {
            mainNav.classList.toggle('open');
            const icon = this.querySelector('i');
            if (mainNav.classList.contains('open')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // ============= Scroll to top =============
    const scrollTop = document.getElementById('scrollTop');
    if (scrollTop) {
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 400) {
                scrollTop.classList.add('visible');
            } else {
                scrollTop.classList.remove('visible');
            }
        });
        scrollTop.addEventListener('click', function() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ============= Fade-up animations on scroll =============
    const fadeEls = document.querySelectorAll('.fade-up');
    if (fadeEls.length && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        fadeEls.forEach(function(el) { observer.observe(el); });
    }

    // ============= Add to cart notification =============
    document.addEventListener('click', function(e) {
        const cartBtn = e.target.closest('.btn-add-cart, .btn-add-cart-detail');
        if (cartBtn) {
            e.preventDefault();
            const name = cartBtn.dataset.name || 'محصول';
            const id = parseInt(cartBtn.dataset.id || '0', 10);
            const qtyEl = document.getElementById('qtyInput');
            const qty = qtyEl ? (parseInt(qtyEl.value, 10) || 1) : 1;
            if (id) window.addToPianoCart(id, qty);
            Swal.fire({
                title: 'به سبد خرید اضافه شد!',
                html: `<div style="font-size: 1.05rem;">${name}<br><small style="color: #6b6b6b;">به سبد خرید شما اضافه شد</small></div>`,
                icon: 'success',
                confirmButtonText: 'ادامه خرید',
                confirmButtonColor: '#b89968',
                showCancelButton: true,
                cancelButtonText: 'مشاهده سبد',
                cancelButtonColor: '#1a1a1a'
            }).then(function(result) {
                if (result.dismiss === Swal.DismissReason.cancel) {
                    window.location.href = (window.siteUrl ? window.siteUrl('cart.html') : 'cart.html');
                }
            });
        }

        const wishlistBtn = e.target.closest('.product-action-btn[title="علاقه‌مندی"], .btn-wishlist');
        if (wishlistBtn && !wishlistBtn.classList.contains('btn-add-cart')) {
            e.preventDefault();
            const icon = wishlistBtn.querySelector('i');
            if (icon) {
                if (icon.classList.contains('far')) {
                    icon.classList.remove('far');
                    icon.classList.add('fas');
                    icon.style.color = '#e74c3c';
                } else {
                    icon.classList.remove('fas');
                    icon.classList.add('far');
                    icon.style.color = '';
                }
            }
            Swal.fire({
                toast: true,
                position: 'top-start',
                icon: 'success',
                title: 'لیست علاقه‌مندی‌ها به‌روز شد',
                showConfirmButton: false,
                timer: 1800
            });
        }
    });

    // ============= Product gallery thumbnails =============
    const thumbs = document.querySelectorAll('.product-thumbnail');
    const mainImage = document.querySelector('.product-main-image img');
    if (thumbs.length && mainImage) {
        thumbs.forEach(function(thumb) {
            thumb.addEventListener('click', function() {
                thumbs.forEach(function(t) { t.classList.remove('active'); });
                this.classList.add('active');
                const src = this.querySelector('img').getAttribute('src');
                mainImage.style.opacity = '0';
                setTimeout(function() {
                    mainImage.setAttribute('src', src);
                    mainImage.style.opacity = '1';
                }, 200);
            });
        });
    }

    // ============= Product tabs =============
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    tabBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            const target = this.getAttribute('data-tab');
            tabBtns.forEach(function(b) { b.classList.remove('active'); });
            tabContents.forEach(function(c) { c.classList.remove('active'); });
            this.classList.add('active');
            const content = document.getElementById(target);
            if (content) content.classList.add('active');
        });
    });

    // ============= Quantity selector =============
    document.querySelectorAll('.qty-selector').forEach(function(qs) {
        const minus = qs.querySelector('button:first-child');
        const plus = qs.querySelector('button:last-child');
        const input = qs.querySelector('input');
        if (minus && plus && input) {
            minus.addEventListener('click', function() {
                let v = parseInt(input.value) || 1;
                if (v > 1) input.value = v - 1;
            });
            plus.addEventListener('click', function() {
                let v = parseInt(input.value) || 1;
                input.value = v + 1;
            });
        }
    });

    // ============= Filter form submit =============
    const filterForm = document.getElementById('filterForm');
    if (filterForm) {
        filterForm.addEventListener('change', function() {
            this.submit();
        });
    }

    // ============= Video play button =============
    document.querySelectorAll('.video-play-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            Swal.fire({
                title: 'ویدیو معرفی پیانو گالری',
                html: '<video controls autoplay style="width: 100%; max-height: 60vh; border-radius: 12px;">' +
                      '<source src="' + (window.siteUrl ? window.siteUrl('assets/videos/showroom.mp4') : 'assets/videos/showroom.mp4') + '" type="video/mp4">' +
                      'مرورگر شما از ویدیو پشتیبانی نمی‌کند.</video>',
                showCloseButton: true,
                showConfirmButton: false,
                width: '90%',
                background: '#1a1a1a',
                customClass: { popup: 'video-modal' }
            });
        });
    });

    // ============= Contact form =============
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            Swal.fire({
                title: 'پیام شما ارسال شد!',
                text: 'کارشناسان ما در اسرع وقت با شما تماس خواهند گرفت.',
                icon: 'success',
                confirmButtonText: 'باشه',
                confirmButtonColor: '#b89968'
            });
            this.reset();
        });
    }

    // ============= Newsletter form =============
    document.querySelectorAll('.newsletter-form').forEach(function(form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            Swal.fire({
                toast: true,
                position: 'top-start',
                icon: 'success',
                title: 'عضویت شما با موفقیت ثبت شد',
                showConfirmButton: false,
                timer: 2500
            });
            this.reset();
        });
    });

    // ============= Counter animation =============
    const counters = document.querySelectorAll('[data-count]');
    if (counters.length && 'IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.getAttribute('data-count'));
                    let current = 0;
                    const step = Math.max(1, Math.floor(target / 60));
                    const timer = setInterval(function() {
                        current += step;
                        if (current >= target) {
                            current = target;
                            clearInterval(timer);
                        }
                        el.textContent = current.toLocaleString('fa-IR');
                    }, 25);
                    counterObserver.unobserve(el);
                }
            });
        }, { threshold: 0.5 });
        counters.forEach(function(c) { counterObserver.observe(c); });
    }

    });

})();
