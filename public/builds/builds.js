// Turtle Builds page: sliders and shape chips, the turtle drawing, the 3D build, Cut it open, and both Copy buttons.
import { PRESETS, DEFAULT, STORY, settle, codeFor, runCode, solidCount, isoCells, turtleFor, compare, apothem, circumradius, fmt, WORD } from "./builds-core.js?v=20261225-3";

const $ = id => document.getElementById(id);
const want = { ...DEFAULT };
let cut = false, last = null, anim = 0;

const COL = { WHITE_CONCRETE: [236, 232, 222], PLANKS_OAK: [176, 138, 84], HAY_BLOCK: [214, 176, 58], DIRT: [134, 96, 67], OAK_FENCE: [150, 115, 70], LOG_OAK: [102, 78, 48], PLANKS_SPRUCE: [115, 85, 52] };
const rgb = (c, f) => `rgb(${c.map(v => Math.round(v * f)).join(",")})`;

function drawIso(vox) {
  const cv = $("iso"), g = cv.getContext("2d"); if (!g) return 0;
  g.fillStyle = "#b2d0e8"; g.fillRect(0, 0, cv.width, cv.height);
  const cells = isoCells(vox, cut); let R = 0, T = 0;
  for (const [x, y, z] of cells) { R = Math.max(R, Math.abs(x), Math.abs(z)); T = Math.max(T, y); }
  const S = Math.min(15, 300 / (R + 2), (cv.height - 120) / (R + T + 4)), ox = cv.width / 2, oy = cv.height / 2 + 40;
  const P = (x, y, z) => [ox + (x - z) * S * 0.866, oy + (x + z) * S * 0.5 - y * S];
  cells.sort((a, b) => (a[0] + a[2]) - (b[0] + b[2]) || a[1] - b[1]);
  const line = S > 4;
  const poly = (pts, fill) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = "rgba(0,0,0,.12)"; g.stroke(); } };
  for (const [x, y, z, b] of cells) {
    const c = COL[b] || [200, 0, 200];
    poly([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], rgb(c, 1));
    poly([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], rgb(c, .72));
    poly([P(x + 1, y, z), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y + 1, z)], rgb(c, .86));
  }
  return cells.length;
}

function drawFlat(p, animate) {
  const cv = $("flat"), g = cv.getContext("2d"), W = cv.width;
  const n = p.n, s = p.s, R = circumradius(n, s), a = apothem(n, s), k = (a - p.d) / a;
  // turtle walk, exactly as in the MakeCode
  let pts = [], x = 0, z = 0, h = 0; for (let i = 0; i < n; i++) { pts.push([x, z, h]); x += s * Math.sin(h * Math.PI / 180); z -= s * Math.cos(h * Math.PI / 180); h += 360 / n; }
  const cx = pts.reduce((t, q) => t + q[0], 0) / n, cz = pts.reduce((t, q) => t + q[1], 0) / n; pts = pts.map(q => [q[0] - cx, q[1] - cz, q[2]]);
  const sc = (W / 2 - 40) / R, X = v => W / 2 + v * sc, Z = v => W / 2 + v * sc;
  const id = ++anim; let t = animate ? 0 : n;
  const speed = (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) ? n : Math.max(0.08, n / 120);
  function frame() {
    if (id !== anim || !g) return;
    g.clearRect(0, 0, W, W); g.fillStyle = "#fffdf7"; g.fillRect(0, 0, W, W);
    g.strokeStyle = "#eee5d3"; g.lineWidth = 1;
    const step = sc < 6 ? 5 : 1;
    for (let v = -Math.ceil(R); v <= Math.ceil(R); v++) { if (v % step) continue; g.beginPath(); g.moveTo(X(v), 0); g.lineTo(X(v), W); g.stroke(); g.beginPath(); g.moveTo(0, Z(v)); g.lineTo(W, Z(v)); g.stroke(); }
    g.setLineDash([4, 4]); g.strokeStyle = "#9bb"; g.beginPath(); g.arc(X(0), Z(0), R * sc, 0, 7); g.stroke(); g.setLineDash([]);
    const done = Math.min(n, Math.floor(t)), frac = t - done;
    g.strokeStyle = "#00635f"; g.lineWidth = 3; g.beginPath(); g.moveTo(X(pts[0][0]), Z(pts[0][1]));
    for (let i = 1; i <= done; i++) { const q = pts[i % n]; g.lineTo(X(q[0]), Z(q[1])); }
    let tx = pts[done % n][0], tz = pts[done % n][1]; const th = pts[done % n][2];
    if (done < n) { const q = pts[(done + 1) % n]; tx += (q[0] - tx) * frac; tz += (q[1] - tz) * frac; g.lineTo(X(tx), Z(tz)); }
    g.stroke();
    if (done >= n) {
      g.setLineDash([6, 4]); g.strokeStyle = "#b5651d"; g.lineWidth = 2; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(X(q[0] * k), Z(q[1] * k)) : g.moveTo(X(q[0] * k), Z(q[1] * k))); g.closePath(); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#b5651d"; g.font = "13px ui-monospace,monospace"; g.textAlign = "center"; g.fillText("open yard", X(0), Z(0) - 4); g.fillText("stage ↓", X(0), Z(a * k) - 10);
      g.strokeStyle = "#1d2b2a"; g.beginPath(); g.moveTo(X(0), Z(0)); g.lineTo(X(pts[0][0]), Z(pts[0][1])); g.stroke(); g.fillStyle = "#1d2b2a"; g.fillText("R", (X(0) + X(pts[0][0])) / 2 + 10, (Z(0) + Z(pts[0][1])) / 2);
    }
    g.save(); g.translate(X(tx), Z(tz)); g.rotate(th * Math.PI / 180); g.fillStyle = "#2e7d32"; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 8); g.lineTo(-8, 8); g.closePath(); g.fill(); g.restore();
    if (t < n) { t += speed; (window.requestAnimationFrame || setTimeout)(frame); }
  }
  frame();
  const turn = fmt(360 / n, 2);
  $("logo").textContent = `REPEAT ${n} [FD ${s} RT ${fmt(360 / n)}]`;
  $("math").innerHTML = `Each turn: <b>360 ÷ ${n} = ${turn}°</b>. ${n} turns × ${turn}° = <b>360°</b>, one full trip.<br>
  Middle to a corner: <b>R = side ÷ (2·sin(180°/${n})) = ${R.toFixed(1)}</b> blocks. Middle to a wall: <b>a = side ÷ (2·tan(180°/${n})) = ${a.toFixed(1)}</b>.<br>
  Each FD turns the heading into blocks: <b>x += side·sin(heading)</b>, <b>z −= side·cos(heading)</b>.<br>
  The yard is the same shape, shrunk to <b>(a − ${p.d}) ÷ a = ${k.toFixed(2)}</b> of the size.`;
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
async function copy(text, btn, label) {
  try { await navigator.clipboard.writeText(text); }
  catch { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); try { document.execCommand("copy"); } catch {} t.remove(); }
  btn.textContent = "Copied"; setTimeout(() => { btn.textContent = label; }, 1500);
}

