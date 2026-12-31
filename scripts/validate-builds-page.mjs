#!/usr/bin/env node
// Offline checks for /builds/ (Turtle Builds in every shape). Run: npm run validate:builds-page
// For every number of sides from 3 to 64: the footprint has no gaps or clipped corners, the yard never closes,
// the gallery depth clamp holds, the MakeCode the page copies builds the blocks the page draws, Cut it open cuts,
// and the Copy for Turtle lines walk through the world pack's own Logo (logo-core.js) under its limits.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import jsdom from "jsdom";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const B = await import(pathToFileURL(path.join(ROOT, "public/builds/builds-core.js")).href);
// The same URLs the page imports (with their ?v=), so these checks share one copy of the core with builds-core.js, as the browser does.
const BC = readFileSync(path.join(ROOT, "public/builds/builds-core.js"), "utf8"), ver = f => (BC.match(new RegExp(f.replace(".", "\\.") + '(\\?v=[^"]*)"')) || [])[1] || "";
const core = await import(pathToFileURL(path.join(ROOT, "public/logo/logo-core.js")).href + ver("logo-core.js"));
const { START, PLAYER, runProgram, programFromHash } = await import(pathToFileURL(path.join(ROOT, "public/logo/logo-run.js")).href + ver("logo-run.js"));
const errs = []; let n = 0;
const ok = (c, what) => { n++; if (!c) { errs.push(what); if (errs.length > 60) { report(); } } };
function report() { if (errs.length) { console.error(`Builds page: ${errs.length} of ${n} checks failed:\n  ${errs.slice(0, 60).join("\n  ")}`); process.exit(1); } }
const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const nb8 = (set, c) => { const [x, z] = c.split(",").map(Number); return N8.filter(([dx, dz]) => set.has(`${x + dx},${z + dz}`)).length; };
function oneLoop(set) {
  if (!set.size) return false;
  const seen = new Set(), todo = [set.values().next().value];
  while (todo.length) { const c = todo.pop(); if (seen.has(c)) continue; seen.add(c); const [x, z] = c.split(",").map(Number); for (const [dx, dz] of N8) { const k = `${x + dx},${z + dz}`; if (set.has(k) && !seen.has(k)) todo.push(k); } }
  return seen.size === set.size && [...set].every(c => nb8(set, c) >= 2);
}
// Closed: one 8-connected piece where every block touches two others, except at most one spur per sharp corner.
function closed(set, corners) {
  if (!set.size) return false;
  const seen = new Set(), todo = [set.values().next().value];
  while (todo.length) { const c = todo.pop(); if (seen.has(c)) continue; seen.add(c); const [x, z] = c.split(",").map(Number); for (const [dx, dz] of N8) { const k = `${x + dx},${z + dz}`; if (set.has(k) && !seen.has(k)) todo.push(k); } }
  const spurs = [...set].filter(c => nb8(set, c) < 2).length;
  return seen.size === set.size && spurs <= (corners <= 4 ? corners : 0);
}
// The ideal polygon, worked out here on its own (not from the page): vertices around the middle, then a point-inside test.
function polygon(nn, s) {
  let x = 0, z = 0, h = 0; const v = [];
  for (let i = 0; i < nn; i++) { v.push([x, z]); x += s * Math.sin(h * Math.PI / 180); z -= s * Math.cos(h * Math.PI / 180); h += 360 / nn; }
  const cx = v.reduce((t, q) => t + q[0], 0) / nn, cz = v.reduce((t, q) => t + q[1], 0) / nn;
  return v.map(([a, b]) => [a - cx, b - cz]);
}
// Signed distance inside (positive) from the nearest side line, for a convex polygon walked clockwise on screen.
function inside(V, px, pz) {
  let m = Infinity;
  for (let i = 0; i < V.length; i++) { const [x1, z1] = V[i], [x2, z2] = V[(i + 1) % V.length]; const ex = x2 - x1, ez = z2 - z1, L = Math.hypot(ex, ez); m = Math.min(m, ((px - x1) * ez - (pz - z1) * ex) / L * -1); }
  return m;
}

