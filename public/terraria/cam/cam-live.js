/* Turtle Cam live reader on /terraria/ (12-28-2026). Reads GET /api/terraria/cam once a minute and draws the newest frame:
   the Turtle's own blocks, its sketches from kids' Logo lines as soft tiles, and the Turtle. Frames are at least 10 minutes
   old. With no recent frame (feed off, sender down, nothing yet) the page keeps the practice footage, untouched. */
(function () {
  "use strict";
  var sec = document.getElementById("turtle-cam");
  if (!sec) return;
  var play = sec.querySelector(".camplay"), tag = sec.querySelector(".camtag"), next = sec.querySelector(".camnext");
  if (!play) return;
  // Pause and play for the practice reel (12-28-2026): a real button, so Tab, Enter, and Space work and a screen reader hears
  // "Pause the Turtle Cam" or "Play the Turtle Cam". With reduced motion the reel holds still and the button stays out.
  var reel = play.querySelector(".camreel");
  if (reel) {
    var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    reel.id = reel.id || "turtle-cam-reel";
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "campause"; btn.setAttribute("aria-controls", reel.id);
    var setPaused = function (on) { reel.classList.toggle("campaused", on); btn.textContent = on ? "Play the Turtle Cam" : "Pause the Turtle Cam"; };
    btn.addEventListener("click", function () { setPaused(!reel.classList.contains("campaused")); });
    setPaused(false);
    var place = function () { var still = !!(mq && mq.matches); if (still) { if (btn.parentNode) btn.remove(); } else if (!btn.parentNode) reel.parentNode.insertBefore(btn, reel.nextSibling); };
    place();
    if (mq) { if (mq.addEventListener) mq.addEventListener("change", place); else if (mq.addListener) mq.addListener(place); }
  }
  if (!window.fetch) return;
  var FRESH_MIN = 20, N = 20, T = 5, SVGNS = "http://www.w3.org/2000/svg";
  var tag0 = tag ? tag.textContent : "", fig = null, timer = null;
  var KIND = { ring: "a ring", mirror: "a mirror shape", spiral: "a spiral", stretch: "a stretch", echo: "an echo", spots: "its spots" };
  function words(f) {
    if (f.ph === "company") return "The Turtle has company. The cam is resting.";
    if (f.ph === "nap") return "The Turtle is napping.";
    if (f.ph === "wait") return "The Turtle is waiting for the ground to load.";
    if (f.ph === "build") return f.k === "spots" ? "The Turtle is joining its spots." : "The Turtle is building " + (KIND[f.k] || "something") + ".";
    if (f.ph === "roam") return "The Turtle is wandering and looking.";
    return "The Turtle is resting.";
  }
  function el(n, a) { var e = document.createElementNS(SVGNS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function draw(f, ago) {
    var svg = el("svg", { viewBox: "0 0 " + N + " " + N, role: "img", class: "camsvg" });
    var label = words(f) + (f.ph === "company" ? "" : " " + f.own + " of its own blocks.") + " " + ago + " minutes ago.";
    svg.setAttribute("aria-label", label);
    svg.appendChild(el("rect", { x: 0, y: 0, width: N, height: N, class: "camfloor" }));
    if (f.ph !== "company") {
      (f.t || []).forEach(function (p) { svg.appendChild(el("rect", { x: p[0] * T + 0.15, y: p[1] * T + 0.15, width: T - 0.3, height: T - 0.3, rx: 0.8, class: "camtile" })); });
      (f.c || []).forEach(function (p) { svg.appendChild(el("rect", { x: p[0] + 0.06, y: p[1] + 0.06, width: 0.88, height: 0.88, class: "camcell" })); });
      if (f.tu) {
        var cx = f.tu[0] + 0.5, cy = f.tu[1] + 0.5, a = f.tu[2] * Math.PI / 4;
        svg.appendChild(el("circle", { cx: cx, cy: cy, r: 0.62, class: "camturtle" }));
        svg.appendChild(el("line", { x1: cx, y1: cy, x2: cx + Math.sin(a) * 1.05, y2: cy - Math.cos(a) * 1.05, class: "camhead" }));
      }
    }
    return { svg: svg, label: label };
  }
  function fallback() {
    if (fig) { fig.remove(); fig = null; }
    play.hidden = false; sec.classList.remove("camlive-on");
    if (tag) tag.textContent = tag0;
    if (next) next.hidden = false;
  }
  function show(d) {
    var fr = (d && d.frames) || [], f = fr[fr.length - 1];
    if (!f) return fallback();
    var ago = Math.max(0, (d.now_m || 0) - f.m);
    if (ago > FRESH_MIN) return fallback();
    var r = draw(f, ago);
    if (!fig) { fig = document.createElement("figure"); fig.className = "camlive"; play.parentNode.insertBefore(fig, play); }
    fig.textContent = "";
    var box = document.createElement("div"); box.className = "camlivebox"; box.appendChild(r.svg); fig.appendChild(box);
    var cap = document.createElement("figcaption");
    cap.textContent = words(f) + (f.b ? " It's a little bored and would love a new Logo line." : "") + " " + (d.lane === "live" ? "Live from the world" : "From the practice copy") +
      ", " + ago + " minutes ago. A drawing of the Turtle's own blocks, on a 10-minute delay. Kids never appear.";
    fig.appendChild(cap);
    play.hidden = true; sec.classList.add("camlive-on");
    if (tag) tag.textContent = d.lane === "live" ? "Live · 10-minute delay" : "Practice copy, synthetic · 10-minute delay";
    if (next) next.hidden = true;
  }
  function load() {
    fetch("/api/terraria/cam", { headers: { accept: "application/json" }, cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(show, fallback)
      .catch(fallback);
  }
  load();
  timer = setInterval(function () { if (!document.hidden) load(); }, 60000);
})();
