(function () {
  "use strict";

  var D = window.RAL_DATA || {};
  var RAL = window.RAL;
  if (!RAL) return;

  var $ = RAL.$;
  var $$ = RAL.$$;
  var esc = RAL.esc;
  var cars = D.cars || [];
  var COMPARE_KEY = "ral_compare_v1";
  var compare = RAL.store.get(COMPARE_KEY, []).filter(function (id) {
    return cars.some(function (c) { return c.id === id; });
  });

  var state = {
    q: "",
    brands: [],
    bodies: [],
    maxPrice: 26000000000,
    maxKm: 60000,
    minYear: 0,
    sort: "featured"
  };

  /* ---------- filters UI ---------- */
  function unique(field) {
    var out = [];
    cars.forEach(function (c) {
      if (out.indexOf(c[field]) === -1) out.push(c[field]);
    });
    return out;
  }

  function renderFilters() {
    var brandHost = $("#brandFilters");
    var bodyHost = $("#bodyFilters");

    if (brandHost) {
      brandHost.innerHTML = unique("brand").map(function (brand) {
        var count = cars.filter(function (c) { return c.brand === brand; }).length;
        return '<label><input type="checkbox" value="' + esc(brand) + '" data-brand> ' +
          esc(brand) + ' <span class="muted-2 small">(' + RAL.toFa(count) + ")</span></label>";
      }).join("");
    }

    if (bodyHost) {
      bodyHost.innerHTML = unique("body").map(function (body) {
        var count = cars.filter(function (c) { return c.body === body; }).length;
        return '<label><input type="checkbox" value="' + esc(body) + '" data-body> ' +
          esc(body) + ' <span class="muted-2 small">(' + RAL.toFa(count) + ")</span></label>";
      }).join("");
    }
  }

  /* ---------- list ---------- */
  function matches(car) {
    var q = state.q.trim().toLowerCase();
    var hay = (car.title + " " + car.brand + " " + car.model + " " + car.city + " " + car.body).toLowerCase();
    if (q && hay.indexOf(q) === -1) return false;
    if (state.brands.length && state.brands.indexOf(car.brand) === -1) return false;
    if (state.bodies.length && state.bodies.indexOf(car.body) === -1) return false;
    if (car.price > state.maxPrice) return false;
    if (car.km > state.maxKm) return false;
    if (state.minYear && car.year < state.minYear) return false;
    return true;
  }

  function sortList(list) {
    var copy = list.slice();
    if (state.sort === "price-asc") copy.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "price-desc") copy.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "year-desc") copy.sort(function (a, b) { return b.year - a.year; });
    else if (state.sort === "km-asc") copy.sort(function (a, b) { return a.km - b.km; });
    return copy;
  }

  function render() {
    var grid = $("#carsGrid");
    var count = $("#carsCount");
    if (!grid) return;

    var list = sortList(cars.filter(matches));
    if (count) {
      count.textContent = RAL.toFa(list.length) + " خودرو از " + RAL.toFa(cars.length) + " خودروی موجود";
    }

    if (!list.length) {
      grid.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1">' + RAL.icon("search") +
        "<div><b>خودرویی با این فیلترها پیدا نشد</b><p class=\"small muted-2\">فیلترها را تغییر دهید یا همه را حذف کنید.</p></div>" +
        '<button class="btn btn-ghost btn-sm" type="button" data-reset-filters>حذف فیلترها</button></div>';
      return;
    }

    grid.innerHTML = list.map(function (car) {
      return RAL.cardCar(car, { compare: true });
    }).join("");
    if (RAL.reveal) RAL.reveal();
  }

  /* ---------- compare ---------- */
  function saveCompare() { RAL.store.set(COMPARE_KEY, compare); }

  function renderCompare() {
    var tray = $("#compareTray");
    var items = $("#compareItems");
    var badge = $("#compareCount");
    if (!tray || !items) return;

    if (badge) badge.textContent = RAL.toFa(compare.length);
    tray.classList.toggle("is-open", compare.length > 0);
    document.body.classList.toggle("has-compare", compare.length > 0);

    items.innerHTML = compare.map(function (id) {
      var car = cars.filter(function (c) { return c.id === id; })[0];
      if (!car) return "";
      return '<span class="compare-chip">' + esc(car.title) +
        '<button type="button" data-compare-remove="' + car.id + '" aria-label="حذف از مقایسه">' + RAL.icon("close") + "</button></span>";
    }).join("");

    requestAnimationFrame(function () {
      document.body.style.paddingBottom = compare.length ? (tray.offsetHeight + 12) + "px" : "";
    });
  }

  function toggleCompare(id) {
    var index = compare.indexOf(id);
    if (index !== -1) {
      compare.splice(index, 1);
    } else {
      if (compare.length >= 3) {
        RAL.toast("حداکثر سه خودرو قابل مقایسه است.", "error");
        return;
      }
      compare.push(id);
      RAL.toast("خودرو به لیست مقایسه اضافه شد.");
    }
    saveCompare();
    renderCompare();
  }

  function openCompare() {
    if (compare.length < 2) {
      RAL.toast("برای مقایسه حداقل دو خودرو انتخاب کنید.", "error");
      return;
    }
    var selected = compare.map(function (id) {
      return cars.filter(function (c) { return c.id === id; })[0];
    }).filter(Boolean);

    var rows = [
      ["قیمت", function (c) { return RAL.shortMoney(c.price); }],
      ["سال ساخت", function (c) { return RAL.toFa(c.year); }],
      ["کارکرد", function (c) { return RAL.fmt(c.km) + " کیلومتر"; }],
      ["بدنه", function (c) { return c.body; }],
      ["سوخت", function (c) { return c.fuel; }],
      ["قدرت", function (c) { return RAL.toFa(c.power) + " اسب بخار"; }],
      ["شتاب ۰ تا ۱۰۰", function (c) { return RAL.toFa(c.accel.toFixed(1).replace(".", "٫")) + " ثانیه"; }],
      ["گیربکس", function (c) { return c.gear; }],
      ["شهر", function (c) { return c.city; }]
    ];

    var head = "<tr><th>مشخصه</th>" + selected.map(function (c) {
      return "<th>" + esc(c.title) + "</th>";
    }).join("") + "</tr>";

    var body = rows.map(function (row) {
      return "<tr><th>" + row[0] + "</th>" + selected.map(function (c) {
        return "<td>" + esc(row[1](c)) + "</td>";
      }).join("") + "</tr>";
    }).join("");

    var modal = document.createElement("div");
    modal.className = "modal is-open";
    modal.innerHTML =
      '<div class="modal-card" style="width:min(920px,100%);padding:22px" role="dialog" aria-modal="true" aria-label="مقایسه خودروها">' +
        '<button class="icon-btn modal-close" type="button" data-close-compare aria-label="بستن">' + RAL.icon("close") + "</button>" +
        '<h2 style="font-size:1.15rem;margin-bottom:16px">مقایسهٔ خودروها</h2>' +
        '<div class="table-wrap"><table class="table modal-compare-table"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>" +
        '<div class="row wrap mt-24" style="justify-content:flex-end">' +
          '<button class="btn btn-ghost btn-sm" type="button" data-close-compare>بستن</button>' +
          '<a class="btn btn-gold btn-sm" href="cars.html">مشاهدهٔ همهٔ خودروها</a>' +
        "</div>" +
      "</div>";
    document.body.appendChild(modal);
    document.body.classList.add("no-scroll");

    function close() {
      modal.remove();
      document.body.classList.remove("no-scroll");
    }
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.closest("[data-close-compare]")) close();
    });
    document.addEventListener("keydown", function onKey(e) {
      if (e.key === "Escape") { close(); document.removeEventListener("keydown", onKey); }
    });
  }

  /* ---------- events ---------- */
  function bind() {
    var search = $("#carsSearch");
    if (search) {
      search.addEventListener("input", function () {
        state.q = search.value;
        render();
      });
    }

    var sort = $("#carsSort");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        render();
      });
    }

    var brandHost = $("#brandFilters");
    if (brandHost) {
      brandHost.addEventListener("change", function () {
        state.brands = $$("[data-brand]:checked", brandHost).map(function (i) { return i.value; });
        render();
      });
    }

    var bodyHost = $("#bodyFilters");
    if (bodyHost) {
      bodyHost.addEventListener("change", function () {
        state.bodies = $$("[data-body]:checked", bodyHost).map(function (i) { return i.value; });
        render();
      });
    }

    var priceRange = $("#priceRange");
    if (priceRange) {
      priceRange.addEventListener("input", function () {
        state.maxPrice = Number(priceRange.value) * 1000000000;
        var label = $("#priceValue");
        if (label) label.textContent = RAL.toFa(priceRange.value) + " میلیارد";
        render();
      });
    }

    var kmRange = $("#kmRange");
    if (kmRange) {
      kmRange.addEventListener("input", function () {
        state.maxKm = Number(kmRange.value);
        var label = $("#kmValue");
        if (label) label.textContent = kmRange.value === "0" ? "همه" : RAL.fmt(kmRange.value) + " کیلومتر";
        render();
      });
    }

    var yearFilter = $("#yearFilter");
    if (yearFilter) {
      yearFilter.addEventListener("change", function () {
        state.minYear = Number(yearFilter.value);
        render();
      });
    }

    document.addEventListener("click", function (e) {
      var toggle = e.target.closest("[data-compare]");
      if (toggle) {
        toggleCompare(toggle.getAttribute("data-compare"));
        return;
      }
      var remove = e.target.closest("[data-compare-remove]");
      if (remove) {
        toggleCompare(remove.getAttribute("data-compare-remove"));
        return;
      }
      if (e.target.closest("[data-compare-open]") || e.target.closest("[data-compare-run]")) {
        openCompare();
        return;
      }
      if (e.target.closest("[data-compare-clear]")) {
        compare = [];
        saveCompare();
        renderCompare();
        return;
      }
      if (e.target.closest("[data-reset-filters]")) {
        state = { q: "", brands: [], bodies: [], maxPrice: 26000000000, maxKm: 60000, minYear: 0, sort: "featured" };
        if (search) search.value = "";
        if (sort) sort.value = "featured";
        if (brandHost) $$("[data-brand]", brandHost).forEach(function (i) { i.checked = false; });
        if (bodyHost) $$("[data-body]", bodyHost).forEach(function (i) { i.checked = false; });
        if (priceRange) priceRange.value = "26";
        if (kmRange) kmRange.value = "60000";
        if (yearFilter) yearFilter.value = "0";
        var priceLabel = $("#priceValue");
        if (priceLabel) priceLabel.textContent = "۲۶ میلیارد";
        var kmLabel = $("#kmValue");
        if (kmLabel) kmLabel.textContent = "۶۰٬۰۰۰ کیلومتر";
        render();
      }
    });
  }

  function init() {
    renderFilters();
    renderCompare();
    render();
    bind();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
