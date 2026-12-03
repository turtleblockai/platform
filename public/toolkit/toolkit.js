// Turtle Toolkit (TurtleBlock AI). Runs entirely in the browser: no network calls, no storage, no accounts.
import qrcode from "./vendor/qrcode.js";
import { GIFEncoder, quantize, applyPalette } from "./vendor/gifenc.js";

const $ = (id) => document.getElementById(id);
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const C = { ink: "#121010", teal: "#00635f", orange: "#b5651d", paper: "#fffdf7", grid: "#e8dfcd", grid2: "#c9bda6" };

/* ---------- tabs (hash keeps the tool, handy for screen sharing) ---------- */
const tabs = [...document.querySelectorAll(".tabs button")];
function show(t) {
  if (!$("p-" + t)) t = "ang";
  tabs.forEach((b) => b.setAttribute("aria-selected", b.dataset.t === t ? "true" : "false"));
  document.querySelectorAll(".pane").forEach((p) => p.classList.toggle("on", p.id === "p-" + t));
  if (location.hash !== "#" + t) history.replaceState(null, "", "#" + t);
  requestAnimationFrame(() => (RESIZE[t] || (() => {}))());
}
tabs.forEach((b) => (b.onclick = () => show(b.dataset.t)));
const RESIZE = {};

/* ---------- canvas helper: 400 x 400 logical units, origin in the middle, y up ---------- */
function stage(canvas) {
  const g = canvas.getContext("2d");
  const fit = () => {
    const r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.5);
    const px = Math.max(1, Math.round(r.width * d));
    if (canvas.width !== px) { canvas.width = px; canvas.height = px; }
    g.setTransform(px / 400, 0, 0, px / 400, 0, 0);
  };
  fit();
  return { g, fit };
}

/* ---------- a tiny Logo ---------- */
const NAMED = { red: "#d63a2f", orange: "#e07b1a", yellow: "#e8b400", green: "#2e8b3d", blue: "#2a5bd7", purple: "#7a3fb0", pink: "#e0559a", black: "#121010", brown: "#7a4a17", teal: "#00635f", white: "#ffffff", gray: "#8f8370", grey: "#8f8370" };
const ALIAS = { forward: "fd", back: "bk", backward: "bk", right: "rt", left: "lt", penup: "pu", pendown: "pd", setpencolor: "setpc", setheading: "seth", clearscreen: "cs" };
function tokenize(src) {
  return src.replace(/;[^\n]*/g, " ").replace(/\[/g, " [ ").replace(/\]/g, " ] ").trim().split(/\s+/).filter(Boolean).map((t) => t.toLowerCase());
}
function run(src, limit = 30000) {
  const tk = tokenize(src); let i = 0;
  const st = { x: 0, y: 0, h: 0, pen: true, c: C.ink };
  const ops = [];
  const num = () => {
    const t = tk[i++];
    if (t === "random") { const n = num(); return Math.floor(Math.random() * Math.max(1, n)); }
    if (t === "-") return -num();
    const v = Number(t);
    if (!Number.isFinite(v)) throw new Error(`I expected a number but found "${t ?? "nothing"}".`);
    return v;
  };
  const block = () => {
    if (tk[i++] !== "[") throw new Error("repeat needs [ square brackets ] around the steps.");
    const start = i; let depth = 1;
    while (i < tk.length && depth) { if (tk[i] === "[") depth++; else if (tk[i] === "]") depth--; i++; }
    if (depth) throw new Error("A [ is missing its ].");
    return [start, i - 1];
  };
  const move = (d) => {
    const x1 = st.x + d * Math.sin(st.h * RAD), y1 = st.y + d * Math.cos(st.h * RAD);
    ops.push({ t: "line", x0: st.x, y0: st.y, x1, y1, c: st.c, pen: st.pen, h: st.h });
    st.x = x1; st.y = y1;
  };
  const turn = (deg) => { ops.push({ t: "turn", x: st.x, y: st.y, h0: st.h, deg, c: st.c }); st.h = (((st.h + deg) % 360) + 360) % 360; };
  const exec = (end) => {
    while (i < end) {
      if (ops.length > limit) throw new Error("That drawing is huge. Try fewer repeats.");
      let t = tk[i++]; t = ALIAS[t] || t;
      switch (t) {
        case "fd": move(num()); break;
        case "bk": move(-num()); break;
        case "rt": turn(num()); break;
        case "lt": turn(-num()); break;
        case "pu": st.pen = false; break;
        case "pd": st.pen = true; break;
        case "home": { const pen = st.pen; st.pen = false; ops.push({ t: "line", x0: st.x, y0: st.y, x1: 0, y1: 0, c: st.c, pen: false, h: st.h }); st.x = 0; st.y = 0; st.pen = pen; st.h = 0; break; }
        case "cs": ops.length = 0; st.x = st.y = st.h = 0; break;
        case "seth": { const to = num(); let d = ((to - st.h) % 360 + 540) % 360 - 180; turn(d); break; }
        case "setxy": {
          const x = num(), y = num();
          ops.push({ t: "line", x0: st.x, y0: st.y, x1: x, y1: y, c: st.c, pen: st.pen, h: st.h }); st.x = x; st.y = y; break;
        }
        case "setpc": {
          if (tk[i] === "[") { i++; const r = num(), g = num(), b = num(); if (tk[i++] !== "]") throw new Error("setpc [r g b] needs three numbers."); st.c = `rgb(${clamp(r)},${clamp(g)},${clamp(b)})`; }
          else if (NAMED[tk[i]]) st.c = NAMED[tk[i++]];
          else { const h = num(); st.c = `hsl(${((h % 360) + 360) % 360},70%,45%)`; }
          ops.push({ t: "color", c: st.c }); break;
        }
        case "repeat": {
          const n = Math.min(10000, Math.max(0, Math.floor(num()))); const [a, b] = block(); const after = b + 1;
          for (let k = 0; k < n; k++) { i = a; exec(b); }
          i = after; break;
        }
        case "]": throw new Error("There's an extra ].");
        default: throw new Error(`I don't know "${t}" yet. Try fd, rt, lt, repeat.`);
      }
    }
  };
  exec(tk.length);
  return { ops, end: { ...st } };
}
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));

