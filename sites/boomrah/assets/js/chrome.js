/* Shared header/footer chrome: mobile menu, FAQ, scroll reveal */

function initBoomrahChrome() {
    if (typeof lucide !== 'undefined') lucide.createIcons();

    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuBtn && !menuBtn.dataset.bound) {
        menuBtn.dataset.bound = '1';
        menuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    }

    document.querySelectorAll('[data-faq]').forEach(item => {
        const btn = item.querySelector('button');
        const content = item.querySelector('[data-faq-content]');
        if (btn && content && !btn.dataset.bound) {
            btn.dataset.bound = '1';
            btn.addEventListener('click', () => {
                content.classList.toggle('hidden');
                const icon = btn.querySelector('[data-faq-icon]');
                if (icon) icon.classList.toggle('rotate-180');
            });
        }
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', initBoomrahChrome);
