// Stowarzyszenie BOCIAN — przełącznik języków PL/EN/NL z zapamiętywaniem wyboru
(function () {
  var LANGS = ["pl", "en", "nl"];
  var KEY = "bocian-lang";

  function detect() {
    try {
      var saved = localStorage.getItem(KEY);
      if (LANGS.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    var nav = (navigator.language || "pl").slice(0, 2).toLowerCase();
    return LANGS.indexOf(nav) !== -1 ? nav : "pl";
  }

  function setLanguage(lang) {
    if (LANGS.indexOf(lang) === -1) lang = "pl";
    document.querySelectorAll("[data-lang-pl]").forEach(function (el) {
      var val = el.getAttribute("data-lang-" + lang);
      if (val !== null) el.textContent = val;
    });
    document.querySelectorAll("[data-lang-pl-html]").forEach(function (el) {
      var val = el.getAttribute("data-lang-" + lang + "-html");
      if (val !== null) el.innerHTML = val;
    });
    document.querySelectorAll("[data-aria-label-pl]").forEach(function (el) {
      var val = el.getAttribute("data-aria-label-" + lang);
      if (val !== null) el.setAttribute("aria-label", val);
    });
    document.querySelectorAll("img.js-logo").forEach(function (img) {
      img.src = lang === "nl" ? "images/bocian_logo_nl.png" : "images/logo-full.png";
    });
    document.documentElement.lang = lang;
    var title = document.body.getAttribute("data-title-" + lang);
    if (title) document.title = title;
    document.querySelectorAll(".lang-switch button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-lang") === lang ? "true" : "false");
    });
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent("bocian:langchange", { detail: lang }));
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".lang-switch button").forEach(function (btn) {
      btn.addEventListener("click", function () { setLanguage(btn.getAttribute("data-set-lang")); });
    });
    setLanguage(detect());

    var toTop = document.querySelector(".to-top");
    if (toTop) {
      window.addEventListener("scroll", function () {
        toTop.classList.toggle("visible", window.scrollY > 400);
      }, { passive: true });
      toTop.addEventListener("click", function () {
        var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      });
    }
  });
})();
