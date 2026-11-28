/* صفحه فهرست هنرمندان */
(function () {
  "use strict";
  var A = window.APP, D = window.DATA;
  var grid = document.getElementById("artists-grid");
  var empty = document.getElementById("artists-empty");
  var search = document.getElementById("a-search");
  var sort = document.getElementById("a-sort");
  var photoOnly = document.getElementById("a-photo");
  var countEl = document.getElementById("artists-count");
  var state = { q: "", sort: "works", photoOnly: false };

  function list() {
    var arr = D.artists.map(function (a) {
      return { a: a, n: A.artworksByArtist(a.id).length };
    }).filter(function (x) { return x.n > 0; });

    if (state.q) {
      var q = A.toEn(state.q).toLowerCase();
      arr = arr.filter(function (x) {
        return (x.a.name + " " + x.a.country + " " + x.a.tags.join(" ")).toLowerCase().indexOf(q) > -1;
      });
    }
    if (state.photoOnly) arr = arr.filter(function (x) { return !!x.a.photo; });

    if (state.sort === "name") arr.sort(function (p, q2) { return p.a.name.localeCompare(q2.a.name, "fa"); });
    else if (state.sort === "country") arr.sort(function (p, q2) { return p.a.country.localeCompare(q2.a.country, "fa") || q2.n - p.n; });
    else arr.sort(function (p, q2) { return q2.n - p.n; });
    return arr;
  }

  function render() {
    var arr = list();
    grid.innerHTML = arr.map(function (x) {
      var a = x.a;
      return '<article class="card card-hover" style="text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center">' +
        '<a href="artist.html?id=' + A.attr(a.id) + '" style="display:contents" aria-label="' + A.attr(a.name) + '">' +
          (a.photo ? A.imgTag(a.photo, a.name, "artist-photo")
                   : '<span class="artist-initials">' + A.esc(A.initials(a.name)) + "</span>") +
        "</a>" +
        '<div><b style="font-size:1rem"><a href="artist.html?id=' + A.attr(a.id) + '">' + A.esc(a.name) + "</a></b>" +
        '<div class="small muted">' + A.esc(a.country) + (a.born ? " · " + A.toFa(a.born) + "–" + A.toFa(a.died) : "") + "</div></div>" +
        '<div class="pill-list" style="justify-content:center">' + a.tags.slice(0, 2).map(function (t) {
          return '<span class="tag">' + A.esc(t) + "</span>";
        }).join("") + "</div>" +
        '<div class="small muted">' + A.toFa(x.n) + " اثر در گالری</div>" +
        '<a class="btn btn-outline btn-sm" href="artist.html?id=' + A.attr(a.id) + '">مشاهده آثار</a>' +
        "</article>";
    }).join("");

    empty.hidden = arr.length > 0;
    grid.hidden = arr.length === 0;
    countEl.innerHTML = "<b>" + A.toFa(arr.length) + "</b> هنرمند";
    A.hydrateIcons(grid);
  }

  search.addEventListener("input", A.debounce(function () { state.q = search.value.trim(); render(); }, 220));
  sort.addEventListener("change", function () { state.sort = sort.value; render(); });
  photoOnly.addEventListener("change", function () { state.photoOnly = photoOnly.checked; render(); });
  render();
})();