function view(ops) {
  let a = -60, b = 60, c = -60, d = 60;
  for (const o of ops) if (o.t === "line") { a = Math.min(a, o.x0, o.x1); b = Math.max(b, o.x0, o.x1); c = Math.min(c, o.y0, o.y1); d = Math.max(d, o.y0, o.y1); }
  const s = Math.min(1.6, 360 / Math.max(b - a, d - c));
  return { s, cx: (a + b) / 2, cy: (c + d) / 2 };
}
const sx = (v, x) => 200 + (x - v.cx) * v.s, sy = (v, y) => 200 - (y - v.cy) * v.s;

function paper(g, dots = true) {
  g.fillStyle = C.paper; g.fillRect(0, 0, 400, 400);
  if (!dots) return; g.fillStyle = "#e9e0cf";
  for (let x = 10; x < 400; x += 20) for (let y = 10; y < 400; y += 20) g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
}
function drawLines(g, v, ops, k, w = 2.4) {
  g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = w;
  for (let j = 0; j < k && j < ops.length; j++) {
    const o = ops[j]; if (o.t !== "line" || !o.pen) continue;
    g.strokeStyle = o.c; g.beginPath(); g.moveTo(sx(v, o.x0), sy(v, o.y0)); g.lineTo(sx(v, o.x1), sy(v, o.y1)); g.stroke();
  }
}
function stateAt(ops, k) {
  let x = 0, y = 0, h = 0;
  for (let j = 0; j < k && j < ops.length; j++) { const o = ops[j]; if (o.t === "line") { x = o.x1; y = o.y1; } else if (o.t === "turn") h = o.h0 + o.deg; }
  return { x, y, h };
}
function turtle(g, X, Y, h, size = 1) {
  g.save(); g.translate(X, Y); g.rotate(h * RAD); g.scale(size, size);
  g.fillStyle = "#3f7f55"; g.strokeStyle = "#1f4a33"; g.lineWidth = 1.2;
  for (const [lx, ly] of [[-7, -6], [7, -6], [-7, 6], [7, 6]]) { g.beginPath(); g.ellipse(lx, ly, 3.2, 2.4, 0, 0, TAU); g.fill(); }
  g.beginPath(); g.ellipse(0, -12, 3.6, 4.2, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = "#88c76f"; g.beginPath(); g.ellipse(0, 0, 8, 10, 0, 0, TAU); g.fill(); g.stroke();
  g.strokeStyle = "rgba(31,74,51,.6)"; g.beginPath(); g.moveTo(-5, -3); g.lineTo(5, -3); g.moveTo(-5, 3); g.lineTo(5, 3); g.stroke();
  g.restore();
}
function chips(el, list, onPick) {
  el.innerHTML = ""; list.forEach(([label, code]) => { const b = document.createElement("button"); b.className = "chip"; b.textContent = label; b.onclick = () => onPick(code); el.appendChild(b); });
}

/* ---------- 1. Angle lens ---------- */
{
  const cv = $("angC"), S = stage(cv), g = S.g; let prog = null, v = null, k = 0, timer = 0;
  const say = (h) => ($("angRead").innerHTML = h);
  chips($("angChips"), [["Square", "repeat 4 [fd 120 rt 90]"], ["Triangle", "repeat 3 [fd 140 rt 120]"], ["Star", "repeat 5 [fd 120 rt 144]"], ["Hexagon", "repeat 6 [fd 80 rt 60]"], ["Zigzag", "rt 45 repeat 4 [fd 50 rt 90 fd 50 lt 90]"], ["Pinwheel", "repeat 8 [fd 60 rt 135 fd 60 rt 90]"]], (c) => { $("angCode").value = c; start(true); });
  function load() {
    try { prog = run($("angCode").value, 4000); v = view(prog.ops); $("angErr").textContent = ""; return true; }
    catch (e) { $("angErr").textContent = e.message; return false; }
  }
  function totalTurn(n) { let t = 0, c = 0; for (let j = 0; j < n; j++) if (prog.ops[j].t === "turn") { t += prog.ops[j].deg; c++; } return [t, c]; }
  function frame() {
    S.fit(); paper(g); if (!prog) return;
    drawLines(g, v, prog.ops, k);
    // faint marks for earlier turns
    let last = -1;
    for (let j = 0; j < k; j++) if (prog.ops[j].t === "turn") last = j;
    for (let j = 0; j < k; j++) { const o = prog.ops[j]; if (o.t !== "turn" || j === last) continue; wedge(o, 11, 0.18, false); }
    const s = stateAt(prog.ops, k), X = sx(v, s.x), Y = sy(v, s.y);
    if ($("angPro").checked) protractor(X, Y, s.h);
    if (last >= 0) wedge(prog.ops[last], 34, 0.32, true);
    turtle(g, X, Y, s.h, 1.1);
  }
  function wedge(o, r, a, label) {
    const X = sx(v, o.x), Y = sy(v, o.y), a0 = (o.h0 - 90) * RAD, a1 = (o.h0 + o.deg - 90) * RAD;
    g.save(); g.globalAlpha = a; g.fillStyle = C.orange; g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, r, a0, a1, o.deg < 0); g.closePath(); g.fill(); g.restore();
    g.strokeStyle = C.orange; g.lineWidth = label ? 2 : 1; g.beginPath(); g.arc(X, Y, r, a0, a1, o.deg < 0); g.stroke();
    if (!label) return;
    g.setLineDash([4, 4]); g.strokeStyle = "rgba(181,101,29,.7)"; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a0) * (r + 16), Y + Math.sin(a0) * (r + 16)); g.stroke(); g.setLineDash([]);
    const mid = (a0 + a1) / 2, tx = X + Math.cos(mid) * (r + 18), ty = Y + Math.sin(mid) * (r + 18);
    const txt = Math.abs(o.deg) + "°"; g.font = "700 15px ui-monospace,Menlo,monospace"; const w = g.measureText(txt).width + 10;
    g.fillStyle = "rgba(255,250,240,.95)"; g.strokeStyle = C.orange; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(tx - w / 2, ty - 11, w, 22, 8) : g.rect(tx - w / 2, ty - 11, w, 22); g.fill(); g.stroke();
    g.fillStyle = C.orange; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, tx, ty + 1);
  }
  function protractor(X, Y, h) {
    const R = 62; g.save(); g.translate(X, Y);
    g.fillStyle = "rgba(0,99,95,.06)"; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
    g.strokeStyle = "rgba(0,99,95,.55)"; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
    g.font = "600 9px ui-monospace,Menlo,monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = C.teal;
    for (let d = 0; d < 360; d += 10) {
      const a = (h + d - 90) * RAD, big = d % 30 === 0, r0 = R - (big ? 9 : 5);
      g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.stroke();
      if (big && d) g.fillText(d, Math.cos(a) * (R + 9), Math.sin(a) * (R + 9));
    }
    const a = (h - 90) * RAD; g.strokeStyle = C.teal; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (R + 4), Math.sin(a) * (R + 4)); g.stroke();
    g.restore();
  }
  function report() {
    const [t, c] = totalTurn(k), o = prog.ops[k - 1];
    let head = o && o.t === "turn" ? `Turn ${c}: <span class="o">${o.deg < 0 ? "lt" : "rt"} ${Math.abs(o.deg)}°</span>` : (c ? `After ${c} turn${c > 1 ? "s" : ""}` : "No turns yet");
    const spins = t / 360, sp = Number.isInteger(spins) ? `${Math.abs(spins)} full spin${Math.abs(spins) === 1 ? "" : "s"}` : `${Math.abs(spins).toFixed(2)} spins`;
    let msg = `${head}<br>Total turning: <b>${t}°</b> (${sp})`;
    if (o && o.t === "turn" && Math.abs(o.deg) < 180) msg += `<br>Corner left behind: <b>${180 - Math.abs(o.deg)}°</b> (180 − ${Math.abs(o.deg)})`;
    if (k >= prog.ops.length && prog.ops.length) { const e = prog.end; const back = Math.hypot(e.x, e.y) < 0.5; msg += back ? `<br>Back home after <b>${sp}</b>.` : ""; }
    say(msg);
  }
  function start(anim) {
    clearInterval(timer); if (!load()) return; k = anim ? 0 : prog.ops.length;
    if (!anim) { frame(); report(); return; }
    const ms = Math.max(28, Math.min(220, 2600 / prog.ops.length));
    timer = setInterval(() => { k++; frame(); report(); if (k >= prog.ops.length) clearInterval(timer); }, ms);
  }
  $("angRun").onclick = () => start(true);
  $("angStep").onclick = () => {
    clearInterval(timer); if (!prog || $("angCode").dataset.src !== $("angCode").value) { if (!load()) return; k = 0; $("angCode").dataset.src = $("angCode").value; }
    if (k >= prog.ops.length) k = 0;
    k++; while (k < prog.ops.length && prog.ops[k - 1].t === "color") k++;
    frame(); report();
  };
  $("angClear").onclick = () => { clearInterval(timer); k = 0; frame(); say("Press Draw or Step."); };
  $("angPro").onchange = frame;
  RESIZE.ang = frame; window.addEventListener("resize", () => RESIZE.ang());
  load(); k = 0; frame();
}

