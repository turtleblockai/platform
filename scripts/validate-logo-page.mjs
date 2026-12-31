#!/usr/bin/env node
// Offline checks for /logo/ (Turtle Logo draft): the parser and block walk match the world pack, and the
// Talk box lines the page hands out rebuild the same blocks. Run: npm run validate:logo-page
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const core = await import(path.join(ROOT, "public/logo/logo-core.js"));
const { runProgram, START, logoLink, programFromHash, PROGRAM_MAX } = await import(path.join(ROOT, "public/logo/logo-run.js"));
const errs = []; let n = 0;
const ok = (c, what) => { n++; if (!c) errs.push(what); };
const keys = cells => cells.map(c => `${c.x},${c.y},${c.z}`).sort().join(" ");
const errLines = r => r.log.filter(e => e.kind === "err");

// 1. The sample square: 40 blocks (FD 10 lays 10 new blocks, the last one lands on the start), and two Talk box lines.
const sq = runProgram("to square\nrepeat 4 [fd 10 rt 90]\nend\nsquare");
ok(sq.count === 40 && sq.errors === 0, `square sample is 40 blocks (got ${sq.count}, ${sq.errors} errors)`);
ok(JSON.stringify(sq.talk) === JSON.stringify(["to square repeat 4 [fd 10 rt 90] end", "square"]), `square Talk box lines (${JSON.stringify(sq.talk)})`);
ok(Object.keys(sq.procSrc).join() === "square", "SQUARE is in the words list");
ok(Math.round(sq.state.x) === 0 && Math.round(sq.state.z) === 0 && sq.state.h === 0, "square comes home facing north");

// 2. Pentagon: 30 cells, the same cells the pack's own walk lays from the same spot.
const pent = runProgram("REPEAT 5 [FD 6 RT 72]");
const packPent = core.runLogo(core.parse("REPEAT 5 [FD 6 RT 72]"), { ...START }, {}, { x: 0, z: 2 });
ok(pent.count === 30, `pentagon is 30 blocks (got ${pent.count})`);
ok(keys(pent.cells) === keys(packPent.cells), "pentagon cells match the pack walk");
ok(new Set(pent.cells.map(c => `${c.x},${c.z}`)).size === 30 && pent.cells.every(c => c.y === START.y), "pentagon: one level, no stacking");

// 3. TO ... END, one line and many lines, a name with a number kept whole (SQ2).
const one = runProgram("to tri repeat 3 [fd 8 rt 120] end\ntri");
ok(one.errors === 0 && one.count > 20 && one.procSrc.tri, "one-line TO ... END teaches TRI");
const sq2 = runProgram("to sq2\nrepeat 4 [fd 5 rt 90]\nend\nsq2");
ok(sq2.errors === 0 && sq2.count === 20, `SQ2 stays one word (got ${sq2.count})`);
const bad = runProgram("to fd5\nfd 1\nend");
ok(errLines(bad).length >= 1, "TO FD5 is refused (reads as FD and a number)");
const open = runProgram("to box\nrepeat 4 [fd 3 rt 90]");
ok(errLines(open).some(e => /still recording/.test(e.msg)), "TO with no END says it is still recording");

// 4. Nested REPEAT, PU/PD, UP, HOME on its own line.
const nest = runProgram("repeat 2 [repeat 4 [fd 3 rt 90] rt 180]");
ok(nest.errors === 0 && nest.count === 23, `nested repeat (got ${nest.count})`);
ok(runProgram("pu fd 5 pd fd 2").count === 2, "PU walks without drawing");
const wall = runProgram("repeat 3 [fd 4 up 1 rt 180]");
ok(wall.count === 15 && Math.max(...wall.cells.map(c => c.y)) === START.y + 3, `UP climbs and lays blocks (got ${wall.count})`);
const home = runProgram("fd 5\nhome\nrt 90 fd 5");
ok(home.errors === 0 && home.count === 10 && home.cells.some(c => c.x === 5 && c.z === 0), "HOME goes back to the start");
ok(errLines(runProgram("fd 5 home")).some(e => /HOME on its own line/.test(e.msg)), "HOME inside a line asks for its own line, like the Turtle");

