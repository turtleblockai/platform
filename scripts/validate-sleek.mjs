#!/usr/bin/env node
// Sleek shell guard (live since 12-26-2026).
//   npm run validate:sleek
// Every page: one shared header and menu that lists every page, current page
// marked once, shared site.css and site.js, no old SPA menu or runtime.
// Content pages: no inline <style>. Privacy wording carried word for word.
// Walls: no Coalition-family links, no server address.
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const MENU = ["/try/", "/logo/", "/builds/", "/toolkit/", "/today/", "/terraria/", "/about/", "/worldspec/", "/charter/", "/research/",
  "/research/library/", "/build/", "/times/", "/steamhamlet/", "/reeducation/", "/privacy/", "/terms/", "/disclaimer/"];
const TOOLS = new Set(["/today/", "/toolkit/", "/logo/", "/builds/"]);
const UNDER13 = "The Playground is for people 13 and up, or younger learners working with a teacher or parent, who sets up and submits their work.";
const CONTACT = 'Questions or requests about your data: <a href="mailto:privacy@turtleblockai.com">privacy@turtleblockai.com</a>';
const WALLS = [/culvercity(?:coalition|election|records|gov)\b/i, /\b(?:19132|19133|25565)\b/, /save-?overland/i, /save-?sepulveda/i, /\b(?:\d{1,3}\.){3}\d{1,3}\b/, /\bvultr\b/i, /meloncube/i, /passcode/i];

