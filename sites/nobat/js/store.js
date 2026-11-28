(function () {
  "use strict";

  const LS = "nobat.store.v2";
  const LS_USER = "nobat.user";
  const LS_FLASH = "nobat.flash";

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function load() {
    try {
      const raw = localStorage.getItem(LS);
      if (raw) return JSON.parse(raw);
    } catch (_) { /* ignore */ }
    const seed = window.NOBAT_SEED;
    const db = {
      users: clone(seed.users),
      salons: clone(seed.salons),
      staff: clone(seed.staff),
      services: clone(seed.services),
      reviews: clone(seed.reviews),
      bookings: [],
      nextId: 100,
    };
    save(db);
    return db;
  }

  function save(db) { localStorage.setItem(LS, JSON.stringify(db)); }

  function faNum(n) {
    return String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  }

  function faPrice(n) {
    return faNum(Number(n).toLocaleString("en-US")) + " تومان";
  }

  function faDate(date) {
    if (!date) return "";
    try {
      return new Date(date + (date.includes("T") ? "" : "T12:00:00")).toLocaleDateString("fa-IR");
    } catch (_) { return date; }
  }

  function timeAgo(datetime) {
    const ago = new Date(datetime.replace(" ", "T"));
    const diff = Date.now() - ago.getTime();
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff / 3600000);
    const m = Math.floor(diff / 60000);
    if (d > 0) return faNum(d) + " روز پیش";
    if (h > 0) return faNum(h) + " ساعت پیش";
    if (m > 0) return faNum(m) + " دقیقه پیش";
    return "همین حالا";
  }

  function generateSlots() {
    const slots = [];
    for (let h = 10; h < 21; h++) {
      slots.push(String(h).padStart(2, "0") + ":00");
      slots.push(String(h).padStart(2, "0") + ":30");
    }
    return slots;
  }

  function ownerName(db, salon) {
    const u = db.users.find((x) => x.id === salon.user_id);
    return u ? u.name : "";
  }

  const Store = {
    faNum, faPrice, faDate, timeAgo,
    categories() { return window.NOBAT_CATEGORIES; },
    categoryLabel(key) { return window.NOBAT_CATEGORIES[key] || key; },

    currentUser() {
      try {
        const raw = localStorage.getItem(LS_USER);
        if (!raw) return null;
        const session = JSON.parse(raw);
        return load().users.find((u) => u.id === session.id) || null;
      } catch (_) { return null; }
    },

    login(email, password) {
      const db = load();
      const user = db.users.find((u) => u.email === email && u.password === password);
      if (!user) return null;
      localStorage.setItem(LS_USER, JSON.stringify({ id: user.id, role: user.role }));
      return user;
    },

    logout() { localStorage.removeItem(LS_USER); },

    requireRole(role) {
      const u = this.currentUser();
      if (!u) { this.flash("danger", "ابتدا وارد شوید."); location.href = "login.html"; return null; }
      if (u.role !== role && u.role !== "admin") { location.href = "index.html"; return null; }
      return u;
    },

    flash(type, msg) {
      const list = JSON.parse(sessionStorage.getItem(LS_FLASH) || "[]");
      list.push({ type, msg });
      sessionStorage.setItem(LS_FLASH, JSON.stringify(list));
    },

    consumeFlash() {
      const list = JSON.parse(sessionStorage.getItem(LS_FLASH) || "[]");
      sessionStorage.removeItem(LS_FLASH);
      return list;
    },

    cities() {
      return [...new Set(load().salons.map((s) => s.city))];
    },

    getSalons(filters = {}) {
      const db = load();
      let rows = db.salons.map((s) => ({
        ...s,
        owner_name: ownerName(db, s),
        reviews_count: db.reviews.filter((r) => r.salon_id === s.id).length || s.reviews_count,
      }));
      if (filters.q) {
        const q = filters.q.toLowerCase();
        rows = rows.filter((s) => [s.name, s.description, s.city, s.district].join(" ").toLowerCase().includes(q));
      }
      if (filters.city) rows = rows.filter((s) => s.city === filters.city);
      if (filters.district) rows = rows.filter((s) => s.district === filters.district);
      if (filters.category) {
        const ids = new Set(db.services.filter((sv) => sv.category === filters.category).map((sv) => sv.salon_id));
        rows = rows.filter((s) => ids.has(s.id));
      }
      if (filters.min_rating) rows = rows.filter((s) => s.rating >= Number(filters.min_rating));
      const sort = filters.sort || "rating";
      if (sort === "newest") rows.sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
      else if (sort === "name") rows.sort((a, b) => a.name.localeCompare(b.name, "fa"));
      else rows.sort((a, b) => b.rating - a.rating || b.reviews_count - a.reviews_count);
      return rows;
    },

    getSalon(id) {
      const db = load();
      const s = db.salons.find((x) => x.id === Number(id));
      if (!s) return null;
      return { ...s, owner_name: ownerName(db, s) };
    },

    getSalonServices(id) { return load().services.filter((s) => s.salon_id === Number(id)); },
    getSalonStaff(id) { return load().staff.filter((s) => s.salon_id === Number(id)); },
    getSalonReviews(id, limit = 10) {
      return load().reviews.filter((r) => r.salon_id === Number(id)).slice(0, limit);
    },

    bookedSlots(salonId, date) {
      return load().bookings
        .filter((b) => b.salon_id === Number(salonId) && b.date === date && ["pending", "confirmed"].includes(b.status))
        .map((b) => b.time);
    },

    availableSlots(salonId, date) {
      const booked = this.bookedSlots(salonId, date);
      return generateSlots().filter((s) => !booked.includes(s));
    },

    createBooking(payload) {
      const db = load();
      if (this.bookedSlots(payload.salon_id, payload.date).includes(payload.time)) {
        return { ok: false, message: "این ساعت قبلاً رزرو شده. لطفاً ساعت دیگری انتخاب کنید." };
      }
      const svc = db.services.find((s) => s.id === Number(payload.service_id));
      if (!svc) return { ok: false, message: "خدمت نامعتبر است." };
      const user = this.currentUser();
      const booking = {
        id: db.nextId++,
        salon_id: Number(payload.salon_id),
        service_id: svc.id,
        staff_id: svc.staff_id || null,
        user_id: user ? user.id : null,
        guest_name: payload.guest_name,
        guest_phone: payload.guest_phone,
        date: payload.date,
        time: payload.time,
        status: "confirmed",
        price: svc.price,
        note: payload.note || "",
        payment_ref: "NB" + Date.now() + Math.floor(100 + Math.random() * 900),
        created_at: new Date().toISOString(),
      };
      db.bookings.push(booking);
      save(db);
      return { ok: true, booking };
    },

    getBooking(id) {
      const db = load();
      const b = db.bookings.find((x) => x.id === Number(id));
      if (!b) return null;
      const salon = db.salons.find((s) => s.id === b.salon_id);
      const svc = db.services.find((s) => s.id === b.service_id);
      return {
        ...b,
        salon_name: salon?.name,
        salon_image: salon?.image,
        salon_address: salon?.address,
        salon_phone: salon?.phone,
        service_name: svc?.name,
        service_duration: svc?.duration,
      };
    },

    userBookings(userId) {
      const db = load();
      return db.bookings.filter((b) => b.user_id === userId).sort((a, b) => b.id - a.id).map((b) => {
        const salon = db.salons.find((s) => s.id === b.salon_id);
        const svc = db.services.find((s) => s.id === b.service_id);
        return { ...b, salon_name: salon?.name, salon_image: salon?.image, service_name: svc?.name, service_duration: svc?.duration };
      });
    },

    salonByOwner(userId) {
      return load().salons.find((s) => s.user_id === userId) || null;
    },

    salonBookings(salonId) {
      const db = load();
      return db.bookings.filter((b) => b.salon_id === salonId).sort((a, b) => b.id - a.id).map((b) => {
        const svc = db.services.find((s) => s.id === b.service_id);
        return { ...b, service_name: svc?.name };
      });
    },

    setBookingStatus(id, salonId, status) {
      const db = load();
      const b = db.bookings.find((x) => x.id === Number(id) && x.salon_id === Number(salonId));
      if (b) { b.status = status; save(db); }
    },

    register(data) {
      const db = load();
      if (db.users.some((u) => u.email === data.email)) return { ok: false, message: "این ایمیل قبلاً ثبت شده است." };
      const id = db.nextId++;
      const user = {
        id, name: data.name, email: data.email, phone: data.phone || "",
        password: data.password, role: data.role === "salon" ? "salon" : "user",
      };
      db.users.push(user);
      if (user.role === "salon") {
        const salonId = db.nextId++;
        const img = "img/salons/salon-" + (1 + Math.floor(Math.random() * 6)) + ".webp";
        db.salons.push({
          id: salonId, user_id: id, name: data.salon_name, slug: "salon-" + salonId,
          description: "به " + data.salon_name + " خوش آمدید. خدمات حرفه‌ای با بهترین کیفیت.",
          city: data.city, district: data.district || "", address: data.city + "، " + (data.district || ""),
          phone: data.phone || "", image: img, cover: img, rating: 0, reviews_count: 0,
          working_hours: "10:00-20:00", commission: 10, created_at: new Date().toISOString().slice(0, 10),
        });
        db.services.push(
          { id: db.nextId++, salon_id: salonId, name: "مشاوره و معاینه", description: "مشاوره تخصصی رایگان", price: 0, duration: 15, category: "hair", staff_id: null },
          { id: db.nextId++, salon_id: salonId, name: "خدمت پایه", description: "خدمت پایه سالن", price: 100000, duration: 30, category: "hair", staff_id: null },
        );
      }
      save(db);
      localStorage.setItem(LS_USER, JSON.stringify({ id: user.id, role: user.role }));
      return { ok: true, user };
    },

    allBookings() {
      const db = load();
      return db.bookings.sort((a, b) => b.id - a.id).map((b) => {
        const salon = db.salons.find((s) => s.id === b.salon_id);
        const svc = db.services.find((s) => s.id === b.service_id);
        return { ...b, salon_name: salon?.name, service_name: svc?.name };
      });
    },

    stats() {
      const db = load();
      const today = new Date().toISOString().slice(0, 10);
      const paid = db.bookings.filter((b) => ["confirmed", "completed"].includes(b.status));
      return {
        users: db.users.filter((u) => u.role === "user").length,
        salons: db.salons.length,
        bookings: db.bookings.length,
        revenue: paid.reduce((s, b) => s + Number(b.price), 0),
        reviews: db.reviews.length,
        today_bookings: db.bookings.filter((b) => b.date === today).length,
      };
    },

    query() {
      const p = new URLSearchParams(location.search);
      const o = {};
      p.forEach((v, k) => { o[k] = v; });
      return o;
    },
  };

  window.NobatStore = Store;
})();
