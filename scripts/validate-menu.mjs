#!/usr/bin/env node
// Guards the site menu against the 12-26-2026 glitches, in the sleek shell
// (one Menu sheet on every page, public/assets/site.js + site.css):
//  1. Every menu link opens the real page: each href has its own static file,
//     and no SPA router (data-go, data-route, pages templates, site-runtime.js)
//     is left to draw a stale copy (the menu used to open an older Research page).
//  2. No stylesheet can force the menu open: the sheet hides when [hidden], and
//     no rule sets .sx-menu display with !important (the menu stuck open on
//     /terms/ and /terraria/).
//  3. The Menu control answers the keyboard: it is a real <button> with
//     aria-controls="sx-menu" and aria-expanded, and site.js closes the sheet on
//     Escape, on a link, and on back/forward (pageshow).
//
//   npm run validate:menu
import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const fails = [];
let checks = 0;
const check = (ok, msg) => { checks++; if (!ok) fails.push(msg); };

async function htmlFiles(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await htmlFiles(p)));
    else if (e.name === "index.html") out.push(p);
  }
  return out;
}

for (const file of await htmlFiles(PUBLIC)) {
  const rel = path.relative(PUBLIC, file);
  if (rel === path.join("lab", "index.html")) continue; // redirect stub to /terraria/
  const s = await readFile(file, "utf8");
  check(!/data-(?:go|route)=/.test(s), `${rel}: SPA data-go/data-route target left in the page`);
  check(!/const pages=\{|function routeFromPath|site-runtime\.js/.test(s), `${rel}: SPA router or old runtime still loads`);
  const sheet = (s.match(/<nav id="sx-menu"[\s\S]*?<\/nav>/) || [""])[0];
  check(sheet && / hidden>/.test(sheet.slice(0, 120)), `${rel}: menu sheet must ship hidden`);
  for (const [, href] of sheet.matchAll(/href="(\/[^"#?]*)"/g)) {
    const f = href === "/" ? path.join(PUBLIC, "index.html") : path.join(PUBLIC, href, "index.html");
    check(existsSync(f), `${rel}: menu link ${href} has no static page`);
  }
  for (const [btn] of s.matchAll(/<[a-z]+[^>]*class="sx-menubtn"[^>]*>/g)) {
    check(btn.startsWith("<button") && /aria-controls="sx-menu"/.test(btn) && /aria-expanded=/.test(btn), `${rel}: Menu control must be a <button> with aria-controls and aria-expanded`);
  }
}

const room = await readFile(path.join(PUBLIC, "assets", "turtle-room.js"), "utf8");
for (const [btn] of room.matchAll(/<[a-z]+[^>]*data-sx-menu[^>]*>/g)) {
  check(btn.startsWith("<button") && /aria-controls="sx-menu"/.test(btn), "turtle-room.js: Turtle Room Menu must be a <button> controlling #sx-menu");
}

const css = await readFile(path.join(PUBLIC, "assets", "site.css"), "utf8");
check(/\.sx-menu\[hidden\]\{display:none/.test(css), "site.css: .sx-menu[hidden] must hide the sheet");
check(!/\.sx-menu[^{]*\{[^}]*display:[^;}]*!important/.test(css), "site.css: no !important display on .sx-menu (it can pin the menu open)");
for (const f of await readdir(path.join(PUBLIC, "assets"))) {
  if (!f.endsWith(".css") || f === "site.css") continue;
  const s = await readFile(path.join(PUBLIC, "assets", f), "utf8");
  check(!/\.sx-menu[^{]*\{[^}]*display:[^;}]*!important/.test(s), `${f}: no !important display on .sx-menu`);
}

const js = await readFile(path.join(PUBLIC, "assets", "site.js"), "utf8");
check(/e\.key === "Escape"/.test(js), "site.js: Escape must close the menu");
check(/closest\("#sx-menu a"\)/.test(js), "site.js: following a menu link must close the menu");
check(/addEventListener\("pageshow"/.test(js), "site.js: back/forward must never show a stale open menu");

if (fails.length) {
  console.error(`Menu: ${fails.length} of ${checks} checks failed:`);
  for (const f of fails) console.error("  " + f);
  process.exit(1);
}
console.log(`Menu: all ${checks} checks pass.`);
