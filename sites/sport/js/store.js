(function () {
  "use strict";

  const LS = "sport.store.v3";
  const LS_CART = "sport.cart";
  const LS_ADMIN = "sport.admin";
  const LS_FLASH = "sport.flash";

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function load() {
    try {
      const raw = localStorage.getItem(LS);
      if (raw) return JSON.parse(raw);
    } catch (_) { /* ignore */ }
    const db = {
      products: clone(window.SPORT_CATALOG),
      orders: clone(window.SPORT_SEED_ORDERS),
      messages: clone(window.SPORT_SEED_MESSAGES),
      nextId: 100,
    };
    save(db);
    return db;
  }

  function save(db) { localStorage.setItem(LS, JSON.stringify(db)); }

  function money(n) { return Number(n).toLocaleString("en-US") + " تومان"; }

  function imageUrl(image, prefix) {
    prefix = prefix || "";
    return prefix + "assets/images/" + (image || "default.svg");
  }

  const Store = {
    money,
    imageUrl,
    meta: window.SPORT_META,

    products(filters = {}) {
      let rows = load().products.filter((p) => p.is_active);
      if (filters.cat) rows = rows.filter((p) => p.category === filters.cat);
      if (filters.featured) rows = rows.filter((p) => p.featured);
      if (filters.q) {
        const q = filters.q.toLowerCase();
        rows = rows.filter((p) => [p.name, p.sku, p.description, p.category].join(" ").toLowerCase().includes(q));
      }
      return rows.slice().sort((a, b) => {
        if (filters.featured) return 0;
        return b.id - a.id;
      });
    },

    product(id) { return load().products.find((p) => p.id === Number(id) && p.is_active) || null; },

    allProducts() { return load().products; },

    categories() {
      const map = {};
      load().products.filter((p) => p.is_active).forEach((p) => { map[p.category] = (map[p.category] || 0) + 1; });
      return Object.entries(map).map(([category, cnt]) => ({ category, cnt })).sort((a, b) => b.cnt - a.cnt);
    },

    cart() {
      try { return JSON.parse(localStorage.getItem(LS_CART) || "{}"); }
      catch (_) { return {}; }
    },

    cartList() { return Object.values(this.cart()); },

    cartCount() { return this.cartList().reduce((s, i) => s + Number(i.qty), 0); },

    cartTotal() { return this.cartList().reduce((s, i) => s + Number(i.price) * Number(i.qty), 0); },

    addToCart(id, qty = 1) {
      const p = this.product(id);
      if (!p || p.stock < 1) return false;
      const cart = this.cart();
      const current = cart[id]?.qty || 0;
      const next = current + Number(qty);
      if (next > p.stock) return false;
      cart[id] = { id: p.id, sku: p.sku, name: p.name, price: p.sell_price, image: p.image, qty: next, stock: p.stock };
      localStorage.setItem(LS_CART, JSON.stringify(cart));
      return true;
    },

    updateCart(id, qty) {
      const cart = this.cart();
      if (qty <= 0) delete cart[id];
      else if (cart[id]) cart[id].qty = Math.min(qty, cart[id].stock);
      localStorage.setItem(LS_CART, JSON.stringify(cart));
    },

    removeFromCart(id) {
      const cart = this.cart();
      delete cart[id];
      localStorage.setItem(LS_CART, JSON.stringify(cart));
    },

    clearCart() { localStorage.removeItem(LS_CART); },

    checkout(info) {
      const items = this.cartList();
      if (!items.length) return { ok: false, message: "سبد خرید خالی است." };
      if (!info.customer_name || !info.customer_phone) return { ok: false, message: "نام و شماره تماس الزامی است." };
      const db = load();
      for (const item of items) {
        const p = db.products.find((x) => x.id === item.id);
        if (!p || p.stock < item.qty) return { ok: false, message: "موجودی «" + (p?.name || "کالا") + "» کافی نیست." };
      }
      const total = this.cartTotal();
      const order = {
        id: db.nextId++,
        customer_name: info.customer_name,
        customer_phone: info.customer_phone,
        customer_address: info.customer_address || "",
        total_amount: total,
        status: "ثبت‌شده",
        created_at: new Date().toISOString().replace("T", " ").slice(0, 19),
        items: items.map((i) => ({
          product_id: i.id, product_name: i.name, sku: i.sku,
          unit_price: i.price, quantity: i.qty, line_total: i.price * i.qty,
        })),
      };
      items.forEach((i) => {
        const p = db.products.find((x) => x.id === i.id);
        if (p) p.stock -= i.qty;
      });
      db.orders.push(order);
      save(db);
      this.clearCart();
      return { ok: true, order };
    },

    order(id) { return load().orders.find((o) => o.id === Number(id)) || null; },
    orders() { return load().orders.slice().sort((a, b) => b.id - a.id); },

    addMessage(msg) {
      const db = load();
      db.messages.push({
        id: db.nextId++, name: msg.name, phone: msg.phone, email: msg.email || "",
        subject: msg.subject || "پیام از سایت", body: msg.body, reply: "", is_read: 0,
        created_at: new Date().toISOString().replace("T", " ").slice(0, 19),
      });
      save(db);
    },

    messages() { return load().messages.slice().sort((a, b) => b.id - a.id); },

    markRead(id) {
      const db = load();
      const m = db.messages.find((x) => x.id === Number(id));
      if (m) { m.is_read = 1; save(db); }
    },

    upsertProduct(data) {
      const db = load();
      if (data.id) {
        const p = db.products.find((x) => x.id === Number(data.id));
        if (p) Object.assign(p, data, { id: p.id });
      } else {
        db.products.push({
          id: db.nextId++, sku: data.sku, name: data.name, category: data.category || "عمومی",
          description: data.description || "", buy_price: Number(data.buy_price || 0),
          sell_price: Number(data.sell_price || 0), stock: Number(data.stock || 0),
          image: data.image || "default.svg", is_active: 1,
        });
      }
      save(db);
    },

    isAdmin() { return localStorage.getItem(LS_ADMIN) === "1"; },

    loginAdmin(user, pass) {
      if (user === "admin" && pass === "admin123") {
        localStorage.setItem(LS_ADMIN, "1");
        return true;
      }
      return false;
    },

    logoutAdmin() { localStorage.removeItem(LS_ADMIN); },

    requireAdmin(prefix) {
      if (!this.isAdmin()) location.href = (prefix || "") + "login.html";
    },

    flash(type, message) { sessionStorage.setItem(LS_FLASH, JSON.stringify({ type, message })); },
    consumeFlash() {
      const raw = sessionStorage.getItem(LS_FLASH);
      sessionStorage.removeItem(LS_FLASH);
      return raw ? JSON.parse(raw) : null;
    },

    query() {
      const p = new URLSearchParams(location.search);
      const o = {};
      p.forEach((v, k) => { o[k] = v; });
      return o;
    },
  };

  window.SportStore = Store;
})();
