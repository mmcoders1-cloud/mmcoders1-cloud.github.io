/* صفحه پروفایل هنرمند */
(function () {
  "use strict";
  var A = window.APP, D = window.DATA;
  var root = document.getElementById("artist-root");
  var id = A.qs("id", "");
  var a = A.artist(id);

  if (!a) {
    root.innerHTML = '<div class="empty-state">' +
      '<div class="empty-ico" data-icon="alert" data-icon-class="ico-lg"></div>' +
      "<h2>این هنرمند پیدا نشد</h2>" +
      '<p class="muted">ممکن است حذف شده باشد.</p>' +
      '<a class="btn btn-primary" href="artists.html">همه هنرمندان</a></div>';
    A.hydrateIcons(root);
    return;
  }

  var works = A.artworksByArtist(a.id);
  var span = a.born ? A.toFa(a.born) + " — " + A.toFa(a.died) : "";
  document.getElementById("crumb-current").textContent = a.name;
  document.title = a.name + " — آثار و بیوگرافی | گالری‌خانه";
  var md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute("content", a.name + "، هنرمند " + a.country + "؛ " + a.bio);

  var otherArtists = D.artists.filter(function (x) {
    return x.id !== a.id && x.photo && A.artworksByArtist(x.id).length;
  }).slice(0, 4);

  var html = "";
  html += '<div class="artist-hero">';
  html += a.photo ? A.imgTag(a.photo, a.name, "artist-hero-photo", ' width="176" height="176"')
                  : '<span class="artist-hero-fallback">' + A.esc(A.initials(a.name)) + "</span>";
  html += "<div>";
  html += '<span class="eyebrow">' + A.esc(a.country) + (span ? " · " + span : "") + "</span>";
  html += "<h1 style=\"margin-bottom:10px\">" + A.esc(a.name) + "</h1>";
  html += '<p class="lead">' + A.esc(a.bio) + "</p>";
  html += '<div class="artist-tags">' + a.tags.map(function (t) { return '<span class="tag">' + A.esc(t) + "</span>"; }).join("") + "</div>";
  html += '<div class="hero-stats" style="border-top-color:var(--line)">' +
    '<div class="hero-stat"><b>' + A.toFa(works.length) + "</b><span>اثر در گالری</span></div>" +
    '<div class="hero-stat"><b>' + A.toFa(works.reduce(function (n, w) { return n + w.sold; }, 0)) + "</b><span>مجموع فروش</span></div>" +
    '<div class="hero-stat"><b>' + A.toFa(works.filter(function (w) { return w.featured; }).length) + "</b><span>اثر ویژه</span></div>" +
    "</div>";
  html += "</div></div>";

  html += '<section class="section">';
  html += '<div class="row-between section-head" style="max-width:none">' +
    '<div><span class="eyebrow">مجموعه آثار</span><h2>آثار ' + A.esc(a.name) + "</h2></div>" +
    '<a class="link-arrow" href="gallery.html?aid=' + A.attr(a.id) + '">مشاهده در گالری <span data-icon-inline="arrowLeft"></span></a></div>';
  html += '<div class="art-grid cols-4">' + works.map(function (w) { return A.artCard(w); }).join("") + "</div>";
  html += "</section>";

  if (otherArtists.length) {
    html += '<section class="section-sm">' +
      '<div class="section-head"><span class="eyebrow">هنرمندان دیگر</span><h2>شاید این‌ها را هم دوست داشته باشی</h2></div>' +
      '<div class="grid grid-4">' + otherArtists.map(function (x) {
        var n = A.artworksByArtist(x.id).length;
        return '<a class="artist-card" href="artist.html?id=' + A.attr(x.id) + '">' +
          A.imgTag(x.photo, x.name, "artist-photo") +
          "<b>" + A.esc(x.name) + "</b><span>" + A.esc(x.country) + " · " + A.toFa(n) + " اثر</span></a>";
      }).join("") + "</div></section>";
  }

  root.innerHTML = html;
  A.hydrateIcons(root);

  var ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": "Person", name: a.name,
    nationality: a.country, description: a.bio,
    ...(a.photo ? { image: location.origin + location.pathname.replace(/[^/]*$/, "") + a.photo } : {})
  });
  document.head.appendChild(ld);
})();
