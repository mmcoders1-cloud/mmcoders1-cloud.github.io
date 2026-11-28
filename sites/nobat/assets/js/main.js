/* Nobat - Main JS */
(function() {
    'use strict';

    // ---------- Navbar scroll effect ----------
    const navbar = document.getElementById('navbar');
    if (navbar) {
        const onScroll = () => {
            if (window.scrollY > 20) navbar.classList.add('scrolled');
            else navbar.classList.remove('scrolled');
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // ---------- Mobile nav toggle ----------
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navLinks.classList.toggle('open');
        });
        navLinks.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navLinks.classList.remove('open');
            });
        });
    }

    // ---------- Scroll reveal (also for cards injected after this script) ----------
    let revealIo = null;
    function initReveal(root) {
        const reveals = (root || document).querySelectorAll('.reveal:not(.in)');
        if (!reveals.length) return;
        if (!('IntersectionObserver' in window)) {
            reveals.forEach(r => r.classList.add('in'));
            return;
        }
        if (!revealIo) {
            revealIo = new IntersectionObserver((entries) => {
                entries.forEach(e => {
                    if (e.isIntersecting) {
                        e.target.classList.add('in');
                        revealIo.unobserve(e.target);
                    }
                });
            }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
        }
        reveals.forEach(r => revealIo.observe(r));
    }
    window.NobatInitReveal = initReveal;
    initReveal();

    // ---------- Animated counters ----------
    const counters = document.querySelectorAll('[data-counter]');
    if (counters.length) {
        const animate = (el) => {
            const target = parseInt(el.dataset.counter, 10);
            const dur = 1500;
            const start = performance.now();
            const step = (now) => {
                const t = Math.min((now - start) / dur, 1);
                const eased = 1 - Math.pow(1 - t, 3);
                el.textContent = Math.floor(eased * target).toLocaleString('fa-IR');
                if (t < 1) requestAnimationFrame(step);
                else el.textContent = target.toLocaleString('fa-IR');
            };
            requestAnimationFrame(step);
        };
        const io = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
            });
        }, { threshold: 0.5 });
        counters.forEach(c => io.observe(c));
    }

    // ---------- Flash auto-dismiss ----------
    document.querySelectorAll('.flash').forEach(f => {
        setTimeout(() => {
            f.style.opacity = '0';
            f.style.transform = 'translateY(-20px)';
            setTimeout(() => f.remove(), 400);
        }, 4000);
    });

    // ---------- Salon page: date & slot selection ----------
    const datePills = document.querySelectorAll('.date-pill');
    datePills.forEach(pill => {
        pill.addEventListener('click', function() {
            datePills.forEach(p => p.classList.remove('active'));
            this.classList.add('active');
            const date = this.dataset.date;
            const salonId = this.dataset.salon;
            // بارگذاری اسلات‌های خالی از سرور
            const slotGrid = document.getElementById('slotGrid');
            if (slotGrid) {
                slotGrid.innerHTML = '<div class="spinner" style="border-color: rgba(109,40,217,.3); border-top-color: var(--primary); margin: 12px auto;"></div>';
                const slots = window.NobatStore
                    ? window.NobatStore.availableSlots(salonId, date)
                    : [];
                if (!slots.length) {
                    slotGrid.innerHTML = '<p class="text-muted text-center text-sm" style="grid-column:1/-1">ساعتی خالی وجود ندارد</p>';
                    return;
                }
                slotGrid.innerHTML = slots.map(s =>
                    `<button type="button" class="slot" data-time="${s}">${s}</button>`
                ).join('');
                bindSlotClicks();
            }
        });
    });

    function bindSlotClicks() {
        document.querySelectorAll('.slot:not(.disabled)').forEach(s => {
            s.addEventListener('click', function() {
                document.querySelectorAll('.slot').forEach(x => x.classList.remove('active'));
                this.classList.add('active');
                const timeInput = document.getElementById('selectedTime');
                if (timeInput) timeInput.value = this.dataset.time;
                const submitBtn = document.getElementById('bookingSubmit');
                if (submitBtn) submitBtn.disabled = false;
            });
        });
    }
    bindSlotClicks();

    // ---------- Auto-submit filter form on change ----------
    const filterForm = document.getElementById('filterForm');
    if (filterForm && filterForm.dataset.autosubmit === '1') {
        filterForm.querySelectorAll('select, input').forEach(el => {
            el.addEventListener('change', () => filterForm.submit());
        });
    }

    // ---------- Service selection on booking ----------
    const serviceSelect = document.getElementById('serviceSelect');
    if (serviceSelect) {
        serviceSelect.addEventListener('change', function() {
            const opt = this.options[this.selectedIndex];
            document.getElementById('priceDisplay').textContent = opt.dataset.price || '';
            document.getElementById('durationDisplay').textContent = opt.dataset.duration || '';
            document.getElementById('priceInput').value = opt.dataset.priceRaw || 0;
        });
    }

    // ---------- Smooth scroll for anchor links ----------
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', function(e) {
            const id = this.getAttribute('href').slice(1);
            if (!id) return;
            const el = document.getElementById(id);
            if (el) {
                e.preventDefault();
                const top = el.getBoundingClientRect().top + window.scrollY - 80;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // expose url() globally for inline scripts
    window.url = function(p) {
        return (p || '').replace(/^\//, '').replace(/\.php/g, '.html');
    };
})();
