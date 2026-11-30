(function () {
  const CATS = ["shop", "health", "corporate", "realestate", "platform", "landing"];
  const state = {
    lang: localStorage.getItem("mm-lang") || "fa",
    category: "all",
    query: ""
  };

  const t = (key) => (window.MM_I18N?.[state.lang] || {})[key] || key;
  const catLabel = (id) => t("cat" + id.charAt(0).toUpperCase() + id.slice(1));
  const projects = () => window.MM_PROJECTS || [];

  function applyLang() {
    const html = document.documentElement;
    const page = document.body.dataset.page;
    html.lang = state.lang;
    html.dir = state.lang === "fa" ? "rtl" : "ltr";
    if (page === "contact") {
      document.title = `${t("contactTitle")} — ${t("brand")}`;
    } else if (page === "about") {
      document.title = `${t("aboutTitle")} — ${t("brand")}`;
    } else {
      document.title = t("metaTitle");
    }
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute("content", page === "contact" ? t("contactLead") : t("metaDescription"));
    }
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const value = t(el.dataset.i18n);
      if (el.textContent !== value) el.textContent = value;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const value = t(el.dataset.i18nPlaceholder);
      if (el.getAttribute("placeholder") !== value) el.setAttribute("placeholder", value);
    });
  }

  function renderChrome() {
    const header = document.getElementById("site-header");
    const footer = document.getElementById("site-footer");
    const page = document.body.dataset.page;
    const mark = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m4 17 6-6-6-6"/><path d="M12 19h8"/></svg>`;
    if (header) {
      header.innerHTML = `
        <div class="header-inner">
          <a class="brand" href="index.html">
            <span class="brand-mark">${mark}</span>
            <span class="brand-text"><span class="brand-name">MM CODERS</span><span class="brand-sub">${t("brandSub")}</span></span>
          </a>
          <nav class="nav-links" id="nav-links">
            <a href="index.html#work" class="${page === "home" ? "is-active" : ""}" data-i18n="navWork">${t("navWork")}</a>
            <a href="index.html#process" data-i18n="navProcess">${t("navProcess")}</a>
            <a href="about.html" class="${page === "about" ? "is-active" : ""}" data-i18n="navAbout">${t("navAbout")}</a>
            <a href="contact.html" class="${page === "contact" ? "is-active" : ""}" data-i18n="navContact">${t("navContact")}</a>
          </nav>
          <div class="header-actions">
            <button class="lang-btn" id="lang-btn" type="button">${t("langLabel")}</button>
            <a class="btn btn-gold" href="contact.html" data-i18n="heroCta2">${t("heroCta2")}</a>
            <button class="btn menu-btn" id="menu-btn" type="button" aria-label="menu"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></svg></button>
          </div>
        </div>`;
    }
    if (footer) {
      footer.innerHTML = `
        <div class="wrap">
          <div class="footer-grid">
            <div class="footer-brand">
              <div class="brand">
                <span class="brand-mark">${mark}</span>
                <span class="brand-text"><span class="brand-name">MM CODERS</span><span class="brand-sub">${t("brandSub")}</span></span>
              </div>
              <p data-i18n="footerAbout">${t("footerAbout")}</p>
              <div class="footer-status"><span class="dot"></span><span dir="ltr">${projects().length} DEMOS LIVE • STATIC CORE</span></div>
            </div>
            <div class="footer-col">
              <p class="col-title" data-i18n="footerQuick">${t("footerQuick")}</p>
              <ul>
                <li><a href="index.html#work" data-i18n="navWork">${t("navWork")}</a></li>
                <li><a href="index.html#process" data-i18n="navProcess">${t("navProcess")}</a></li>
                <li><a href="about.html" data-i18n="navAbout">${t("navAbout")}</a></li>
                <li><a href="contact.html" data-i18n="navContact">${t("navContact")}</a></li>
                <li><a href="https://github.com/mmcoders1-cloud" target="_blank" rel="noopener noreferrer">GitHub</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <p class="col-title" data-i18n="contactChannelLabel">${t("contactChannelLabel")}</p>
              <ul>
                <li><a href="${t("ponishaValue")}" target="_blank" rel="noopener noreferrer" data-i18n="footerPonisha">${t("footerPonisha")}</a></li>
                <li><span style="color:var(--muted);font-size:.78rem;line-height:1.7" data-i18n="contactHint">${t("contactHint")}</span></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <div>© ${new Date().getFullYear()} ${t("footerCopy")}</div>
            <span class="mono">DESIGNED WITH PRECISION • DARK FUTURISM</span>
          </div>
        </div>`;
    }
    document.getElementById("lang-btn")?.addEventListener("click", toggleLang);
    document.getElementById("menu-btn")?.addEventListener("click", () => {
      document.getElementById("nav-links")?.classList.toggle("is-open");
    });
  }

  function toggleLang() {
    state.lang = state.lang === "fa" ? "en" : "fa";
    localStorage.setItem("mm-lang", state.lang);
    applyLang();
    renderChrome();
    const page = document.body.dataset.page;
    if (page === "home") renderHome();
    if (page === "project") renderProject();
    if (page === "contact") fillContact();
  }

  function demoHref(project) {
    const raw = project.demo || "";
    if (/\.html?($|[?#])/i.test(raw)) return raw;
    return raw.replace(/\/?$/, "/index.html");
  }

  function initials(project) {
    const name = project.title[state.lang] || project.title.en;
    return name.slice(0, 1);
  }

  function thumbSrcset(src) {
    if (!src || !/^portfolio\/images\/thumbs\/[^/]+\.webp$/.test(src)) return "";
    const sm = src.replace("/thumbs/", "/thumbs/400/");
    const md = src.replace("/thumbs/", "/thumbs/800/");
    return `${sm} 400w, ${md} 800w, ${src} 1600w`;
  }

  function mediaHTML(project, extraClass, index, sizes) {
    if (project.thumb) {
      const eager = typeof index === "number" && index < 3;
      const attrs = eager
        ? 'loading="eager" fetchpriority="high" decoding="async"'
        : 'loading="lazy" decoding="async"';
      const srcset = thumbSrcset(project.thumb);
      const sizeAttr = sizes || "(max-width: 640px) calc(100vw - 34px), (max-width: 1100px) 45vw, 30vw";
      const srcsetAttr = srcset ? ` srcset="${srcset}" sizes="${sizeAttr}"` : "";
      return `<img src="${project.thumb}"${srcsetAttr} alt="${project.title[state.lang]}" ${attrs} />`;
    }
    return `<div class="card-fallback ${extraClass || ""}">${initials(project)}</div>`;
  }

  function cardHTML(project, index) {
    const stack = (project.tags || []).slice(0, 2).join(" • ");
    const liveBadge = project.featured
      ? `<span class="card-live is-gold"><span class="dot"></span>${t("featured")}</span>`
      : `<span class="card-live"><span class="dot"></span>LIVE DEMO</span>`;
    return `
      <article class="card" data-cat="${project.category}">
        <div class="card-media">
          ${mediaHTML(project, "", index)}
          ${liveBadge}
          ${stack ? `<span class="card-stack">${stack}</span>` : ""}
        </div>
        <div class="card-body">
          <div class="card-top">
            <span class="card-cat">${catLabel(project.category)}</span>
            <span class="card-no">PROJECT #${String(project.rank || 0).padStart(2, "0")}</span>
          </div>
          <h3>${project.title[state.lang]}</h3>
          <p>${project.summary[state.lang]}</p>
          <div class="card-tags">${(project.tags || []).map((tag) => `<span class="tag">${tag}</span>`).join("")}</div>
          <div class="card-actions">
            <a class="btn btn-ghost" href="project.html?id=${encodeURIComponent(project.id)}">${t("viewProject")}</a>
            <a class="btn btn-gold" href="${demoHref(project)}" target="_blank" rel="noopener">${t("liveDemoBtn")}</a>
          </div>
        </div>
      </article>`;
  }

  function filtered() {
    const q = state.query.trim().toLowerCase();
    return projects()
      .filter((p) => state.category === "all" || p.category === state.category)
      .filter((p) => {
        if (!q) return true;
        const blob = [
          p.title.fa, p.title.en, p.summary.fa, p.summary.en, p.folder, ...(p.tags || [])
        ].join(" ").toLowerCase();
        return blob.includes(q);
      })
      .sort((a, b) => (a.rank || 999) - (b.rank || 999));
  }

  function heroTitleHTML() {
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const hi = t("heroTitleHi");
    return t("heroTitle").split("\n").map((line) => {
      const safe = esc(line);
      if (hi && line.includes(hi)) return safe.replace(esc(hi), `<span class="grad-text">${esc(hi)}</span>`);
      return safe;
    }).join("<br>");
  }

  function renderHome() {
    const heroTitle = document.getElementById("hero-title");
    const heroLead = document.getElementById("hero-lead");
    const countEl = document.getElementById("stat-projects");
    if (heroTitle) {
      const next = heroTitleHTML();
      if (heroTitle.innerHTML !== next) heroTitle.innerHTML = next;
    }
    if (heroLead) {
      const next = t("heroLead");
      if (heroLead.textContent !== next) heroLead.textContent = next;
    }
    if (countEl) animateCount(countEl, projects().length);

    const bento = document.getElementById("bento-counts");
    if (bento) {
      const counts = projects().reduce((acc, p) => {
        acc[p.category] = (acc[p.category] || 0) + 1;
        return acc;
      }, {});
      bento.innerHTML = CATS
        .map((c) => [c, counts[c] || 0])
        .sort((a, b) => b[1] - a[1]).slice(0, 4)
        .map(([c, n]) => `<div><span class="s1">${catLabel(c)}</span><span class="s2">${n}</span></div>`)
        .join("");
    }

    const cta = document.getElementById("cta-ponisha");
    if (cta) cta.href = t("ponishaValue");

    const filters = document.getElementById("filters");
    if (filters) {
      const counts = projects().reduce((acc, p) => {
        acc[p.category] = (acc[p.category] || 0) + 1;
        return acc;
      }, { all: projects().length });
      const chips = ["all", ...CATS].map((id) => {
        const label = id === "all" ? t("filterAll") : catLabel(id);
        const active = state.category === id ? " is-active" : "";
        return `<button class="chip${active}" type="button" data-cat="${id}">${label}<small>${counts[id] || 0}</small></button>`;
      });
      filters.innerHTML = chips.join("");
      filters.querySelectorAll("[data-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.category = btn.dataset.cat;
          renderHome();
        });
      });
    }

    const search = document.getElementById("search");
    if (search) {
      search.placeholder = t("searchPlaceholder");
      search.value = state.query;
      search.oninput = (e) => {
        state.query = e.target.value;
        renderGrid();
      };
      if (!search.dataset.shortcut) {
        search.dataset.shortcut = "1";
        document.addEventListener("keydown", (e) => {
          if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) {
            e.preventDefault();
            search.focus();
          } else if (e.key === "Escape" && document.activeElement === search) {
            state.query = "";
            search.value = "";
            renderGrid();
            search.blur();
          }
        });
      }
    }
    renderGrid();
  }

  function renderGrid() {
    const grid = document.getElementById("grid");
    if (!grid) return;
    const list = filtered();
    grid.innerHTML = list.length
      ? list.map((project, index) => cardHTML(project, index)).join("")
      : `<div class="empty">${t("empty")}</div>`;
    requestAnimationFrame(() => {
      observeCards();
      requestAnimationFrame(observeCards);
    });
  }

  function revealNow(nodes, cls = "in") {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    nodes.forEach((el) => {
      if (reduce || el.classList.contains(cls)) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 160 && rect.bottom > -160) el.classList.add(cls);
    });
  }

  function observeReveal(nodes, options = {}) {
    const cls = options.className || "in";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!nodes.length) return;
    if (reduce) {
      nodes.forEach((el) => el.classList.add(cls));
      return;
    }
    revealNow(nodes, cls);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add(cls);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "160px 0px 160px 0px" });
    nodes.forEach((el, i) => {
      if (options.stagger) {
        el.style.animationDelay = `${Math.min(i, options.staggerMax ?? 6) * (options.staggerStep ?? 0.035)}s`;
      }
      if (!el.classList.contains(cls)) io.observe(el);
    });
  }

  function observeCards() {
    observeReveal(Array.from(document.querySelectorAll(".card:not(.in)")), {
      stagger: true,
      staggerMax: 6,
      staggerStep: 0.035
    });
  }

  function animateCount(el, target) {
    const from = Number(el.dataset.n || 0);
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 700);
      const val = Math.round(from + (target - from) * p);
      el.textContent = String(val);
      if (p < 1) requestAnimationFrame(tick);
      else el.dataset.n = String(target);
    };
    requestAnimationFrame(tick);
  }

  function renderProject() {
    const id = new URLSearchParams(location.search).get("id");
    const project = projects().find((p) => p.id === id);
    const root = document.getElementById("project-root");
    if (!root) return;
    if (!project) {
      root.innerHTML = `<div class="wrap page-hero"><p>${t("notFound")}</p><a class="btn btn-gold" href="index.html#work">${t("backWork")}</a></div>`;
      return;
    }
    document.title = `${project.title[state.lang]} — ${t("brand")}`;
    const gallery = (project.gallery || []).map((src) => {
      const sm = src.includes("/gallery/") ? src.replace("/gallery/", "/gallery/480/") : "";
      const srcset = sm ? ` srcset="${sm} 480w, ${src} 1600w" sizes="(max-width: 640px) 45vw, 220px"` : "";
      const dims = (window.MM_GALLERY_DIMS || {})[src.split("/").pop()];
      const size = dims ? ` width="${dims[0]}" height="${dims[1]}"` : "";
      return `<div class="gallery-item"><img src="${src}"${srcset}${size} alt="${project.title[state.lang]}" loading="lazy" decoding="async" /></div>`;
    }).join("");
    root.innerHTML = `
      <section class="wrap page-hero">
        <a class="kicker" href="index.html#work">${t("backWork")}</a>
        <h1>${project.title[state.lang]}</h1>
        <p class="lead">${project.summary[state.lang]}</p>
        <div class="hero-actions">
          <a class="btn btn-gold" href="${demoHref(project)}">${t("liveDemo")}</a>
        </div>
      </section>
      <section class="wrap project-layout">
        <div class="project-cover" data-cat="${project.category}">
          ${mediaHTML(project, "", 0, "(max-width: 900px) calc(100vw - 34px), 46vw")}
        </div>
        <div>
          <h2 class="subhead">${t("overview")}</h2>
          <p class="prose">${(project.body && project.body[state.lang]) || project.summary[state.lang]}</p>
          <div class="meta-row">
            <span class="tag">${t("category")}: ${catLabel(project.category)}</span>
            <span class="tag">${t("stack")}</span>
            ${(project.tags || []).map((tag) => `<span class="tag">${tag}</span>`).join("")}
          </div>
          <div class="gallery">${gallery}</div>
        </div>
      </section>`;
  }

  function fillContact() {
    const btn = document.getElementById("contact-ponisha-btn");
    if (btn) btn.href = t("ponishaValue");
  }

  function bindMotion() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onScroll = () => {
      document.body.classList.toggle("is-scrolled", window.scrollY > 12);
      const toTop = document.getElementById("to-top");
      if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 600);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!document.getElementById("to-top")) {
      const btn = document.createElement("button");
      btn.id = "to-top";
      btn.type = "button";
      btn.setAttribute("aria-label", t("toTop"));
      btn.innerHTML = "↑";
      btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));
      document.body.appendChild(btn);
    }
    const mosaic = document.querySelector(".hero-mosaic");
    const hero = document.querySelector(".hero");
    if (mosaic && hero && !reduce) {
      hero.addEventListener("mousemove", (e) => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        mosaic.style.transform = `translate3d(${x * -18}px, ${y * -14}px, 0)`;
      });
      hero.addEventListener("mouseleave", () => {
        mosaic.style.transform = "";
      });
    }
    const fade = document.querySelectorAll(".fade-up:not(.in)");
    if (fade.length) {
      observeReveal(Array.from(fade), { stagger: true, staggerMax: 4, staggerStep: 0.05 });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyLang();
    renderChrome();
    const page = document.body.dataset.page;
    if (page === "home") renderHome();
    if (page === "project") renderProject();
    if (page === "contact") fillContact();
    bindMotion();
  });
})();
