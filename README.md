# Stowarzyszenie BOCIAN website

A small, multilingual static website for Stowarzyszenie BOCIAN in The Hague. Netlify publishes the files in `public/`; there is no application server or serverless function in this project.

## Project layout

- `public/index.html`, `public/news.html`, and `public/contact.html` are the main pages. `public/404.html` is the not-found page.
- `public/styles.css` contains shared styling. `public/app.js` handles the Polish, English, and Dutch language switcher and shared page behavior.
- `public/news.json` is the canonical news data. `public/news.js` renders it on the home and news pages. The HTML pages also contain a static fallback for browsers where JavaScript or the data request is unavailable; `npm run check` verifies that fallback against the JSON.
- `public/admin/index.html` is a browser-based editor that reads and commits `public/news.json` through GitHub's Contents API.
- `public/_redirects` and `public/_headers` configure Netlify routes and response headers. `netlify.toml` sets `public/` as the publish directory.
- `scripts/check-site.js` checks news data, fallback consistency, local page references, duplicate IDs, and JavaScript syntax.

## Local development

Install the development dependency and start Netlify's local server:

```sh
npm install
npm run start
```

The site is served from `public/`. The news editor requires a GitHub token with repository Contents read/write permission; it is not needed to view or develop the public pages.

## News publishing

The editor's target branch is set by the `bocian-news-branch` meta tag in `public/admin/index.html` (currently `nowa-strona`). Change that value when the intended publishing branch changes. The editor commits updates to `public/news.json`; Netlify deploys the change after its connected Git branch builds.

Keep the static news articles in `public/index.html` and `public/news.html` in sync with `public/news.json`. The site check reports differences so the fallback remains useful if JavaScript is unavailable.

## Available commands

- `npm run check` validates the site files.
- `npm test` runs the same validation.
- `npm run build` currently runs validation; Netlify publishes the static directory directly.
- `npm run start` starts Netlify Dev with `public/` as the site directory.
