// Home page (12-27-2026): type Logo, watch the drawing and the Minecraft blocks update side by side.
// It runs /logo/'s own engine (logo-run.js over the world pack's logo-core.js) and its views (logo-view.js),
// so what you see here is what the Turtle builds. Everything stays on this device; nothing is sent anywhere.
import { runProgram, logoLink } from "/logo/logo-run.js?v=20261225-2";
import { drawFlat, drawIso } from "/logo/logo-view.js?v=20261227-1";

const $ = id => document.getElementById(id);
const KEY = "tb-home-logo-program";
const STARTER = "repeat 4 [fd 70 rt 90]";
const box = $("lh-in"), say = $("lh-say"), flat = $("lh-flat"), iso = $("lh-iso"), count = $("lh-count"), go = $("lh-go"), next = $("lh-nextline");
if (box && flat && iso) {
  let saved = null; try { saved = localStorage.getItem(KEY); } catch {}
  box.value = saved && saved.trim() ? saved : STARTER;
  let view = 0, good = null, goodText = "", anim = 0;

  const grow = () => { box.style.height = "auto"; box.style.height = Math.min(box.scrollHeight, 122) + "px"; };
  const lineWord = n => (n === 1 ? "this line" : `these ${n} lines`);
  function paint(r, animate) {
    const id = ++anim, dur = animate && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) ? Math.min(1400, Math.max(500, r.path.length * 6)) : 0, t0 = performance.now();
    const frame = now => { if (id !== anim) return; const p = dur ? Math.min(1, (now - t0) / dur) : 1; drawFlat(flat, r, p); drawIso(iso, r, p, view); if (p < 1) requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  }
  function update(animate) {
    const text = box.value, r = runProgram(text);
    const err = r.log.find(e => e.kind === "err");
    if (err) {
      say.className = "lh-say err";
      say.textContent = `Line ${err.line}: ${err.msg}`;
    } else {
      say.className = "lh-say";
      const done = [...r.log].reverse().find(e => e.kind === "ok");
      say.textContent = r.count ? `Turtle: ${r.count.toLocaleString()} block${r.count === 1 ? "" : "s"}. ${r.clipped ? "I stopped at the edge of my reach." : "Change a number and watch."}` : (done ? `Turtle: ${done.msg}` : "Type a line, like fd 50 rt 90.");
    }
    // A line that is still being typed can be an error: keep the last drawing that worked until it reads again.
    if (!err || !good) {
      good = r; goodText = text;
      count.textContent = `${r.count.toLocaleString()} block${r.count === 1 ? "" : "s"}`;
      go.href = "/logo/?send=1" + logoLink(text.trim() ? text : STARTER).slice("/logo/".length);
      next.textContent = `Next: send ${lineWord(Math.max(1, r.talk.length))} to the Turtle in the world`;
      paint(r, animate);
    }
    try { localStorage.setItem(KEY, text); } catch {}
    window.__turtleHome = { last: () => good, text: () => goodText };
  }
  let t;
  box.addEventListener("input", () => { grow(); clearTimeout(t); t = setTimeout(() => update(false), 90); });
  iso.addEventListener("click", () => { view = (view + 1) % 4; if (good) drawIso(iso, good, 1, view); });
  let rs; window.addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(() => good && paint(good, false), 120); });
  grow(); update(true);
  // With a keyboard and a mouse, the cursor waits at the end of the line, ready to type. A phone opens its keyboard on one tap.
  if (window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    try { box.focus({ preventScroll: true }); box.setSelectionRange(box.value.length, box.value.length); } catch {}
  }
}
