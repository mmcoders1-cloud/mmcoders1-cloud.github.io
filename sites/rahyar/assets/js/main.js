(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("page-enter");

  const header = document.getElementById("site-header");
  const toggle = document.getElementById("nav-toggle");
  const mobile = document.getElementById("nav-mobile");
  const hero = document.querySelector(".hero");
  const progress = document.getElementById("scroll-progress");
  const heroMedia = document.querySelector(".hero-media");

  const onScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", y > 24);
      if (hero) {
        const pastHero = y > hero.offsetHeight - 80;
        header.classList.toggle("is-light", !pastHero);
      }
    }

    if (progress) {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const p = max > 0 ? y / max : 0;
      progress.style.transform = `scaleX(${p})`;
    }

    if (heroMedia && hero && !reduced) {
      const h = hero.offsetHeight;
      if (y < h) {
        heroMedia.style.transform = `translate3d(0, ${y * 0.28}px, 0)`;
      }
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toggle && mobile) {
    toggle.addEventListener("click", () => {
      const open = toggle.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      mobile.hidden = !open;
    });
  }

  /* Hero text split */
  const brand = document.querySelector(".hero-brand");
  if (brand && !reduced && !brand.dataset.split) {
    brand.dataset.split = "1";
    const text = brand.textContent || "";
    brand.textContent = "";
    [...text].forEach((ch, i) => {
      const span = document.createElement("span");
      span.className = "char";
      span.textContent = ch === " " ? "\u00A0" : ch;
      span.style.animationDelay = `${0.12 + i * 0.06}s`;
      brand.appendChild(span);
    });
  }

  const headline = document.querySelector(".hero-headline");
  if (headline && !reduced && !headline.dataset.split) {
    headline.dataset.split = "1";
    const words = (headline.textContent || "").trim().split(/\s+/);
    headline.textContent = "";
    words.forEach((w, i) => {
      const span = document.createElement("span");
      span.className = "word";
      span.textContent = w;
      span.style.animationDelay = `${0.45 + i * 0.07}s`;
      headline.appendChild(span);
      headline.appendChild(document.createTextNode(" "));
    });
  }

  /* Reveal observer */
  const revealEls = document.querySelectorAll(
    "[data-reveal], [data-reveal-stagger], .journey, .check-list, .crm-activity, .split-visual"
  );

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible", "revealed");
          if (entry.target.classList.contains("split-visual")) {
            entry.target.classList.add("revealed");
          }
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible", "revealed"));
  }

  /* Counters */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.getAttribute("data-count") || 0);
          const suffix = el.getAttribute("data-suffix") || "";
          const prefix = el.getAttribute("data-prefix") || "";
          const duration = 1400;
          const start = performance.now();

          const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const val = Math.round(target * eased);
            el.textContent = `${prefix}${val.toLocaleString("fa-IR")}${suffix}`;
            if (t < 1) requestAnimationFrame(tick);
          };

          if (reduced) {
            el.textContent = `${prefix}${target.toLocaleString("fa-IR")}${suffix}`;
          } else {
            requestAnimationFrame(tick);
          }
          cio.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => cio.observe(el));
  }

  /* Funnel bar */
  const funnel = document.querySelector(".funnel-bar");
  if (funnel && "IntersectionObserver" in window) {
    const fio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            funnel.classList.add("is-animated");
            fio.unobserve(funnel);
          }
        });
      },
      { threshold: 0.5 }
    );
    fio.observe(funnel);
  }

  /* Button ripples */
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (reduced) return;
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  /* Forms */
  document.querySelectorAll("[data-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const success = form.parentElement?.querySelector(".form-success");
      if (success) {
        success.classList.add("is-shown");
        success.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      form.reset();
    });
  });

  /* Jobs filter with animation */
  const searchInput = document.getElementById("job-search");
  const stateFilter = document.getElementById("filter-state");
  const skillFilter = document.getElementById("filter-skill");
  const jobRows = document.querySelectorAll(".job-row");
  const jobsCount = document.getElementById("jobs-count");

  const filterJobs = () => {
    if (!jobRows.length) return;
    const q = (searchInput?.value || "").trim().toLowerCase();
    const state = stateFilter?.value || "";
    const skill = skillFilter?.value || "";
    let visible = 0;

    jobRows.forEach((row, i) => {
      const text = row.textContent?.toLowerCase() || "";
      const rowState = row.getAttribute("data-state") || "";
      const rowSkill = row.getAttribute("data-skill") || "";
      const matchQ = !q || text.includes(q);
      const matchState = !state || rowState === state;
      const matchSkill = !skill || rowSkill === skill;
      const show = matchQ && matchState && matchSkill;

      if (show) {
        row.classList.remove("is-hidden");
        row.classList.remove("is-enter");
        void row.offsetWidth;
        row.classList.add("is-enter");
        row.style.transitionDelay = `${i * 0.03}s`;
        visible += 1;
      } else {
        row.classList.add("is-hidden");
        row.classList.remove("is-enter");
      }
    });

    if (jobsCount) {
      jobsCount.textContent = `${visible.toLocaleString("fa-IR")} موقعیت شغلی`;
    }
  };

  [searchInput, stateFilter, skillFilter].forEach((el) => {
    el?.addEventListener("input", filterJobs);
    el?.addEventListener("change", filterJobs);
  });

  /* CRM nav tabs (visual + panels) */
  const activateCrmTab = (tab) => {
    if (!tab) return;
    document.querySelectorAll("[data-crm-tab]").forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("data-crm-tab") === tab);
    });
    document.querySelectorAll("[data-crm-panel]").forEach((panel) => {
      const match = panel.getAttribute("data-crm-panel") === tab;
      panel.hidden = !match;
      panel.classList.toggle("is-active", match);
    });
    const funnel = document.querySelector(".funnel-bar");
    if (tab === "pipeline" && funnel) {
      funnel.classList.remove("is-animated");
      void funnel.offsetWidth;
      funnel.classList.add("is-animated");
    }
  };

  document.querySelectorAll("[data-crm-tab]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const tab = link.getAttribute("data-crm-tab");
      if (!tab) return;
      e.preventDefault();
      activateCrmTab(tab);
      const target = document.getElementById(`panel-${tab}`);
      if (target) {
        history.replaceState(null, "", `#panel-${tab}`);
      }
    });
  });

  if (location.hash.startsWith("#panel-")) {
    const tab = location.hash.replace("#panel-", "");
    activateCrmTab(tab);
  }
})();
