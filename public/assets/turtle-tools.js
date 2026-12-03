// Turtle Toolkit inside the Turtle Room. Loaded only when someone taps Tools.
// Runs in the browser: no network calls, no storage, nothing uploaded.
import qrcode from "/toolkit/vendor/qrcode.js";
import { GIFEncoder, quantize, applyPalette } from "/toolkit/vendor/gifenc.js";

const RAD = Math.PI / 180, TAU = Math.PI * 2;
const CSS = `
.tt-tray{position:absolute;left:.45rem;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:.35rem;z-index:5}
.tt-tray[hidden]{display:none}
.tt-tray button{width:44px;height:44px;border-radius:50%;border:1.5px solid #8f8370;background:rgba(255,250,240,.95);font-size:1.15rem;line-height:1;cursor:pointer;box-shadow:0 2px 6px rgba(18,16,16,.12);display:flex;align-items:center;justify-content:center;padding:0}
.tt-tray button[aria-pressed=true]{background:#00635f;border-color:#00635f;box-shadow:0 0 0 3px rgba(0,99,95,.2)}
.tt-tray button span{display:none}
.tt-read{position:absolute;left:3.6rem;right:.5rem;bottom:.5rem;z-index:4;font:500 .76rem/1.45 "IBM Plex Mono",ui-monospace,monospace;color:#121010;background:rgba(255,250,240,.95);border:1px solid #c9bda6;border-radius:10px;padding:.35rem .55rem;max-width:560px}
.tt-read[hidden]{display:none}
.tt-read b{color:#004946}.tt-read .o{color:#b5651d;font-weight:700}
.tt-read button{margin:.3rem .3rem 0 0;border:1px solid #b5651d;background:#b5651d;color:#fff;border-radius:999px;padding:.3rem .6rem;font:600 .72rem "IBM Plex Mono",monospace;min-height:32px;cursor:pointer}
.tt-read button.alt{background:#fffaf0;color:#7a4a17}
.tt-card{position:absolute;left:3.6rem;right:.5rem;bottom:.5rem;z-index:6;max-width:420px;max-height:calc(100% - 1rem);overflow:auto;background:#fffaf0;border:1.5px solid #8f8370;border-radius:14px;padding:.6rem .7rem;box-shadow:0 6px 20px rgba(18,16,16,.16);font:500 .8rem/1.45 "IBM Plex Mono",ui-monospace,monospace;color:#121010;overscroll-behavior:contain}
.tt-card[hidden]{display:none}
.tt-card h3{margin:0 1.8rem .35rem 0;font:700 1rem/1.2 "Fraunces",Georgia,serif}
.tt-x{position:absolute;right:.35rem;top:.3rem;width:34px;height:34px;border:0;background:transparent;font-size:1.2rem;cursor:pointer;color:#3d3630}
.tt-sl{display:grid;grid-template-columns:1.4em minmax(0,1fr) 2.6em;gap:.4rem;align-items:center;font-weight:700;margin:.1rem 0}
.tt-sl input{width:100%;height:28px}
.tt-sl output{text-align:right}
.tt-sw{height:46px;border-radius:10px;border:1px solid #8f8370;margin:.2rem 0 .35rem}
.tt-btns{display:flex;flex-wrap:wrap;gap:.35rem;margin:.45rem 0 .1rem}
.tt-btns button,.tt-btns a{min-height:38px;border:1.5px solid #8f8370;background:#fffaf0;color:#121010;border-radius:999px;padding:.35rem .75rem;font:600 .78rem "IBM Plex Mono",monospace;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.tt-btns .go{background:#b5651d;border-color:#b5651d;color:#fff}
.tt-btns .teal{background:#00635f;border-color:#00635f;color:#fff}
.tt-card img,.tt-card canvas.tt-qr{display:block;width:100%;max-width:220px;border:1px solid #c9bda6;border-radius:10px;background:#fff;margin:.3rem 0;image-rendering:pixelated}
.tt-sw2{display:flex;align-items:center;gap:.45rem;font-size:.74rem;color:#3d3630;margin:.3rem 0;cursor:pointer}
.tt-sw2 input{width:20px;height:20px;accent-color:#00635f;flex:none}
.tt-note{color:#6a6058;font-size:.7rem;margin:.3rem 0 0}
.tt-chip{display:inline-block;border:1px dashed #b5651d;border-radius:999px;padding:.15rem .5rem;margin:.1rem .15rem .1rem 0;cursor:pointer;color:#7a4a17;background:#fffaf0;font:500 .7rem "IBM Plex Mono",monospace}
.tr-tools-btn[aria-expanded=true]{background:#00635f!important;color:#fff!important;border-color:#00635f!important}
`;

