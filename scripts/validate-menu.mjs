#!/usr/bin/env node
// Guards the site menu against the 12-26-2026 glitches:
//  1. An SPA template must never shadow a page that has its own static file
//     (the menu used to open an older Research page than /research/ does).
//  2. Every data-route and data-go target must resolve: an SPA template that is
//     prerendered, or a STATIC_ROUTES entry that loads the real page.
//  3. Any stylesheet that forces the menu grid open with !important must also
//     hide it in the phone compact state with !important (the menu stuck open
//     on /terms/ and /terraria/).
//  4. The phone menu header answers Enter and Space, on every page that has it.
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

const builder = await readFile(path.join(ROOT, "scripts", "build-static-pages.mjs"), "utf8");
const routesBlock = builder.slice(builder.indexOf("export const ROUTES = {"), builder.indexOf("};", builder.indexOf("export const ROUTES = {")));
const ROUTES = Object.fromEntries([...routesBlock.matchAll(/^\s*([a-z]+):\s*"/gm)].map((m) => [m[1], true]));
const index = await readFile(path.join(PUBLIC, "index.html"), "utf8");
const pagesBlock = index.slice(index.indexOf("const pages={"), index.indexOf("function routeFromPath"));
const templates = [...pagesBlock.matchAll(/^\s*([a-z]+):\(\)=>/gm)].map((m) => m[1]);
const staticMatch = index.match(/const STATIC_ROUTES=\{([^}]*)\}/);
const staticRoutes = staticMatch ? Object.fromEntries([...staticMatch[1].matchAll(/([a-z]+):'([^']+)'/g)].map((m) => [m[1], m[2]])) : {};

for (const t of templates) {
  check(t === "home" || Object.hasOwn(ROUTES, t), `SPA template "${t}" is not prerendered, so it shadows /${t}/ (add it to ROUTES or drop it)`);
  check(!Object.hasOwn(staticRoutes, t), `"${t}" is both an SPA template and a STATIC_ROUTES page`);
}
for (const [name, url] of Object.entries(staticRoutes)) {
  check(existsSync(path.join(PUBLIC, url, "index.html")), `STATIC_ROUTES ${name} -> ${url} has no static file`);
}
const targets = new Set([...index.matchAll(/data-(?:go|route)="([^"]+)"/g)].map((m) => m[1]));
for (const t of targets) {
  check(templates.includes(t) || Object.hasOwn(staticRoutes, t), `data-go/data-route "${t}" has no SPA template and no static route`);
}

for (const css of ["site-chrome.css", "standalone-shell.css"]) {
  const s = await readFile(path.join(PUBLIC, "assets", css), "utf8");
  if (/\.navgrid\{display:grid!important/.test(s)) {
    check(/\.panel\.compact \.navgrid\{display:none!important/.test(s), `${css} forces .navgrid open with !important but has no !important compact rule`);
  }
}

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
  const s = await readFile(file, "utf8");
  if (!s.includes('id="panelhead"')) continue;
  const rel = path.relative(PUBLIC, file);
  check(/panelhead\.addEventListener\('keydown'/.test(s), `${rel}: menu header has no Enter/Space handler`);
  check(!/href="\/research\/" data-route=/.test(s), `${rel}: Research card is intercepted by the SPA router`);
}

if (fails.length) {
  console.error(`Menu: ${fails.length} of ${checks} checks failed:`);
  for (const f of fails) console.error("  " + f);
  process.exit(1);
}
console.log(`Menu: all ${checks} checks pass.`);
