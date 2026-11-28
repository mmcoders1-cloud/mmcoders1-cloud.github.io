(() => {
  const header = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const adminToggle = document.getElementById('adminToggle');
  const adminSidebar = document.getElementById('adminSidebar');

  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => mainNav.classList.toggle('open'));
  }

  if (adminToggle && adminSidebar) {
    adminToggle.addEventListener('click', () => adminSidebar.classList.toggle('open'));
  }

  let revealIo = null;
  function initReveal(root) {
    const reveals = (root || document).querySelectorAll('.reveal:not(.visible)');
    if (!reveals.length) return;
    if (!('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('visible'));
      return;
    }
    if (!revealIo) {
      revealIo = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    }
    reveals.forEach((el) => revealIo.observe(el));
  }
  window.SportInitReveal = initReveal;
  initReveal();

  document.querySelectorAll('.bar-fill').forEach((bar) => {
    const w = bar.getAttribute('data-width') || '0';
    requestAnimationFrame(() => {
      bar.style.width = w + '%';
    });
  });

  // subtle parallax on hero orb
  const orb = document.querySelector('.hero-orb');
  if (orb) {
    window.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 12;
      const y = (e.clientY / window.innerHeight - 0.5) * 12;
      orb.style.translate = `${x}px ${y}px`;
    }, { passive: true });
  }
})();