export function attach(api, btn) {
  const style = document.createElement("style"); style.textContent = CSS; document.head.appendChild(style);
  const stageEl = api.canvas.parentElement;
  const tray = el("div", "tt-tray"); tray.hidden = true;
  const TOOLS = [["ang", "📐", "Angles"], ["grid", "📍", "Grid"], ["col", "🎨", "Color"], ["gif", "🎞️", "GIF"], ["qr", "🔳", "Share"]];
  TOOLS.forEach(([k, icon, name]) => { const b = el("button"); b.type = "button"; b.dataset.k = k; b.title = name; b.setAttribute("aria-label", name); b.setAttribute("aria-pressed", "false"); b.innerHTML = icon + "<span>" + name + "</span>"; tray.appendChild(b); });
  const read = el("div", "tt-read"); read.hidden = true; read.setAttribute("aria-live", "polite");
  const card = el("div", "tt-card"); card.hidden = true;
  stageEl.append(tray, read, card);

  const on = { ang: false, grid: false };
  let panel = null, pick = null, open = false;
  const S = api.S;

  /* ----- overlay drawn by the room on every frame ----- */
  function drawOverlay(g) {
    if (!open) return;
    const W = api.W, H = api.H, sc = api.scale, P = api.P;
    if (on.grid) {
      const [ox, oy] = P(0, 0);
      g.save(); g.font = "600 10px ui-monospace,Menlo,monospace"; g.fillStyle = "#6a6058";
      const step = 50;
      for (let v = -2000; v <= 2000; v += step) {
        const [x] = P(v, 0), [, y] = P(0, v);
        if (x > -5 && x < W + 5) { g.strokeStyle = v ? "rgba(0,99,95,.16)" : "rgba(18,16,16,.55)"; g.lineWidth = v ? 1 : 1.4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); if (v && v % 100 === 0) { g.textAlign = "center"; g.textBaseline = "top"; g.fillText(v, x, oy + 3); } }
        if (y > -5 && y < H + 5) { g.strokeStyle = v ? "rgba(0,99,95,.16)" : "rgba(18,16,16,.55)"; g.lineWidth = v ? 1 : 1.4; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); if (v && v % 100 === 0) { g.textAlign = "right"; g.textBaseline = "middle"; g.fillText(v, ox - 4, y); } }
      }
      g.textAlign = "left"; g.textBaseline = "top"; g.fillStyle = "#121010"; g.fillText("x", W - 12, oy + 3); g.fillText("y", ox + 4, 4);
      if (pick) {
        const [px, py] = P(pick[0], pick[1]), [tx, ty] = P(S.x, S.y);
        g.setLineDash([4, 4]); g.strokeStyle = "rgba(181,101,29,.85)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(tx, ty); g.lineTo(px, py); g.stroke(); g.setLineDash([]);
        g.fillStyle = "#b5651d"; g.beginPath(); g.arc(px, py, 5, 0, TAU); g.fill();
        g.fillStyle = "#121010"; g.textAlign = "left"; g.textBaseline = "bottom"; g.fillText(`(${pick[0]}, ${pick[1]})`, px + 7, py - 4);
      }
      g.restore();
    }
    if (on.ang) {
      const [X, Y] = P(S.x, S.y), R = Math.max(46, Math.min(70, Math.min(W, H) * 0.16));
      g.save(); g.translate(X, Y);
      g.fillStyle = "rgba(0,99,95,.06)"; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      g.strokeStyle = "rgba(0,99,95,.55)"; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
      g.font = "600 9px ui-monospace,Menlo,monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#00635f";
      for (let d = 0; d < 360; d += 10) {
        const a = (S.h + d - 90) * RAD, big = d % 30 === 0, r0 = R - (big ? 9 : 5);
        g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.stroke();
        if (big && d) g.fillText(d, Math.cos(a) * (R + 9), Math.sin(a) * (R + 9));
      }
      g.restore();
      const t = S.turn;
      if (t && Math.abs(t.deg) > 0.01) {
        const [tx, ty] = P(t.x, t.y), r = R * 0.55, a0 = (t.h0 - 90) * RAD, a1 = (t.h0 + t.deg - 90) * RAD, ccw = t.deg < 0;
        g.save(); g.globalAlpha = 0.3; g.fillStyle = "#b5651d"; g.beginPath(); g.moveTo(tx, ty); g.arc(tx, ty, r, a0, a1, ccw); g.closePath(); g.fill(); g.restore();
        g.strokeStyle = "#b5651d"; g.lineWidth = 2; g.beginPath(); g.arc(tx, ty, r, a0, a1, ccw); g.stroke();
        g.setLineDash([4, 4]); g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + Math.cos(a0) * (r + 14), ty + Math.sin(a0) * (r + 14)); g.stroke(); g.setLineDash([]);
      }
    }
    readout();
  }

  const n1 = (v) => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1));
  let lastRead = "";
  function readout() {
    if (panel || (!on.ang && !on.grid)) { read.hidden = true; lastRead = ""; return; }
    const parts = [];
    if (on.grid) parts.push(`turtle at <b>(${n1(S.x)}, ${n1(S.y)})</b>`);
    if (on.ang) {
      parts.push(`facing <b>${n1(((S.h % 360) + 360) % 360)}°</b>`);
      const t = S.turn;
      if (t) {
        const d = Math.abs(t.deg), tot = S.turnTotal || 0, spins = tot / 360;
        parts.push(`last turn <span class="o">${t.deg < 0 ? "lt" : "rt"} ${n1(d)}°</span>${d < 180 ? ` (corner ${n1(180 - d)}°)` : ""}`);
        parts.push(`all turns <b>${n1(tot)}°</b>${Math.abs(spins - Math.round(spins)) < 0.001 && tot ? ` = ${Math.abs(Math.round(spins))} full spin${Math.abs(Math.round(spins)) === 1 ? "" : "s"}` : ""}`);
      }
    }
    let html = parts.join(" · ");
    if (on.grid && pick && Math.hypot(pick[0] - S.x, pick[1] - S.y) < 1.5 && !api.busy) { html += `<br><b>Made it!</b> Tap another spot.`; pick = null; }
    else if (on.grid && pick) {
      const dx = pick[0] - S.x, dy = pick[1] - S.y, dist = Math.hypot(dx, dy), h = ((Math.atan2(dx, dy) / RAD) + 360) % 360;
      const go = `seth ${Math.round(h)} fd ${Math.round(dist)}`, jump = `setxy ${pick[0]} ${pick[1]}`;
      html += `<br>To <b>(${pick[0]}, ${pick[1]})</b>: ${dx < 0 ? "left" : "right"} ${n1(Math.abs(dx))}, ${dy < 0 ? "down" : "up"} ${n1(Math.abs(dy))}, so walk <b>${n1(dist)}</b> facing <b>${n1(h)}°</b>` +
        `<br><button type="button" data-ins="${go}">${go}</button><button type="button" class="alt" data-ins="${jump}">${jump}</button>`;
    } else if (on.grid) html += `<br>Tap the grid to pick a spot.`;
    if (html !== lastRead) { read.innerHTML = html; lastRead = html; }
    read.hidden = false;
  }
  read.addEventListener("click", (e) => { const b = e.target.closest("[data-ins]"); if (b) insert(b.dataset.ins); });

  function insert(code) {
    const v = api.input.value.trim();
    api.input.value = v ? v + " " + code : code;
    api.input.dispatchEvent(new Event("input"));
    try { api.input.focus({ preventScroll: true }); } catch (e) {}
  }

  /* ----- grid taps ----- */
  api.canvas.addEventListener("pointerdown", (e) => {
    if (!open || !on.grid || panel) return;
    const r = api.canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    const x = Math.round((px - api.W / 2) / api.scale), y = Math.round((api.H / 2 - py) / api.scale);
    const snap = (v) => (Math.abs(v - Math.round(v / 10) * 10) <= 3 ? Math.round(v / 10) * 10 : v);
    pick = [snap(x), snap(y)]; api.draw();
  });

  /* ----- panels ----- */
  function showPanel(k) {
    panel = k; card.hidden = false; card.innerHTML = '<button type="button" class="tt-x" aria-label="Close">×</button>';
    if (k === "col") colorPanel(); else if (k === "gif") gifPanel(); else if (k === "qr") qrPanel();
    card.querySelector(".tt-x").onclick = () => closePanel();
    sync(); api.draw();
  }
  function closePanel() { panel = null; card.hidden = true; card.innerHTML = ""; sync(); api.draw(); }

  function colorPanel() {
    let r = 0, g = 99, b = 95;
    card.insertAdjacentHTML("beforeend", `<h3>Mix a pen color</h3><div class="tt-sw"></div>
      <div class="tt-sl"><span style="color:#c0392b">R</span><input type="range" min="0" max="255" data-c="0"><output></output></div>
      <div class="tt-sl"><span style="color:#2e8b3d">G</span><input type="range" min="0" max="255" data-c="1"><output></output></div>
      <div class="tt-sl"><span style="color:#2a5bd7">B</span><input type="range" min="0" max="255" data-c="2"><output></output></div>
      <div class="tt-info"></div>
      <div class="tt-mix"></div>
      <div class="tt-btns"><button type="button" class="go" data-use>Use it</button></div>`);
    const mix = card.querySelector(".tt-mix");
    [["red", [255, 0, 0]], ["green", [0, 255, 0]], ["blue", [0, 0, 255]], ["red + green", [255, 255, 0]], ["green + blue", [0, 255, 255]], ["red + blue", [255, 0, 255]], ["all three", [255, 255, 255]]].forEach(([n, v]) => {
      const c = el("span", "tt-chip"); c.textContent = n; c.onclick = () => { [r, g, b] = v; paint(); }; mix.appendChild(c);
    });
    const ins = [...card.querySelectorAll("input[type=range]")], outs = [...card.querySelectorAll(".tt-sl output")];
    ins.forEach((i) => (i.oninput = () => { [r, g, b] = ins.map((x) => +x.value); paint(true); }));
    function paint(fromSlider) {
      if (!fromSlider) ins.forEach((i, j) => (i.value = [r, g, b][j]));
      ins.forEach((i, j) => (i.style.accentColor = ["#c0392b", "#2e8b3d", "#2a5bd7"][j]));
      outs.forEach((o, j) => (o.value = [r, g, b][j]));
      card.querySelector(".tt-sw").style.background = `rgb(${r},${g},${b})`;
      const [h, s, l] = hsl(r, g, b), hex = "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
      card.querySelector(".tt-info").innerHTML = `${hex} · hsl(${h}°, ${s}%, ${l}%)<br>Turtle: <span style="color:#b5651d;font-weight:700">setpc [${r} ${g} ${b}]</span>`;
    }
    card.querySelector("[data-use]").onclick = () => {
      const code = `setpc [${r} ${g} ${b}]`;
      closePanel();
      if (api.busy) { insert(code); api.speak("Press RUN to switch to that color."); return; }
      api.submit(code);
      api.speak(`New pen color! The turtle ran ${code}. Every line you draw now uses it.`);
    };
    paint();
  }

  function gifPanel() {
    const strokes = api.strokes.slice();
    card.insertAdjacentHTML("beforeend", `<h3>Turn your drawing into a GIF</h3>`);
    if (!strokes.length) { card.insertAdjacentHTML("beforeend", `<p>Draw something first, then come back here.</p>`); return; }
    card.insertAdjacentHTML("beforeend", `<p>It replays every line, in order, as a little movie.</p><label class="tt-sw2"><input type="checkbox" data-end checked> Add a little end card: "made with Turtle Toolkit"</label><div class="tt-btns"><button type="button" class="go" data-make>Make GIF</button></div><div class="tt-out"></div>`);
    card.querySelector("[data-make]").onclick = async (e) => {
      const b = e.currentTarget; b.disabled = true; b.textContent = "Making…"; await new Promise((r) => setTimeout(r, 30));
      try {
        const blob = makeGif(strokes, card.querySelector("[data-end]").checked), url = URL.createObjectURL(blob);
        const out = card.querySelector(".tt-out"); out.innerHTML = "";
        const img = new Image(); img.src = url; img.alt = "Your turtle drawing as a GIF";
        const a = el("button"); a.type = "button"; a.textContent = "Save GIF"; a.className = "teal"; a.onclick = () => saveFile(blob, "turtle-drawing.gif");
        const row = el("div", "tt-btns"); row.appendChild(a);
        const tip = el("p", "tt-note"); tip.textContent = "On a phone, you can also press and hold the picture to save it.";
        out.append(img, row, tip);
        b.textContent = "Make it again";
      } catch (err) { b.textContent = "Try again"; api.speak("The GIF didn't work that time."); }
      b.disabled = false;
    };
  }
  function makeGif(strokes, withEnd) {
    const Wd = 320, cv = document.createElement("canvas"); cv.width = cv.height = Wd; const g = cv.getContext("2d", { willReadFrequently: true });
    let a = -40, b2 = 40, c = -40, d = 40;
    strokes.forEach((s) => { a = Math.min(a, s[0], s[2]); b2 = Math.max(b2, s[0], s[2]); c = Math.min(c, s[1], s[3]); d = Math.max(d, s[1], s[3]); });
    const sc = (Wd - 30) / Math.max(b2 - a, d - c), cx = (a + b2) / 2, cy = (c + d) / 2;
    const P = (x, y) => [Wd / 2 + (x - cx) * sc, Wd / 2 - (y - cy) * sc];
    const paint = (k) => {
      g.fillStyle = "#fffdf7"; g.fillRect(0, 0, Wd, Wd); g.lineCap = "round"; g.lineJoin = "round";
      for (let j = 0; j < k; j++) { const s = strokes[j], p = P(s[0], s[1]), q = P(s[2], s[3]); g.strokeStyle = s[4]; g.lineWidth = s[5] === "turtle" ? 2 : 2.6; g.setLineDash(s[5] === "turtle" ? [6, 4] : []); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
      g.setLineDash([]);
    };
    const n = strokes.length, per = Math.max(1, Math.ceil(n / 90)), frames = [];
    for (let k = per; k < n; k += per) frames.push(k); frames.push(n);
    paint(n); const palette = quantize(g.getImageData(0, 0, Wd, Wd).data, 128);
    const gif = GIFEncoder();
    frames.forEach((k, j) => { paint(k); gif.writeFrame(applyPalette(g.getImageData(0, 0, Wd, Wd).data, palette), Wd, Wd, { palette, delay: j === frames.length - 1 ? 2000 : 60 }); });
    if (withEnd) addEndFrame(gif, Wd);
    gif.finish();
    return new Blob([brandGif(gif.bytes())], { type: "image/gif" });
  }

  function qrPanel() {
    const lines = api.hist.filter((l) => !/^\s*cs\s*$/i.test(l));
    card.insertAdjacentHTML("beforeend", `<h3>Share your drawing</h3>`);
    if (!lines.length) { card.insertAdjacentHTML("beforeend", `<p>Draw something first. The link carries your turtle code, so whoever opens it watches your drawing get made.</p>`); return; }
    let code = lines.join("\n"); if (code.length > 1200) code = code.slice(-1200).replace(/^[^\n]*\n/, "");
    const link = location.origin + "/#draw=" + encodeURIComponent(code);
    card.insertAdjacentHTML("beforeend", `<p>Point a phone camera at the square. It opens the turtle and draws your code again.</p><canvas class="tt-qr"></canvas>
      <div class="tt-btns"><button type="button" class="teal" data-copy>Copy link</button><button type="button" data-save>Save QR</button></div>
      <p class="tt-note">Made right here on your screen. Nothing is uploaded.</p>`);
    const cv = card.querySelector(".tt-qr"), g = cv.getContext("2d");
    try {
      if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
      const q = qrcode(0, "L"); q.addData(link); q.make();
      const n = q.getModuleCount(), quiet = 4, cell = Math.max(3, Math.floor(480 / (n + quiet * 2))), size = cell * (n + quiet * 2);
      cv.width = cv.height = size; g.fillStyle = "#fff"; g.fillRect(0, 0, size, size); g.fillStyle = "#121010";
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
    } catch (e) { cv.replaceWith(Object.assign(el("p"), { textContent: "That drawing has too much code for one QR. Copy the link instead." })); }
    card.querySelector("[data-copy]").onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(link); b.textContent = "Copied!"; } catch { b.textContent = "Couldn't copy"; } setTimeout(() => (b.textContent = "Copy link"), 1500); };
    const sv = card.querySelector("[data-save]"); if (sv) sv.onclick = () => saveFile(canvasBlob(cv), "turtle-qr.png");
  }

  /* ----- tray ----- */
  function sync() {
    tray.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k in on ? on[b.dataset.k] : panel === b.dataset.k)));
  }
  tray.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const k = b.dataset.k;
    if (k in on) { on[k] = !on[k]; if (k === "grid" && !on.grid) pick = null; if (panel) closePanel(); else { sync(); api.draw(); } }
    else if (panel === k) closePanel(); else showPanel(k);
  });

  function toggle() {
    open = !open; tray.hidden = !open; btn.setAttribute("aria-expanded", String(open));
    if (open && !on.ang && !on.grid && !panel) { on.ang = true; api.speak("Toolkit's open. The protractor rides on the turtle now. Try the grid, colors, GIF, and share buttons on the left."); }
    if (!open) { if (panel) closePanel(); read.hidden = true; }
    sync(); api.draw();
  }
  return { draw: drawOverlay, toggle };
}

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }
function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [Math.round(h) % 360, Math.round(s * 100), Math.round(l * 100)]; }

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
