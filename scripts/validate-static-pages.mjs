#!/usr/bin/env node
// Static pages guard for the sleek shell (12-26-2026). Same promise the old
// prerender check kept: every route is real static HTML at its own path, with
// its content in the page itself (no JavaScript needed to read it), and its own
// title, description, canonical, and Open Graph tags. The SPA prerender
// (scripts/build-static-pages.mjs) is retired; pages come from scripts/sleek/.
//
//   npm run validate:static-pages
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const ORIGIN = "https://turtleblockai.com";
// Content pages (the old prerendered routes plus the pages that were always static).
const CONTENT = ["/", "/try/", "/about/", "/worldspec/", "/charter/", "/research/", "/research/library/", "/build/",
  "/steamhamlet/", "/reeducation/", "/terraria/", "/privacy/", "/terms/", "/disclaimer/"];
// Open Graph cards: every sitemap page carries one (12-28-2026; /research/, /research/library/,
// /terraria/, /terms/ and the four tool pages added then), with image alt text and no em dash.
const TOOLS = ["/today/", "/toolkit/", "/logo/", "/builds/"];
const OG = new Set([...CONTENT, ...TOOLS]);
const fails = []; let checks = 0;
const check = (ok, msg) => { checks++; if (!ok) fails.push(msg); };
const attr = (s, re) => (s.match(re) || [])[1];
const titles = new Map();

for (const route of [...CONTENT, ...TOOLS]) {
  const file = route === "/" ? path.join(PUBLIC, "index.html") : path.join(PUBLIC, route, "index.html");
  check(existsSync(file), `${route}: no static file`);
  if (!existsSync(file)) continue;
  const s = await readFile(file, "utf8");
  const title = attr(s, /<title>([^<]+)<\/title>/);
  check(title && title.trim(), `${route}: no <title>`);
  if (title) { check(!titles.has(title), `${route}: title "${title}" repeats ${titles.get(title)}`); titles.set(title, route); }
  check(attr(s, /<meta name="description" content="([^"]+)"/), `${route}: no meta description`);
  check(attr(s, /<link rel="canonical" href="([^"]+)"/) === ORIGIN + route, `${route}: canonical is not ${ORIGIN + route}`);
  if (OG.has(route)) {
    for (const k of ["og:title", "og:description", "og:url", "og:image", "og:image:alt"]) check(new RegExp(`<meta property="${k}" content="[^"]+"`).test(s), `${route}: no ${k}`);
    for (const k of ["twitter:card", "twitter:image", "twitter:image:alt"]) check(new RegExp(`<meta name="${k}" content="[^"]+"`).test(s), `${route}: no ${k}`);
    check(attr(s, /<meta property="og:url" content="([^"]+)"/) === ORIGIN + route, `${route}: og:url is not ${ORIGIN + route}`);
    const head = s.slice(0, s.indexOf("</head>"));
    check(!/[\u2014\u2013]/.test(head), `${route}: em or en dash in the page head`);
    const img = attr(s, /<meta property="og:image" content="https:\/\/turtleblockai\.com(\/[^"]+)"/);
    check(img && existsSync(path.join(PUBLIC, img)), `${route}: og:image is not a file on the site`);
  }
  if (CONTENT.includes(route)) {
    const main = attr(s, /<main id="main"[^>]*>([\s\S]*?)<\/main>/) || "";
    const words = main.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    check(/<h1[\s>]/.test(main), `${route}: no <h1> in the static HTML`);
    check(words >= 40, `${route}: only ${words} words in the static HTML (content must not need JavaScript)`);
  }
}

// Old Build Log address: a real 301 to /build/ (12-28-2026), not the home fallback.
const redirects = existsSync(path.join(PUBLIC, "_redirects")) ? await readFile(path.join(PUBLIC, "_redirects"), "utf8") : "";
for (const from of ["/build-log", "/build-log/"]) check(new RegExp(`^${from.replace(/\//g, "\\/")}\\s+\\/build\\/\\s+301\\s*$`, "m").test(redirects), `_redirects: ${from} is not a 301 to /build/`);

if (fails.length) { console.error(`Static pages: ${fails.length} of ${checks} checks failed:`); for (const f of fails) console.error("  " + f); process.exit(1); }
console.log(`Static pages: all ${checks} checks pass.`);
