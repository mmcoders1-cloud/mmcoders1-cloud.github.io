/**
 * سیستم رزرو نوبت آسمان دنتال
 * ذخیره‌سازی در localStorage تا بعد از رفرش هم نوبت‌ها بمانند
 */
(function (global) {
  const STORAGE_KEY = "aseman_dental_bookings_v1";
  const SEED_FLAG = "aseman_dental_seeded_v1";

  const toFa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const formatToman = (n) => toFa(Number(n).toLocaleString("en-US")) + " تومان";

  function loadAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveAll(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function slotKey(day, time) {
    return day + "|" + time;
  }

  function isBooked(day, time) {
    return loadAll().some((b) => b.day === day && b.time === time && b.status !== "cancelled");
  }

  function getBookedMap() {
    const map = {};
    loadAll().forEach((b) => {
      if (b.status !== "cancelled") map[slotKey(b.day, b.time)] = true;
    });
    return map;
  }

  /** ساخت ۱۰ روز کاری آینده (جمعه حذف می‌شود) */
  function buildAvailableDays(count) {
    const days = [];
    const dowFa = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];
    const start = new Date();
    start.setHours(12, 0, 0, 0);
    let added = 0;
    let offset = 1;
    while (added < (count || 10)) {
      const d = new Date(start);
      d.setDate(start.getDate() + offset);
      offset += 1;
      if (d.getDay() === 5) continue; // جمعه
      days.push({
        key: d.toISOString().slice(0, 10),
        date: d,
        dow: dowFa[d.getDay()],
        label: toFa(d.getDate()),
        fullLabel: dowFa[d.getDay()] + " " + toFa(d.getDate()),
      });
      added += 1;
    }
    return days;
  }

  function ensureSeedBookings(days, seedPairs) {
    if (localStorage.getItem(SEED_FLAG)) return;
    const list = loadAll();
    (seedPairs || []).forEach(([di, time]) => {
      const day = days[di];
      if (!day) return;
      if (list.some((b) => b.day === day.key && b.time === time)) return;
      list.push({
        id: "SEED-" + day.key + "-" + time,
        day: day.key,
        time,
        name: "نوبت رزرو‌شده",
        phone: "",
        note: "",
        service: "معاینه",
        deposit: 0,
        status: "confirmed",
        createdAt: new Date().toISOString(),
        seeded: true,
      });
    });
    saveAll(list);
    localStorage.setItem(SEED_FLAG, "1");
  }

  function createBooking(payload) {
    if (isBooked(payload.day, payload.time)) {
      return { ok: false, error: "این ساعت قبلاً رزرو شده است." };
    }
    const id = "ASN-" + Date.now().toString(36).toUpperCase();
    const booking = {
      id,
      day: payload.day,
      time: payload.time,
      name: payload.name,
      phone: payload.phone,
      note: payload.note || "",
      service: payload.service || "معاینه اولیه",
      deposit: payload.deposit || 0,
      status: "confirmed",
      createdAt: new Date().toISOString(),
      seeded: false,
    };
    const list = loadAll();
    list.push(booking);
    saveAll(list);
    return { ok: true, booking };
  }

  function getUserBookings() {
    return loadAll()
      .filter((b) => !b.seeded && b.status !== "cancelled")
      .sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time));
  }

  function cancelBooking(id) {
    const list = loadAll();
    const idx = list.findIndex((b) => b.id === id);
    if (idx === -1) return false;
    list[idx].status = "cancelled";
    saveAll(list);
    return true;
  }

  global.AsemanBooking = {
    toFa,
    formatToman,
    loadAll,
    isBooked,
    getBookedMap,
    buildAvailableDays,
    ensureSeedBookings,
    createBooking,
    getUserBookings,
    cancelBooking,
    slotKey,
  };
})(window);