const SITE = "https://turtleblockai.com";
const sitemap = await readFile(path.join(PUBLIC, "sitemap.xml"), "utf8");
const robots = await readFile(path.join(PUBLIC, "robots.txt"), "utf8");
const fails = []; let checks = 0;
const check = (ok, msg) => { checks++; if (!ok) fails.push(msg); };
async function pages(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await pages(p)));
    else if (e.name === "index.html") out.push(p);
  }
  return out;
}
for (const file of await pages(PUBLIC)) {
  const rel = "/" + path.relative(PUBLIC, path.dirname(file)).replace(/\\/g, "/");
  const route = rel === "/" ? "/" : rel + "/";
  if (route === "/lab/") continue; // redirect stub
  const s = await readFile(file, "utf8");
  check((s.match(/class="sx-head"/g) || []).length === 1, `${route}: needs exactly one shared header`);
  const menu = (s.match(/<nav id="sx-menu"[\s\S]*?<\/nav>/) || [""])[0];
  for (const href of MENU) check(menu.includes(`href="${href}"`), `${route}: menu is missing ${href}`);
  const current = (menu.match(/aria-current="page"/g) || []).length;
  check(current === (MENU.includes(route) ? 1 : 0), `${route}: menu marks ${current} current pages`);
  check(/\/assets\/site\.css\?v=/.test(s) && /\/assets\/site\.js\?v=/.test(s), `${route}: shared site.css and site.js`);
  check(!/navpanel|site-runtime\.js|site-chrome\.css|standalone-shell\.css/.test(s), `${route}: still carries the old menu or runtime`);
  check(!/noindex/i.test(s), `${route}: live pages must not carry noindex`);
  const canon = (s.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  check(canon === SITE + route, `${route}: canonical is ${canon}, want ${SITE + route}`);
  check(sitemap.includes(`<loc>${SITE}${route}</loc>`), `${route}: missing from sitemap.xml`);
  if (!TOOLS.has(route)) check(!/<style[\s>]/.test(s) && !/ style="/.test(s), `${route}: inline CSS on a content page`);
  for (const w of WALLS) check(!w.test(s.replace(/fonts\.googleapis\.com[^"]*/g, "")), `${route}: wall pattern ${w}`);
}
check(robots.includes(`Sitemap: ${SITE}/sitemap.xml`) && !/Disallow:\s*\/\s*$/m.test(robots), "robots.txt: allows the site and points at the sitemap");
for (const loc of sitemap.match(/<loc>[^<]*<\/loc>/g) || []) check(loc.startsWith(`<loc>${SITE}/`), `sitemap: off-site ${loc}`);
const privacy = await readFile(path.join(PUBLIC, "privacy", "index.html"), "utf8");
const disclaimer = await readFile(path.join(PUBLIC, "disclaimer", "index.html"), "utf8");
check(privacy.includes(UNDER13), "privacy: under-13 line word for word");
check(privacy.includes(CONTACT), "privacy: data contact line word for word");
// Try It rebuild (12-27-2026): Talk sits in the /try/ page, consent wording matches /privacy/ word for word,
// the request contract is unchanged, and the Turtle Room on / carries one link into Minecraft.
const homeJs = await readFile(path.join(PUBLIC, "assets", "turtle-home.js"), "utf8");
const talkJs = await readFile(path.join(PUBLIC, "assets", "turtle-talk.js"), "utf8");
const tryPage = await readFile(path.join(PUBLIC, "try", "index.html"), "utf8");
const home = await readFile(path.join(PUBLIC, "index.html"), "utf8");
const consentHtml = (tryPage.match(/<label class="tk-consent">[\s\S]*?<\/label>/) || [""])[0];
check(/<section [^>]*id="talk"/.test(tryPage) && /<section [^>]*class="tk"/.test(tryPage), "/try/: Talk panel in the page");
check(tryPage.indexOf('id="talk"') < tryPage.indexOf('id="terraria-entry"'), "/try/: Talk box comes before the Terrarium box");
check(consentHtml.includes(UNDER13), "/try/: consent carries the /privacy/ under-13 line word for word");
// Dataset clause (Bryan yes 12-27-2026 8:43 PM): the whole consent sentence matches /privacy/'s wording, word for word.
const DATASET_CLAUSE = "future research or evaluation datasets";
const CONSENT_SENTENCE = 'I understand that my submissions may be retained and used for TurtleBlock AI research, evaluation, improvement, and ' + DATASET_CLAUSE + ' under the <a href="/privacy/">Privacy Notice</a>.';
check(privacy.includes("and improve TurtleBlock AI, Turtle, WorldSpec, related educational tools, and " + DATASET_CLAUSE + "."), "privacy: dataset clause word for word");
check(consentHtml.includes(CONSENT_SENTENCE), "/try/: consent sentence matches /privacy/ dataset clause word for word");
check(!/training\/evaluation/.test(consentHtml + homeJs + talkJs), "Try It: consent still says training/evaluation");
check(consentHtml.includes('<a href="/privacy/">Privacy Notice</a>'), "/try/: consent links the Privacy Notice by its /privacy/ name");
check(!/Privacy Notice v\d/.test(tryPage + homeJs + talkJs), "Try It: consent names a notice version /privacy/ does not show");
check(!/13 or up, or working with/.test(tryPage + homeJs + talkJs), "Try It: old short age line still present");
check(/<button class="tk-send"[^>]*\bdisabled\b[^>]*>/.test(tryPage), "/try/: Send starts closed until consent");
check(/\/assets\/turtle-talk\.js\?v=/.test(tryPage) && !/turtle-room\.js/.test(tryPage), "/try/: loads the Talk script, not the full-screen room");
for (const k of ["utterance", "anonymous_session_id", "consent_version: \"0.1\"", "worldspec_version: \"0.1\""])
  check(talkJs.includes(k) && talkJs.includes('"/api/turtle/converse"'), `turtle-talk.js: request contract keeps ${k}`);
check(/consent\.checked/.test(talkJs), "turtle-talk.js: sends only after consent");
check(/<a class="tk-cam" href="\/terraria\/"/.test(tryPage), "/try/: Turtle Cam glimpse links /terraria/");
// Home leads with Turtle Logo (12-27-2026): a typed Logo line first, the drawing and the Minecraft blocks side by side,
// run by /logo/'s own engine and views, and one next step into Minecraft. The full-screen Draw room is retired.
const lh = (home.match(/<section id="logo-home"[\s\S]*?<\/section>/) || [""])[0];
check(lh && home.indexOf('id="logo-home"') < home.indexOf("<h1"), "/: Turtle Logo section leads the page, before the title");
check(/<textarea id="lh-in"[^>]*>repeat 4 \[fd 70 rt 90\]<\/textarea>/.test(lh), "/: typed Logo line starts with repeat 4 [fd 70 rt 90]");
check(/<label class="lh-label" for="lh-in">/.test(lh), "/: the Logo line has a visible, inviting label");
check(/id="lh-flat"/.test(lh) && /id="lh-iso"/.test(lh), "/: Logo drawing and Minecraft blocks panes");
check(/<a id="lh-go" class="lh-go" href="\/logo\/\?send=1">Take your Turtle into Minecraft/.test(lh), "/: one next step takes the Turtle into Minecraft");
check(/<a href="\/try\/">Or talk with Turtle in plain words<\/a>/.test(lh), "/: Talk with Turtle stays a secondary link");
check(!/<button/.test(lh) && !/NOTICE|KNOCK|RETREAT|ROAM/.test(lh), "/: typed Logo, no buttons or companion moves on the first screen");
check(/\/assets\/turtle-home\.js\?v=/.test(home) && !/turtle-room/.test(home), "/: loads the Logo home script, not the full-screen room");
check(/from "\/logo\/logo-run\.js\?v=/.test(homeJs) && /from "\/logo\/logo-view\.js\?v=/.test(homeJs), "turtle-home.js: reuses /logo/'s engine and views");
check(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|\/api\//.test(homeJs), "turtle-home.js: nothing leaves the device");
check(disclaimer.includes(CONTACT), "disclaimer: data contact line word for word");

// Research links restored from the old template (12-26-2026): present, same text, open in a new tab.
const research = await readFile(path.join(PUBLIC, "research", "index.html"), "utf8");
for (const [href, text] of [
  ["https://github.com/turtleblockai/platform/blob/main/worldspec/Dr_Bryan_P_Sanders_TurtleBlockAI_Taxonomy.md", "Ontology architecture"],
  ["https://scholar.google.com/scholar?q=%22Bryan+P.+Sanders%22+education", "Google Scholar"],
  ["https://www.cateweb.org/journals/november-2023/", "California English issue"],
  ["https://www.researchgate.net/publication/376893403_STEAMHAMLET_is_school_2051", "Read the vignette"],
  ["https://www.researchgate.net/publication/375769340_Engaging_with_AI_--_A_radical_shift_for_the_future_today_It's_already_yesterday", "Article copy"],
]) check(research.includes(`<a class="pill" href="${href}" rel="noopener noreferrer" target="_blank">${text}</a>`), `/research/: missing restored link ${text}`);

if (fails.length) { console.error(`Sleek: ${fails.length} of ${checks} checks failed:`); for (const f of fails) console.error("  " + f); process.exit(1); }
console.log(`Sleek: all ${checks} checks pass.`);
