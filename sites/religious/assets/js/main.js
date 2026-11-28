/* ============================================================
   گنجینه نور — main.js | همه تعاملات سایت (Vanilla JS)
   ============================================================ */
"use strict";

const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- Persian digits helper ---------- */
const toFa = (num) => Number(num).toLocaleString("fa-IR");

/* ---------- Preloader ---------- */
window.addEventListener("load", () => {
  const pl = $("#preloader");
  if (pl) {
    setTimeout(() => { pl.classList.add("hide"); setTimeout(() => pl.remove(), 600); }, 350);
  }
});

/* ---------- Sticky header + back-to-top ---------- */
const header = $("#siteHeader");
const backTop = $("#backTop");
function onScroll() {
  const y = window.scrollY;
  if (header) header.classList.toggle("scrolled", y > 30);
  if (backTop) backTop.classList.toggle("show", y > 420);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
if (backTop) backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- Mobile drawer ---------- */
const drawer = $("#mobileDrawer");
const drawerOverlay = $("#drawerOverlay");
const hamburger = $("#hamburger");
function toggleDrawer(open) {
  if (!drawer) return;
  drawer.classList.toggle("open", open);
  drawerOverlay && drawerOverlay.classList.toggle("show", open);
  hamburger && hamburger.classList.toggle("active", open);
  document.body.style.overflow = open ? "hidden" : "";
}
if (hamburger) {
  hamburger.addEventListener("click", () => toggleDrawer(!drawer.classList.contains("open")));
  drawerOverlay && drawerOverlay.addEventListener("click", () => toggleDrawer(false));
  $$("#mobileDrawer a").forEach(a => a.addEventListener("click", () => toggleDrawer(false)));
  const closeDrawer = $("#closeDrawer");
  if (closeDrawer) closeDrawer.addEventListener("click", () => toggleDrawer(false));
}

/* ---------- Search overlay ---------- */
const searchOverlay = $("#searchOverlay");
const openSearch = $("#openSearch");
const openSearchM = $("#openSearchM");
function setSearch(open) {
  if (!searchOverlay) return;
  searchOverlay.classList.toggle("show", open);
  document.body.style.overflow = open ? "hidden" : "";
  if (open) setTimeout(() => $("#globalSearchInput") && $("#globalSearchInput").focus(), 250);
}
if (openSearch) openSearch.addEventListener("click", () => setSearch(true));
if (openSearchM) openSearchM.addEventListener("click", () => setSearch(true));
const closeSearch = $("#closeSearch");
if (closeSearch) closeSearch.addEventListener("click", () => setSearch(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { setSearch(false); toggleDrawer(false); }
});
const globalSearchForm = $("#globalSearchForm");
if (globalSearchForm) {
  globalSearchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    showToast("این نسخه نمایشی است؛ جستجوی کامل پس از راه‌اندازی فعال می‌شود");
    setSearch(false);
  });
}

/* ---------- Dark / Light theme ---------- */
const themeBtns = $$(".theme-toggle");
function applyTheme(t) {
  document.body.classList.toggle("dark", t === "dark");
  themeBtns.forEach(b => {
    const ic = b.querySelector("i");
    if (ic) ic.className = t === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
  });
  localStorage.setItem("gn-theme", t);
}
applyTheme(localStorage.getItem("gn-theme") || "light");
themeBtns.forEach(b => b.addEventListener("click", () => {
  applyTheme(document.body.classList.contains("dark") ? "light" : "dark");
}));

/* ---------- AOS ---------- */
if (window.AOS) AOS.init({ once: true, duration: 700, offset: 70, easing: "ease-out-cubic" });

/* ---------- Hero slider ---------- */
if (window.Swiper && $("#heroSwiper")) {
  new Swiper("#heroSwiper", {
    loop: true,
    effect: "fade",
    fadeEffect: { crossFade: true },
    speed: 950,
    autoplay: { delay: 6200, disableOnInteraction: false },
    pagination: { el: "#heroSwiper .swiper-pagination", clickable: true },
    navigation: { nextEl: ".hero-nav-next", prevEl: ".hero-nav-prev" },
  });
}

