(function () {
  var loader = document.getElementById("loader");
  window.addEventListener("load", function () {
    setTimeout(function () {
      if (loader) loader.classList.add("done");
    }, 180);
  });

  var header = document.querySelector(".site-header");
  var line = document.getElementById("gold-line");
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", y > 8);
    }
    if (line) {
      var h = document.documentElement;
      var p = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
      line.style.width = p + "%";
    }
  }, { passive: true });

  var menuBtn = document.getElementById("menu-toggle");
  var mobile = document.getElementById("mobile-nav");
  if (menuBtn && mobile) {
    menuBtn.addEventListener("click", function () {
      var open = mobile.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  document.querySelectorAll(".reveal").forEach(function (el) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    io.observe(el);
  });

  var toast = document.getElementById("toast");
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(function () { toast.classList.remove("show"); }, 2800);
  }

  document.querySelectorAll("[data-newsletter]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      showToast("عضویت شما در خبرنامه ثبت شد.");
      form.reset();
    });
  });
  document.querySelectorAll("[data-contact]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      showToast("پیام شما ارسال شد. به‌زودی تماس می‌گیریم.");
      form.reset();
    });
  });

  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightbox-img");
  function openLb(src, alt) {
    if (!lb || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = alt || "";
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLb() {
    if (!lb) return;
    lb.classList.remove("open");
    document.body.style.overflow = "";
  }
  document.querySelectorAll("[data-lightbox]").forEach(function (el) {
    el.addEventListener("click", function () {
      openLb(el.getAttribute("data-lightbox") || el.getAttribute("src"), el.getAttribute("alt"));
    });
  });
  if (lb) {
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("close")) closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLb();
    });
  }

  var zoom = document.getElementById("zoom-box");
  if (zoom) {
    zoom.addEventListener("mousemove", function (e) {
      var r = zoom.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width) * 100;
      var y = ((e.clientY - r.top) / r.height) * 100;
      zoom.style.backgroundSize = "210%";
      zoom.style.backgroundPosition = x + "% " + y + "%";
    });
    zoom.addEventListener("mouseleave", function () {
      zoom.style.backgroundSize = "cover";
      zoom.style.backgroundPosition = "center";
    });
    zoom.addEventListener("click", function () {
      var url = getComputedStyle(zoom).backgroundImage.replace(/^url\(["']?/, "").replace(/["']?\)$/, "");
      openLb(url, "بزرگ‌نمایی محصول");
    });
  }
  document.querySelectorAll("[data-thumb]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-thumb]").forEach(function (b) { b.classList.remove("is-on"); });
      btn.classList.add("is-on");
      if (zoom) zoom.style.backgroundImage = "url('" + btn.getAttribute("data-thumb") + "')";
    });
  });

  document.querySelectorAll("[data-filter]").forEach(function (f) {
    f.addEventListener("click", function () {
      document.querySelectorAll("[data-filter]").forEach(function (x) { x.classList.remove("is-on"); });
      f.classList.add("is-on");
      var val = f.getAttribute("data-filter");
      document.querySelectorAll("[data-cat]").forEach(function (c) {
        var ok = val === "all" || c.getAttribute("data-cat") === val;
        c.classList.toggle("hide", !ok);
      });
    });
  });

  var slides = document.getElementById("slides");
  var progress = document.getElementById("slider-progress");
  if (slides) {
    var items = slides.querySelectorAll(".slide");
    var i = 0;
    var n = items.length;
    function go(dir) {
      i = (i + dir + n) % n;
      items.forEach(function (s, idx) { s.classList.toggle("is-on", idx === i); });
      if (progress) {
      var bar = progress.querySelector("span");
      if (!bar) {
        bar = document.createElement("span");
        progress.appendChild(bar);
      }
      bar.style.transition = "none";
      bar.style.width = "0";
      requestAnimationFrame(function () {
        bar.style.transition = "width 5.2s linear";
        bar.style.width = "100%";
      });
      }
    }
    var prev = document.getElementById("slide-prev");
    var next = document.getElementById("slide-next");
    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    go(0);
    setInterval(function () { go(1); }, 5200);
  }

  var searchBtn = document.getElementById("search-open");
  var searchPanel = document.getElementById("search-panel");
  var searchInput = document.getElementById("search-input");
  var searchResults = document.getElementById("search-results");
  function renderSearch(q) {
    if (!searchResults || !window.SARATI) return;
    q = (q || "").trim();
    var list = window.SARATI.products.filter(function (p) {
      return !q || p.name.indexOf(q) !== -1 || p.collection.indexOf(q) !== -1 || p.catFa.indexOf(q) !== -1;
    }).slice(0, 6);
    searchResults.innerHTML = list.map(function (p) {
      return '<a href="product.html?id=' + p.id + '"><img loading="lazy" src="' + p.img + '" alt=""/><span>' + p.name + '<br><small class="muted">' + p.collection + "</small></span></a>";
    }).join("") || "<p class='muted'>نتیجه‌ای یافت نشد.</p>";
  }
  if (searchBtn && searchPanel) {
    searchBtn.addEventListener("click", function () {
      searchPanel.classList.add("open");
      if (searchInput) searchInput.focus();
      renderSearch("");
    });
    searchPanel.addEventListener("click", function (e) {
      if (e.target === searchPanel) searchPanel.classList.remove("open");
    });
    if (searchInput) searchInput.addEventListener("input", function () { renderSearch(searchInput.value); });
  }

  var grid = document.getElementById("product-grid");
  if (grid && window.SARATI) {
    grid.innerHTML = window.SARATI.products.map(function (p) {
      return '<a class="p-card reveal" data-cat="' + p.cat + '" href="product.html?id=' + p.id + '"><div class="thumb" style="background-image:url(\'' + p.img + '\')"></div><h3>' + p.name + '</h3><div class="price">استعلام قیمت</div></a>';
    }).join("");
    grid.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("in");
    });
  }

  var pdp = document.getElementById("pdp-root");
  if (pdp && window.SARATI) {
    var id = new URLSearchParams(location.search).get("id") || "brilliant-ring";
    var p = window.SARATI.products.filter(function (x) { return x.id === id; })[0] || window.SARATI.products[0];
    var thumbs = p.thumbs.map(function (t, i) {
      return '<button type="button" class="' + (i ? "" : "is-on") + '" data-thumb="' + t + '" style="background-image:url(\'' + t + '\')" aria-label="تصویر ' + (i + 1) + '"></button>';
    }).join("");
    pdp.innerHTML =
      '<div class="thumbs">' + thumbs + '</div>' +
      '<div id="zoom-box" class="zoom-box" style="background-image:url(\'' + p.img + '\')" role="img" aria-label="' + p.name + '"></div>' +
      '<div class="pdp-info reveal in"><p class="caps muted">' + p.collection + " · SKU: " + p.sku + "</p><h1>" + p.name + "</h1><p>استعلام قیمت</p><p class='muted'>" + p.text + "</p>" +
      "<h2 class='caps' style='font-family:var(--sans);margin-top:28px'>مشخصات فنی</h2>" +
      "<div class='spec'><span>جنس بدنه</span><span>" + p.metal + "</span></div>" +
      "<div class='spec'><span>سنگ</span><span>" + p.stone + "</span></div>" +
      "<div class='spec'><span>درجه</span><span>" + p.grade + "</span></div>" +
      "<div class='spec'><span>وزن حدودی</span><span>" + p.weight + "</span></div>" +
      "<div class='actions'><a class='btn btn-dark btn-full' href='contact.html'>دریافت مشاوره تخصصی</a><a class='btn btn-line btn-full' href='contact.html'>رزرو بازدید حضوری</a></div></div>";
    document.title = p.name + " | SARATI";
    var z = document.getElementById("zoom-box");
    z.addEventListener("mousemove", function (e) {
      var r = z.getBoundingClientRect();
      z.style.backgroundSize = "210%";
      z.style.backgroundPosition = ((e.clientX - r.left) / r.width) * 100 + "% " + ((e.clientY - r.top) / r.height) * 100 + "%";
    });
    z.addEventListener("mouseleave", function () {
      z.style.backgroundSize = "cover";
      z.style.backgroundPosition = "center";
    });
    z.addEventListener("click", function () {
      var url = getComputedStyle(z).backgroundImage.replace(/^url\(["']?/, "").replace(/["']?\)$/, "");
      openLb(url, p.name);
    });
    pdp.querySelectorAll("[data-thumb]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pdp.querySelectorAll("[data-thumb]").forEach(function (b) { b.classList.remove("is-on"); });
        btn.classList.add("is-on");
        z.style.backgroundImage = "url('" + btn.getAttribute("data-thumb") + "')";
      });
    });
    var rel = document.getElementById("related");
    if (rel) {
      rel.innerHTML = window.SARATI.products.filter(function (x) { return x.id !== p.id; }).slice(0, 4).map(function (x) {
        return '<a href="product.html?id=' + x.id + '"><div class="thumb" style="aspect-ratio:4/5;background:url(\'' + x.img + '\') center/cover"></div><h3 class="serif" style="text-align:center">' + x.name + "</h3></a>";
      }).join("");
    }
  }
})();
