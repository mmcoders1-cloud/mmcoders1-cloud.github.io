(function () {
  var KEYS = {
    session: "nabzman_session",
    cart: "nabzman_cart",
    appts: "nabzman_appts",
    order: "nabzman_order",
    rx: "nabzman_rx",
    chat: "nabzman_chat",
  };

  function read(k, fallback) {
    try {
      var v = localStorage.getItem(k);
      return v ? JSON.parse(v) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function write(k, v) {
    localStorage.setItem(k, JSON.stringify(v));
  }

  var Store = {
    loggedIn: function () {
      return !!read(KEYS.session, null);
    },
    login: function () {
      write(KEYS.session, { at: Date.now(), name: MOCK.user.name });
    },
    logout: function () {
      localStorage.removeItem(KEYS.session);
    },
    cart: function () {
      return read(KEYS.cart, []);
    },
    saveCart: function (c) {
      write(KEYS.cart, c);
    },
    cartCount: function () {
      return this.cart().reduce(function (s, i) {
        return s + i.qty;
      }, 0);
    },
    findItem: function (id) {
      return MOCK.meds.concat(MOCK.products).find(function (x) {
        return x.id === id;
      });
    },
    addCart: function (id) {
      var c = this.cart();
      var f = c.find(function (x) {
        return x.id === id;
      });
      if (f) f.qty++;
      else c.push({ id: id, qty: 1 });
      this.saveCart(c);
    },
    changeQty: function (id, d) {
      var c = this.cart()
        .map(function (x) {
          if (x.id === id) x.qty += d;
          return x;
        })
        .filter(function (x) {
          return x.qty > 0;
        });
      this.saveCart(c);
    },
    cartTotal: function () {
      var self = this;
      return this.cart().reduce(function (s, i) {
        var p = self.findItem(i.id);
        return s + (p ? p.price * i.qty : 0);
      }, 0);
    },
    clearCart: function () {
      this.saveCart([]);
    },
    get: function (k) {
      if (k === "rxName") return read(KEYS.rx, null);
      if (k === "lastOrder") return read(KEYS.order, null);
      return null;
    },
    setRx: function (name) {
      write(KEYS.rx, name);
    },
    setOrder: function (o) {
      write(KEYS.order, o);
    },
    addAppt: function (a) {
      var list = read(KEYS.appts, []);
      list.unshift(a);
      write(KEYS.appts, list);
    },
    chatExtra: function (id) {
      return (read(KEYS.chat, {})[id] || []);
    },
    pushChat: function (id, msg) {
      var all = read(KEYS.chat, {});
      all[id] = (all[id] || []).concat([msg]);
      write(KEYS.chat, all);
    },
  };
  window.Store = Store;

  var app = document.getElementById("app");
  var viewEl = document.getElementById("view");
  var topbar = document.getElementById("topbar");
  var tabbar = document.getElementById("tabbar");
  var splash = document.getElementById("splash");
  var toastEl = document.getElementById("toast");
  var doctorState = {};
  var callTimer = null;
  var slideTimer = null;
  var deferredPrompt = null;

  var TABS = [
    { id: "home", href: "#/home", label: "خانه", icon: "home" },
    { id: "appointments", href: "#/appointments", label: "نوبت", icon: "cal" },
    { id: "consult", href: "#/consult", label: "مشاوره", icon: "chat" },
    { id: "shop", href: "#/pharmacy", label: "خرید", icon: "shop" },
    { id: "profile", href: "#/profile", label: "پروفایل", icon: "user" },
  ];

  function toast(msg) {
    toastEl.hidden = false;
    toastEl.className = "toast show";
    toastEl.textContent = msg;
    setTimeout(function () {
      toastEl.hidden = true;
    }, 2400);
  }

  function parseRoute() {
    var raw = (location.hash || "#/home").replace(/^#/, "");
    var q = "";
    var qi = raw.indexOf("?");
    if (qi !== -1) {
      q = raw.slice(qi + 1);
      raw = raw.slice(0, qi);
    }
    var parts = raw.split("/").filter(Boolean);
    var query = {};
    q.split("&").forEach(function (p) {
      if (!p) return;
      var kv = p.split("=");
      query[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || "");
    });
    return { name: parts[0] || "home", id: parts[1], query: query, parts: parts };
  }

  function tabFor(name) {
    if (name === "pharmacy" || name === "shop" || name === "product" || name === "med" || name === "cart" || name === "checkout" || name === "orders") return "shop";
    if (name === "doctor" || name === "book" || name === "booked" || name === "appointments") return "appointments";
    if (name === "chat" || name === "call" || name === "consult") return "consult";
    if (name === "records" || name === "profile") return "profile";
    if (name === "home") return "home";
    return "";
  }

  function titles(r) {
    var map = {
      home: "نبض‌من",
      login: "ورود",
      register: "ثبت‌نام",
      appointments: "نوبت‌دهی پزشکی",
      doctor: "پروفایل پزشک",
      book: "تأیید نوبت",
      booked: "رزرو موفق",
      consult: "مشاوره آنلاین",
      chat: "گفتگو",
      call: "تماس تصویری",
      records: "پرونده سلامت",
      pharmacy: "داروخانه آنلاین",
      shop: "فروشگاه سلامت",
      product: "محصول",
      med: "دارو",
      cart: "سبد خرید",
      checkout: "تسویه حساب",
      orders: "پیگیری سفارش",
      profile: "حساب کاربری",
    };
    if (r.name === "doctor" && r.id) {
      var d = MOCK.doctors.find(function (x) {
        return x.id === r.id;
      });
      if (d) return d.name;
    }
    if ((r.name === "chat" || r.name === "call") && r.id) {
      var c = MOCK.doctors.find(function (x) {
        return x.id === r.id;
      });
      if (c) return c.name;
    }
    return map[r.name] || "نبض‌من";
  }

  function renderTabbar(active) {
    tabbar.innerHTML = TABS.map(function (t) {
      return (
        '<a class="tab' +
        (t.id === active ? " active" : "") +
        '" href="' +
        t.href +
        '">' +
        Views.ico(t.icon) +
        t.label +
        "</a>"
      );
    }).join("");
  }

  function renderTop(r, hideBack) {
    var back = hideBack
      ? '<span style="width:40px"></span>'
      : '<a class="icon-btn" href="javascript:history.back()" aria-label="بازگشت">' + Views.ico("back") + "</a>";
    if (r.name === "home") {
      back = '<span style="width:40px"></span>';
    }
    var right = r.name === "shop" || r.name === "pharmacy" || r.name === "cart"
      ? '<a class="icon-btn" href="#/cart" aria-label="سبد">' + Views.ico("cart") + "</a>"
      : r.name === "chat"
      ? '<a class="icon-btn" href="#/call/' + r.id + '" aria-label="تماس">' + Views.ico("video") + "</a>"
      : '<span style="width:40px"></span>';
    topbar.innerHTML = back + "<h1>" + titles(r) + "</h1>" + right;
  }

  function showSkeleton() {
    viewEl.innerHTML = '<div class="skel skel-line" style="width:40%"></div>' + skeletonList();
  }

  function route() {
    var r = parseRoute();
    if (callTimer) {
      clearInterval(callTimer);
      callTimer = null;
    }
    if (slideTimer) {
      clearInterval(slideTimer);
      slideTimer = null;
    }

    if (r.name === "splash") {
      location.hash = Store.loggedIn() ? "#/home" : "#/login";
      return;
    }

    var publicPages = { login: 1, register: 1 };
    if (!Store.loggedIn() && !publicPages[r.name]) {
      location.hash = "#/login";
      return;
    }
    if (Store.loggedIn() && publicPages[r.name]) {
      location.hash = "#/home";
      return;
    }

    var hideChrome = r.name === "login" || r.name === "register" || r.name === "call";
    var hideTab = hideChrome || r.name === "chat" || r.name === "booked";
    topbar.hidden = hideChrome;
    tabbar.hidden = hideTab;
    viewEl.className = "view" + (hideTab ? " full" : "") + (r.name === "chat" ? " chat-view" : "");
    if (!hideChrome) renderTop(r, r.name === "home" || r.name === "profile" || r.name === "appointments" || r.name === "consult" || r.name === "shop");
    if (!hideTab) renderTabbar(tabFor(r.name));

    var html = "";
    switch (r.name) {
      case "login":
        html = Views.login();
        break;
      case "register":
        html = Views.register();
        break;
      case "home":
        html = Views.home();
        break;
      case "appointments":
        html = Views.appointments("", "همه");
        break;
      case "doctor":
        html = Views.doctor(r.id, doctorState[r.id]);
        break;
      case "book":
        html = Views.book(r.id, r.query.d, r.query.t);
        break;
      case "booked":
        html = Views.booked(read("nabzman_last_book", { code: "NBZ-۱۱۰۸", doctor: "", when: "" }));
        break;
      case "consult":
        html = Views.consult();
        break;
      case "chat":
        html = Views.chat(r.id);
        break;
      case "call":
        html = Views.call(r.id);
        break;
      case "records":
        html = Views.records();
        break;
      case "pharmacy":
        html = Views.catalog("pharmacy", "", "همه");
        break;
      case "shop":
        html = Views.catalog("shop", "", "همه");
        break;
      case "product":
        html = Views.product(r.id, false);
        break;
      case "med":
        html = Views.product(r.id, true);
        break;
      case "cart":
        html = Views.cart();
        break;
      case "checkout":
        html = Views.checkout();
        break;
      case "orders":
        bumpOrder();
        html = Views.orders();
        break;
      case "profile":
        html = Views.profile();
        break;
      default:
        html = Views.home();
    }

    var needsSkel = { appointments: 1, consult: 1, pharmacy: 1, shop: 1, home: 1 };
    if (needsSkel[r.name] && !sessionStorage.getItem("sk_" + r.name)) {
      showSkeleton();
      sessionStorage.setItem("sk_" + r.name, "1");
      setTimeout(function () {
        viewEl.innerHTML = html;
        bind(r);
        viewEl.scrollTop = 0;
      }, 420);
    } else {
      viewEl.innerHTML = html;
      bind(r);
    }
    viewEl.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function bumpOrder() {
    var o = Store.get("lastOrder") || JSON.parse(JSON.stringify(MOCK.sampleOrder));
    o.status = Math.min((o.status || 0) + 1, o.steps.length - 1);
    Store.setOrder(o);
  }

  function nowFa() {
    var d = new Date();
    var p = function (n) {
      return faNum(String(n).padStart(2, "0"));
    };
    return p(d.getHours()) + ":" + p(d.getMinutes());
  }

  function bind(r) {
    viewEl.onclick = null;
    if (r.name === "login") {
      document.getElementById("login-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var phone = enNum(document.getElementById("phone").value).replace(/\s/g, "");
        var pass = document.getElementById("pass").value;
        var err = document.getElementById("login-err");
        if (phone.length < 10 || pass.length < 4) {
          err.hidden = false;
          err.textContent = "شماره یا رمز را کامل وارد کنید.";
          return;
        }
        Store.login();
        location.hash = "#/home";
        toast("خوش آمدید " + MOCK.user.name);
      });
    }
    if (r.name === "register") {
      document.getElementById("reg-form").addEventListener("submit", function (e) {
        e.preventDefault();
        Store.login();
        location.hash = "#/home";
        toast("حساب شما ساخته شد");
      });
    }
    if (r.name === "home") {
      var sl = document.getElementById("slider");
      var dots = document.getElementById("dots");
      if (sl && dots) {
        var idx = 0;
        slideTimer = setInterval(function () {
          if (parseRoute().name !== "home") return;
          idx = (idx + 1) % sl.children.length;
          sl.children[idx].scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
          [].forEach.call(dots.children, function (d, i) {
            d.classList.toggle("on", i === idx);
          });
        }, 4000);
      }
    }
    if (r.name === "appointments") {
      var spec = "همه";
      var qEl = document.getElementById("doc-q");
      function redraw() {
        viewEl.innerHTML = Views.appointments(qEl ? qEl.value : "", spec);
        bindAppointments();
      }
      function bindAppointments() {
        qEl = document.getElementById("doc-q");
        qEl.addEventListener("input", function () {
          viewEl.innerHTML = Views.appointments(qEl.value, spec);
          var v = qEl.value;
          bindAppointments();
          document.getElementById("doc-q").value = v;
          document.getElementById("doc-q").focus();
        });
        document.getElementById("spec-chips").addEventListener("click", function (e) {
          var b = e.target.closest("[data-spec]");
          if (!b) return;
          spec = b.getAttribute("data-spec");
          viewEl.innerHTML = Views.appointments(document.getElementById("doc-q").value, spec);
          bindAppointments();
        });
      }
      bindAppointments();
    }
    if (r.name === "doctor") {
      var id = r.id;
      doctorState[id] = doctorState[id] || {};
      var cal = document.getElementById("cal");
      function st() {
        return doctorState[id];
      }
      function refresh() {
        viewEl.innerHTML = Views.doctor(id, st());
        bind(r);
      }
      document.getElementById("cal-prev").addEventListener("click", function () {
        var y = +cal.getAttribute("data-y");
        var m = +cal.getAttribute("data-m") - 1;
        if (m < 1) {
          m = 12;
          y--;
        }
        st().ym = { y: y, m: m };
        refresh();
      });
      document.getElementById("cal-next").addEventListener("click", function () {
        var y = +cal.getAttribute("data-y");
        var m = +cal.getAttribute("data-m") + 1;
        if (m > 12) {
          m = 1;
          y++;
        }
        st().ym = { y: y, m: m };
        refresh();
      });
      cal.addEventListener("click", function (e) {
        var b = e.target.closest(".day[data-d]");
        if (!b || b.disabled) return;
        st().ym = { y: +cal.getAttribute("data-y"), m: +cal.getAttribute("data-m") };
        st().day = { y: st().ym.y, m: st().ym.m, d: +b.getAttribute("data-d") };
        refresh();
      });
      document.getElementById("slots").addEventListener("click", function (e) {
        var b = e.target.closest("[data-slot]");
        if (!b) return;
        st().slot = b.getAttribute("data-slot");
        refresh();
      });
      var copyAddr = document.getElementById("copy-addr");
      if (copyAddr) {
        copyAddr.addEventListener("click", function () {
          var t = copyAddr.getAttribute("data-copy") || "";
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(t).then(function () {
              toast("آدرس مطب کپی شد");
            });
          } else {
            toast("آدرس: " + t);
          }
        });
      }
    }
    if (r.name === "book") {
      document.getElementById("book-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var d = MOCK.doctors.find(function (x) {
          return x.id === r.id;
        });
        var parts = (r.query.d || "").split("-").map(Number);
        var j = parts.length === 3 ? { y: parts[0], m: parts[1], d: parts[2] } : Jalali.today();
        var appt = {
          code: "NBZ-" + faNum(1100 + Math.floor(Math.random() * 800)),
          doctor: d.name,
          when: Jalali.format(j, true) + " · ساعت " + (r.query.t || d.slots[0]),
        };
        Store.addAppt(appt);
        write("nabzman_last_book", appt);
        location.hash = "#/booked";
      });
    }
    if (r.name === "chat") {
      var log = document.getElementById("chat-log");
      log.scrollTop = log.scrollHeight;
      document.getElementById("chat-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var inp = document.getElementById("chat-in");
        var text = inp.value.trim();
        if (!text) return;
        Store.pushChat(r.id, { from: "me", text: text, t: nowFa() });
        inp.value = "";
        viewEl.innerHTML = Views.chat(r.id);
        bind(r);
        setTimeout(function () {
          var cur = parseRoute();
          if (cur.name !== "chat" || cur.id !== r.id) return;
          Store.pushChat(r.id, {
            from: "doc",
            text: "پیام شما دریافت شد. در این دمو پاسخ نمونه ارسال می‌شود؛ لطفاً علائم را پایش کنید.",
            t: nowFa(),
          });
          viewEl.innerHTML = Views.chat(r.id);
          bind(r);
        }, 700);
      });
    }
    if (r.name === "call") {
      var sec = 0;
      var el = document.getElementById("call-timer");
      callTimer = setInterval(function () {
        sec++;
        var m = String(Math.floor(sec / 60)).padStart(2, "0");
        var s = String(sec % 60).padStart(2, "0");
        el.textContent = faNum(m + ":" + s);
      }, 1000);
      document.getElementById("c-hang").addEventListener("click", function () {
        history.back();
        toast("تماس نمایشی پایان یافت");
      });
      document.getElementById("c-mic").addEventListener("click", function () {
        toast("میکروفون در دمو شبیه‌سازی شد");
      });
      document.getElementById("c-cam").addEventListener("click", function () {
        toast("دوربین در دمو شبیه‌سازی شد");
      });
    }
    if (r.name === "records") {
      var f = document.getElementById("rec-file");
      f.addEventListener("change", function () {
        var file = f.files[0];
        document.getElementById("rec-prev").textContent = file ? "پیش‌نمایش: " + file.name : "هنوز فایلی انتخاب نشده";
        toast("فایل فقط روی دستگاه شما پیش‌نمایش شد");
      });
    }
    if (r.name === "pharmacy" || r.name === "shop") {
      var kind = r.name;
      var cat = "همه";
      function bindCat() {
        var qEl = document.getElementById("cat-q");
        qEl.addEventListener("input", function () {
          var v = qEl.value;
          viewEl.innerHTML = Views.catalog(kind, v, cat);
          bindCat();
          var nq = document.getElementById("cat-q");
          nq.value = v;
          nq.focus();
        });
        document.getElementById("cat-chips").addEventListener("click", function (e) {
          var b = e.target.closest("[data-cat]");
          if (!b) return;
          cat = b.getAttribute("data-cat");
          viewEl.innerHTML = Views.catalog(kind, document.getElementById("cat-q").value, cat);
          bindCat();
        });
        var rx = document.getElementById("rx-file");
        if (rx) {
          rx.addEventListener("change", function () {
            if (rx.files[0]) {
              Store.setRx(rx.files[0].name);
              document.getElementById("rx-prev").textContent = "نسخه: " + rx.files[0].name;
              toast("نسخه برای این دمو ذخیره نمایشی شد");
            }
          });
        }
      }
      bindCat();
    }
    if (r.name === "product" || r.name === "med") {
      var btn = document.getElementById("add-cart");
      if (btn && !btn.disabled) {
        btn.addEventListener("click", function () {
          Store.addCart(btn.getAttribute("data-id"));
          toast("به سبد اضافه شد");
        });
      }
    }
    if (r.name === "cart") {
      viewEl.onclick = function (e) {
        var m = e.target.getAttribute("data-minus");
        var p = e.target.getAttribute("data-plus");
        if (m) Store.changeQty(m, -1);
        if (p) Store.changeQty(p, 1);
        if (m || p) {
          viewEl.innerHTML = Views.cart();
          bind(r);
        }
      };
    }
    if (r.name === "checkout") {
      document.getElementById("pay-now").addEventListener("click", function () {
        Store.setOrder({
          id: "ORD-1404-" + faNum(1000 + Math.floor(Math.random() * 800)),
          status: 0,
          steps: ["ثبت سفارش", "آماده‌سازی", "ارسال", "تحویل"],
          eta: "امروز، ساعت ۱۹ تا ۲۱",
        });
        Store.clearCart();
        location.hash = "#/orders";
        toast("پرداخت نمایشی موفق بود");
      });
    }
    if (r.name === "profile") {
      document.getElementById("logout").addEventListener("click", function () {
        Store.logout();
        location.hash = "#/login";
      });
    }
  }

  /* PWA install */
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    var ban = document.getElementById("install-banner");
    if (!sessionStorage.getItem("hide_install")) ban.hidden = false;
  });
  document.getElementById("btn-install").addEventListener("click", function () {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function () {
      deferredPrompt = null;
      document.getElementById("install-banner").hidden = true;
    });
  });
  document.getElementById("btn-install-close").addEventListener("click", function () {
    document.getElementById("install-banner").hidden = true;
    sessionStorage.setItem("hide_install", "1");
  });
  (function iosHint() {
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    var standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (ios && !standalone && !sessionStorage.getItem("hide_install")) {
      var ban = document.getElementById("install-banner");
      ban.hidden = false;
      document.getElementById("btn-install").hidden = true;
      ban.querySelector("span").textContent = "از دکمه اشتراک، Add to Home Screen را بزنید";
    }
  })();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("service-worker.js", { scope: "./" }).catch(function () {});
  }

  window.addEventListener("hashchange", route);

  function boot() {
    if (!location.hash) location.hash = Store.loggedIn() ? "#/home" : "#/login";
    else route();
    setTimeout(function () {
      splash.classList.add("hide");
    }, 1600);
  }
  boot();
})();
