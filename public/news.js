// Stowarzyszenie BOCIAN — renderowanie aktualności z /news.json
(function () {
  var BADGES = {
    gold: { pl: "Złoty sponsor", en: "Golden sponsor", nl: "Gouden sponsor" }
  };
  var LOCALES = { pl: "pl-PL", en: "en-GB", nl: "nl-NL" };
  var READ_MORE = { pl: "Czytaj więcej (otwiera się w nowej karcie)", en: "Read more (opens in a new tab)", nl: "Lees meer (opent in een nieuw tabblad)" };
  var items = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(value) {
    if (!value) return "";
    try {
      var u = new URL(value, window.location.origin);
      return u.protocol === "http:" || u.protocol === "https:" ? esc(u.href) : "";
    } catch (e) {
      return "";
    }
  }
  function lang() {
    var l = document.documentElement.lang || "pl";
    return ["pl", "en", "nl"].indexOf(l) !== -1 ? l : "pl";
  }
  function fmtDate(iso, l) {
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return iso;
    return new Intl.DateTimeFormat(LOCALES[l], { day: "numeric", month: "long", year: "numeric" }).format(d);
  }
  function renderInto(el, limit) {
    if (!el || !items) return;
    var l = lang();
    var sorted = items.slice().sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
    if (limit) sorted = sorted.slice(0, limit);
    el.innerHTML = sorted.map(function (it) {
      var title = (it.title && (it.title[l] || it.title.pl)) || "";
      var summary = (it.summary && (it.summary[l] || it.summary.pl)) || "";
      var badge = it.badge && BADGES[it.badge] ? '<span class="badge gold">' + esc(BADGES[it.badge][l]) + "</span>" : "";
      var url = safeUrl(it.url);
      var link = url ? ' <a href="' + url + '" target="_blank" rel="noopener" aria-label="' + esc(READ_MORE[l]) + '">→</a>' : "";
      return '<article class="news-item">' + badge +
        '<time datetime="' + esc(it.date) + '">' + esc(fmtDate(it.date, l)) + "</time>" +
        "<h3>" + esc(title) + "</h3><p>" + esc(summary) + link + "</p></article>";
    }).join("");
  }
  function renderAll() {
    renderInto(document.getElementById("news-list"), 0);
    renderInto(document.getElementById("news-latest"), 2);
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!document.getElementById("news-list") && !document.getElementById("news-latest")) return;
    fetch("/news.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) { items = (data && data.items) || []; renderAll(); })
      .catch(function () { /* statyczna treść zapasowa zostaje widoczna */ });
    document.addEventListener("bocian:langchange", renderAll);
  });
})();