// 1. Every number of sides: ranges, footprints, yard, depth clamp, Turtle lines.
let runs = 0, splits = 0, clamps = 0, maxLine = 0;
const turtleOut = {};
for (let nn = B.N_MIN; nn <= B.N_MAX; nn++) {
  const { lo, hi } = B.sideRange(nn);
  ok(lo <= hi, `${nn} sides: side range ${lo} to ${hi}`);
  ok(B.circumradius(nn, hi) <= B.R_CAP + 1e-9 && B.apothem(nn, lo) >= B.A_MIN - 1e-9, `${nn} sides: range keeps the yard and the 81-block cap`);
  const sides = [...new Set([lo, hi, Math.round((lo + hi) / 2)])];
  for (const s of sides) for (const f of [1, 4]) for (const wd of [3, 6]) {
    const st = B.settle({ n: nn, s, f, d: wd }), p = st.p, tag = `n=${nn} s=${s} f=${f} d=${p.d}`;
    runs++;
    const a = B.apothem(nn, s);
    ok(p.d >= B.D_MIN && p.d <= B.D_MAX && a - p.d >= B.YARD_MIN, `${tag}: yard stays open (a=${a.toFixed(2)})`);
    if (p.d < wd) { clamps++; ok(st.notes.some(t => /Gallery depth is/.test(t)), `${tag}: clamped depth shows a note`); }
    const code = B.codeFor(p), r = B.runCode(code), TOP = f * B.STORY;
    ok(/^Your theatre: /.test(r.said), `${tag}: MakeCode ran to the end (${r.said})`);
    ok(/let DEPTH = \d+/.test(code) && code.includes(`let DEPTH = ${p.d}`) && code.includes(`let SIDES = ${nn}`), `${tag}: MakeCode carries the numbers`);
    const at = (x, y, z) => r.vox.get(`${x},${y},${z}`);
    ok(at(0, -1, 0) === "DIRT" && [...Array(TOP + 2).keys()].every(y => at(0, y, 0) === "AIR"), `${tag}: the yard is open to the sky over dirt`);
    // Footprint vs the ideal polygon: every cell well inside is in, nothing outside the line is in.
    const V = polygon(nn, s), { F, wall } = B.footprint(r.vox);
    const Rr = Math.ceil(B.circumradius(nn, s)) + 1;
    let miss = 0, extra = 0;
    for (let x = -Rr; x <= Rr; x++) for (let z = -Rr; z <= Rr; z++) { const d = inside(V, x, z), has = F.has(`${x},${z}`); if (d > 1e-6 && !has) miss++; if (d < -1e-6 && has) extra++; }
    ok(miss === 0 && extra === 0, `${tag}: footprint matches the polygon (${miss} missing, ${extra} extra)`);
    ok(closed(wall, nn), `${tag}: outside wall is one closed ring`);
    let holes = 0;
    for (const c of wall) { const [x, z] = c.split(",").map(Number); for (let y = -1; y < TOP; y++) { const door = x >= -1 && x <= 1 && z < 0 && y >= 0 && y <= 2; if (!door && (!at(x, y, z) || at(x, y, z) === "AIR")) holes++; } }
    ok(holes === 0, `${tag}: outside wall is solid every layer (${holes} holes)`);
    const doorOut = [-1, 0, 1].every(x => [0, 1, 2].every(y => { let z = -1; while (F.has(`${x},${z}`)) { if (at(x, y, z) !== "AIR") return false; z--; } return true; }));
    ok(doorOut, `${tag}: the north door goes all the way through`);
    if ([3, 4, 5, 6, 8].includes(nn)) {
      const far = V.map(([vx, vz]) => Math.min(...[...F].map(c => { const [x, z] = c.split(",").map(Number); return Math.hypot(x - vx, z - vz); })));
      ok(Math.max(...far) <= 1.5, `${tag}: every corner is filled to within a block and a half (${far.map(v => v.toFixed(2)).join(" ")})`);
    }
    // Turtle lines.
    const t = B.turtleFor(p);
    ok(t.errors === 0 && !t.clipped, `${tag}: Turtle lines walk with no errors (${t.log.filter(e => e.kind === "err").map(e => e.msg).join("; ")})`);
    ok(t.talk[0] === "turtle here" && t.talk[1] === `to ring repeat ${nn} [fd ${s} rt ${B.fmt(360 / nn, 8)}] end`, `${tag}: TURTLE HERE first, then the taught ring`);
    const procs = {};
    for (const line of t.talk) {
      const k = core.route(line, { procs });
      if (k.kind === "to") { const to = core.parseTo(line); ok(to.done && !core.nameProblem(to.name), `${tag}: one-line TO: ${line}`); procs[to.name] = core.parse(to.body, { ...procs, [to.name]: [] }); }
      else ok(k.kind === "logo" || (k.kind === "control" && k.cmd === "here"), `${tag}: Talk box takes "${line}" (${k.kind})`);
      ok(line.length <= 200, `${tag}: Talk box line is short (${line.length})`);
    }
    maxLine = Math.max(maxLine, ...t.perLine);
    ok(Math.max(...t.perLine) <= core.LOGO_CAPS.line, `${tag}: every Talk box line lays at most ${core.LOGO_CAPS.line} (${t.perLine.join(",")})`);
    ok(t.perLine.reduce((x, y) => x + y, 0) === t.count, `${tag}: per-line counts add up`);
    if (t.split) splits++;
    const layers = [...t.byLayer.keys()].sort((x, y) => x - y);
    ok(layers.length === TOP && layers[0] === START.y && layers.at(-1) === START.y + TOP - 1, `${tag}: Turtle lays ${TOP} layers, ground up, nothing above (${layers[0]}..${layers.at(-1)})`);
    const ringAt = y => new Set(t.cells.filter(c => c.y === y).map(c => `${c.x},${c.z}`));
    const r0 = ringAt(START.y), key0 = [...r0].sort().join(" ");
    ok(layers.every(y => [...ringAt(y)].sort().join(" ") === key0), `${tag}: every layer sits right on the one below`);
    ok(closed(r0, nn), `${tag}: Turtle ring is one closed loop with no gaps`);
    if (nn === 4) ok(r0.size === 4 * s, `${tag}: square ring is 4 x ${s} blocks, no doubled corners (${r0.size})`);
    const cmp = B.compare(r.vox, t);
    ok(cmp.near === cmp.ring, `${tag}: every Turtle ring block is within one block of the MakeCode's outside wall (${cmp.near}/${cmp.ring})`);
    // An even square side puts every corner on a block, so the ring and the wall are the same blocks.
    // An odd side is s blocks of wall in the MakeCode and s + 1 under the Turtle, so they can't match: it sits one block over on two sides.
    if (nn === 4 && s % 2 === 0) ok(cmp.both === cmp.ring, `${tag}: square ring sits exactly on the MakeCode wall`);
    // Centered on you: the ring's middle is your feet.
    const xs = [...r0].map(c => +c.split(",")[0]), zs = [...r0].map(c => +c.split(",")[1] - PLAYER.z);
    const box = (u, v) => [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)];
    const want = box(V.map(q => q[0]), V.map(q => q[1])), got = box(xs, zs);
    ok(want.every((v, i) => Math.abs(v - got[i]) <= 1), `${tag}: Turtle ring sits on the shape centered on you (${got.join(",")} vs ${want.map(v => v.toFixed(1)).join(",")})`);
  }
}
ok(clamps > 0, "the depth clamp was exercised");
// Every side length for every shape, tallest build: each layer lands right on the one below, and no line is too long.
let sweep = 0;
for (let nn = B.N_MIN; nn <= B.N_MAX; nn++) {
  const { lo, hi } = B.sideRange(nn);
  for (let s = lo; s <= hi; s++) {
    const p = B.settle({ n: nn, s, f: B.F_MAX, d: 3 }).p, t = B.turtleFor(p); sweep++;
    const k0 = t.cells.filter(c => c.y === START.y).map(c => `${c.x},${c.z}`).sort().join(" ");
    let same = true; for (let y = START.y + 1; y < START.y + t.layers; y++) same = same && t.cells.filter(c => c.y === y).map(c => `${c.x},${c.z}`).sort().join(" ") === k0;
    ok(same && t.errors === 0 && !t.clipped && Math.max(...t.perLine) <= core.LOGO_CAPS.line, `sweep n=${nn} s=${s}: ${t.layers} layers stack true, under the line cap (${t.perLine.join(",")})`);
    maxLine = Math.max(maxLine, ...t.perLine); if (t.split) splits++;
  }
}
// The split path: force a line cap below one build so the layers split, and check the split lines still rebuild it.
{
  const p = { n: 48, s: 5, f: 4, d: 4 }, t = B.turtleFor(p);
  splits += t.split ? 1 : 0;
  const keep = core.LOGO_CAPS.line; core.LOGO_CAPS.line = Math.ceil(t.count / 3);
  const t2 = B.turtleFor(p); core.LOGO_CAPS.line = keep;
  ok(t2.split && t2.talk.length >= 5 && t2.count === t.count && t2.errors === 0, `split lines rebuild the same ${t.count} blocks (${t2.talk.length} lines, ${t2.count} blocks)`);
}

