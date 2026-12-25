// Turtle Logo (draft) page: editor, run log, words, 2D drawing, block view, and Talk box lines.
import { runProgram, START, programFromHash } from "./logo-run.js?v=20261225-2";

const $ = id => document.getElementById(id);
const KEY = "tb-logo-draft-program";
const SAMPLE = "to square\nrepeat 4 [fd 10 rt 90]\nend\nsquare";
const SAMPLES = [
  ["Square", SAMPLE],
  ["Pentagon", "repeat 5 [fd 6 rt 72]"],
  ["Star", "repeat 5 [fd 20 rt 144]"],
  ["Circle", "repeat 36 [fd 2 rt 10]"],
  ["Flower of squares", "to sq2\nrepeat 4 [fd 6 rt 90]\nend\nrepeat 6 [sq2 rt 60]"],
  ["Wall", "setpen stone_bricks\nrepeat 5 [fd 10 up 1 rt 180]"],
  ["Two colors", "setpen red\nfd 8 rt 90\npu fd 2 pd\nsetpen blue\nfd 8"],
];
const COLORS = { white: "#e9ecec", red: "#a12722", blue: "#35399d", green: "#546d1b", lime: "#70b919", yellow: "#f8c627", orange: "#f07613", pink: "#ed8dac",
  purple: "#792aac", black: "#141519", gray: "#3e4447", cyan: "#158991", brown: "#724728", magenta: "#bd44b3", light_gray: "#8e8e86", light_blue: "#3aafd9",
  stone: "#7d7d7d", cobblestone: "#6f6f6f", dirt: "#866043", grass_block: "#5d8f3a", sand: "#dbcf9f", sandstone: "#d8cb9b", smooth_sandstone: "#dccf9e",
  glass: "#bfe3ea", gold_block: "#f5d33d", iron_block: "#d8d8d8", emerald_block: "#2acb57", diamond_block: "#62dbd5", lapis_block: "#1f43a8",
  redstone_block: "#a81d0d", quartz_block: "#ece6df", bricks: "#965a4b", stone_bricks: "#7a7a7a", glowstone: "#e6c07a", sea_lantern: "#c5dcd3",
  hay_block: "#c8a81f", bookshelf: "#8a6a3c", pumpkin: "#d67c1c", melon_block: "#7fa524", snow: "#f4fbfb", clay: "#a0a6b3", moss_block: "#5a7a2d",
  copper_block: "#c06c50", amethyst_block: "#8662bf", honeycomb_block: "#e5961e", obsidian: "#1a1528", prismarine: "#63a59a", oak_log: "#6c5532",
  birch_log: "#d8d3c0", spruce_log: "#3b2a17", deepslate: "#4f4f53", calcite: "#dfe0dc", tuff: "#6c6d66", mud_bricks: "#8a6a4f" };