function showTurtle(p, r, t) {
  $("talk").innerHTML = t.talk.map((line, i) => `<div class="t"><span class="k">${i + 1}</span><code>${esc(line)}</code><button class="ghost" data-i="${i}">Copy</button></div>`).join("");
  $("talk").querySelectorAll("button[data-i]").forEach(b => b.onclick = () => copy(t.talk[+b.dataset.i], b, "Copy"));
  $("openLogo").href = t.link;
  const c = compare(r.vox, t), solid = solidCount(r.vox);
  const split = t.split ? ` That is more than one Talk box line can lay, so the layers are split across ${t.perLine.filter(Boolean).length} lines: say them one after another.` : "";
  $("tstat").innerHTML = `The Turtle lays <b>${t.count.toLocaleString()} blocks</b> of outside wall: ${c.ring} per layer, ${t.layers} layers, one block at a time.${split} The MakeCode builds <b>${solid.toLocaleString()} blocks</b>, because it also fills the floors, yard, stage, stairs, and roof.<br>
  The Turtle lays its wall right on the line it walks. The MakeCode fills the blocks inside that line. So ${c.both} of the Turtle's ${c.ring} ring blocks sit on the MakeCode's outside wall, and the other ${c.ring - c.both} sit one block over${c.ring === c.both ? " (none here: every side runs along the grid)" : ", on slanted sides"}.`;
  return c;
}

function update(animate) {
  const st = settle(want), p = st.p;
  // The side slider spans the sides that fit this shape. Depth keeps its full range, so a deeper ask snaps back with a note.
  $("s").min = st.range.lo; $("s").max = st.range.hi;
  for (const k of ["n", "s", "f", "d"]) { $(k).value = p[k]; $(k + "v").textContent = p[k]; }
  $("notes").textContent = st.notes.join(" ");
  document.querySelectorAll("#presets .chip").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.n === p.n && +b.dataset.s === p.s)));
  drawFlat(p, animate);
  const code = codeFor(p); $("code").textContent = code;
  const r = runCode(code), drawn = drawIso(r.vox), t = turtleFor(p);
  const solid = solidCount(r.vox), lines = code.split("\n").length;
  $("stat").textContent = `${r.fills} fill commands build ${solid.toLocaleString()} blocks from ${lines} lines of code, so one run does it all. In game: "${r.said}"`;
  const c = showTurtle(p, r, t);
  last = { p, notes: st.notes, code, vox: r.vox, fills: r.fills, solid, drawn, turtle: t, compare: c };
}

let queued = false;
const soon = () => { if (queued) return; queued = true; (window.requestAnimationFrame || setTimeout)(() => { queued = false; update(false); }); };
$("presets").innerHTML = PRESETS.map(pr => `<button class="chip" data-id="${pr.id}" data-n="${pr.n}" data-s="${pr.s}" aria-pressed="false">${pr.label} <small>${pr.n}</small></button>`).join("");
$("presets").querySelectorAll(".chip").forEach(b => b.onclick = () => { Object.assign(want, { n: +b.dataset.n, s: +b.dataset.s, f: DEFAULT.f, d: DEFAULT.d }); update(true); });
for (const k of ["n", "s", "f", "d"]) $(k).addEventListener("input", () => { want[k] = +$(k).value; soon(); });
$("draw").onclick = () => update(true);
$("cut").onclick = () => { cut = !cut; $("cut").textContent = cut ? "Close it up" : "Cut it open"; $("cut").setAttribute("aria-pressed", String(cut)); if (last) last.drawn = drawIso(last.vox); };
$("copy").onclick = () => copy($("code").textContent, $("copy"), "Copy MakeCode");
$("copyTurtle").onclick = () => { if (last) copy(last.turtle.talk.join("\n"), $("copyTurtle"), "Copy for Turtle"); };
update(true);

window.__builds = { want, update, last: () => last, cut: () => cut, STORY, WORD };