// 1b. Every layer rounds the same in the game too. The game's JavaScript engine is not V8: its sin and cos can differ in the
// last bit, and at an exact half block that bit picks the block. Walk every Turtle line of the sweep and the 434 scan polygons
// through the same logo-core under three stand-ins for the game's math (12-decimal sin and cos, a bit high, a bit low): the
// cells must match V8's exactly. (CI also runs this whole file under the 12-decimal model: npm run validate:builds-page:game-math.)
{
  const coreSrc = readFileSync(path.join(ROOT, "public/logo/logo-core.js"), "utf8").replace(/^export \{[^}]*\};?\s*$/m, "");
  const sin = Math.sin, cos = Math.cos;
  const MODELS = { snap12: [x => Math.round(sin(x) * 1e12) / 1e12, x => Math.round(cos(x) * 1e12) / 1e12], up: [x => sin(x) * (1 + 4e-16), x => cos(x) * (1 + 4e-16)], down: [x => sin(x) * (1 - 4e-16), x => cos(x) * (1 - 4e-16)] };
  const mk = ([sn, cs]) => { const M = Object.create(Math); M.sin = sn; M.cos = cs; return new Function("Math", `${coreSrc}; return { runLogo, parse };`)(M); };
  const cores = [["node", core], ...Object.entries(MODELS).map(([k, v]) => [k, mk(v)])];
  // The Talk box lines, one at a time, the way turtleFor walks them.
  const walkTalk = (C, talk) => { const procs = {}; let state = { ...START }; const cells = [];
    for (const line of talk) { if (line === "turtle here") continue; const m = line.match(/^to (\w+) (.*) end$/); if (m) { procs[m[1]] = C.parse(m[2], { ...procs, [m[1]]: [] }); continue; }
      const r = C.runLogo(C.parse(line, procs), state, procs, PLAYER); state = r.state; cells.push(...r.cells); }
    return cells.map(c => `${c.x},${c.y},${c.z}`).join(" "); };
  let sweepSame = 0, sweepN = 0, layersTrue = 0; const off = [];
  for (let nn = B.N_MIN; nn <= B.N_MAX; nn++) {
    const { lo, hi } = B.sideRange(nn);
    for (let s = lo; s <= hi; s++) {
      const t = B.turtleFor(B.settle({ n: nn, s, f: B.F_MAX, d: 3 }).p); sweepN++;
      const keys = cores.map(([, C]) => walkTalk(C, t.talk));
      if (keys.every(k => k === keys[0])) sweepSame++; else off.push(`${nn}x${s}`);
      // In each model, every layer is the ground layer's footprint.
      layersTrue += cores.every(([, C]) => { const byY = new Map(); for (const k of walkTalk(C, t.talk).split(" ")) { const [x, y, z] = k.split(","); if (!byY.has(y)) byY.set(y, new Set()); byY.get(y).add(`${x},${z}`); }
        const ls = [...byY.values()], k0 = [...ls[0]].sort().join(" "); return ls.length === t.layers && ls.every(l => [...l].sort().join(" ") === k0); }) ? 1 : 0;
    }
  }
  ok(sweepSame === sweepN, `game math: all ${sweepN} sweep builds lay the same blocks under Node and every game-math model (${sweepSame}; differ: ${off.slice(0, 12).join(" ")})`);
  ok(layersTrue === sweepN, `game math: every layer rounds the same, in every model, for all ${sweepN} sweep builds (${layersTrue})`);
  let scanSame = 0, scanN = 0;
  for (let nn = 3; nn <= 64; nn++) for (const s of [3, 5, 8, 10, 12, 20, 36]) {
    const prog = `repeat ${nn} [fd ${s} rt ${B.fmt(360 / nn, 8)}]`; scanN++;
    const keys = cores.map(([, C]) => C.runLogo(C.parse(prog), { ...START }).cells.map(c => `${c.x},${c.z}`).join(" "));
    scanSame += keys.every(k => k === keys[0]) ? 1 : 0;
  }
  ok(scanN === 434 && scanSame === 434, `game math: all 434 scan polygons lay the same blocks in every model (${scanSame}/${scanN})`);
  const tri = B.turtleFor(B.settle({ ...B.DEFAULT, n: 3, s: 36 }).p);
  ok(tri.count === 1224 && tri.count === tri.layers * tri.count / tri.layers && tri.byLayer.size === 12 && [...tri.byLayer.values()].every(v => v === 102), `the Triangle preset is 1,224 blocks, 102 a layer, the count the world lays (${tri.count})`);
}

