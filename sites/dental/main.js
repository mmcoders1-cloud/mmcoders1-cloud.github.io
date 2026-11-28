/**
 * main.js — انیمیشن‌های غنی (لوکال: GSAP + ScrollTrigger + AOS)
 */
(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isNarrow = window.innerWidth < 768;

  /* ---------- Loader ---------- */
  const loader = document.getElementById("page-loader");
  window.addEventListener("load", function () {
    window.setTimeout(function () {
      if (loader) loader.classList.add("is-done");
      document.body.classList.add("is-ready");
      initMotion();
    }, prefersReducedMotion ? 0 : 420);
  });

  /* ---------- Nav ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".header-progress span");
  const backTop = document.querySelector(".back-top");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
      document.body.style.overflow = open ? "" : "hidden";
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
        document.body.style.overflow = "";
      });
    });
  }

  function onScrollUI() {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 12);
    if (backTop) backTop.classList.toggle("is-visible", y > 600);

    if (progressBar) {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? (y / max) * 100 : 0;
      progressBar.style.width = pct + "%";
    }
  }
  onScrollUI();
  window.addEventListener("scroll", onScrollUI, { passive: true });

  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Cursor glow (desktop) ---------- */
  const glow = document.querySelector(".cursor-glow");
  if (glow && !isNarrow && !prefersReducedMotion) {
    window.addEventListener(
      "pointermove",
      function (e) {
        glow.style.left = e.clientX + "px";
        glow.style.top = e.clientY + "px";
      },
      { passive: true }
    );
  }

  /* ---------- Form demo ---------- */
  const form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      if (!btn) return;
      const original = btn.textContent;
      btn.textContent = "درخواست ثبت شد ✓";
      btn.disabled = true;
      window.setTimeout(function () {
        btn.textContent = original;
        btn.disabled = false;
        form.reset();
      }, 2200);
    });
  }

  let motionStarted = false;

  function initMotion() {
    if (motionStarted) return;
    motionStarted = true;
    initAos();
    initGsap();
    initCounters();
  }

  function initAos() {
    if (typeof AOS === "undefined" || prefersReducedMotion) return;
    AOS.init({
      duration: isNarrow ? 500 : 800,
      easing: "ease-out-cubic",
      offset: isNarrow ? 40 : 90,
      once: true,
      mirror: false,
      delay: 0,
    });
  }

  function initGsap() {
    if (typeof gsap === "undefined") return;

    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    const heroTargets = document.querySelectorAll("[data-hero]");
    if (heroTargets.length) {
      if (prefersReducedMotion) {
        gsap.set(heroTargets, { clearProps: "all", opacity: 1, y: 0 });
      } else {
        gsap.set(heroTargets, { opacity: 0, y: 40 });
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .to('[data-hero="brand"]', { opacity: 1, y: 0, duration: 0.9 }, 0.05)
          .to('[data-hero="title"]', { opacity: 1, y: 0, duration: 1 }, 0.18)
          .to('[data-hero="lead"]', { opacity: 1, y: 0, duration: 0.8 }, 0.32)
          .to('[data-hero="actions"]', { opacity: 1, y: 0, duration: 0.75 }, 0.45)
          .to('[data-hero="chips"]', { opacity: 1, y: 0, duration: 0.7 }, 0.55)
          .to('[data-hero="scroll"]', { opacity: 1, y: 0, duration: 0.6 }, 0.7);
      }
    }

    if (prefersReducedMotion || typeof ScrollTrigger === "undefined") return;

    /* Parallax hero image */
    const heroImg = document.querySelector(".hero-img");
    if (heroImg) {
      gsap.to(heroImg, {
        scale: 1,
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }

    /* Doctor cards image reveal */
    gsap.utils.toArray(".doctor-media img").forEach(function (img) {
      gsap.from(img, {
        scale: 1.15,
        duration: 1.15,
        ease: "power2.out",
        scrollTrigger: {
          trigger: img,
          start: "top 90%",
        },
      });
    });

    /* CTA band parallax */
    const ctaImg = document.querySelector(".cta-bg img");
    if (ctaImg) {
      gsap.fromTo(
        ctaImg,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: ".cta-band",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }
  }

  function initCounters() {
    const counters = document.querySelectorAll(".counter");
    if (!counters.length) return;

    const animate = function (el) {
      const target = parseInt(el.getAttribute("data-target"), 10) || 0;
      if (prefersReducedMotion || typeof gsap === "undefined") {
        el.textContent = String(target);
        return;
      }
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: target > 1000 ? 2.2 : 1.6,
        ease: "power2.out",
        onUpdate: function () {
          el.textContent = Math.floor(obj.val).toLocaleString("fa-IR");
        },
        onComplete: function () {
          el.textContent = target.toLocaleString("fa-IR");
        },
      });
    };

    if (typeof ScrollTrigger !== "undefined" && !prefersReducedMotion) {
      counters.forEach(function (el) {
        ScrollTrigger.create({
          trigger: el,
          start: "top 90%",
          once: true,
          onEnter: function () {
            animate(el);
          },
        });
      });
    } else {
      counters.forEach(animate);
    }
  }

  /* If already loaded (bfcache / fast cache) */
  if (document.readyState === "complete") {
    window.dispatchEvent(new Event("load"));
  }
})();
