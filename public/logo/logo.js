// Turtle Logo (draft) page: editor, run log, words, 2D drawing, block view, and Talk box lines.
import { runProgram, programFromHash } from "./logo-run.js?v=20261231-088";
import { drawFlat, drawIso } from "./logo-view.js?v=20261227-1";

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
const code = $("code"), gutter = $("gutter");
let saved = null; try { saved = localStorage.getItem(KEY); } catch {}
// A link from /builds/ (or anywhere) can carry a program after #program=: it opens in the editor, and the link goes back
// to plain /logo/ so a reload keeps your own edits.
const linked = programFromHash(location.hash);
code.value = linked || (saved && saved.trim() ? saved : SAMPLE);
// From the home page, ?send=1 means "next, send these lines to the Turtle in the world": open on Copy for Turtle.
const sendNext = new URLSearchParams(location.search).has("send");
if (linked) { try { localStorage.setItem(KEY, linked); } catch {} }
if (linked || sendNext) { try { history.replaceState(null, "", location.pathname); } catch {} }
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

function draw(r, p) { drawFlat($("flat"), r, p); drawIso($("iso"), r, p, view); }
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
$("turn").onclick = () => { view = (view + 1) % 4; if (last) drawIso($("iso"), last, 1, view); };
$("copyAll").onclick = () => { if (last?.talk.length) copy(last.talk.join("\n"), $("copyAll")); };
let rs; window.addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(() => last && draw(last, 1), 120); });
window.addEventListener("hashchange", () => { const t = programFromHash(location.hash); if (!t) return; code.value = t; syncGutter(); try { localStorage.setItem(KEY, t); } catch {} try { history.replaceState(null, "", location.pathname + location.search); } catch {} run(true); });
syncGutter(); run(true);
if (sendNext) { const c = $("h-copy"); if (c && c.scrollIntoView) setTimeout(() => c.scrollIntoView({ block: "start" }), 60); }
window.__turtleLogo = { runProgram, last: () => last };