// 2. The presets, and the Turtle lines saved for the preview-server walk.
for (const pr of B.PRESETS) {
  const st = B.settle({ ...B.DEFAULT, n: pr.n, s: pr.s });
  ok(st.p.n === pr.n && st.p.s === pr.s && st.p.d === B.DEFAULT.d && !st.notes.some(t => /side is|Gallery depth/.test(t)), `${pr.label}: preset fits with no clamps`);
  const r = B.runCode(B.codeFor(st.p)), t = B.turtleFor(st.p);
  turtleOut[pr.id] = { label: pr.label, p: st.p, talk: t.talk, count: t.count, perLayer: t.count / t.layers, layers: t.layers, solid: B.solidCount(r.vox), fills: r.fills, cmp: B.compare(r.vox, t) };
}
ok(B.DEFAULT.n === 20 && B.DEFAULT.s === 5, "the Globe is the default");
const globe = turtleOut.globe;
ok(globe.solid === 3432 && globe.fills === 468, `the Globe still builds 3,432 blocks in 468 fills (${globe.solid}, ${globe.fills})`);

// 3. The page itself: presets, slider ends, notes, Cut it open, Copy MakeCode, Copy for Turtle.
const html = readFileSync(path.join(ROOT, "public/builds/index.html"), "utf8");
const dom = new jsdom.JSDOM(html, { url: "https://turtleblockai.com/builds/", pretendToBeVisual: true });
const w = dom.window;
let fills = 0;
w.HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (o, k) => k === "fill" ? () => { fills++; } : (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } }); };
let clip = null;
Object.defineProperty(w.navigator, "clipboard", { value: { writeText: async t => { clip = t; } }, configurable: true });
for (const k of ["window", "document", "navigator", "HTMLElement", "Event"]) Object.defineProperty(globalThis, k, { value: k === "window" ? w : w[k], configurable: true, writable: true });
await import(pathToFileURL(path.join(ROOT, "public/builds/builds.js")).href + "?v=test");
const $ = id => w.document.getElementById(id), api = w.__builds;
const tick = () => new Promise(res => setTimeout(res, 30));
// An independent run of the copied MakeCode text: its own stand-in for Minecraft, boxes first, blocks after.
function runCopied(code) {
  const boxes = []; let handler = null;
  const env = { FillOperation: { Replace: 1 }, Axis: { X: "x", Y: "y", Z: "z" }, world: (x, y, z) => ({ x, y, z }),
    blocks: { fill: (b, p, q) => boxes.push([b, p, q]) }, player: { position: () => ({ getValue: () => 0 }), say: () => {}, onChat: (c, f) => { handler = f; } } };
  for (const b of B.BLOCKS) env[b] = "b:" + b;
  new Function(...Object.keys(env), code.replace(/:\s*(number|Block|boolean)(\[\])?/g, ""))(...Object.values(env));
  handler();
  const out = new Map();
  for (const [b, p, q] of boxes) for (let x = Math.min(p.x, q.x); x <= Math.max(p.x, q.x); x++) for (let y = Math.min(p.y, q.y); y <= Math.max(p.y, q.y); y++) for (let z = Math.min(p.z, q.z); z <= Math.max(p.z, q.z); z++) out.set(`${x},${y},${z}`, b.slice(2));
  return out;
}
const sameVox = (m1, m2) => m1.size === m2.size && [...m1].every(([k, v]) => m2.get(k) === v);
ok(w.document.title.includes("Every Shape") && $("presets").querySelectorAll(".chip").length === B.PRESETS.length, "page loads with every shape chip");
ok(api.last().p.n === 20 && $("n").min === "3" && $("n").max === "64", "Globe is the default; Sides runs 3 to 64");
ok(html.includes("In the world, the Turtle lays every layer and climbs as it goes."), "the climbing line is on the page");
ok($("cut") && $("cut").textContent === "Cut it open", "Cut it open is on the page");
ok($("toLogo") && /^Want to change the ring yourself\? Open it in Turtle Logo\.$/.test($("toLogo").textContent.trim()) && $("toLogo").previousElementSibling.querySelector("#copyTurtle"), "the Turtle Logo line sits right under Copy for Turtle");
const chips = [...$("presets").querySelectorAll(".chip")];
const walkOne = async (label) => {
  const L = api.last();
  ok(sameVox(runCopied($("code").textContent), L.vox), `${label}: the copied MakeCode builds exactly the blocks the page draws`);
  // Cut it open: fewer cells drawn, more than none, and Close it up brings them all back.
  const whole = L.drawn;
  fills = 0; $("cut").click();
  const cutN = api.last().drawn, cutFills = fills;
  ok(api.cut() && $("cut").textContent === "Close it up" && cutN > 0 && cutN < whole && cutFills > 0, `${label}: Cut it open cuts (${cutN} of ${whole} blocks drawn)`);
  ok(isFinite(cutN) && B.isoCells(L.vox, true).length === cutN, `${label}: the cut view draws the cut cells`);
  $("cut").click();
  ok(!api.cut() && $("cut").textContent === "Cut it open" && api.last().drawn === whole, `${label}: Close it up shows the whole build again`);
  $("copy").click(); await tick();
  ok(clip === $("code").textContent && clip === B.codeFor(L.p), `${label}: Copy MakeCode copies the code shown`);
  $("copyTurtle").click(); await tick();
  ok(clip === L.turtle.talk.join("\n"), `${label}: Copy for Turtle copies every Talk box line`);
  const rows = $("talk").querySelectorAll(".t");
  ok(rows.length === L.turtle.talk.length, `${label}: each Talk box line has its own row`);
  rows[1].querySelector("button").click(); await tick();
  ok(clip === L.turtle.talk[1], `${label}: a line's own Copy copies that line`);
  // Open it in Turtle Logo: the link carries these same Talk box lines, and /logo/ walks them to the same blocks.
  const a = $("openLogo"), u = new URL(a.href);
  const prog = programFromHash(u.hash), opened = prog && runProgram(prog);
  ok(u.pathname === "/logo/" && a.textContent === "Open it in Turtle Logo." && prog === L.turtle.talk.join("\n"), `${label}: Open it in Turtle Logo carries every Talk box line`);
  ok(opened && opened.count === L.turtle.count && opened.errors === 0, `${label}: /logo/ walks the linked lines to the same ${L.turtle.count} blocks (${opened && opened.count})`);
  ok($("tstat").textContent.includes(`${L.turtle.count.toLocaleString()} blocks`) && $("tstat").textContent.includes(`${L.solid.toLocaleString()} blocks`), `${label}: the page shows the Turtle's count next to the MakeCode's`);
};
for (const c of chips) {
  c.click(); await tick();
  const pr = B.PRESETS.find(x => x.id === c.dataset.id), L = api.last();
  ok(L.p.n === pr.n && L.p.s === pr.s && c.getAttribute("aria-pressed") === "true", `${pr.label}: chip sets ${pr.n} sides`);
  ok(L.turtle.count === turtleOut[pr.id].count, `${pr.label}: page Turtle count ${L.turtle.count} matches the offline walk`);
  await walkOne(pr.label);
}
// Slider ends and clamps, the way a hand on the slider sets them.
const slide = async (id, v) => { $(id).value = String(v); $(id).dispatchEvent(new w.Event("input")); await tick(); };
await slide("n", 3); await slide("s", 3);
ok(api.last().p.n === 3 && api.last().p.s === B.sideRange(3).lo, `Sides 3: side moves up to ${B.sideRange(3).lo} (${api.last().p.s})`);
ok($("s").min === String(B.sideRange(3).lo) && $("s").max === String(B.sideRange(3).hi), "the side slider spans the sides a triangle can take");
await walkOne("Slider at 3 sides");
await slide("n", 64);
ok(api.last().p.n === 64 && /reads as a circle/.test($("notes").textContent), "Sides 64: circle-ish note shows");
await walkOne("Slider at 64 sides");
// Ask for a long side, then a short shape: the long side is kept as the ask, and comes back.
await slide("n", 5); await slide("s", 60); await slide("d", 6);
ok(api.last().p.d === B.depthMax(5, api.last().p.s) || api.last().p.d === 6, "depth follows the clamp");
await slide("s", B.sideRange(5).lo); await slide("d", 6);
ok(api.last().p.d < 6 && /Gallery depth is/.test($("notes").textContent), `a short pentagon clamps the depth with a note (d=${api.last().p.d})`);
await slide("n", 30); await slide("s", B.sideRange(30).hi); await slide("n", 60);
ok(api.last().p.s === B.sideRange(60).hi && /longest side that keeps the build within 81 blocks across/.test($("notes").textContent), `a long side on 60 sides is shortened with a note (s=${api.last().p.s})`);
await slide("n", 30);
ok(api.last().p.s === B.sideRange(30).hi && !/longest side/.test($("notes").textContent), "going back to 30 sides gives the long side back");
await slide("s", 3);
await slide("n", 3);
ok(/triangle needs sides of at least 25 blocks/.test($("notes").textContent), `a short triangle explains the longer side (${$("notes").textContent})`);

// 4. Walls: nothing talks to a server or names one; no em dashes in the copy.
const files = ["index.html", "builds.js", "builds-core.js"].map(f => readFileSync(path.join(ROOT, "public/builds", f), "utf8")).join("\n");
ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|analytics|gtag|\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b|:19132|passcode/i.test(files), "no network calls, analytics, server address, or passcode");
ok(!/\u2014/.test(files), "no em dashes");

report();
console.log(`Builds page: all ${n} checks pass. ${runs} builds across 3 to 64 sides; ${clamps} depth clamps; ${sweep} Turtle builds in the full side sweep; biggest Talk box line ${maxLine} blocks; split lines forced and checked.`);
if (process.argv.includes("--json")) console.log(JSON.stringify(turtleOut));
process.exit(0);
