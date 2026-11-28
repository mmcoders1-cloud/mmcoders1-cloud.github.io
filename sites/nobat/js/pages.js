(function () {
  "use strict";
  const S = window.NobatStore;
  const page = document.body.dataset.page;

  function salonCard(s, i) {
    const delay = (i % 3) + 1;
    return `<article class="salon-card reveal reveal-delay-${delay}">
      <div class="img-wrap">
        <img src="assets/${s.image}" alt="${s.name}" loading="lazy">
        ${s.rating >= 4.9 ? '<span class="badge-top badge-gold">⭐ برتر</span>' : ""}
        <span class="city-chip">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 22s-8-7.5-8-13a8 8 0 1116 0c0 5.5-8 13-8 13z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9" r="3" stroke="currentColor" stroke-width="2"/></svg>
          ${s.district || s.city}
        </span>
      </div>
      <div class="body">
        <div class="name"><a href="salon.html?id=${s.id}">${s.name}</a></div>
        <p class="desc">${s.description}</p>
        <div class="meta">
          <div class="rating">
            <span class="star">★</span>
            <span>${S.faNum(s.rating.toFixed(1))}</span>
            <span class="count">(${S.faNum(s.reviews_count)} نظر)</span>
          </div>
          <a href="salon.html?id=${s.id}" class="btn btn-ghost btn-sm">رزرو نوبت</a>
        </div>
      </div>
    </article>`;
  }

  function badge(status) {
    const map = { confirmed: ["badge-success", "تأیید شده"], pending: ["badge-warning", "در انتظار"], cancelled: ["badge-danger", "لغو شده"], completed: ["badge-info", "تکمیل شده"] };
    const [cls, text] = map[status] || ["badge-primary", status];
    return `<span class="badge ${cls}">${text}</span>`;
  }

  function nextDays(n) {
    const days = [];
    const now = new Date();
    for (let i = 0; i < n; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      days.push(d);
    }
    return days;
  }

  if (page === "index") {
    const wrap = document.getElementById("top-salons");
    if (wrap) wrap.innerHTML = S.getSalons({ sort: "rating" }).slice(0, 6).map(salonCard).join("");
  }

  if (page === "salons") {
    const q = S.query();
    const filters = { q: q.q || "", city: q.city || "", category: q.category || "", min_rating: q.min_rating || "", sort: q.sort || "rating" };
    const salons = S.getSalons(filters);
    const cities = S.cities();
    const cats = S.categories();
    document.getElementById("salons-count").textContent = S.faNum(salons.length) + " سالن یافت شد";
    document.getElementById("result-count").textContent = S.faNum(salons.length) + " نتیجه";
    const citySel = document.querySelector('[name="city"]');
    cities.forEach((c) => {
      const o = document.createElement("option");
      o.value = c; o.textContent = c; if (filters.city === c) o.selected = true;
      citySel.appendChild(o);
    });
    const catSel = document.querySelector('[name="category"]');
    Object.entries(cats).forEach(([k, v]) => {
      const o = document.createElement("option");
      o.value = k; o.textContent = v; if (filters.category === k) o.selected = true;
      catSel.appendChild(o);
    });
    document.querySelector('[name="q"]').value = filters.q;
    document.querySelector('[name="min_rating"]').value = filters.min_rating;
    document.querySelectorAll("[data-sort]").forEach((a) => {
      const sort = a.dataset.sort;
      const p = new URLSearchParams(filters);
      p.set("sort", sort);
      a.href = "?" + p.toString();
      a.classList.toggle("active", filters.sort === sort);
    });
    const grid = document.getElementById("salons-grid");
    if (!salons.length) {
      grid.outerHTML = `<div class="empty-state"><div class="icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/><path d="M21 21l-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></div><h3 style="margin-bottom:8px">سالنی یافت نشد</h3><p>لطفاً فیلترها را تغییر دهید.</p><a href="salons.html" class="btn btn-primary mt-6">حذف فیلترها</a></div>`;
    } else {
      grid.innerHTML = salons.map(salonCard).join("");
    }
  }

  if (page === "salon") {
    const id = Number(S.query().id || 0);
    const salon = S.getSalon(id);
    if (!salon) { S.flash("danger", "سالن مورد نظر یافت نشد."); location.href = "salons.html"; return; }
    const services = S.getSalonServices(id);
    const staff = S.getSalonStaff(id);
    const reviews = S.getSalonReviews(id, 6);
    const user = S.currentUser();
    document.title = salon.name + " - نوبـت";
    document.getElementById("salon-root").innerHTML = `
<div class="container" style="padding-top:32px">
  <div class="salon-hero reveal">
    <img src="assets/${salon.cover}" alt="${salon.name}">
    <div class="salon-hero-content">
      <div class="breadcrumb" style="color:rgba(255,255,255,.7);margin-bottom:12px">
        <a href="index.html" style="color:inherit">خانه</a><span class="sep">/</span>
        <a href="salons.html" style="color:inherit">سالن‌ها</a><span class="sep">/</span>
        <span style="color:#fff">${salon.name}</span>
      </div>
      <h1>${salon.name}</h1>
      <div class="salon-meta-row">
        <div class="rating"><span class="star">★</span><span>${S.faNum(salon.rating.toFixed(1))}</span><span class="count">(${S.faNum(salon.reviews_count)} نظر)</span></div>
        <div class="item">${salon.city}، ${salon.district}</div>
        <div class="item">${S.faNum(salon.working_hours)}</div>
      </div>
    </div>
  </div>
</div>
<div class="container">
  <div class="salon-detail-grid">
    <div>
      <div class="detail-section reveal"><h3>درباره سالن</h3><p style="line-height:2">${salon.description}</p>
        <div style="margin-top:16px;padding:14px;background:var(--bg-soft);border-radius:var(--r)">
          <div>${salon.address}</div>
          <div style="margin-top:10px">${S.faNum(salon.phone)}</div>
        </div>
      </div>
      <div class="detail-section reveal"><h3>خدمات و قیمت‌ها</h3>
        ${services.map((s) => `<div class="service-item"><div class="info"><div class="name">${s.name}</div><div class="meta-row"><span>⏱ ${S.faNum(s.duration)} دقیقه</span><span>📁 ${S.categoryLabel(s.category)}</span></div><p style="font-size:.85rem;color:var(--muted);margin-top:4px">${s.description || ""}</p></div><div style="text-align:center"><div class="price">${S.faPrice(s.price)}</div><button type="button" class="btn btn-primary btn-sm mt-2 book-service-btn" data-service="${s.id}">رزرو این خدمت</button></div></div>`).join("")}
      </div>
      ${staff.length ? `<div class="detail-section reveal"><h3>پرسنل سالن</h3><div class="grid grid-4" style="gap:16px">${staff.map((m) => `<div style="text-align:center;padding:16px;background:var(--bg-soft);border-radius:var(--r)"><div style="width:64px;height:64px;border-radius:50%;background:var(--grad-primary);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:1.4rem;font-weight:700;margin-bottom:8px">${m.name.slice(0, 1)}</div><div style="font-weight:700">${m.name}</div><div style="font-size:.8rem;color:var(--muted)">${m.role}</div></div>`).join("")}</div></div>` : ""}
      <div class="detail-section reveal"><h3>نظرات کاربران (${S.faNum(salon.reviews_count)})</h3>
        ${reviews.map((r) => `<div class="review-item"><div class="head"><div class="user"><div class="avatar">${r.user_name.slice(0, 1)}</div><div><div>${r.user_name}</div><div style="font-size:.75rem;color:var(--muted)">${S.timeAgo(r.created_at)}</div></div></div><div class="rating"><span class="star">★</span><span>${S.faNum(r.rating)}</span></div></div><p class="comment">${r.comment}</p></div>`).join("")}
      </div>
    </div>
    <aside class="booking-sidebar">
      <div class="booking-card reveal">
        <h3 style="margin-bottom:16px;font-size:1.2rem">رزرو نوبت</h3>
        <form id="bookingForm">
          <div class="field-group"><label>انتخاب خدمت</label>
            <select name="service_id" id="serviceSelect" class="select" required>
              <option value="">-- انتخاب کنید --</option>
              ${services.map((s) => `<option value="${s.id}" data-price="${S.faPrice(s.price)}" data-duration="${S.faNum(s.duration)} دقیقه" data-price-raw="${s.price}">${s.name} - ${S.faPrice(s.price)}</option>`).join("")}
            </select>
          </div>
          <div style="display:flex;gap:12px;padding:12px;background:var(--bg-soft);border-radius:var(--r);margin-bottom:14px">
            <div style="flex:1;text-align:center"><div class="text-xs text-muted">قیمت</div><div id="priceDisplay" style="font-weight:700;color:var(--primary)">—</div></div>
            <div style="flex:1;text-align:center"><div class="text-xs text-muted">مدت</div><div id="durationDisplay" style="font-weight:700">—</div></div>
          </div>
          <div class="field-group"><label>انتخاب تاریخ</label>
            <div class="date-row">
              ${nextDays(7).map((d, i) => {
                const dateStr = d.toISOString().slice(0, 10);
                const fa = d.toLocaleDateString("fa-IR", { weekday: "long", day: "numeric", month: "long" });
                const parts = fa.split(" ");
                return `<div class="date-pill ${i === 0 ? "active" : ""}" data-date="${dateStr}" data-salon="${id}"><div class="day-name">${parts[0]}</div><div class="day-num">${parts[1] || ""}</div><div class="day-month">${parts[2] || ""}</div></div>`;
              }).join("")}
            </div>
            <input type="hidden" name="date" id="selectedDate" value="${nextDays(7)[0].toISOString().slice(0, 10)}" required>
          </div>
          <div class="field-group"><label>ساعت خالی</label>
            <div class="slot-grid" id="slotGrid"><div class="spinner" style="border-color:rgba(109,40,217,.3);border-top-color:var(--primary);margin:12px auto"></div></div>
            <input type="hidden" name="time" id="selectedTime" required>
          </div>
          <div class="field-group"><label>نام و نام خانوادگی</label><input type="text" name="guest_name" class="input" value="${user?.name || ""}" required></div>
          <div class="field-group"><label>شماره موبایل</label><input type="tel" name="guest_phone" class="input" placeholder="09xxxxxxxxx" value="${user?.phone || ""}" required></div>
          <div class="field-group"><label>توضیحات (اختیاری)</label><textarea name="note" class="textarea"></textarea></div>
          <button type="submit" class="btn btn-primary btn-block btn-lg" id="bookingSubmit" disabled>تأیید و پرداخت</button>
        </form>
      </div>
    </aside>
  </div>
</div>`;

    document.getElementById("bookingForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = S.createBooking({
        salon_id: id,
        service_id: Number(fd.get("service_id")),
        date: fd.get("date"),
        time: fd.get("time"),
        guest_name: fd.get("guest_name"),
        guest_phone: fd.get("guest_phone"),
        note: fd.get("note"),
      });
      if (!res.ok) { S.flash("warning", res.message); location.reload(); return; }
      S.flash("success", "رزرو شما با موفقیت ثبت شد!");
      location.href = "booking.html?id=" + res.booking.id;
    });
    document.querySelectorAll(".book-service-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sel = document.getElementById("serviceSelect");
        sel.value = btn.dataset.service;
        sel.dispatchEvent(new Event("change"));
        document.querySelector(".booking-card").scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
    document.querySelectorAll(".date-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.getElementById("selectedDate").value = pill.dataset.date;
      });
    });
    document.querySelector(".date-pill")?.click();
  }

  if (page === "booking") {
    const b = S.getBooking(Number(S.query().id || 0));
    if (!b) { S.flash("danger", "رزرو یافت نشد."); location.href = "index.html"; return; }
    document.getElementById("booking-root").innerHTML = `
<div class="container" style="padding:64px 20px"><div style="max-width:640px;margin:0 auto">
  <div class="reveal" style="text-align:center;margin-bottom:32px">
    <div style="width:96px;height:96px;margin:0 auto 20px;border-radius:50%;background:linear-gradient(135deg,#10B981,#34D399);display:inline-flex;align-items:center;justify-content:center;box-shadow:0 12px 32px rgba(16,185,129,.3)">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </div>
    <h1 style="font-size:1.8rem;margin-bottom:8px">رزرو شما تأیید شد!</h1>
    <p class="text-muted">کد رزرو: <strong style="color:var(--primary);font-size:1.2rem">${S.faNum("NB-" + String(b.id).padStart(6, "0"))}</strong></p>
  </div>
  <div class="card reveal" style="margin-bottom:24px">
    <div style="display:flex;gap:16px;align-items:center;padding-bottom:20px;border-bottom:1px solid var(--line-soft);margin-bottom:20px">
      <img src="assets/${b.salon_image}" alt="" style="width:80px;height:80px;border-radius:var(--r);object-fit:cover">
      <div><h3 style="margin-bottom:4px">${b.salon_name}</h3><p class="text-sm text-muted">${b.service_name}</p><p class="text-xs text-muted mt-2">${b.salon_address}</p></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div><div class="text-xs text-muted">تاریخ</div><div style="font-weight:700;margin-top:4px">${S.faDate(b.date)}</div></div>
      <div><div class="text-xs text-muted">ساعت</div><div style="font-weight:700;margin-top:4px">${S.faNum(b.time)}</div></div>
      <div><div class="text-xs text-muted">مدت خدمت</div><div style="font-weight:700;margin-top:4px">${S.faNum(b.service_duration)} دقیقه</div></div>
      <div><div class="text-xs text-muted">وضعیت</div><div style="margin-top:4px">${badge(b.status)}</div></div>
      <div><div class="text-xs text-muted">نام</div><div style="font-weight:700;margin-top:4px">${b.guest_name}</div></div>
      <div><div class="text-xs text-muted">موبایل</div><div style="font-weight:700;margin-top:4px;direction:ltr;text-align:right">${S.faNum(b.guest_phone)}</div></div>
    </div>
  </div>
  <div class="card reveal" style="margin-bottom:24px;background:var(--grad-soft)">
    <div style="display:flex;align-items:center;justify-content:space-between">
      <div><div class="text-xs text-muted">مبلغ پرداخت شده</div><div style="font-size:1.6rem;font-weight:900;color:var(--primary)">${S.faPrice(b.price)}</div></div>
      <div><div class="text-xs text-muted">کد پیگیری</div><div style="font-weight:700;direction:ltr">${b.payment_ref}</div></div>
    </div>
  </div>
  <div style="display:flex;gap:12px;flex-wrap:wrap">
    <a href="salon.html?id=${b.salon_id}" class="btn btn-ghost">بازگشت به سالن</a>
    <a href="salons.html" class="btn btn-primary">رزرو نوبت دیگر</a>
  </div>
</div></div>`;
  }

  if (page === "login") {
    if (S.currentUser()) location.href = "index.html";
    document.getElementById("loginForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const user = S.login(fd.get("email"), fd.get("password"));
      if (!user) { S.flash("danger", "ایمیل یا رمز عبور نادرست است."); location.reload(); return; }
      S.flash("success", "خوش آمدید " + user.name);
      location.href = user.role === "admin" ? "admin.html" : user.role === "salon" ? "dashboard.html" : "account.html";
    });
  }

  if (page === "register") {
    if (S.currentUser()) location.href = "index.html";
    document.getElementById("registerForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = S.register({
        name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone"),
        password: fd.get("password"), role: fd.get("role"),
        salon_name: fd.get("salon_name"), city: fd.get("city"), district: fd.get("district"),
      });
      if (!res.ok) { S.flash("danger", res.message); location.reload(); return; }
      S.flash("success", "ثبت‌نام موفقیت‌آمیز بود. خوش آمدید!");
      location.href = res.user.role === "salon" ? "dashboard.html" : "account.html";
    });
  }

  if (page === "account") {
    const user = S.requireRole("user");
    if (!user) return;
    const bookings = S.userBookings(user.id);
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = bookings.filter((b) => b.status === "confirmed" && b.date >= today).length;
    document.getElementById("account-name").textContent = user.name;
    document.getElementById("stat-total").textContent = S.faNum(bookings.length);
    document.getElementById("stat-up").textContent = S.faNum(upcoming);
    document.getElementById("stat-done").textContent = S.faNum(bookings.length - upcoming);
    const list = document.getElementById("account-list");
    if (!bookings.length) {
      list.innerHTML = `<div class="empty-state"><h3>هنوز نوبتی نگرفته‌اید</h3><p>اولین نوبت خود را همین حالا رزرو کنید!</p><a href="salons.html" class="btn btn-primary mt-6">رزرو نوبت</a></div>`;
    } else {
      list.innerHTML = `<div class="grid grid-2">${bookings.map((b) => `
        <div class="card card-hover" style="display:flex;gap:16px;align-items:center">
          <img src="assets/${b.salon_image}" alt="" style="width:80px;height:80px;border-radius:var(--r);object-fit:cover">
          <div style="flex:1">
            <div style="display:flex;justify-content:space-between"><h4 style="margin:0">${b.salon_name}</h4>${badge(b.status)}</div>
            <p class="text-sm text-muted">${b.service_name}</p>
            <div class="flex items-center gap-4 text-sm"><span>📅 ${S.faDate(b.date)}</span><span>⏰ ${S.faNum(b.time)}</span><span style="font-weight:700;color:var(--primary)">${S.faPrice(b.price)}</span></div>
            <a href="salon.html?id=${b.salon_id}" class="btn btn-ghost btn-sm mt-2">مشاهده سالن</a>
          </div>
        </div>`).join("")}</div>`;
    }
  }

  if (page === "dashboard") {
    const user = S.requireRole("salon");
    if (!user) return;
    const salon = S.salonByOwner(user.id);
    if (!salon) { S.flash("danger", "پروفایل سالن شما یافت نشد."); location.href = "index.html"; return; }
    const bookings = S.salonBookings(salon.id);
    const today = new Date().toISOString().slice(0, 10);
    const services = S.getSalonServices(salon.id);
    document.getElementById("dash-name").textContent = user.name;
    document.getElementById("dash-salon").textContent = salon.name;
    document.getElementById("d-total").textContent = S.faNum(bookings.length);
    document.getElementById("d-today").textContent = S.faNum(bookings.filter((b) => b.date === today).length);
    document.getElementById("d-pending").textContent = S.faNum(bookings.filter((b) => b.status === "pending").length);
    document.getElementById("d-rev").textContent = S.faNum(bookings.filter((b) => ["confirmed", "completed"].includes(b.status)).reduce((s, b) => s + b.price, 0).toLocaleString("en-US"));
    document.getElementById("dash-view").href = "salon.html?id=" + salon.id;
    const tb = document.getElementById("dash-bookings");
    tb.innerHTML = bookings.slice(0, 10).map((b) => `<tr>
      <td>${b.guest_name}<br><small class="text-muted">${S.faNum(b.guest_phone)}</small></td>
      <td>${b.service_name || ""}</td><td>${S.faDate(b.date)}</td><td>${S.faNum(b.time)}</td>
      <td>${S.faPrice(b.price)}</td><td>${badge(b.status)}</td>
      <td>${b.status === "confirmed" ? `<button class="btn btn-danger btn-sm" data-cancel="${b.id}">لغو</button>` : ""}</td>
    </tr>`).join("") || `<tr><td colspan="7" class="text-center">هنوز رزروی ثبت نشده است.</td></tr>`;
    tb.querySelectorAll("[data-cancel]").forEach((btn) => btn.addEventListener("click", () => {
      if (!confirm("لغو شود؟")) return;
      S.setBookingStatus(btn.dataset.cancel, salon.id, "cancelled");
      S.flash("success", "رزرو لغو شد.");
      location.reload();
    }));
    document.getElementById("dash-services").innerHTML = services.map((s) => `<tr><td>${s.name}</td><td>${S.categoryLabel(s.category)}</td><td>${S.faNum(s.duration)} دقیقه</td><td>${S.faPrice(s.price)}</td></tr>`).join("");
  }

  if (page === "admin") {
    const user = S.requireRole("admin");
    if (!user) return;
    const st = S.stats();
    document.getElementById("a-users").textContent = S.faNum(st.users);
    document.getElementById("a-salons").textContent = S.faNum(st.salons);
    document.getElementById("a-book").textContent = S.faNum(st.bookings);
    document.getElementById("a-rev").textContent = S.faNum(st.revenue.toLocaleString("en-US"));
    document.getElementById("a-today").textContent = S.faNum(st.today_bookings);
    document.getElementById("a-revw").textContent = S.faNum(st.reviews);
    document.getElementById("admin-salons").innerHTML = S.getSalons().map((s) => `<tr>
      <td><div style="display:flex;align-items:center;gap:10px"><img src="assets/${s.image}" style="width:36px;height:36px;border-radius:8px;object-fit:cover"><div><div style="font-weight:700">${s.name}</div><div class="text-xs text-muted">${s.owner_name || ""}</div></div></div></td>
      <td>${s.city}، ${s.district}</td>
      <td><span class="rating"><span class="star">★</span>${S.faNum(s.rating.toFixed(1))}</span></td>
      <td>${S.faNum(S.salonBookings(s.id).length)}</td>
      <td>${S.faNum(s.commission)}%</td>
      <td><a href="salon.html?id=${s.id}" class="btn btn-ghost btn-sm">مشاهده</a></td>
    </tr>`).join("");
    document.getElementById("admin-bookings").innerHTML = S.allBookings().slice(0, 8).map((b) => `<tr>
      <td>${b.guest_name}</td><td>${b.salon_name}</td><td>${b.service_name || ""}</td>
      <td>${S.faDate(b.date)} ${S.faNum(b.time)}</td><td>${S.faPrice(b.price)}</td><td>${badge(b.status)}</td>
    </tr>`).join("") || `<tr><td colspan="6" class="text-center">رزروی نیست</td></tr>`;
  }

  if (typeof window.NobatInitReveal === "function") window.NobatInitReveal();
})();
