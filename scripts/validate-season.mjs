// Guards the home folio season line (12-31-2026): season.js maps every month to the right quarter season,
// the home page marks its folio season and ships a well-formed fallback, and the Times issue season stays fixed.
import { readFileSync } from "node:fs";
import vm from "node:vm";
// season.js is a plain browser script; run it with a module object so it hands back its functions
const mod = { exports: {} };
vm.runInNewContext(readFileSync(new URL("../public/assets/season.js", import.meta.url), "utf8"), { module: mod, Intl, Date });
const { seasonFor, current } = mod.exports;
let fail = 0;
const check = (ok, msg) => { if (!ok) { fail++; console.error("FAIL " + msg); } };
const want = { 1: "Winter 2027", 2: "Winter 2027", 3: "Spring 2027", 4: "Spring 2027", 5: "Spring 2027", 6: "Summer 2027", 7: "Summer 2027", 8: "Summer 2027", 9: "Fall 2027", 10: "Fall 2027", 11: "Fall 2027", 12: "Winter 2028" };
for (const [m, s] of Object.entries(want)) check(seasonFor(2027, +m) === s, `month ${m} of 2027 should be ${s}, got ${seasonFor(2027, +m)}`);
// Pacific time: 12-01-2026 06:30 UTC is still 11-30 in Los Angeles, so Fall 2026; 12-01-2026 09:00 UTC is Winter 2027
check(current(new Date("2026-12-01T06:30:00Z")) === "Fall 2026", "Pacific date before UTC turns the month");
check(current(new Date("2026-12-01T09:00:00Z")) === "Winter 2027", "December 2026 reads Winter 2027");
const home = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const m = home.match(/<span data-season>([^<]*)<\/span>/);
check(m, "home folio has a data-season span");
if (m) check(/^(Winter|Spring|Summer|Fall) 20\d\d$/.test(m[1]), `home fallback "${m?.[1]}" is a season and year`);
check(home.includes('<script src="/assets/season.js'), "home loads season.js");
const times = readFileSync(new URL("../public/times/index.html", import.meta.url), "utf8");
check(!times.includes("data-season"), "the Times keeps its issue season (no data-season)");
if (m && m[1] !== current()) console.log(`note: home fallback reads ${m[1]}; visitors see ${current()} once the script runs. Update the fallback when convenient.`);
if (fail) { console.error(`validate-season: ${fail} failed`); process.exit(1); }
console.log("validate-season: ok");
