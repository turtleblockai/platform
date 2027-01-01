// Guards the name and the Quests page name (12-31-2026, Bryan's yes): the site says "TurtleBlockAI" as one word,
// and the /today/ page is "Discovery Quests" everywhere it is named (menu, quick nav, home button, links, titles).
// Past Build Log entry text keeps its history (individual quest titles like "Quest 4: ..." are fine everywhere).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
const root = new URL("..", import.meta.url).pathname;
let fail = 0, files = 0;
const check = (ok, msg) => { if (!ok) { fail++; console.error("FAIL " + msg); } };
const walk = (d, out = []) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (!["node_modules", ".git"].includes(n)) walk(p, out); } else out.push(p); } return out; };
const TEXT = /\.(html|js|mjs|ts|css|svg|json|xml|txt|webmanifest|py)$/;
const targets = [...walk(join(root, "public")), ...walk(join(root, "src")), join(root, "scripts/sleek/build.py"), join(root, "scripts/build-static-pages.mjs")].filter(p => TEXT.test(p));
// Two-word (or spaced, hyphenated, non-breaking) forms of the name; the capitals world name TURTLEBLOCKAI is one word and passes.
const TWO_WORD = /turtle\s*block[\s\u00a0\-_]+ai\b/gi;
const OLD_QUEST = /Today[’']s Turtle Quest/g;
for (const p of targets) {
  files++;
  const s = readFileSync(p, "utf8"), rel = relative(root, p);
  for (const m of s.matchAll(TWO_WORD)) check(false, `${rel}: two-word name "${m[0]}" at ${m.index}`);
  // Old Quests page names: never in chrome; past Build Log entries (src/buildLog.ts, site-runtime.js data, /build/ entries) may keep history.
  const history = /src\/buildLog\.ts$|assets\/site-runtime\.js$|public\/build\/index\.html$/.test(rel);
  if (!history) for (const m of s.matchAll(OLD_QUEST)) check(false, `${rel}: old Quests name "${m[0]}"`);
}
// Every link to the Quests page, on every page, is labeled Discovery Quests (a menu tile may add its small caption span).
for (const p of walk(join(root, "public")).filter(p => p.endsWith(".html"))) {
  const s = readFileSync(p, "utf8"), rel = relative(root, p);
  const history = rel === "public/build/index.html";
  const chrome = history ? (s.match(/<header class="sx-head"[\s\S]*?<\/header>|<footer class="sx-foot"[\s\S]*?<\/footer>/g) || []).join("") : s;
  for (const m of chrome.matchAll(/<a\b[^>]*href="(?:https:\/\/turtleblockai\.com)?\/today\/(?:#[^"]*)?"[^>]*>([\s\S]*?)<\/a>/g)) {
    const label = m[1].replace(/<span>[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, "").trim();
    check(label === "Discovery Quests", `${rel}: link to /today/ reads "${label}", want "Discovery Quests"`);
  }
  const quick = s.match(/<nav class="sx-quick"[^>]*>[\s\S]*?<\/nav>/);
  if (quick) check(/>Discovery Quests<\/a>/.test(quick[0]) && !/>Quests<\/a>/.test(quick[0]), `${rel}: quick nav names the Quests page Discovery Quests`);
  if (/<header class="sx-head"/.test(s)) check(/<span>TurtleBlockAI<\/span><\/a>/.test(s), `${rel}: header brand reads TurtleBlockAI`);
}
const today = readFileSync(join(root, "public/today/index.html"), "utf8");
check(/<title>Discovery Quests[^<]*TurtleBlockAI<\/title>/.test(today), "/today/ title is Discovery Quests with the one-word name");
check(/og:title" content="Discovery Quests · TurtleBlockAI"/.test(today), "/today/ og:title");
const home = readFileSync(join(root, "public/index.html"), "utf8");
check(/<h1 class="mast-name">TurtleBlockAI<\/h1>/.test(home), "home masthead nameplate is TurtleBlockAI");
check(/og:site_name" content="TurtleBlockAI"/.test(home), "home og:site_name");
if (fail) { console.error(`validate-brand-name: ${fail} failed`); process.exit(1); }
console.log(`validate-brand-name: ok (${files} files)`);