/* ---------- 2. Point plotter ---------- */
{
  const cv = $("grC"), S = stage(cv), g = S.g, U = 18, N = 10; // 18 px per square, -10..10
  const pts = []; let hover = null, walk = null;
  const toS = (x, y) => [200 + x * U, 200 - y * U];
  const toW = (px, py) => [(px - 200) / U, (200 - py) / U];
  const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
  const hop = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy); const h = ((Math.atan2(dx, dy) / RAD) + 360) % 360; return { dx, dy, d, h }; };
  function frame() {
    S.fit(); g.fillStyle = C.paper; g.fillRect(0, 0, 400, 400);
    for (let i = -N; i <= N; i++) {
      g.strokeStyle = i === 0 ? C.ink : (i % 5 ? C.grid : C.grid2); g.lineWidth = i === 0 ? 1.6 : 1;
      g.beginPath(); g.moveTo(200 + i * U, 200 - N * U); g.lineTo(200 + i * U, 200 + N * U); g.stroke();
      g.beginPath(); g.moveTo(200 - N * U, 200 - i * U); g.lineTo(200 + N * U, 200 - i * U); g.stroke();
    }
    g.fillStyle = "#6a6058"; g.font = "600 10px ui-monospace,Menlo,monospace"; g.textAlign = "center"; g.textBaseline = "top";
    for (let i = -N; i <= N; i += 5) if (i) { g.fillText(i, 200 + i * U, 203); g.textAlign = "right"; g.textBaseline = "middle"; g.fillText(i, 196, 200 - i * U); g.textAlign = "center"; g.textBaseline = "top"; }
    g.fillText("x", 200 + N * U - 6, 186); g.fillText("y", 210, 200 - N * U + 1);
    g.lineWidth = 3; g.strokeStyle = C.teal; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath();
    pts.forEach((p, i) => { const [X, Y] = toS(...p); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke();
    pts.forEach((p, i) => {
      const [X, Y] = toS(...p); g.fillStyle = i ? C.orange : C.teal; g.beginPath(); g.arc(X, Y, 5.5, 0, TAU); g.fill();
      g.fillStyle = C.ink; g.font = "600 11px ui-monospace,Menlo,monospace"; g.textAlign = "left"; g.textBaseline = "bottom";
      g.fillText(`(${fmt(p[0])}, ${fmt(p[1])})`, X + 7, Y - 4);
    });
    if (hover) { const [X, Y] = toS(...hover); g.strokeStyle = "rgba(181,101,29,.6)"; g.setLineDash([3, 4]); g.lineWidth = 1; g.beginPath(); g.moveTo(X, 200); g.lineTo(X, Y); g.lineTo(200, Y); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(X, Y, 4, 0, TAU); g.stroke(); }
    if (walk) turtle(g, walk.X, walk.Y, walk.h, 0.95);
    else if (pts.length) { const l = pts[pts.length - 1], [X, Y] = toS(...l); const h = pts.length > 1 ? hop(pts[pts.length - 2], l).h : 0; turtle(g, X, Y, h, 0.95); }
  }
  function list() {
    const el = $("grList"); el.innerHTML = "";
    pts.forEach((p, i) => {
      const d = document.createElement("div");
      if (!i) d.innerHTML = `Start at <b>(${fmt(p[0])}, ${fmt(p[1])})</b>`;
      else { const H = hop(pts[i - 1], p); d.innerHTML = `→ <b>(${fmt(p[0])}, ${fmt(p[1])})</b>: ${H.dx < 0 ? "left" : "right"} ${fmt(Math.abs(H.dx))}, ${H.dy < 0 ? "down" : "up"} ${fmt(Math.abs(H.dy))}, walk <b>${H.d.toFixed(2)}</b>, face <b>${H.h.toFixed(1)}°</b>`; }
      el.appendChild(d);
    });
    el.scrollTop = el.scrollHeight;
    const st = 20; let code = "";
    if (pts.length) {
      code = `pu setxy ${Math.round(pts[0][0] * st)} ${Math.round(pts[0][1] * st)} pd`;
      for (let i = 1; i < pts.length; i++) { const H = hop(pts[i - 1], pts[i]); code += `\nseth ${Math.round(H.h)} fd ${Math.round(H.d * st)}`; }
    } else code = "pu home pd";
    $("grCode").textContent = code; $("grCode").title = "1 square = 20 turtle steps";
  }
  const at = (e) => { const r = cv.getBoundingClientRect(); const px = (e.clientX - r.left) * 400 / r.width, py = (e.clientY - r.top) * 400 / r.height; let [x, y] = toW(px, py); if ($("grSnap").checked) { x = Math.round(x); y = Math.round(y); } else { x = Math.round(x * 10) / 10; y = Math.round(y * 10) / 10; } x = Math.max(-N, Math.min(N, x)); y = Math.max(-N, Math.min(N, y)); return [x, y]; };
  cv.addEventListener("pointermove", (e) => { hover = at(e); $("grHover").innerHTML = `x: <b>${fmt(hover[0])}</b>, y: <b>${fmt(hover[1])}</b>`; if (!walk) frame(); });
  cv.addEventListener("pointerleave", () => { hover = null; if (!walk) frame(); });
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); const p = at(e); const l = pts[pts.length - 1]; if (!l || l[0] !== p[0] || l[1] !== p[1]) pts.push(p); hover = p; $("grHover").innerHTML = `x: <b>${fmt(p[0])}</b>, y: <b>${fmt(p[1])}</b>`; list(); frame(); });
  $("grUndo").onclick = () => { pts.pop(); list(); frame(); };
  $("grClear").onclick = () => { pts.length = 0; list(); frame(); };
  $("grCopy").onclick = () => copy($("grCode").textContent, $("grCopy"));
  $("grWalk").onclick = () => {
    if (pts.length < 2) return; let i = 1, t = 0; const t0 = performance.now(); let last = t0;
    const step = (now) => {
      t += (now - last) / 600; last = now;
      if (t >= 1) { t = 0; i++; }
      if (i >= pts.length) { walk = null; frame(); return; }
      const a = pts[i - 1], b = pts[i], H = hop(a, b), [X0, Y0] = toS(...a), [X1, Y1] = toS(...b);
      walk = { X: X0 + (X1 - X0) * t, Y: Y0 + (Y1 - Y0) * t, h: H.h }; frame(); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  RESIZE.grid = frame; window.addEventListener("resize", () => RESIZE.grid());
  [[0, 0], [3, 4], [6, 0], [0, 0]].forEach((p) => pts.push(p)); list(); frame();
}

/* ---------- 3. Color mixer ---------- */
{
  let r = 181, gg = 101, b = 29;
  const rgb2hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [Math.round(h) % 360, Math.round(s * 100), Math.round(l * 100)]; };
  const hsl2rgb = (h, s, l) => { s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [clamp(f(0) * 255), clamp(f(8) * 255), clamp(f(4) * 255)]; };
  const hex = () => "#" + [r, gg, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
  function paint(from) {
    const [h, s, l] = rgb2hsl(r, gg, b);
    if (from !== "rgb") { $("cR").value = r; $("cG").value = gg; $("cB").value = b; }
    if (from !== "hsl") { $("cH").value = h; $("cS").value = s; $("cL").value = l; }
    $("oR").value = r; $("oG").value = gg; $("oB").value = b; $("oH").value = $("cH").value + "°"; $("oS").value = $("cS").value + "%"; $("oL").value = $("cL").value + "%";
    $("colSw").style.background = `rgb(${r},${gg},${b})`; $("colHex").textContent = hex();
    $("cR").style.accentColor = "#c0392b"; $("cG").style.accentColor = "#2e8b3d"; $("cB").style.accentColor = "#2a5bd7"; $("cH").style.accentColor = `hsl(${$("cH").value},80%,45%)`;
    $("colCode").innerHTML = `rgb(<b>${r}</b>, <b>${gg}</b>, <b>${b}</b>) · ${hex()}<br>hsl(<b>${$("cH").value}°</b>, <b>${$("cS").value}%</b>, <b>${$("cL").value}%</b>)<br>Turtle: <span class="o">setpc [${r} ${gg} ${b}]</span>`;
  }
  ["cR", "cG", "cB"].forEach((id) => ($(id).oninput = () => { r = +$("cR").value; gg = +$("cG").value; b = +$("cB").value; paint("rgb"); }));
  ["cH", "cS", "cL"].forEach((id) => ($(id).oninput = () => { [r, gg, b] = hsl2rgb(+$("cH").value, +$("cS").value, +$("cL").value); paint("hsl"); }));
  chips($("colChips"), [["Red", [255, 0, 0]], ["Green", [0, 255, 0]], ["Blue", [0, 0, 255]], ["Red + Green", [255, 255, 0]], ["Green + Blue", [0, 255, 255]], ["Red + Blue", [255, 0, 255]], ["All three", [255, 255, 255]], ["None", [0, 0, 0]], ["Turtle orange", [181, 101, 29]], ["Turtle teal", [0, 99, 95]]], (v) => { [r, gg, b] = v; paint(); });
  $("colCopy").onclick = () => copy(`setpc [${r} ${gg} ${b}]`, $("colCopy"));
  paint();
}

/* ---------- 4. Drawing to GIF ---------- */
{
  const cv = $("gifC"), S = stage(cv), g = S.g; let anim = 0;
  chips($("gifChips"), [["Spinning squares", "repeat 36 [setpc random 360 repeat 4 [fd 90 rt 90] rt 10]"], ["Flower", "repeat 12 [setpc 330 repeat 36 [fd 6 rt 10] rt 30]"], ["Rainbow spiral", "repeat 120 [setpc random 360 fd 3 rt 9 fd 2]"], ["Star burst", "repeat 18 [setpc 40 fd 140 bk 140 rt 20]"]], (c) => { $("gifCode").value = c; preview(); });
  const speed = () => +$("gifSpeed").value;
  $("gifSpeed").oninput = () => ($("gifSpeedO").value = speed());
  function build() {
    try { const p = run($("gifCode").value, 20000); $("gifErr").textContent = ""; return p; }
    catch (e) { $("gifErr").textContent = e.message; return null; }
  }
  function paintTo(gx, v, ops, k, size) {
    gx.setTransform(size / 400, 0, 0, size / 400, 0, 0); paper(gx, false); drawLines(gx, v, ops, k, 2.6);
    const s = stateAt(ops, k); turtle(gx, sx(v, s.x), sy(v, s.y), s.h, 1.1);
  }
  const per = (n) => Math.max(1, Math.ceil(n / (12 + (11 - speed()) * 12))); // slower speed = more frames
  function preview() {
    cancelAnimationFrame(anim); const p = build(); if (!p) return; const v = view(p.ops); let k = 0; const step = per(p.ops.length);
    const tick = () => { S.fit(); g.save(); paintTo(g, v, p.ops, k, cv.width); g.restore(); if (k < p.ops.length) { k = Math.min(p.ops.length, k + step); anim = requestAnimationFrame(tick); } };
    tick();
  }
  $("gifPlay").onclick = preview;
  $("gifMake").onclick = async () => {
    cancelAnimationFrame(anim); const p = build(); if (!p) return; const btn = $("gifMake"); btn.disabled = true; btn.textContent = "Making…";
    await new Promise((r) => setTimeout(r, 30));
    try {
      const W = 320, off = document.createElement("canvas"); off.width = off.height = W; const gx = off.getContext("2d", { willReadFrequently: true });
      const v = view(p.ops), n = p.ops.length, step = per(n), frames = [];
      for (let k = 0; k <= n; k += step) frames.push(k); if (frames[frames.length - 1] !== n) frames.push(n);
      while (frames.length > 160) for (let j = frames.length - 2; j > 0; j -= 2) frames.splice(j, 1);
      paintTo(gx, v, p.ops, n, W); const palette = quantize(gx.getImageData(0, 0, W, W).data, 128);
      const gif = GIFEncoder();
      frames.forEach((k, j) => {
        paintTo(gx, v, p.ops, k, W); const data = gx.getImageData(0, 0, W, W).data;
        gif.writeFrame(applyPalette(data, palette), W, W, { palette, delay: j === frames.length - 1 ? 1800 : 70 });
      });
      if ($("gifEnd").checked) addEndFrame(gif, W);
      gif.finish();
      const blob = new Blob([brandGif(gif.bytes())], { type: "image/gif" }), url = URL.createObjectURL(blob);
      $("gifOut").innerHTML = ""; const img = new Image(); img.src = url; img.alt = "Your turtle drawing as a GIF";
      const a = document.createElement("button"); a.type = "button"; a.className = "btn teal"; a.textContent = "Save GIF"; a.onclick = () => saveFile(blob, "turtle-drawing.gif");
      const tip = document.createElement("p"); tip.className = "note"; tip.textContent = "On a phone, you can also press and hold the picture to save it.";
      $("gifOut").append(img, a, tip); preview();
    } catch (e) { $("gifErr").textContent = "The GIF didn't work: " + e.message; }
    btn.disabled = false; btn.textContent = "Make GIF";
  };
  RESIZE.gif = preview; preview();
}

/* ---------- 5. QR maker ---------- */
{
  let color = C.ink;
  if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
  function make() {
    const text = $("qrIn").value.trim(), cv = $("qrC"), g = cv.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height);
    if (!text) { $("qrErr").textContent = ""; return; }
    try {
      const q = qrcode(0, "M"); q.addData(text); q.make();
      const n = q.getModuleCount(), quiet = 4, cell = Math.floor(600 / (n + quiet * 2)), size = cell * (n + quiet * 2);
      cv.width = cv.height = size; g.fillStyle = "#fff"; g.fillRect(0, 0, size, size); g.fillStyle = color;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
      $("qrErr").textContent = "";
    } catch (e) { $("qrErr").textContent = "That's too long for one QR code. Try a shorter link."; }
  }
  $("qrIn").oninput = make;
  document.querySelectorAll("[data-qc]").forEach((b) => (b.onclick = () => { color = b.dataset.qc; make(); }));
  $("qrSave").onclick = () => saveFile(canvasBlob($("qrC")), "turtle-qr.png");
  make();
}

