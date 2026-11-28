/* صفحه گالری — فیلتر، مرتب‌سازی، صفحه‌بندی */
(function () {
  "use strict";
  var A = window.APP, D = window.DATA;

  var state = {
    q: A.qs("q", ""),
    cats: (A.qs("cat", "") ? A.qs("cat", "").split(",") : []).filter(Boolean),
    artists: (A.qs("aid", "") ? A.qs("aid", "").split(",") : []).filter(Boolean),
    max: Number(A.toEn(A.qs("max", ""))) || 5000000,
    off: A.qs("off", "") === "1",
    featured: A.qs("feat", "") === "1",
    sort: A.qs("sort", "featured"),
    page: 1,
    perPage: 12,
    view: "cols-4"
  };

  var el = {
    grid: document.getElementById("grid"),
    cats: document.getElementById("f-cats"),
    artists: document.getElementById("f-artists"),
    q: document.getElementById("f-q"),
    price: document.getElementById("f-price"),
    priceLabel: document.getElementById("f-price-label"),
    off: document.getElementById("f-off"),
    featured: document.getElementById("f-featured"),
    sort: document.getElementById("f-sort"),
    count: document.getElementById("results-count"),
    active: document.getElementById("active-filters"),
    empty: document.getElementById("empty"),
    more: document.getElementById("load-more"),
    note: document.getElementById("loaded-note"),
    filters: document.getElementById("filters")
  };

  /* ---------- counts ---------- */
  function countByCat(id) { return D.artworks.filter(function (w) { return w.cat === id; }).length; }
  function countByArtist(id) { return D.artworks.filter(function (w) { return w.artistId === id; }).length; }

  /* ---------- build filter UIs ---------- */
  function buildCats() {
    el.cats.innerHTML = D.categories.map(function (c) {
      var on = state.cats.indexOf(c.id) > -1;
      return '<label class="check"><input type="checkbox" value="' + A.attr(c.id) + '" data-cat' + (on ? " checked" : "") + ">" +
        "<span>" + A.esc(c.title) + '</span><span class="count">' + A.toFa(countByCat(c.id)) + "</span></label>";
    }).join("");
  }
  function buildArtists() {
    var withArt = D.artists.filter(function (a) { return countByArtist(a.id) > 0; });
    el.artists.innerHTML = withArt.map(function (a) {
      var on = state.artists.indexOf(a.id) > -1;
      return '<label class="check"><input type="checkbox" value="' + A.attr(a.id) + '" data-artist' + (on ? " checked" : "") + ">" +
        "<span>" + A.esc(a.name) + '</span><span class="count">' + A.toFa(countByArtist(a.id)) + "</span></label>";
    }).join("");
  }

  /* ---------- filtering ---------- */
  function matches(w) {
    if (state.cats.length && state.cats.indexOf(w.cat) === -1) return false;
    if (state.artists.length && state.artists.indexOf(w.artistId) === -1) return false;
    if (w.price > state.max) return false;
    if (state.off && !w.old) return false;
    if (state.featured && !w.featured) return false;
    if (state.q) {
      var q = A.toEn(state.q).toLowerCase();
      var a = A.artist(w.artistId);
      var hay = (w.title + " " + (a ? a.name : "") + " " + w.year + " " +
        (A.category(w.cat) ? A.category(w.cat).title : "")).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  }

  function sorted(list) {
    var arr = list.slice();
    if (state.sort === "new") arr.reverse();
    else if (state.sort === "popular") arr.sort(function (a, b) { return b.sold - a.sold; });
    else if (state.sort === "price-asc") arr.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "price-desc") arr.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "title") arr.sort(function (a, b) { return a.title.localeCompare(b.title, "fa"); });
    else arr.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.sold - a.sold; });
    return arr;
  }

  /* ---------- render ---------- */
  function render() {
    var all = sorted(D.artworks.filter(matches));
    var shown = all.slice(0, state.page * state.perPage);

    el.grid.className = "art-grid " + state.view;
    el.grid.innerHTML = shown.map(function (w) { return A.artCard(w); }).join("");
    A.hydrateIcons(el.grid);

    el.empty.hidden = all.length > 0;
    el.grid.hidden = all.length === 0;

    el.count.innerHTML = all.length
      ? "<b>" + A.toFa(all.length) + "</b> اثر پیدا شد" + (state.q ? " برای «" + A.esc(state.q) + "»" : "")
      : "نتیجه‌ای یافت نشد";

    if (all.length > shown.length) {
      el.more.hidden = false;
      el.more.textContent = "نمایش " + A.toFa(Math.min(state.perPage, all.length - shown.length)) + " اثر بیشتر";
      el.note.textContent = A.toFa(shown.length) + " از " + A.toFa(all.length) + " اثر نمایش داده شد";
    } else {
      el.more.hidden = true;
      el.note.textContent = all.length ? A.toFa(all.length) + " اثر نمایش داده شد" : "";
    }
    renderActive();
  }

  function renderActive() {
    var pills = [];
    state.cats.forEach(function (c) {
      var cat = A.category(c);
      if (cat) pills.push({ label: cat.title, type: "cat", value: c });
    });
    state.artists.forEach(function (id) {
      var a = A.artist(id);
      if (a) pills.push({ label: a.name, type: "artist", value: id });
    });
    if (state.off) pills.push({ label: "تخفیف‌دار", type: "off" });
    if (state.featured) pills.push({ label: "ویژه", type: "featured" });
    if (state.max < 5000000) pills.push({ label: "تا " + A.priceFull(state.max), type: "max" });
    if (state.q) pills.push({ label: "«" + state.q + "»", type: "q" });

    el.active.innerHTML = pills.map(function (p) {
      return '<span class="filter-pill">' + A.esc(p.label) +
        '<button type="button" data-remove="' + A.attr(p.type) + '" data-value="' + A.attr(p.value || "") + '" aria-label="حذف فیلتر">' +
        window.icon("close", "ico-sm") + "</button></span>";
    }).join("");
    A.hydrateIcons(el.active);
  }

  /* ---------- sync to URL ---------- */
  function syncUrl() {
    var p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.cats.length) p.set("cat", state.cats.join(","));
    if (state.artists.length) p.set("aid", state.artists.join(","));
    if (state.max < 5000000) p.set("max", String(state.max));
    if (state.off) p.set("off", "1");
    if (state.featured) p.set("feat", "1");
    if (state.sort !== "featured") p.set("sort", state.sort);
    var s = p.toString();
    history.replaceState(null, "", s ? "?" + s : location.pathname);
  }

  /* ---------- events ---------- */
  el.cats.addEventListener("change", function (e) {
    var v = e.target.value;
    var i = state.cats.indexOf(v);
    if (e.target.checked && i === -1) state.cats.push(v);
    if (!e.target.checked && i > -1) state.cats.splice(i, 1);
    state.page = 1; syncUrl(); render();
  });
  el.artists.addEventListener("change", function (e) {
    var v = e.target.value;
    var i = state.artists.indexOf(v);
    if (e.target.checked && i === -1) state.artists.push(v);
    if (!e.target.checked && i > -1) state.artists.splice(i, 1);
    state.page = 1; syncUrl(); render();
  });
  el.q.addEventListener("input", A.debounce(function () {
    state.q = el.q.value.trim(); state.page = 1; syncUrl(); render();
  }, 260));
  el.price.addEventListener("input", A.debounce(function () {
    state.max = Number(el.price.value); updatePriceLabel(); state.page = 1; syncUrl(); render();
  }, 200));
  el.off.addEventListener("change", function () { state.off = el.off.checked; state.page = 1; syncUrl(); render(); });
  el.featured.addEventListener("change", function () { state.featured = el.featured.checked; state.page = 1; syncUrl(); render(); });
  el.sort.addEventListener("change", function () { state.sort = el.sort.value; state.page = 1; syncUrl(); render(); });
  el.more.addEventListener("click", function () { state.page++; render(); });

  el.active.addEventListener("click", function (e) {
    var b = e.target.closest("[data-remove]");
    if (!b) return;
    var t = b.getAttribute("data-remove"), v = b.getAttribute("data-value");
    if (t === "cat") state.cats = state.cats.filter(function (x) { return x !== v; });
    if (t === "artist") state.artists = state.artists.filter(function (x) { return x !== v; });
    if (t === "off") { state.off = false; el.off.checked = false; }
    if (t === "featured") { state.featured = false; el.featured.checked = false; }
    if (t === "max") { state.max = 5000000; el.price.value = 5000000; updatePriceLabel(); }
    if (t === "q") { state.q = ""; el.q.value = ""; }
    buildCats(); buildArtists();
    state.page = 1; syncUrl(); render();
  });

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-clear-filters]")) {
      state.cats = []; state.artists = []; state.q = ""; state.max = 5000000;
      state.off = false; state.featured = false; state.page = 1;
      el.q.value = ""; el.price.value = 5000000; el.off.checked = false; el.featured.checked = false;
      buildCats(); buildArtists(); updatePriceLabel(); syncUrl(); render();
      return;
    }
    var v = e.target.closest("[data-view]");
    if (v) {
      state.view = v.getAttribute("data-view");
      Array.prototype.forEach.call(document.querySelectorAll("[data-view]"), function (b) {
        b.style.background = b === v ? "var(--surface-2)" : "";
      });
      render();
      return;
    }
    if (e.target.closest("[data-open-filters]")) {
      el.filters.classList.add("is-open");
      var ov = document.createElement("div");
      ov.className = "drawer is-open"; ov.id = "filter-overlay";
      document.body.appendChild(ov);
      document.body.style.overflow = "hidden";
      ov.addEventListener("click", closeFilters);
      return;
    }
    if (e.target.closest("[data-close-filters]")) closeFilters();
  });

  function closeFilters() {
    el.filters.classList.remove("is-open");
    var ov = document.getElementById("filter-overlay");
    if (ov) ov.remove();
    document.body.style.overflow = "";
  }

  function updatePriceLabel() {
    el.priceLabel.textContent = "تا " + A.priceFull(Number(el.price.value));
  }

  /* ---------- init ---------- */
  buildCats();
  buildArtists();
  el.q.value = state.q;
  el.price.value = state.max;
  el.off.checked = state.off;
  el.featured.checked = state.featured;
  el.sort.value = state.sort;
  updatePriceLabel();
  document.querySelectorAll("[data-view]").forEach(function (b) {
    if (b.getAttribute("data-view") === state.view) b.style.background = "var(--surface-2)";
  });
  render();
})();
