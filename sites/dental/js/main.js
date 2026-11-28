/**
 * UI اصلی آسمان دنتال — رندر سکشن‌ها + جریان رزرو
 */
(function () {
  const { clinic, services, beforeAfter, articles, offers, timeSlots, seedBooked } = window.AsemanData;
  const Booking = window.AsemanBooking;

  const state = {
    step: 0,
    day: null,
    slot: null,
    name: "",
    phone: "",
    note: "",
    service: "معاینه اولیه",
    days: [],
  };

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $all(sel, root) {
    return [...(root || document).querySelectorAll(sel)];
  }

  function showToast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  function openOverlay(id) {
    $("#" + id).classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeOverlay(id) {
    $("#" + id).classList.remove("open");
    if (!$all(".overlay.open").length) document.body.style.overflow = "";
  }

  /* ---------- Render content blocks ---------- */
  function renderServices() {
    $("#servicesGrid").innerHTML = services
      .map(
        (s) => `
      <article class="service-card reveal">
        <img src="${s.image}" alt="${s.title}" loading="lazy" />
        <div class="service-body">
          <h3>${s.title}</h3>
          <p>${s.desc}</p>
        </div>
      </article>`
      )
      .join("");
  }

  function renderBeforeAfter() {
    $("#baGrid").innerHTML = beforeAfter
      .map(
        (item, i) => `
      <button type="button" class="ba-card reveal" data-ba="${i}" aria-label="مشاهده ${item.title}">
        <div class="ba-pair">
          <div class="ba-side ba-before">
            <img src="${item.before}" alt="قبل — ${item.title}" loading="lazy" />
            <span class="tag">قبل</span>
          </div>
          <div class="ba-side ba-after">
            <img src="${item.after}" alt="بعد — ${item.title}" loading="lazy" />
            <span class="tag">بعد</span>
          </div>
        </div>
        <div class="ba-meta">
          <h3>${item.title}</h3>
          <p>${item.note}</p>
        </div>
      </button>`
      )
      .join("");
  }

  function renderArticles() {
    $("#articlesGrid").innerHTML = articles
      .map(
        (a, i) => `
      <button type="button" class="article-card reveal" data-article="${i}">
        <img src="${a.image}" alt="${a.title}" loading="lazy" />
        <div class="body">
          <span class="article-tag">${a.tag}</span>
          <h3>${a.title}</h3>
          <p>${a.excerpt}</p>
          <div class="article-meta">${a.date} · مطالعه مقاله</div>
        </div>
      </button>`
      )
      .join("");
  }

  function renderOffers() {
    $("#offersGrid").innerHTML = offers
      .map(
        (o) => `
      <article class="offer-card reveal">
        <img src="${o.image}" alt="${o.title}" loading="lazy" />
        <div class="body">
          <span class="offer-badge">${o.badge}</span>
          <h3>${o.title}</h3>
          <p>${o.desc}</p>
          <div class="offer-expiry">انقضا: ${o.expiry}</div>
        </div>
      </article>`
      )
      .join("");
  }

  function dayMeta(key) {
    return state.days.find((d) => d.key === key);
  }

  function renderMyBookings() {
    const box = $("#myBookingsList");
    const list = Booking.getUserBookings();
    if (!list.length) {
      box.innerHTML = `<p class="my-bookings-empty">هنوز نوبتی ثبت نکرده‌اید. از تقویم کنار، نوبت بگیرید.</p>`;
      return;
    }
    box.innerHTML = list
      .map((b) => {
        const d = dayMeta(b.day);
        const label = d ? d.fullLabel : b.day;
        return `
        <div class="booking-item" data-id="${b.id}">
          <div>
            <strong>${b.service} — ${b.time}</strong>
            <span>${label} · ${b.name}</span>
            <span>کد: ${b.id}</span>
          </div>
          <div style="display:flex;gap:0.4rem;align-items:center;flex-wrap:wrap">
            <span class="status">تأیید شده</span>
            <button type="button" class="btn btn-ghost btn-sm" data-cancel="${b.id}">لغو</button>
          </div>
        </div>`;
      })
      .join("");
  }

  function renderCalendar() {
    $("#calendarGrid").innerHTML = state.days
      .map(
        (d) => `
      <button type="button" class="day-btn${state.day === d.key ? " selected" : ""}" data-day="${d.key}">
        <span class="dow">${d.dow}</span>
        <span class="dom">${d.label}</span>
      </button>`
      )
      .join("");
  }

  function renderSlots() {
    const grid = $("#slotsGrid");
    if (!state.day) {
      grid.innerHTML = `<p style="color:var(--muted)">ابتدا یک روز انتخاب کنید.</p>`;
      return;
    }
    const booked = Booking.getBookedMap();
    grid.innerHTML = timeSlots
      .map((t) => {
        const key = Booking.slotKey(state.day, t);
        const isBooked = !!booked[key];
        const selected = state.slot === t && !isBooked;
        return `
        <button type="button"
          class="slot-btn${isBooked ? " booked" : ""}${selected ? " selected" : ""}"
          data-slot="${t}" ${isBooked ? "disabled" : ""}>
          ${t}
        </button>`;
      })
      .join("");
  }

  function setStep(n) {
    state.step = n;
    $all(".booking-panel").forEach((p) => {
      p.classList.toggle("active", Number(p.dataset.panel) === n);
    });
    $all("[data-step-label]").forEach((pill) => {
      const i = Number(pill.dataset.stepLabel);
      pill.classList.toggle("active", i === n);
      pill.classList.toggle("done", i < n);
    });
    if (n === 1) renderSlots();
  }

  function fillServiceSelect() {
    const sel = $("#patientService");
    const opts = ["معاینه اولیه", ...services.map((s) => s.title)];
    sel.innerHTML = opts.map((o) => `<option value="${o}">${o}</option>`).join("");
  }

  function showSummary(booking) {
    const d = dayMeta(booking.day);
    $("#bookingSummary").innerHTML = `
      <li><span>کد پیگیری</span><span>${booking.id}</span></li>
      <li><span>نام</span><span>${booking.name}</span></li>
      <li><span>موبایل</span><span dir="ltr">${Booking.toFa(booking.phone)}</span></li>
      <li><span>خدمت</span><span>${booking.service}</span></li>
      <li><span>روز</span><span>${d ? d.fullLabel : booking.day}</span></li>
      <li><span>ساعت</span><span>${booking.time}</span></li>
      <li><span>بیعانه</span><span>${Booking.formatToman(booking.deposit)}</span></li>
      ${booking.note ? `<li><span>توضیح</span><span>${booking.note}</span></li>` : ""}
    `;
  }

  function resetFlow() {
    state.step = 0;
    state.day = null;
    state.slot = null;
    state.name = "";
    state.phone = "";
    state.note = "";
    state.service = "معاینه اولیه";
    $("#patientForm").reset();
    $("#toSlotsBtn").disabled = true;
    $("#toFormBtn").disabled = true;
    renderCalendar();
    renderMyBookings();
    setStep(0);
  }

  function observeReveal() {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    $all(".reveal").forEach((el) => io.observe(el));
  }

  function bindHeader() {
    const header = $("#siteHeader");
    const menuToggle = $("#menuToggle");
    const mobileNav = $("#mobileNav");
    window.addEventListener(
      "scroll",
      () => header.classList.toggle("scrolled", window.scrollY > 8),
      { passive: true }
    );
    menuToggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    $all("a", mobileNav).forEach((a) => {
      a.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function bindBooking() {
    $("#calendarGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-day]");
      if (!btn) return;
      state.day = btn.dataset.day;
      state.slot = null;
      $("#toSlotsBtn").disabled = false;
      $("#toFormBtn").disabled = true;
      renderCalendar();
    });

    $("#toSlotsBtn").addEventListener("click", () => setStep(1));

    $("#slotsGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-slot]");
      if (!btn || btn.disabled) return;
      if (Booking.isBooked(state.day, btn.dataset.slot)) {
        showToast("این ساعت قبلاً رزرو شده است");
        renderSlots();
        return;
      }
      state.slot = btn.dataset.slot;
      $("#toFormBtn").disabled = false;
      renderSlots();
    });

    $("#toFormBtn").addEventListener("click", () => setStep(2));

    $all("[data-back]").forEach((btn) => {
      btn.addEventListener("click", () => setStep(Number(btn.dataset.back)));
    });

    $("#toPaymentBtn").addEventListener("click", () => {
      const hp = $("#website_url").value.trim();
      if (hp) {
        showToast("درخواست نامعتبر تشخیص داده شد");
        return;
      }
      const name = $("#patientName").value.trim();
      const phone = $("#patientPhone").value.trim();
      const service = $("#patientService").value;
      if (!name || name.length < 3) {
        showToast("نام را کامل وارد کنید");
        $("#patientName").focus();
        return;
      }
      const digits = phone.replace(/[^\d۰-۹0-9]/g, "");
      if (digits.length < 10) {
        showToast("شماره موبایل معتبر نیست");
        $("#patientPhone").focus();
        return;
      }
      if (Booking.isBooked(state.day, state.slot)) {
        showToast("این ساعت دیگر خالی نیست");
        setStep(1);
        renderSlots();
        return;
      }
      state.name = name;
      state.phone = phone;
      state.note = $("#patientNote").value.trim();
      state.service = service;
      setStep(3);
    });

    $("#payBtn").addEventListener("click", () => {
      // شبیه‌سازی تأخیر درگاه
      const btn = $("#payBtn");
      btn.disabled = true;
      btn.textContent = "در حال اتصال به درگاه...";
      setTimeout(() => {
        const result = Booking.createBooking({
          day: state.day,
          time: state.slot,
          name: state.name,
          phone: state.phone,
          note: state.note,
          service: state.service,
          deposit: clinic.deposit,
        });
        btn.disabled = false;
        btn.textContent = "پرداخت و ثبت نوبت";
        if (!result.ok) {
          showToast(result.error);
          setStep(1);
          state.slot = null;
          $("#toFormBtn").disabled = true;
          renderSlots();
          return;
        }
        showSummary(result.booking);
        renderMyBookings();
        setStep(4);
        showToast("نوبت با موفقیت ثبت شد");
      }, 900);
    });

    $("#newBookingBtn").addEventListener("click", resetFlow);

    $("#myBookingsList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cancel]");
      if (!btn) return;
      if (!confirm("این نوبت لغو شود؟")) return;
      Booking.cancelBooking(btn.dataset.cancel);
      renderMyBookings();
      if (state.step === 1) renderSlots();
      showToast("نوبت لغو شد و ساعت آزاد شد");
    });
  }

  function bindGalleryAndArticles() {
    $("#baGrid").addEventListener("click", (e) => {
      const card = e.target.closest("[data-ba]");
      if (!card) return;
      const item = beforeAfter[Number(card.dataset.ba)];
      $("#lightboxTitle").textContent = item.title;
      $("#lightboxBody").innerHTML = `
        <div class="lightbox-pair">
          <div class="ba-side ba-before">
            <img src="${item.before}" alt="قبل" />
            <span class="tag">قبل</span>
          </div>
          <div class="ba-side ba-after">
            <img src="${item.after}" alt="بعد" />
            <span class="tag">بعد</span>
          </div>
        </div>
        <p style="margin:0;color:var(--muted)">${item.note}</p>`;
      openOverlay("lightbox");
    });

    $("#articlesGrid").addEventListener("click", (e) => {
      const card = e.target.closest("[data-article]");
      if (!card) return;
      const a = articles[Number(card.dataset.article)];
      $("#articleModalTitle").textContent = a.title;
      $("#articleModalBody").innerHTML =
        `<img src="${a.image}" alt="" style="width:100%;border-radius:12px;margin-bottom:1rem;max-height:220px;object-fit:cover" />` +
        a.body +
        `<p style="font-size:0.85rem;color:var(--outline-strong)">${a.date}</p>`;
      openOverlay("articleModal");
    });

    $all("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeOverlay(btn.dataset.close));
    });
    $all(".overlay").forEach((ov) => {
      ov.addEventListener("click", (e) => {
        if (e.target === ov) closeOverlay(ov.id);
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") $all(".overlay.open").forEach((ov) => closeOverlay(ov.id));
    });
  }

  function bindContact() {
    $("#copyAddressBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(clinic.address);
        showToast("آدرس کپی شد");
      } catch {
        showToast("کپی پشتیبانی نشد");
      }
    });
  }

  function initPrices() {
    $("#examFeeLabel").textContent = Booking.formatToman(clinic.examFee);
    $("#depositLabel").textContent = Booking.formatToman(clinic.deposit);
    $("#totalPayLabel").textContent = Booking.formatToman(clinic.deposit);
  }

  function init() {
    state.days = Booking.buildAvailableDays(10);
    Booking.ensureSeedBookings(state.days, seedBooked);

    renderServices();
    renderBeforeAfter();
    renderArticles();
    renderOffers();
    fillServiceSelect();
    renderCalendar();
    renderMyBookings();
    initPrices();

    bindHeader();
    bindBooking();
    bindGalleryAndArticles();
    bindContact();
    observeReveal();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
