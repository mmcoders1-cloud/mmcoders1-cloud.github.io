(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Loader ---------- */
  const loader = document.getElementById("loader");
  const finishLoad = () => {
    setTimeout(() => {
      loader?.classList.add("is-done");
      document.body.classList.remove("is-loading");
      bootHero();
    }, reduce ? 0 : 280);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", finishLoad);
  else finishLoad();

  /* ---------- Header / nav ---------- */
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const progress = document.getElementById("progress");
  const toTop = document.getElementById("toTop");

  toggle?.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  document.querySelectorAll(".nav a").forEach((link) => {
    link.addEventListener("click", () => {
      document.body.classList.remove("nav-open");
      toggle?.setAttribute("aria-expanded", "false");
    });
  });

  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max ? y / max : 0})`;
    header?.classList.toggle("is-scrolled", y > 20);
    if (header) {
      header.style.transform =
        y > lastY && y > 140 ? "translateY(-110%)" : "translateY(0)";
    }
    toTop?.classList.toggle("is-on", y > 520);
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });

  /* ---------- Custom cursor ---------- */
  const cursor = document.getElementById("cursor");
  if (cursor && finePointer && !reduce) {
    let cx = 0,
      cy = 0,
      tx = 0,
      ty = 0;
    window.addEventListener(
      "pointermove",
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
      },
      { passive: true }
    );
    const loop = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursor.style.left = cx + "px";
      cursor.style.top = cy + "px";
      requestAnimationFrame(loop);
    };
    loop();

    document.querySelectorAll("a, button, .filter, .product, .cat-item").forEach((el) => {
      el.addEventListener("pointerenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-hover"));
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduce) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.22}px, ${y * 0.28}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ---------- Reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Product filter ---------- */
  const filters = document.querySelectorAll(".filter");
  const products = document.querySelectorAll(".product");
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      const slug = btn.dataset.filter;
      products.forEach((p) => {
        const show = slug === "all" || p.dataset.cat === slug;
        p.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ---------- Search (local) ---------- */
  document.getElementById("searchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = (e.target.querySelector("input")?.value || "").trim();
    const products = document.querySelectorAll(".product");
    products.forEach((p) => {
      const t = p.querySelector("h3")?.textContent || "";
      p.classList.toggle("is-hidden", q && !t.includes(q));
    });
    document.getElementById("products")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });

  /* ---------- Banner slider ---------- */
  const slider = document.getElementById("bannerSlider");
  if (slider) {
    const slides = [...slider.querySelectorAll(".swiper-slide")];
    const dotsWrap = slider.querySelector(".swiper-pagination");
    let i = 0;
    slides.forEach((s, n) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "اسلاید " + (n + 1));
      b.addEventListener("click", () => show(n));
      dotsWrap?.appendChild(b);
    });
    const dots = [...(dotsWrap?.querySelectorAll("button") || [])];
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("is-on", k === i));
      dots.forEach((d, k) => d.classList.toggle("is-on", k === i));
    }
    show(0);
    if (!reduce && slides.length > 1) setInterval(() => show(i + 1), 3400);
  }

  /* ---------- Hero GSAP (whole phrases, not letter-by-letter) ---------- */
  function bootHero() {
    if (finePointer) {
      document.querySelectorAll(".product").forEach((card) => {
        card.addEventListener("pointermove", (e) => {
          if (card.classList.contains("is-hidden")) return;
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener("pointerleave", () => {
          card.style.transform = "";
        });
      });
    }
  }

  /* ---------- Sparkle canvas ---------- */
  const canvas = document.getElementById("spark");
  if (canvas && !reduce && window.innerWidth > 900) {
    const ctx = canvas.getContext("2d");
    let w,
      h,
      dots = [];
    const resize = () => {
      w = canvas.width = canvas.offsetWidth * devicePixelRatio;
      h = canvas.height = canvas.offsetHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      dots = Array.from({ length: 28 }, () => ({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        r: Math.random() * 2.2 + 0.6,
        a: Math.random() * Math.PI * 2,
        s: Math.random() * 0.6 + 0.2,
        c: Math.random() > 0.5 ? "#F4B400" : "#F72585",
      }));
    };
    resize();
    window.addEventListener("resize", resize);
    const tick = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      dots.forEach((d) => {
        d.a += d.s * 0.02;
        d.y += Math.sin(d.a) * 0.35;
        d.x += Math.cos(d.a * 0.7) * 0.2;
        ctx.globalAlpha = 0.35 + Math.sin(d.a) * 0.25;
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(tick);
    };
    tick();
  }
})();
