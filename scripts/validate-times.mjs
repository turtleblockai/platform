// Guards /times/ before Issue 1 (12-31-2026): the coming-soon slot is there and readable, nothing links to the draft,
// headings step down in order, every image has alt text, and the Times keeps its fixed issue season.
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../public/times/index.html", import.meta.url), "utf8");
const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
let fail = 0;
const check = (ok, msg) => { if (!ok) { fail++; console.error("FAIL " + msg); } };
check(/<p class="stamp">Coming soon<\/p>/.test(main), "the Issue 1 slot carries its Coming soon stamp");
check(/<h2 id="issue-1">Issue 1, Winter 2027<\/h2>/.test(main), "the slot names Issue 1, Winter 2027");
check(/class="issue-when"/.test(main), "the slot says where the issue will be");
// no link to the draft: no PDF, no worker preview host, no times draft path, no link out of the page body except site pages
const hrefs = [...main.matchAll(/href="([^"]*)"/g)].map(m => m[1]);
for (const h of hrefs) check(h.startsWith("/") && !/\.pdf|draft|times-v1n1|workers\.dev/i.test(h), `main links only to site pages, not the draft: ${h}`);
check(!/workers\.dev|\.pdf|times-v1n1/i.test(html), "the page names no draft host or file anywhere");
// headings in order: one h1, no level skipped
const lv = [...main.matchAll(/<h([1-6])[\s>]/g)].map(m => +m[1]);
check(lv.filter(l => l === 1).length === 1 && lv[0] === 1, "one h1, first");
lv.forEach((l, i) => i && check(l <= lv[i - 1] + 1, `heading h${lv[i - 1]} -> h${l} skips a level`));
for (const m of main.matchAll(/<img\b[^>]*>/g)) check(/\balt="[^"]+"/.test(m[0]), "every Times image has alt text: " + m[0].slice(0, 80));
check(!html.includes("data-season"), "the Times keeps its issue season (no data-season)");
check(!/\u2014|\u2013/.test(main), "no em or en dashes in the Times copy");
if (fail) { console.error(`validate-times: ${fail} failed`); process.exit(1); }
console.log("validate-times: ok");