// 5. Friendly errors.
ok(errLines(runProgram("repeat 4 [fd 5 rt 90")).some(e => /missing a \]/.test(e.msg)), "unmatched [ is caught");
ok(errLines(runProgram("fd 5 ]")).some(e => /Square brackets go after REPEAT/.test(e.msg)), "extra ] is caught");
ok(errLines(runProgram("jump 5")).some(e => /don't know JUMP/.test(e.msg)), "unknown word is caught");
ok(errLines(runProgram("up")).some(e => /needs a number/.test(e.msg)), "UP alone asks for a number");
ok(errLines(runProgram("fd 201")).some(e => /200 is my longest side/.test(e.msg)), "200 per side");
ok(errLines(runProgram("repeat 40 [fd 100 up 1 rt 180]")).some(e => /more than 4000 blocks/.test(e.msg)), "4,000 blocks per line");
const far = runProgram("fd 200");
ok(far.count === 126 && far.clipped, `128 reach from your feet (got ${far.count})`);
ok(runProgram("square").errors === 1, "a word used before it is taught is an error");
const mixed = runProgram("REPEAT4[FD5RT90]\r\n\r\n");
ok(mixed.errors === 0 && mixed.count === 20, "no spaces, caps, CRLF, and blank lines");

// 6. Copy for Turtle: the lines rebuild the same blocks, and each one is a line the Talk box accepts.
for (const src of ["to square\nrepeat 4 [fd 10 rt 90]\nend\nsquare", "fd 5\nhome\nrt 90\nfd 5", "to a\nfd 3\nend\nto b\na rt 90 a\nend\nb\nb", "setpen red\nfd 4\npu\nfd 2\npd\nsetpen stone\nfd 4\ncs\nfd 3"]) {
  const r = runProgram(src), back = runProgram(r.talk.join("\n"));
  ok(keys(back.cells) === keys(r.cells) && back.errors === 0, `Talk box lines rebuild the same blocks: ${JSON.stringify(src)}`);
  const procs = {};
  for (const line of r.talk) {
    const k = core.route(line, { procs });
    if (k.kind === "to") { const to = core.parseTo(line); ok(to.done, `one-line TO ends with END: ${line}`); procs[to.name] = core.parse(to.body, { ...procs, [to.name]: [] }); }
    else ok(k.kind === "logo" || (k.kind === "control" && ["home", "cs"].includes(k.cmd)), `Talk box takes "${line}" (${k.kind})`);
  }
}
ok(runProgram("fd 5\nhome\nfd 5").talk.length === 3, "HOME is never folded into a walk line");
ok(runProgram("fd 5\nrt 90\nfd 5").talk.length === 1, "walk lines fold into one Talk box line");

// 6b. 0.6.0 parity: READ is the Turtle's word (it reads a Book and Quill), so the page refuses TO READ like the Turtle does,
// and a READ line gets a note instead of "I don't know READ".
ok(errLines(runProgram("to read\nfd 1\nend")).some(e => /READ is already one of my words/.test(e.msg)), "TO READ is refused, like the 0.6.0 Turtle");
const rd = runProgram("fd 5\nread\nfd 5");
ok(rd.errors === 0 && rd.log.some(e => e.kind === "note" && /Book and Quill/.test(e.msg)), "READ on its own line gets the book note");
ok(/Book and Quill/.test(readFileSync(path.join(ROOT, "public/logo/index.html"), "utf8")), "Copy for Turtle names the Book and Quill");

// 7. The core is the pack's own code, word for word (when the world repo sits beside this one).
const pack = path.resolve(ROOT, "../turtleblockai-world/packs/turtle_bp/scripts/main.js");
if (existsSync(pack)) {
  const src = readFileSync(pack, "utf8"), body = src.slice(src.indexOf("const LOGO_CAPS"), src.indexOf("// Wires Logo to the world.")).trim();
  ok(readFileSync(path.join(ROOT, "public/logo/logo-core.js"), "utf8").includes(body), "logo-core.js matches the world pack's Logo code");
} else console.log("(world pack not beside this repo; skipped the word-for-word check)");

// 7b. Programs in a link (#program=, from /builds/ "Open it in Turtle Logo"): round trip, and the page opens them in the editor.
const tricky = ["turtle here\nto ring repeat 3 [fd 36 rt 120] end\nsetpen white_concrete pu lt 90 fd 10.3923 rt 90 bk 20 pd\nrepeat 12 [ring pu up 1 pd]", "fd 5 # 100% ? & = + \u00e9", "  fd 1\r\nrt 90  "];
for (const t of tricky) ok(programFromHash(new URL(logoLink(t), "https://turtleblockai.com").hash) === t.replace(/\r\n?/g, "\n"), `link round trip: ${JSON.stringify(t).slice(0, 40)}`);
ok(logoLink("fd 5").startsWith("/logo/#program="), "the link is /logo/#program=...");
ok(programFromHash("#program=%E0%A4%A") === null && programFromHash("#program=") === null && programFromHash("#other=fd") === null && programFromHash("") === null, "a broken, empty, or other hash opens nothing");
ok(programFromHash("#program=" + encodeURIComponent("fd 1\n".repeat(PROGRAM_MAX))) === null, `a program over ${PROGRAM_MAX} characters opens nothing`);
{
  const { default: jsdom } = await import("jsdom");
  const html = readFileSync(path.join(ROOT, "public/logo/index.html"), "utf8"), prog = tricky[0];
  const dom = new jsdom.JSDOM(html, { url: "https://turtleblockai.com" + logoLink(prog), pretendToBeVisual: true });
  const w = dom.window;
  w.HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } }); };
  for (const k of ["window", "document", "navigator", "HTMLElement", "Event", "localStorage", "location", "history", "requestAnimationFrame"]) Object.defineProperty(globalThis, k, { value: k === "window" ? w : w[k], configurable: true, writable: true });
  await import(path.join(ROOT, "public/logo/logo.js") + "?v=test");
  const want = runProgram(prog), page = w.__turtleLogo.last();
  ok(w.document.getElementById("code").value === prog, "/logo/ opens the linked program in the editor");
  ok(page && page.count === want.count && want.count === 1224 && page.errors === 0, `/logo/ runs the linked Triangle to ${want.count} blocks (${page && page.count})`);
  ok(w.location.hash === "" && w.localStorage.getItem("tb-logo-draft-program") === prog, "the link goes back to plain /logo/ and the program is kept, so a reload keeps your edits");
  ok(/\.log li\.note\{white-space:pre-line\}/.test(html), "HELP shows one idea per line, like the Turtle");
  w.location.hash = "#program=" + encodeURIComponent("fd 3"); w.dispatchEvent(new w.HashChangeEvent("hashchange"));
  ok(w.document.getElementById("code").value === "fd 3" && w.__turtleLogo.last().count === 3, "a second link while the page is open loads too");
}

// 7c. Say it once (Design check line 1): the Draft badge carries the draft state, so the lede does not repeat it.
{
  const html = readFileSync(path.join(ROOT, "public/logo/index.html"), "utf8");
  const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
  ok((main.match(/<span class="draft">Draft<\/span>/g) || []).length === 1, "the page shows one Draft badge");
  ok(!/this page is a draft|still changing/i.test(main.replace(/<[^>]+>/g, " ")), "the page copy does not repeat the Draft badge in a sentence");
}

// 8. Walls: nothing on the page talks to a server or names one.
const page = ["index.html", "logo.js", "logo-run.js", "logo-core.js"].map(f => readFileSync(path.join(ROOT, "public/logo", f), "utf8")).join("\n");
ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|analytics|gtag|\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b|:19132/.test(page), "no network calls, analytics, or server address");
ok(!/\u2014/.test(readFileSync(path.join(ROOT, "public/logo/index.html"), "utf8")), "no em dashes in the page copy");

if (errs.length) { console.error(`Logo page: ${errs.length} of ${n} checks failed:\n  ${errs.join("\n  ")}`); process.exit(1); }
console.log(`Logo page: all ${n} checks pass.`);