/* ---------- shared ---------- */
async function copy(text, btn) {
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = "Copied!"; }
  catch { btn.textContent = "Select and copy"; }
  setTimeout(() => (btn.textContent = old), 1400);
}
show((location.hash || "#ang").slice(1));

function saveFile(blob, name) {
  try {
    const file = new File([blob], name, { type: blob.type });
    if (window.matchMedia && matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(() => {}); return; }
  } catch (e) {}
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
function canvasBlob(cv) { const d = atob(cv.toDataURL("image/png").split(",")[1]), u = new Uint8Array(d.length); for (let i = 0; i < d.length; i++) u[i] = d.charCodeAt(i); return new Blob([u], { type: "image/png" }); }

// Quiet end frame: never drawn on the art itself, only as its own last frame.
function endFrame(W) {
  const c = document.createElement("canvas"); c.width = c.height = W; const g = c.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#faf6ee"; g.fillRect(0, 0, W, W);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#3d3630"; g.font = "500 " + Math.round(W * 0.042) + "px 'IBM Plex Mono', ui-monospace, Menlo, monospace";
  g.fillText("made with Turtle Toolkit", W / 2, W * 0.47);
  g.fillStyle = "#00635f"; g.font = "700 " + Math.round(W * 0.05) + "px 'IBM Plex Mono', ui-monospace, Menlo, monospace";
  g.fillText("turtleblockai.com/toolkit", W / 2, W * 0.56);
  return g.getImageData(0, 0, W, W).data;
}
function addEndFrame(gif, W) { const d = endFrame(W), pal = quantize(d, 16); gif.writeFrame(applyPalette(d, pal), W, W, { palette: pal, delay: 500 }); }

// Invisible branding, always on: GIF Comment + XMP (creator tool, source URL). Art untouched.
function brandGif(bytes) {
  const URLS = "https://turtleblockai.com/toolkit/", enc = new TextEncoder(), out = [];
  const comment = enc.encode("Made with Turtle Toolkit " + URLS);
  out.push(0x21, 0xfe); for (let i = 0; i < comment.length; i += 255) { const c = comment.subarray(i, i + 255); out.push(c.length, ...c); } out.push(0);
  const xmp = enc.encode('<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmp:CreatorTool="Turtle Toolkit (' + URLS + ')"><dc:source>' + URLS + '</dc:source><dc:description><rdf:Alt><rdf:li xml:lang="x-default">Made with Turtle Toolkit ' + URLS + '</rdf:li></rdf:Alt></dc:description></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="r"?>');
  out.push(0x21, 0xff, 11, ...enc.encode("XMP DataXMP"), ...xmp, 1); for (let v = 255; v >= 0; v--) out.push(v); out.push(0);
  const n = bytes.length - 1, r = new Uint8Array(bytes.length + out.length); // insert before trailer 0x3B
  r.set(bytes.subarray(0, n)); r.set(out, n); r[r.length - 1] = 0x3b; return r;
}
