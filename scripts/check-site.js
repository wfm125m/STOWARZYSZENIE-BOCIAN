const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const errors = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function getAttribute(tag, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = tag.match(new RegExp("\\b" + escaped + "\\s*=\\s*([\\\"'])(.*?)\\1", "i"));
  return match ? decodeHtml(match[2]) : null;
}

function resolveLocalReference(reference, sourceFile) {
  let pathname = reference.split(/[?#]/, 1)[0];
  try {
    pathname = decodeURIComponent(pathname);
  } catch (error) {
    return null;
  }

  let target = !pathname
    ? sourceFile
    : pathname.startsWith("/")
      ? path.join(publicDir, pathname.slice(1))
      : path.resolve(path.dirname(sourceFile), pathname);
  target = path.normalize(target);

  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, "index.html");
  } else if (!path.extname(target) && fs.existsSync(target + ".html")) {
    // Netlify serves page.html at the matching extensionless URL.
    target += ".html";
  }
  return target;
}

function checkHtmlReferences(file, html) {
  const ids = new Set();
  const duplicateIds = new Set();
  for (const match of html.matchAll(/\bid\s*=\s*(["'])(.*?)\1/gi)) {
    if (ids.has(match[2])) duplicateIds.add(match[2]);
    ids.add(match[2]);
  }
  for (const id of duplicateIds) {
    check(false, path.relative(root, file) + " has duplicate id: " + id);
  }

  for (const match of html.matchAll(/<(?:a|area|link|script|img|source|iframe|form)\b[^>]*>/gi)) {
    const tag = match[0];
    const tagName = tag.match(/^<([a-z]+)/i)[1].toLowerCase();
    const attribute = tagName === "form" ? "action" : ["script", "img", "source", "iframe"].includes(tagName) ? "src" : "href";
    const reference = getAttribute(tag, attribute);
    if (!reference || /^(?:[a-z][a-z0-9+.-]*:|\/\/|data:|mailto:|tel:|javascript:)/i.test(reference)) continue;

    const target = resolveLocalReference(reference, file);
    if (!target || !target.startsWith(publicDir + path.sep) && target !== path.join(publicDir, "index.html")) {
      check(false, path.relative(root, file) + " has invalid local " + attribute + ": " + reference);
      continue;
    }
    check(fs.existsSync(target) && fs.statSync(target).isFile(), path.relative(root, file) + " links to missing file: " + reference);

    const fragment = reference.split("#")[1];
    if (fragment && fs.existsSync(target) && path.extname(target) === ".html") {
      const targetHtml = target === file ? html : fs.readFileSync(target, "utf8");
      const decodedFragment = decodeURIComponent(fragment);
      const hasFragment = new RegExp("\\b(?:id|name)\\s*=\\s*([\\\"'])" + decodedFragment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\1", "i").test(targetHtml);
      check(hasFragment, path.relative(root, file) + " links to missing fragment: " + reference);
    }
  }
}

function checkNewsFallback(news) {
  const sorted = news.items.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const pages = [
    { file: "index.html", limit: 2 },
    { file: "news.html", limit: sorted.length }
  ];

  for (const page of pages) {
    const file = path.join(publicDir, page.file);
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, "utf8");
    const articles = [...html.matchAll(/<article\b[^>]*class=["'][^"']*\bnews-item\b[^"']*["'][^>]*>([\s\S]*?)<\/article>/gi)];
    const expected = sorted.slice(0, page.limit);
    check(articles.length === expected.length, "public/" + page.file + " fallback has " + articles.length + " news items; public/news.json has " + expected.length + " expected here");

    expected.slice(0, articles.length).forEach((item, index) => {
      const article = articles[index][1];
      const heading = (article.match(/<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]>/i) || [""])[0];
      const summary = (article.match(/<p\b[^>]*>[\s\S]*?<\/p>/i) || [""])[0];
      const dateTag = (article.match(/<time\b[^>]*>/i) || [""])[0];
      check(getAttribute(dateTag, "datetime") === item.date, "public/" + page.file + " fallback date differs from news.json at item " + (index + 1));

      for (const language of ["pl", "en", "nl"]) {
        const title = getAttribute(heading, "data-lang-" + language);
        const text = getAttribute(summary, "data-lang-" + language);
        const expectedTitle = (item.title && (item.title[language] || item.title.pl)) || "";
        const expectedSummary = (item.summary && (item.summary[language] || item.summary.pl)) || "";
        check(title === expectedTitle, "public/" + page.file + " fallback " + language + " title differs from news.json at item " + (index + 1));
        check(text === expectedSummary, "public/" + page.file + " fallback " + language + " summary differs from news.json at item " + (index + 1));
      }
    });
  }
}

const files = fs.existsSync(publicDir) ? walk(publicDir) : [];
const newsPath = path.join(publicDir, "news.json");
check(fs.existsSync(newsPath), "Missing public/news.json");

let news;
if (fs.existsSync(newsPath)) {
  try {
    news = JSON.parse(fs.readFileSync(newsPath, "utf8"));
  } catch (error) {
    errors.push("public/news.json: " + error.message);
  }

  if (news && Array.isArray(news.items)) {
    for (const [index, item] of news.items.entries()) {
      check(item && typeof item === "object", "public/news.json item " + (index + 1) + " must be an object");
      if (!item || typeof item !== "object") continue;
      check(/^\d{4}-\d{2}-\d{2}$/.test(item.date || "") && !Number.isNaN(Date.parse(item.date)), "Invalid date in public/news.json item " + (index + 1));
      check(!/testowy wpis/i.test(JSON.stringify(item)), "public/news.json contains a test entry");
      for (const field of ["title", "summary"]) {
        check(item[field] && typeof item[field].pl === "string" && item[field].pl.trim(), "public/news.json item " + (index + 1) + " needs a Polish " + field);
      }
      if (item.url) {
        try {
          const url = new URL(item.url);
          check(url.protocol === "http:" || url.protocol === "https:", "Unsafe URL: " + item.url);
        } catch (error) {
          errors.push("Invalid URL in public/news.json: " + item.url);
        }
      }
    }
    checkNewsFallback(news);
  } else {
    errors.push("public/news.json must contain an items array");
  }
}

for (const file of files.filter((entry) => entry.endsWith(".html"))) {
  checkHtmlReferences(file, fs.readFileSync(file, "utf8"));
}

for (const file of files.filter((entry) => entry.endsWith(".js"))) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) errors.push(path.relative(root, file) + ": " + result.stderr.trim());
}

if (errors.length) {
  console.error("Site validation failed:");
  for (const error of errors) console.error("- " + error);
  process.exit(1);
}

console.log("Site validation passed.");
