(function () {
  "use strict";

  var D = window.RAL_DATA || {};
  var RAL = window.RAL;
  if (!RAL) return;

  function starRow() {
    var out = "";
    for (var i = 0; i < 5; i++) out += RAL.icon("star");
    return '<div class="stars">' + out + "</div>";
  }

  function renderTestimonials() {
    return (D.testimonials || []).map(function (t) {
      return (
        '<article class="quote" data-reveal>' +
          starRow() +
          "<p>«" + RAL.esc(t.text) + "»</p>" +
          '<div class="who">' +
            '<div class="avatar">' + RAL.esc(t.initials) + "</div>" +
            "<div><b>" + RAL.esc(t.name) + "</b><span>" + RAL.esc(t.role) + "</span></div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  function init() {
    var categories = document.getElementById("categoryGrid");
    if (categories) categories.innerHTML = (D.categories || []).map(RAL.cardCategory).join("");

    var cars = document.getElementById("featuredCars");
    if (cars) cars.innerHTML = (D.cars || []).slice(0, 3).map(RAL.cardCar).join("");

    var products = document.getElementById("featuredProducts");
    if (products) {
      var picks = [D.products[0], D.products[1], D.products[2], D.products[3]];
      products.innerHTML = picks.filter(Boolean).map(RAL.cardProduct).join("");
    }

    var testimonials = document.getElementById("testimonials");
    if (testimonials) testimonials.innerHTML = renderTestimonials();

    if (RAL.reveal) RAL.reveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
