#!/usr/bin/env node
// Raises the cache version of one game by 1.
// It changes CACHE in <ordner>/sw.js and every ?v=N in <ordner>/index.html, so phones load the new files.
// Run it after every change to a game's files.   Usage: node tools/bump-version.js notiz-schredder
const fs = require("fs"), path = require("path");
const id = process.argv[2];
if (!id) { console.error("Usage: node tools/bump-version.js <ordner>"); process.exit(1); }
const dir = path.join(__dirname, "..", id);
const swPath = path.join(dir, "sw.js"), htmlPath = path.join(dir, "index.html");
const sw = fs.readFileSync(swPath, "utf8");
const m = sw.match(/const CACHE = "([\w-]+)-v(\d+)"/);
if (!m) { console.error(`No line 'const CACHE = "<name>-v<N>"' in ${swPath}`); process.exit(1); }
const next = Number(m[2]) + 1;
fs.writeFileSync(swPath, sw.replace(m[0], `const CACHE = "${m[1]}-v${next}"`));
const html = fs.readFileSync(htmlPath, "utf8");
fs.writeFileSync(htmlPath, html.replace(/\?v=\d+/g, `?v=${next}`));
console.log(`${id}: version ${m[2]} -> ${next}`);
