(function () {
  var REPO = "wfm125m/STOWARZYSZENIE-BOCIAN";
  var BRANCH = (document.querySelector('meta[name="bocian-news-branch"]') || {}).content || "nowa-strona";
  var PATH = "public/news.json";
  var LANGS = ["pl", "en", "nl"];
  var LANG_KEY = "bocian-lang";
  var TEXT = {
    pl: {
      languageGroup: "Wybór języka", heading: "Panel aktualności BOCIANA", branchLabel: "Gałąź edycji:",
      branchInfo: "Zmiany zapisują się w pliku public/news.json na tej gałęzi. Zostaną opublikowane na stronie produkcyjnej tylko wtedy, gdy jest to gałąź publikowana przez Netlify.",
      connectHeading: "1. Połącz z GitHubem", tokenInfo: "Panel potrzebuje tokenu GitHub z uprawnieniem zapisu do tego repozytorium. Token zostaje w pamięci tej karty przeglądarki (sessionStorage) i jest wysyłany wyłącznie do API GitHub.",
      tokenCreate: "Utwórz token:", githubTokens: "GitHub → Fine-grained tokens", tokenScope: "— dostęp tylko do repozytorium", tokenPermission: ", uprawnienie Contents: Read and write.",
      tokenPaste: "Wklej token poniżej i kliknij „Wczytaj aktualności”.", tokenPlaceholder: "github_pat_…", loadButton: "Wczytaj aktualności", forgetButton: "Zapomnij token",
      newEntryHeading: "2. Nowy wpis", dateLabel: "Data", badgeLabel: "Wyróżnienie", noBadge: "brak", goldBadge: "Złoty sponsor", polish: "Polski", titleLabel: "Tytuł", textLabel: "Treść",
      urlLabel: "Link (opcjonalnie)", urlPlaceholder: "https://…", translationNote: "Pola EN/NL możesz zostawić puste — strona pokaże wtedy wersję polską.",
      publishButton: "Opublikuj wpis", saveButton: "Zapisz zmiany", cancelButton: "Anuluj edycję", currentEntriesHeading: "3. Obecne wpisy", loadPrompt: "Wczytaj aktualności, aby zobaczyć listę.",
      noEntries: "Brak wpisów.", untitled: "(bez tytułu)", editButton: "Edytuj", deleteButton: "Usuń", confirmDelete: "Usunąć wpis „{title}”?",
      tokenMissing: "Wklej najpierw token GitHub.", loading: "Wczytuję…", loaded: "Wczytano {count} wpisów.", loadError: "Błąd wczytywania: {error}",
      needLoad: "Najpierw wczytaj aktualności tokenem GitHub.", invalidUrl: "Podaj prawidłowy adres zaczynający się od http:// lub https://.",
      published: "Opublikowano. Netlify opublikuje zmianę po zakończeniu wdrożenia.", deleted: "Usunięto. Netlify opublikuje zmianę po zakończeniu wdrożenia.",
      saveError: "Błąd zapisu: {error}", tokenForgot: "Token usunięty z pamięci karty.", commitDelete: "News: deleted entry", commitSave: "News: {title}"
    },
    en: {
      languageGroup: "Language selection", heading: "BOCIAN News Editor", branchLabel: "Editing branch:",
      branchInfo: "Changes are saved to public/news.json on this branch. They will appear on the production site only if Netlify publishes this branch.",
      connectHeading: "1. Connect to GitHub", tokenInfo: "The editor needs a GitHub token with write access to this repository. The token stays in this browser tab (sessionStorage) and is sent only to the GitHub API.",
      tokenCreate: "Create a token:", githubTokens: "GitHub → Fine-grained tokens", tokenScope: "— limit access to repository", tokenPermission: ", with Contents: Read and write permission.",
      tokenPaste: "Paste the token below and select “Load news”.", tokenPlaceholder: "github_pat_…", loadButton: "Load news", forgetButton: "Forget token",
      newEntryHeading: "2. New entry", dateLabel: "Date", badgeLabel: "Badge", noBadge: "none", goldBadge: "Golden sponsor", polish: "Polish", titleLabel: "Title", textLabel: "Text",
      urlLabel: "Link (optional)", urlPlaceholder: "https://…", translationNote: "You can leave the English or Dutch fields empty; the site will show the Polish text instead.",
      publishButton: "Publish entry", saveButton: "Save changes", cancelButton: "Cancel editing", currentEntriesHeading: "3. Current entries", loadPrompt: "Load the news to see the list.",
      noEntries: "No entries.", untitled: "(untitled)", editButton: "Edit", deleteButton: "Delete", confirmDelete: "Delete “{title}”?",
      tokenMissing: "Enter a GitHub token first.", loading: "Loading…", loaded: "Loaded {count} entries.", loadError: "Could not load news: {error}",
      needLoad: "Load the news with a GitHub token first.", invalidUrl: "Enter a valid address starting with http:// or https://.",
      published: "Published. Netlify will deploy the change when the build finishes.", deleted: "Deleted. Netlify will deploy the change when the build finishes.",
      saveError: "Could not save: {error}", tokenForgot: "Token removed from this browser tab.", commitDelete: "News: deleted entry", commitSave: "News: {title}"
    },
    nl: {
      languageGroup: "Taalkeuze", heading: "Nieuwsbeheer BOCIAN", branchLabel: "Bewerkingsbranch:",
      branchInfo: "Wijzigingen worden opgeslagen in public/news.json op deze branch. Ze verschijnen alleen op de productiesite als Netlify deze branch publiceert.",
      connectHeading: "1. Verbinden met GitHub", tokenInfo: "De editor heeft een GitHub-token nodig met schrijfrechten voor deze repository. Het token blijft in dit browsertabblad (sessionStorage) en wordt alleen naar de GitHub-API verstuurd.",
      tokenCreate: "Maak een token aan:", githubTokens: "GitHub → Fine-grained tokens", tokenScope: "— beperk de toegang tot deze repository", tokenPermission: ", met de machtiging Contents: Read and write.",
      tokenPaste: "Plak het token hieronder en kies ‘Nieuws laden’.", tokenPlaceholder: "github_pat_…", loadButton: "Nieuws laden", forgetButton: "Token vergeten",
      newEntryHeading: "2. Nieuw bericht", dateLabel: "Datum", badgeLabel: "Label", noBadge: "geen", goldBadge: "Gouden sponsor", polish: "Pools", titleLabel: "Titel", textLabel: "Tekst",
      urlLabel: "Link (optioneel)", urlPlaceholder: "https://…", translationNote: "U kunt de Engelse en Nederlandse velden leeg laten; de Poolse tekst wordt dan op de site getoond.",
      publishButton: "Bericht publiceren", saveButton: "Wijzigingen opslaan", cancelButton: "Bewerken annuleren", currentEntriesHeading: "3. Huidige berichten", loadPrompt: "Laad het nieuws om de lijst te bekijken.",
      noEntries: "Geen berichten.", untitled: "(zonder titel)", editButton: "Bewerken", deleteButton: "Verwijderen", confirmDelete: "Bericht ‘{title}’ verwijderen?",
      tokenMissing: "Voer eerst een GitHub-token in.", loading: "Laden…", loaded: "{count} berichten geladen.", loadError: "Nieuws laden mislukt: {error}",
      needLoad: "Laad eerst het nieuws met een GitHub-token.", invalidUrl: "Voer een geldig adres in dat begint met http:// of https://.",
      published: "Gepubliceerd. Netlify voert de wijziging door zodra de build klaar is.", deleted: "Verwijderd. Netlify voert de wijziging door zodra de build klaar is.",
      saveError: "Opslaan mislukt: {error}", tokenForgot: "Token verwijderd uit dit browsertabblad.", commitDelete: "Nieuws: bericht verwijderd", commitSave: "Nieuws: {title}"
    }
  };
  var state = { items: [], sha: null, editIndex: -1 };
  var language = "pl";
  var $ = function (id) { return document.getElementById(id); };

  function t(key, vars) {
    var value = (TEXT[language] && TEXT[language][key]) || TEXT.pl[key] || key;
    Object.keys(vars || {}).forEach(function (name) { value = value.replace("{" + name + "}", vars[name]); });
    return value;
  }
  function status(key, isError, vars) {
    var element = $("status");
    element.textContent = t(key, vars);
    element.className = "status" + (isError ? " error" : "");
    element.style.display = "block";
  }
  function token() { return sessionStorage.getItem("bocian-gh-token") || ""; }
  function setLanguage(next) {
    language = LANGS.indexOf(next) === -1 ? "pl" : next;
    document.documentElement.lang = language;
    document.querySelectorAll("[data-i18n]").forEach(function (element) {
      element.textContent = t(element.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (element) {
      element.placeholder = t(element.getAttribute("data-i18n-placeholder"));
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach(function (element) {
      element.setAttribute("aria-label", t(element.getAttribute("data-i18n-aria-label")));
    });
    document.title = document.body.getAttribute("data-title-" + language);
    document.querySelectorAll("[data-set-lang]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-set-lang") === language ? "true" : "false");
    });
    try { localStorage.setItem(LANG_KEY, language); } catch (e) {}
    if (state.sha) render();
  }
  function initialLanguage() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (LANGS.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    var browser = (navigator.language || "pl").slice(0, 2).toLowerCase();
    return LANGS.indexOf(browser) !== -1 ? browser : "pl";
  }
  function api(method, body) {
    return fetch("https://api.github.com/repos/" + REPO + "/contents/" + PATH + (method === "GET" ? "?ref=" + encodeURIComponent(BRANCH) : ""), {
      method: method,
      headers: { "Authorization": "Bearer " + token(), "Accept": "application/vnd.github+json", "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (response) {
      return response.json().then(function (json) { if (!response.ok) throw new Error(json.message || ("HTTP " + response.status)); return json; });
    });
  }
  function b64decode(value) { return decodeURIComponent(escape(atob(value.replace(/\n/g, "")))); }
  function b64encode(value) { return btoa(unescape(encodeURIComponent(value))); }
  function load() {
    var entered = $("token").value.trim();
    if (entered) sessionStorage.setItem("bocian-gh-token", entered);
    if (!token()) { status("tokenMissing", true); return; }
    status("loading");
    api("GET").then(function (json) {
      state.sha = json.sha;
      state.items = (JSON.parse(b64decode(json.content)).items || []);
      render(); status("loaded", false, { count: state.items.length });
    }).catch(function (error) { status("loadError", true, { error: error.message }); });
  }
  function save(message) {
    var payload = { message: message, branch: BRANCH, sha: state.sha, content: b64encode(JSON.stringify({ items: state.items }, null, 2)) };
    return api("PUT", payload).then(function (json) { state.sha = json.content.sha; });
  }
  function render() {
    var box = $("entries");
    if (!state.items.length) { box.innerHTML = ""; var empty = document.createElement("p"); empty.className = "note"; empty.textContent = t("noEntries"); box.appendChild(empty); return; }
    box.innerHTML = "";
    state.items.slice().sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); }).forEach(function (item) {
      var index = state.items.indexOf(item);
      var entry = document.createElement("div"); entry.className = "entry";
      var heading = document.createElement("h3"); heading.textContent = (item.title && (item.title[language] || item.title.pl)) || t("untitled");
      var summary = document.createElement("p"); summary.textContent = (item.date || "") + " — " + ((item.summary && (item.summary[language] || item.summary.pl)) || "");
      var row = document.createElement("div"); row.className = "row";
      var edit = document.createElement("button"); edit.className = "btn btn-green"; edit.textContent = t("editButton"); edit.onclick = function () { startEdit(index); };
      var remove = document.createElement("button"); remove.className = "btn"; remove.textContent = t("deleteButton");
      remove.style.cssText = "border:2px solid var(--red);color:var(--red);background:#fff";
      remove.onclick = function () {
        if (!confirm(t("confirmDelete", { title: (item.title && item.title.pl) || "" }))) return;
        state.items.splice(index, 1);
        save(t("commitDelete")).then(function () { render(); status("deleted"); })
          .catch(function (error) { status("saveError", true, { error: error.message }); load(); });
      };
      row.appendChild(edit); row.appendChild(remove);
      entry.appendChild(heading); entry.appendChild(summary); entry.appendChild(row); box.appendChild(entry);
    });
  }
  function startEdit(index) {
    var item = state.items[index]; state.editIndex = index;
    $("f-date").value = item.date || ""; $("f-badge").value = item.badge || "";
    $("f-title-pl").value = (item.title && item.title.pl) || ""; $("f-summary-pl").value = (item.summary && item.summary.pl) || "";
    $("f-title-en").value = (item.title && item.title.en) || ""; $("f-summary-en").value = (item.summary && item.summary.en) || "";
    $("f-title-nl").value = (item.title && item.title.nl) || ""; $("f-summary-nl").value = (item.summary && item.summary.nl) || "";
    $("f-url").value = item.url || "";
    $("saveBtn").textContent = t("saveButton"); $("cancelEditBtn").hidden = false;
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function resetEditor() {
    state.editIndex = -1; $("entryForm").reset(); $("saveBtn").textContent = t("publishButton"); $("cancelEditBtn").hidden = true;
  }

  document.addEventListener("DOMContentLoaded", function () {
    $("branchName").textContent = BRANCH;
    setLanguage(initialLanguage());
    document.querySelectorAll("[data-set-lang]").forEach(function (button) {
      button.addEventListener("click", function () { setLanguage(button.getAttribute("data-set-lang")); });
    });
    $("entryForm").addEventListener("submit", function (event) {
      event.preventDefault();
      if (!token() || !state.sha) { status("needLoad", true); return; }
      var url = $("f-url").value.trim();
      if (url) {
        try {
          var parsed = new URL(url);
          if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("Unsafe protocol");
        } catch (error) { status("invalidUrl", true); return; }
      }
      var item = {
        date: $("f-date").value, badge: $("f-badge").value,
        title: { pl: $("f-title-pl").value.trim(), en: $("f-title-en").value.trim(), nl: $("f-title-nl").value.trim() },
        summary: { pl: $("f-summary-pl").value.trim(), en: $("f-summary-en").value.trim(), nl: $("f-summary-nl").value.trim() },
        url: url
      };
      if (state.editIndex >= 0) state.items[state.editIndex] = item; else state.items.push(item);
      save(t("commitSave", { title: item.title.pl })).then(function () { resetEditor(); render(); status("published"); })
        .catch(function (error) { status("saveError", true, { error: error.message }); load(); });
    });
    $("cancelEditBtn").addEventListener("click", resetEditor);
    $("loadBtn").addEventListener("click", load);
    $("forgetBtn").addEventListener("click", function () {
      sessionStorage.removeItem("bocian-gh-token"); $("token").value = ""; status("tokenForgot");
    });
    if (token()) load();
  });
})();