function colorOf(block) {
  const b = String(block || "").replace(/^minecraft:/, "");
  if (COLORS[b]) return COLORS[b];
  const m = b.match(/^([a-z_]+?)_(wool|concrete|terracotta|stained_glass|planks)$/);
  if (m && COLORS[m[1]]) return COLORS[m[1]];
  if (/planks$/.test(b)) return "#a8874f";
  return "#9a9a9a";
}
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.round(v * f)).join(",")})`; };

const code = $("code"), gutter = $("gutter");
let saved = null; try { saved = localStorage.getItem(KEY); } catch {}
// A link from /builds/ (or anywhere) can carry a program after #program=: it opens in the editor, and the link goes back
// to plain /logo/ so a reload keeps your own edits.
const linked = programFromHash(location.hash);
code.value = linked || (saved && saved.trim() ? saved : SAMPLE);
if (linked) { try { localStorage.setItem(KEY, linked); } catch {} try { history.replaceState(null, "", location.pathname + location.search); } catch {} }
const syncGutter = () => { const n = code.value.split("\n").length; gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n"); gutter.scrollTop = code.scrollTop; };
code.addEventListener("input", () => { syncGutter(); try { localStorage.setItem(KEY, code.value); } catch {} });
code.addEventListener("scroll", () => { gutter.scrollTop = code.scrollTop; });
code.addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); run(true); } });

for (const [name, src] of SAMPLES) {
  const b = document.createElement("button"); b.className = "chip"; b.textContent = name;
  b.onclick = () => { code.value = src; syncGutter(); try { localStorage.setItem(KEY, src); } catch {} run(true); };
  $("samples").append(b);
}

let view = 0, last = null, anim = 0;
function fitCanvas(cv) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(200, cv.clientWidth), h = Math.max(200, cv.clientHeight);
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); return { g, w, h };
}

function drawFlat(r, p) {
  const { g, w, h } = fitCanvas($("flat"));
  g.fillStyle = "#fffdf7"; g.fillRect(0, 0, w, h);
  let x0 = -3, x1 = 3, z0 = -3, z1 = 3;
  for (const s of r.segs) { x0 = Math.min(x0, s.x0, s.x1); x1 = Math.max(x1, s.x0, s.x1); z0 = Math.min(z0, s.z0, s.z1); z1 = Math.max(z1, s.z0, s.z1); }
  for (const c of r.cells) { x0 = Math.min(x0, c.x - .5); x1 = Math.max(x1, c.x + .5); z0 = Math.min(z0, c.z - .5); z1 = Math.max(z1, c.z + .5); }
  const pad = 24, sc = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad) / (z1 - z0));
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, X = v => w / 2 + (v - cx) * sc, Z = v => h / 2 + (v - cz) * sc;
  // the block grid where blocks land
  const cells = r.path.filter(c => c.draw), nCells = Math.floor(cells.length * p);
  for (let i = 0; i < nCells; i++) { const c = cells[i]; g.fillStyle = colorOf(c.block) + "38"; g.fillRect(X(c.x - .5), Z(c.z - .5), sc, sc); }
  if (sc > 7) { g.strokeStyle = "rgba(143,131,112,.18)"; g.lineWidth = 1; g.beginPath(); for (let v = Math.floor(x0) - .5; v <= x1 + .5; v++) { g.moveTo(X(v), 0); g.lineTo(X(v), h); } for (let v = Math.floor(z0) - .5; v <= z1 + .5; v++) { g.moveTo(0, Z(v)); g.lineTo(w, Z(v)); } g.stroke(); }
  // start mark
  g.fillStyle = "#b5651d"; g.beginPath(); g.arc(X(START.x), Z(START.z), 4, 0, 7); g.fill();
  // the trail
  const total = r.segs.length * p; let tx = START.x, tz = START.z;
  g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < r.segs.length && i < total; i++) {
    const s = r.segs[i], f = Math.min(1, total - i), ex = s.x0 + (s.x1 - s.x0) * f, ez = s.z0 + (s.z1 - s.z0) * f;
    g.setLineDash(s.pen ? [] : [4, 5]); g.strokeStyle = s.pen ? (s.block === START.block ? "#00635f" : colorOf(s.block)) : "#b8ad9b"; g.lineWidth = s.pen ? 3 : 1.5;
    g.beginPath(); g.moveTo(X(s.x0), Z(s.z0)); g.lineTo(X(ex), Z(ez)); g.stroke(); tx = ex; tz = ez;
  }
  g.setLineDash([]);
  const end = p >= 1 ? r.state : { x: tx, z: tz, h: r.state.h };
  turtle(g, X(end.x), Z(end.z), p >= 1 ? r.state.h : headingAt(r, total));
  g.fillStyle = "#6a6058"; g.font = "600 12px ui-monospace,monospace"; g.textAlign = "left"; g.fillText("N ↑", 8, 16);
}
function headingAt(r, total) { const s = r.segs[Math.min(r.segs.length - 1, Math.floor(total))]; return s ? Math.atan2(s.x1 - s.x0, -(s.z1 - s.z0)) * 180 / Math.PI : 0; }
function turtle(g, x, y, h) {
  g.save(); g.translate(x, y); g.rotate(h * Math.PI / 180);
  g.fillStyle = "#2e7d32"; g.strokeStyle = "#fff"; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 8); g.lineTo(0, 4); g.lineTo(-8, 8); g.closePath(); g.fill(); g.stroke(); g.restore();
}

function rot(x, z) { for (let k = 0; k < view; k++) [x, z] = [-z, x]; return [x, z]; }
function drawIso(r, p) {
  const { g, w, h } = fitCanvas($("iso"));
  g.fillStyle = "#cfe3ef"; g.fillRect(0, 0, w, h);
  const all = r.path.filter(c => c.draw), shown = new Map();
  for (let i = 0; i < Math.floor(all.length * p); i++) { const c = all[i]; shown.set(`${c.x},${c.y},${c.z}`, c); }
  if (p >= 1) { shown.clear(); for (const c of r.cells) shown.set(`${c.x},${c.y},${c.z}`, c); }
  const cells = [...shown.values()].map(c => { const [x, z] = rot(c.x, c.z); return { x, y: c.y - START.y, z, col: colorOf(c.block) }; });
  const [ex, ez] = rot(Math.round(r.state.x), Math.round(r.state.z)), ey = Math.round(r.state.y) - START.y;
  const P0 = (x, y, z) => [(x - z) * .866, (x + z) * .5 - y];
  let a = Infinity, b = -Infinity, c0 = Infinity, d = -Infinity;
  const pts = cells.length ? cells : [{ x: 0, y: 0, z: 0 }];
  for (const q of pts.concat([{ x: ex, y: ey, z: ez }])) for (const [dx, dy, dz] of [[0, 0, 0], [1, 1, 1], [1, 0, 0], [0, 0, 1], [0, 1, 0]]) {
    const [u, v] = P0(q.x + dx, q.y + dy, q.z + dz); a = Math.min(a, u); b = Math.max(b, u); c0 = Math.min(c0, v); d = Math.max(d, v);
  }
  const pad = 28, S = Math.min(40, (w - 2 * pad) / Math.max(4, b - a), (h - 2 * pad) / Math.max(4, d - c0));
  const ox = w / 2 - (a + b) / 2 * S, oy = h / 2 - (c0 + d) / 2 * S;
  const P = (x, y, z) => { const [u, v] = P0(x, y, z); return [ox + u * S, oy + v * S]; };
  cells.sort((m, n) => (m.x + m.z) - (n.x + n.z) || m.y - n.y || m.x - n.x);
  const poly = (ps, fill) => { g.beginPath(); ps.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = fill; g.fill(); if (S > 5) { g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 1; g.stroke(); } };
  for (const { x, y, z, col } of cells) {
    poly([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], shade(col, 1));
    poly([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], shade(col, .7));
    poly([P(x + 1, y, z), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z)], shade(col, .85));
  }
  if (p >= 1) {
    const top = shown.has(`${Math.round(r.state.x)},${Math.round(r.state.y)},${Math.round(r.state.z)}`) ? 1 : 0;
    const [tx, ty] = P(ex + .5, ey + top, ez + .5);
    g.fillStyle = "#2e7d32"; g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.ellipse(tx, ty - 3, Math.max(5, S * .35), Math.max(3, S * .2), 0, 0, 7); g.fill(); g.stroke();
  }
}

function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function showText(r) {
  $("log").innerHTML = r.log.length ? r.log.map(e => `<li class="${e.kind}"><span class="n">Line ${e.line}</span> ${e.src ? `<code>${esc(e.src)}</code> · ` : ""}${esc(e.msg)}</li>`).join("") : `<li class="note">Type a line, like FD 5, then press Run.</li>`;
  const ws = Object.entries(r.procSrc);
  $("words").innerHTML = ws.length ? ws.map(([n, b]) => `<div class="w"><b>${esc(n.toUpperCase())}</b>: ${esc(b)}</div>`).join("") : `<div class="empty">None yet. Try TO SQUARE, then REPEAT 4 [FD 10 RT 90], then END.</div>`;
  $("count").innerHTML = `${r.count.toLocaleString()} block${r.count === 1 ? "" : "s"} <span>${r.errors ? `· ${r.errors} line${r.errors === 1 ? "" : "s"} to fix` : r.clipped ? "· stopped at the edge" : ""}</span>`;
  $("talk").innerHTML = r.talk.length ? r.talk.map((t, i) => `<div class="t"><span class="k">${i + 1}</span><code>${esc(t)}</code><button class="btn small" data-i="${i}">Copy</button></div>`).join("") : `<div class="empty">Run a program and its Talk box lines show up here.</div>`;
  $("talk").querySelectorAll("button[data-i]").forEach(b => b.onclick = () => copy(r.talk[+b.dataset.i], b));
}
async function copy(text, btn) {
  const was = btn.textContent;
  try { await navigator.clipboard.writeText(text); }
  catch { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); try { document.execCommand("copy"); } catch {} t.remove(); }
  btn.textContent = "Copied"; setTimeout(() => btn.textContent = was, 1400);
}

function draw(r, p) { drawFlat(r, p); drawIso(r, p); }
function run(animate) {
  const r = runProgram(code.value); last = r; showText(r);
  const id = ++anim, n = r.path.length, dur = animate ? Math.min(3000, Math.max(700, n * 25)) : 0, t0 = performance.now();
  const frame = now => { if (id !== anim) return; const p = dur ? Math.min(1, (now - t0) / dur) : 1; draw(r, p); if (p < 1) requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  return r;
}
$("run").onclick = () => run(true);
$("replay").onclick = () => run(true);
$("reset").onclick = () => { code.value = SAMPLE; syncGutter(); try { localStorage.setItem(KEY, SAMPLE); } catch {} run(true); };
$("turn").onclick = () => { view = (view + 1) % 4; if (last) drawIso(last, 1); };
$("copyAll").onclick = () => { if (last?.talk.length) copy(last.talk.join("\n"), $("copyAll")); };
let rs; window.addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(() => last && draw(last, 1), 120); });
window.addEventListener("hashchange", () => { const t = programFromHash(location.hash); if (!t) return; code.value = t; syncGutter(); try { localStorage.setItem(KEY, t); } catch {} try { history.replaceState(null, "", location.pathname + location.search); } catch {} run(true); });
syncGutter(); run(true);
window.__turtleLogo = { runProgram, last: () => last };
