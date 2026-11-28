const nav = document.getElementById("nav");
const menuBtn = document.getElementById("menuBtn");
const mobileMenu = document.getElementById("mobileMenu");
const cursor = document.getElementById("cursor");

document.documentElement.classList.add("js-ready");

window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 12);
});

menuBtn.addEventListener("click", () => mobileMenu.classList.toggle("open"));
mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => mobileMenu.classList.remove("open"));
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 6) * 70}ms`;
  observer.observe(el);
});

const countOnce = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const end = Number(el.dataset.count);
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / 1400, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3))).toLocaleString("fa-IR");
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countOnce.unobserve(el);
    });
  },
  { threshold: 0.5 }
);
document.querySelectorAll("[data-count]").forEach((el) => countOnce.observe(el));

if (window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener("mousemove", (e) => {
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
  });
  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("grow"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("grow"));
  });
}

document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("formOk").hidden = false;
  e.target.reset();
});

function loadLeaflet() {
  return new Promise((resolve) => {
    if (window.L) {
      resolve();
      return;
    }
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "vendor/leaflet/leaflet.css";
    document.head.appendChild(css);
    const script = document.createElement("script");
    script.src = "vendor/leaflet/leaflet.js";
    script.onload = resolve;
    document.body.appendChild(script);
  });
}

function pageScrollOverMap(mapInstance) {
  mapInstance.scrollWheelZoom.disable();
  mapInstance.dragging.disable();
  mapInstance.touchZoom.disable();
  mapInstance.doubleClickZoom.disable();
  mapInstance.boxZoom.disable();
  mapInstance.keyboard.disable();
}

function initMaps() {
  L.Icon.Default.imagePath = "vendor/leaflet/images/";
  const mapOptions = {
    scrollWheelZoom: false,
    dragging: false,
    tap: false,
  };
  const agencies = [
    { name: "تهران — دفتر مرکزی", lat: 35.604, lng: 51.31 },
    { name: "اصفهان", lat: 32.6546, lng: 51.668 },
    { name: "تبریز", lat: 38.0962, lng: 46.2738 },
    { name: "شیراز", lat: 29.5918, lng: 52.5836 },
    { name: "مشهد", lat: 36.2605, lng: 59.6168 },
    { name: "اهواز", lat: 31.3183, lng: 48.6706 },
  ];
  const map = L.map("map", { center: [32.6, 53.4], zoom: 5, ...mapOptions });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap",
    maxZoom: 18,
  }).addTo(map);
  const markers = agencies.map((a) =>
    L.marker([a.lat, a.lng]).addTo(map).bindPopup(a.name)
  );
  document.querySelectorAll(".agency-card").forEach((card, i) => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".agency-card").forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      map.flyTo([Number(card.dataset.lat), Number(card.dataset.lng)], 11, { duration: 1.1 });
      markers[i].openPopup();
    });
  });
  pageScrollOverMap(map);

  const officeMap = L.map("officeMap", { center: [35.604, 51.31], zoom: 13, ...mapOptions });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap",
    maxZoom: 18,
  }).addTo(officeMap);
  L.marker([35.604, 51.31]).addTo(officeMap).bindPopup("آریا یدک — انبار مرکزی چهاردانگه");
  pageScrollOverMap(officeMap);

  requestAnimationFrame(() => {
    map.invalidateSize();
    officeMap.invalidateSize();
  });
}

const mapBoot = new IntersectionObserver(
  (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    mapBoot.disconnect();
    loadLeaflet().then(initMaps);
  },
  { rootMargin: "400px" }
);
mapBoot.observe(document.getElementById("agencies"));
mapBoot.observe(document.getElementById("contact"));
