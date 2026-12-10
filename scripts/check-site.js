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

const newsPath = path.join(publicDir, "news.json");
check(fs.existsSync(newsPath), "Brakuje public/news.json");

if (fs.existsSync(newsPath)) {
  let news;
  try {
    news = JSON.parse(fs.readFileSync(newsPath, "utf8"));
  } catch (error) {
    errors.push("public/news.json: " + error.message);
  }

  if (news && Array.isArray(news.items)) {
    for (const item of news.items) {
      check(!/testowy wpis/i.test(JSON.stringify(item)), "public/news.json zawiera wpis testowy");
      if (item.url) {
        try {
          const url = new URL(item.url);
          check(url.protocol === "http:" || url.protocol === "https:", "Niebezpieczny adres URL: " + item.url);
        } catch (error) {
          errors.push("Nieprawidłowy adres URL w news.json: " + item.url);
        }
      }
    }
  } else {
    errors.push("public/news.json musi zawierać tablicę items");
  }
}

for (const file of walk(publicDir).filter((file) => file.endsWith(".js"))) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) errors.push(path.relative(root, file) + ": " + result.stderr.trim());
}

if (errors.length) {
  console.error("Validation failed:");
  for (const error of errors) console.error("- " + error);
  process.exit(1);
}

console.log("Site validation passed.");
