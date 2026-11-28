(function () {
  "use strict";

  var D = window.RAL_DATA || {};
  var RAL = window.RAL;
  if (!RAL) return;

  var $ = RAL.$;
  var esc = RAL.esc;
  var products = D.products || [];
  var state = { q: "", cat: "all", sort: "featured" };

  function categories() {
    var map = {};
    products.forEach(function (p) {
      map[p.cat] = (map[p.cat] || 0) + 1;
    });
    return Object.keys(map).map(function (name) {
      return { name: name, count: map[name] };
    });
  }

  function renderCats() {
    var host = $("#shopCats");
    if (!host) return;
    var cats = categories();
    host.innerHTML =
      '<button class="chip is-active" type="button" data-cat="all">همه محصولات</button>' +
      cats.map(function (c) {
        return '<button class="chip" type="button" data-cat="' + esc(c.name) + '">' +
          esc(c.name) + ' <span class="muted-2">' + RAL.toFa(c.count) + "</span></button>";
      }).join("");
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = products.filter(function (p) {
      var inCat = state.cat === "all" || p.cat === state.cat;
      var hay = (p.name + " " + p.brand + " " + p.cat).toLowerCase();
      return inCat && (!q || hay.indexOf(q) !== -1);
    });
    if (state.sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "rating") list.sort(function (a, b) { return b.rating - a.rating; });
    return list;
  }

  function render() {
    var grid = $("#productGrid");
    var count = $("#shopCount");
    if (!grid) return;
    var list = filtered();

    if (count) count.textContent = RAL.toFa(list.length) + " محصول";

    if (!list.length) {
      grid.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1">' + RAL.icon("search") +
        "<div><b>محصولی پیدا نشد</b><p class=\"small muted-2\">فیلترها یا عبارت جستجو را تغییر دهید.</p></div>" +
        '<button class="btn btn-ghost btn-sm" type="button" data-reset-shop>حذف فیلترها</button></div>';
      return;
    }

    grid.innerHTML = list.map(RAL.cardProduct).join("");
    if (RAL.reveal) RAL.reveal();
  }

  function init() {
    renderCats();
    render();

    var search = $("#shopSearch");
    if (search) {
      search.addEventListener("input", function () {
        state.q = search.value;
        render();
      });
    }

    var sort = $("#shopSort");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        render();
      });
    }

    var cats = $("#shopCats");
    if (cats) {
      cats.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-cat]");
        if (!btn) return;
        state.cat = btn.getAttribute("data-cat");
        RAL.$$(".chip", cats).forEach(function (c) { c.classList.toggle("is-active", c === btn); });
        render();
      });
    }

    document.addEventListener("click", function (e) {
      if (!e.target.closest("[data-reset-shop]")) return;
      state = { q: "", cat: "all", sort: "featured" };
      if (search) search.value = "";
      if (sort) sort.value = "featured";
      if (cats) RAL.$$(".chip", cats).forEach(function (c) { c.classList.toggle("is-active", c.getAttribute("data-cat") === "all"); });
      render();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
