(function () {
  var burger = document.getElementById("burger");
  var menu = document.getElementById("menu");
  var langBtn = document.getElementById("langBtn");
  var toTop = document.getElementById("toTop");
  var form = document.getElementById("contactForm");

  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("open");
      });
    });
  }

  function applyLang(lang) {
    var en = lang === "en";
    document.documentElement.lang = en ? "en" : "fa";
    document.documentElement.dir = en ? "ltr" : "rtl";
    document.querySelectorAll("[data-fa]").forEach(function (el) {
      var value = en ? el.getAttribute("data-en") : el.getAttribute("data-fa");
      if (value !== null) el.textContent = value;
    });
    document.querySelectorAll("[data-ph-fa]").forEach(function (el) {
      el.setAttribute("placeholder", en ? el.getAttribute("data-ph-en") : el.getAttribute("data-ph-fa"));
    });
    if (langBtn) langBtn.textContent = en ? "FA" : "EN";
    try { localStorage.setItem("avin-lang", lang); } catch (e) {}
  }

  var saved = "fa";
  try { saved = localStorage.getItem("avin-lang") || "fa"; } catch (e) {}
  if (saved === "en") applyLang("en");

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      applyLang(document.documentElement.lang === "fa" ? "en" : "fa");
    });
  }

  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("show", window.scrollY > 500);
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = document.getElementById("formNote");
      if (note) note.classList.add("show");
      form.reset();
    });
  }
})();
