#!/usr/bin/env node
// Checks the whole collection. Run it before every commit:  node tools/check.js
// The GitHub workflow runs it too, and it stops the deploy when a check fails.
//
// File checks (each game in spiele.json, plus vorlage/):
//   - index.html, manifest.webmanifest and sw.js exist; the manifest uses relative paths
//   - CACHE in sw.js is "<ordner>-v<N>" and every ?v= in index.html is N
//   - the service worker deletes only its own old caches (all games share one origin)
//   - every local file in index.html and in the FILES list of sw.js exists
//   - every literal localStorage key starts with the folder name (old keys: see LEGACY_KEYS)
//   - references to the owner's study (STUDY_WORDS, lecturers of notiz-schredder) appear only in STUDY_GAMES
// Browser checks (Chromium, phone and desktop size):
//   - the start page shows one card per game
//   - each game loads with no JavaScript errors, no failed requests and no sideways scrolling
// Screenshots go to tools/out/ (ignored by git).
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = path.join(__dirname, "..");
const OUT = path.join(__dirname, "out");
const LEGACY_KEYS = { "notiz-schredder": ["noteshredder-save-v1", "welcome-seen"] };
// References to the owner's study belong only to these games (AGENTS.md, rule 10).
// General study words (Student, Mensa, Klausur ...) are allowed everywhere.
const STUDY_GAMES = ["notiz-schredder"];
const STUDY_WORDS = /\b(DHBW|Mechatroni\w*|TMT ?19|T[123]000|Theoriephase|Praxisphase|Klassenchat\w*|Kornfuzius|Günnemann|Cremers)/;
// The lecturer names of notiz-schredder are its own jokes: other games must not use them.
const LECTURERS = [...new Set([...fs.readFileSync(path.join(ROOT, "notiz-schredder/js/data.js"), "utf8").matchAll(/lecturer:\s*"([^"]+)"/g)].map((m) => m[1]))];
const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);

const registry = JSON.parse(fs.readFileSync(path.join(ROOT, "spiele.json"), "utf8")).spiele;
const ids = registry.map((s) => s.id);
if (new Set(ids).size !== ids.length) fail("spiele.json", "an id is used twice");
for (const s of registry) for (const k of ["id", "name", "emoji", "beschreibung"]) if (!s[k]) fail("spiele.json", `game ${s.id || "?"} has no "${k}"`);

function localRefs(html) {
  const refs = [];
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const r = m[1];
    if (/^(https?:|mailto:|#|data:|\.\.\/)/.test(r) || r === "./") continue;
    refs.push(r.split(/[?#]/)[0]);
  }
  return refs;
}

function checkGame(id) {
  const dir = path.join(ROOT, id);
  for (const f of ["index.html", "manifest.webmanifest", "sw.js"]) if (!fs.existsSync(path.join(dir, f))) { fail(id, `${f} is missing`); return; }
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  const sw = fs.readFileSync(path.join(dir, "sw.js"), "utf8");
  let man;
  try { man = JSON.parse(fs.readFileSync(path.join(dir, "manifest.webmanifest"), "utf8")); } catch (e) { fail(id, "manifest.webmanifest is not valid JSON"); }
  if (man) {
    if (man.start_url !== "./" || man.scope !== "./") fail(id, 'manifest needs "start_url": "./" and "scope": "./"');
    for (const ic of man.icons || []) if (!fs.existsSync(path.join(dir, ic.src))) fail(id, `manifest icon ${ic.src} is missing`);
  }
  const m = sw.match(/const CACHE = "([\w-]+)-v(\d+)"/);
  if (!m) fail(id, 'sw.js needs a line: const CACHE = "<ordner>-v<N>"');
  else {
    if (m[1] !== id) fail(id, `CACHE name must start with "${id}-v", not "${m[1]}-v"`);
    const vs = [...html.matchAll(/\?v=(\d+)/g)].map((x) => x[1]);
    if (!vs.length) fail(id, "index.html links CSS/JS without ?v=N");
    if (vs.some((v) => v !== m[2])) fail(id, `?v= in index.html (${[...new Set(vs)].join(", ")}) does not match CACHE version ${m[2]}. Run: node tools/bump-version.js ${id}`);
  }
  if (!/startsWith\(/.test(sw)) fail(id, "sw.js must delete only its own caches (filter keys with startsWith)");
  for (const r of localRefs(html)) if (!fs.existsSync(path.join(dir, r))) fail(id, `index.html links ${r}, but the file is missing`);
  const files = sw.match(/const FILES = \[([\s\S]*?)\]/);
  if (files) for (const f of [...files[1].matchAll(/"([^"]+)"/g)].map((x) => x[1])) if (f !== "./" && !fs.existsSync(path.join(dir, f))) fail(id, `sw.js FILES lists ${f}, but the file is missing`);
  const jsFiles = [];
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!["vendor", "tools", "node_modules"].includes(e.name)) walk(p); } else if (e.name.endsWith(".js") && e.name !== "sw.js") jsFiles.push(p); } })(dir);
  if (!STUDY_GAMES.includes(id)) {
    for (const f of [...jsFiles, path.join(dir, "index.html"), path.join(dir, "README.md")]) {
      if (!fs.existsSync(f)) continue;
      fs.readFileSync(f, "utf8").split("\n").forEach((line, n) => {
        const m = line.match(STUDY_WORDS) || [LECTURERS.find((l) => line.includes(l))].filter(Boolean);
        if (m.length) fail(id, `study reference "${m[0]}" in ${path.relative(ROOT, f)}:${n + 1}. Study jokes belong only in ${STUDY_GAMES.join(", ")} (AGENTS.md rule 10)`);
      });
    }
  }
  for (const f of jsFiles) {
    const src = fs.readFileSync(f, "utf8");
    const consts = Object.fromEntries([...src.matchAll(/const (\w+) = "([^"]+)"/g)].map((x) => [x[1], x[2]]));
    for (const k of src.matchAll(/localStorage\.(?:setItem|getItem|removeItem)\(\s*(?:"([^"]+)"|([A-Z_]+))/g)) {
      const key = k[1] || consts[k[2]];
      if (!key) continue;
      if (!key.startsWith(id + ":") && !(LEGACY_KEYS[id] || []).includes(key)) fail(id, `localStorage key "${key}" in ${path.relative(ROOT, f)} must start with "${id}:"`);
    }
  }
}
for (const id of [...ids, "vorlage"]) checkGame(id);

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  let chromium, devices;
  try { ({ chromium, devices } = require("playwright")); } catch (e) { console.warn("Playwright is not installed: only the file checks ran."); return finish(); }
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`;
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const sizes = [["handy", { ...devices["Pixel 7"], deviceScaleFactor: 1 }], ["desktop", { viewport: { width: 1280, height: 800 } }]];
  for (const [label, opts] of sizes) {
    const ctx = await browser.newContext({ ...opts, serviceWorkers: "block" });
    const page = await ctx.newPage();
    await page.goto(base); await page.waitForTimeout(500);
    const cards = await page.locator(".spiel").count();
    if (cards !== registry.length) fail(`start page (${label})`, `shows ${cards} games, spiele.json has ${registry.length}`);
    await page.screenshot({ path: path.join(OUT, `start-${label}.png`) });
    await page.close();
    for (const id of [...ids, "vorlage"]) {
      const p = await ctx.newPage();
      const where = `${id} (${label})`;
      p.on("pageerror", (e) => fail(where, `JavaScript error: ${e.message}`));
      p.on("console", (m) => { if (m.type() === "error") fail(where, `console error: ${m.text()}`); });
      p.on("requestfailed", (r) => { if (r.url().startsWith(base)) fail(where, `request failed: ${r.url().slice(base.length)}`); });
      p.on("response", (r) => { if (r.url().startsWith(base) && r.status() >= 400) fail(where, `HTTP ${r.status()}: ${r.url().slice(base.length)}`); });
      await p.goto(base + id + "/"); await p.waitForTimeout(1200);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 1) fail(where, `page is ${over}px wider than the screen`);
      await p.screenshot({ path: path.join(OUT, `${id}-${label}.png`) });
      await p.close();
    }
    await ctx.close();
  }
  await browser.close();
  server.close();
  finish();
})();

function finish() {
  if (errors.length) { console.error(`✗ ${errors.length} problem(s):\n  - ` + errors.join("\n  - ")); process.exit(1); }
  console.log(`✓ All checks passed (${registry.length} game(s) + vorlage). Screenshots: tools/out/`);
}
