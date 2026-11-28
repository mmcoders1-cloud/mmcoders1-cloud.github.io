(() => {
  const root = document.documentElement;
  const stored = localStorage.getItem("nexa-theme");
  if (stored) root.setAttribute("data-theme", stored);

  const themeBtn = document.getElementById("themeToggle");
  themeBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    if (next === "light") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", "dark");
    localStorage.setItem("nexa-theme", next === "light" ? "" : "dark");
  });

  const burger = document.getElementById("burger");
  const mobileNav = document.getElementById("mobileNav");
  const setMenu = (open) => {
    mobileNav?.classList.toggle("open", open);
    document.body.classList.toggle("nav-lock", open);
    burger?.setAttribute("aria-expanded", String(open));
    burger?.setAttribute("aria-label", open ? "بستن منو" : "باز کردن منو");
  };
  burger?.addEventListener("click", () => setMenu(!mobileNav.classList.contains("open")));
  mobileNav?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => setMenu(false));
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 980) setMenu(false);
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -8% 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  const counters = document.querySelectorAll("[data-count]");
  const cio = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || "";
        const duration = 1400;
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => cio.observe(c));

  const form = document.getElementById("contactForm");
  const success = document.getElementById("formSuccess");
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const phoneOk = (v) => /^[0-9+\-\s]{8,}$/.test(v);

  const setErr = (id, msg) => {
    const field = document.getElementById(id);
    const help = document.querySelector(`[data-err="${id}"]`);
    field.classList.toggle("error", Boolean(msg));
    if (help) help.textContent = msg || "";
  };

  form?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const company = document.getElementById("company").value.trim();
    const message = document.getElementById("message").value.trim();
    let ok = true;

    setErr("name", name.length >= 2 ? "" : "نام حداقل دو نویسه باشد.");
    setErr("email", emailOk(email) ? "" : "ایمیل معتبر وارد کنید.");
    setErr("phone", phoneOk(phone) ? "" : "شماره تماس را بررسی کنید.");
    setErr("company", company ? "" : "نام سازمان الزامی است.");
    setErr("message", message.length >= 12 ? "" : "پیام کمی مفصل‌تر بنویسید.");

    if (!name || name.length < 2) ok = false;
    if (!emailOk(email)) ok = false;
    if (!phoneOk(phone)) ok = false;
    if (!company) ok = false;
    if (message.length < 12) ok = false;

    if (!ok) return;
    form.reset();
    success.style.display = "block";
    setTimeout(() => (success.style.display = "none"), 5000);
  });

  document.getElementById("newsForm")?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const input = document.getElementById("newsEmail");
    if (!emailOk(input.value.trim())) {
      input.focus();
      return;
    }
    input.value = "";
    alert("عضویت خبرنامه ثبت شد (نمایشی).");
  });
})();