/* ---------- Counters ---------- */
const counters = $$("[data-count]");
if (counters.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      io.unobserve(el);
      const target = parseInt(el.dataset.count, 10);
      const dur = 1700, t0 = performance.now();
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.innerHTML = toFa(Math.round(target * eased)) + (el.dataset.suffix ? ` <small>${el.dataset.suffix}</small>` : "");
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: .4 });
  counters.forEach(c => io.observe(c));
}

/* ---------- Prayer times widget ---------- */
const PRAYER_DATA = {
  "تهران":  { "اذان صبح": "۰۵:۲۲", "طلوع آفتاب": "۰۶:۵۲", "اذان ظهر": "۱۲:۱۸", "غروب آفتاب": "۱۷:۴۸", "اذان مغرب": "۱۸:۰۶", "نیمه‌شب شرعی": "۲۳:۴۰" },
  "قم":     { "اذان صبح": "۰۵:۲۴", "طلوع آفتاب": "۰۶:۵۴", "اذان ظهر": "۱۲:۱۶", "غروب آفتاب": "۱۷:۴۶", "اذان مغرب": "۱۸:۰۴", "نیمه‌شب شرعی": "۲۳:۳۸" },
  "مشهد":   { "اذان صبح": "۰۵:۰۸", "طلوع آفتاب": "۰۶:۳۸", "اذان ظهر": "۱۲:۰۲", "غروب آفتاب": "۱۷:۳۴", "اذان مغرب": "۱۷:۵۲", "نیمه‌شب شرعی": "۲۳:۲۴" },
  "اصفهان": { "اذان صبح": "۰۵:۲۰", "طلوع آفتاب": "۰۶:۵۰", "اذان ظهر": "۱۲:۱۶", "غروب آفتاب": "۱۷:۴۸", "اذان مغرب": "۱۸:۰۶", "نیمه‌شب شرعی": "۲۳:۴۲" },
};
const fa2en = (s) => s.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
const prayerBox = $("#prayerTimes");
if (prayerBox) {
  const renderPrayer = (city) => {
    const data = PRAYER_DATA[city];
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    let activeKey = null;
    for (const [k, v] of Object.entries(data)) {
      const [h, m] = fa2en(v).split(":").map(Number);
      if (h * 60 + m > nowMin) { activeKey = k; break; }
    }
    if (!activeKey) activeKey = "اذان صبح";
    prayerBox.innerHTML = Object.entries(data).map(([k, v]) => `
      <div class="pt-box ${k === activeKey ? "active" : ""}">
        <div class="pt-name">${k}</div>
        <div class="pt-time">${v}</div>
      </div>`).join("");
    $("#prayerCityName") && ($("#prayerCityName").textContent = city);
  };
  renderPrayer("تهران");
  $$(".city-tabs button").forEach(btn => btn.addEventListener("click", () => {
    $$(".city-tabs button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderPrayer(btn.dataset.city);
  }));
  setInterval(() => {
    const active = $(".city-tabs button.active");
    if (active) renderPrayer(active.dataset.city);
  }, 60000);
}

/* ---------- GLightbox ---------- */
if (window.GLightbox) {
  window.lightbox = GLightbox({
    selector: ".glightbox",
    touchNavigation: true,
    loop: true,
  });
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg) {
  let t = $("#toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.innerHTML = `<i class="fa-solid fa-circle-check"></i>${msg}`;
  requestAnimationFrame(() => t.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2800);
}
window.showToast = showToast;

/* ---------- Gallery: filter + load more ---------- */
const galleryGrid = $("#galleryGrid");
if (galleryGrid) {
  const items = $$(".g-item", galleryGrid);
  const note = $("#galleryCount");
  const moreWrap = $("#loadMoreWrap");
  const STEP = 9;
  let visible = STEP, current = "all";

  const applyGallery = () => {
    const matched = items.filter(it => current === "all" || it.dataset.cat === current);
    items.forEach(it => it.classList.add("hidden-item"));
    matched.slice(0, visible).forEach(it => it.classList.remove("hidden-item"));
    if (note) note.innerHTML = `نمایش <b>${toFa(Math.min(visible, matched.length))}</b> از <b>${toFa(matched.length)}</b> تصویر`;
    if (moreWrap) moreWrap.style.display = visible < matched.length ? "" : "none";
    if (window.AOS) AOS.refreshHard();
  };
  applyGallery();

  $$("#galleryFilters button").forEach(btn => btn.addEventListener("click", () => {
    $$("#galleryFilters button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    current = btn.dataset.filter;
    visible = STEP;
    applyGallery();
  }));

  const loadMore = $("#galleryLoadMore");
  if (loadMore) loadMore.addEventListener("click", () => { visible += 6; applyGallery(); });
}

/* ---------- Videos page: category filter ---------- */
const videosGrid = $("#videosGrid");
if (videosGrid) {
  const cards = $$(".video-card", videosGrid);
  $$("#videosFilters button").forEach(btn => btn.addEventListener("click", () => {
    $$("#videosFilters button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    cards.forEach(c => {
      c.style.display = (f === "all" || c.dataset.cat === f) ? "" : "none";
    });
  }));
}

/* ---------- Hadith page: search + source filter + copy ---------- */
const hadithGrid = $("#hadithGrid");
if (hadithGrid) {
  const cards = $$(".hadith-card", hadithGrid);
  const noRes = $("#hadithNoResult");
  let source = "all";
  const norm = (s) => (s || "").replace(/[\u064B-\u0652\u0670\u0640]/g, "").trim().toLowerCase();
  const applyHadith = () => {
    const q = norm($("#hadithSearchInput")?.value);
    let shown = 0;
    cards.forEach(c => {
      const okSrc = source === "all" || c.dataset.source === source;
      const okQ = !q || norm(c.textContent).includes(q);
      const show = okSrc && okQ;
      c.classList.toggle("hidden-item", !show);
      if (show) shown++;
    });
    if (noRes) noRes.style.display = shown ? "none" : "block";
  };
  $$("#hadithFilters button").forEach(btn => btn.addEventListener("click", () => {
    $$("#hadithFilters button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    source = btn.dataset.source;
    applyHadith();
  }));
  const inp = $("#hadithSearchInput");
  if (inp) inp.addEventListener("input", applyHadith);
  const form = $("#hadithSearchForm");
  if (form) form.addEventListener("submit", e => { e.preventDefault(); applyHadith(); });

  $$(".hc-copy", hadithGrid).forEach(btn => btn.addEventListener("click", () => {
    const card = btn.closest(".hadith-card");
    const ar = $(".hc-ar", card)?.textContent.trim() || "";
    const fa = $(".hc-fa", card)?.textContent.trim() || "";
    const src = $(".chip", card)?.textContent.trim() || "";
    const text = `${ar}\n${fa}\n(${src})`;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
      .then(() => showToast("حدیث در کلیپ‌بورد کپی شد"))
      .catch(() => showToast("کپی انجام نشد؛ لطفاً دستی کپی کنید"));
  }));
}

/* ---------- Contact form (demo) ---------- */
const contactForm = $("#contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    $$("[required]", contactForm).forEach(f => {
      f.classList.toggle("err", !f.value.trim());
      if (!f.value.trim()) ok = false;
    });
    if (!ok) { showToast("لطفاً فیلدهای الزامی را کامل کنید"); return; }
    const alert = $("#contactAlert");
    if (alert) alert.classList.add("show");
    contactForm.reset();
    showToast("پیام شما با موفقیت ثبت شد (نسخه نمایشی)");
    setTimeout(() => alert && alert.classList.remove("show"), 6000);
  });
}

/* ---------- Newsletter (demo) ---------- */
const nlForm = $("#newsletterForm");
if (nlForm) {
  nlForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("input", nlForm);
    if (!input.value.trim() || !input.value.includes("@")) {
      showToast("لطفاً یک ایمیل معتبر وارد کنید"); input.focus(); return;
    }
    const note = $("#nlNote");
    if (note) note.classList.add("show");
    nlForm.reset();
    showToast("عضویت شما در خبرنامه ثبت شد (نسخه نمایشی)");
  });
}
