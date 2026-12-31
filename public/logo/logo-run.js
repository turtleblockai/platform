// Turtle Logo (draft): runs a whole program the way the in-game Talk box hears it, one line at a time.
// Each line goes through the pack's own route(), parse(), and runLogo() (logo-core.js), so the blocks match the world.
import { LOGO_CAPS, PEN_DEFAULT, LogoError, parse, parseTo, nameProblem, runLogo, route, LOGO_HELP, HINT_UNKNOWN, splitParams, parseWord, withHead, sampleEnv, sampleCall } from "./logo-core.js?v=20261231-088";

// The Turtle starts 2 blocks in front of you, facing north. Your feet are the center of its 128-block reach.
export const START = Object.freeze({ x: 0, y: 64, z: 0, h: 0, pen: true, block: PEN_DEFAULT });
export const PLAYER = Object.freeze({ x: 0, z: 2 });

const BOX_ONLY = { stack: "STACK", list: "LIST", run: "RUN", clear: "CLEAR", del: "DEL", undo: "UNDO", here: "TURTLE HERE" };

// A float walk for the 2D drawing: same turns and steps as runLogo, as lines instead of blocks.
function trace(prog, s, procs, segs) {
  const exec = (list, depth) => {
    if (depth > LOGO_CAPS.depth) return;
    for (const c of list) {
      if (c.op === "fd") {
        const r = s.h * Math.PI / 180, x1 = s.x + Math.sin(r) * c.n, z1 = s.z - Math.cos(r) * c.n;
        segs.push({ x0: s.x, z0: s.z, x1, z1, pen: s.pen, block: s.block });
        s.x = x1; s.z = z1;
      } else if (c.op === "rt") s.h = (((s.h + c.n) % 360) + 360) % 360;
      else if (c.op === "up") s.y += Math.round(c.n);
      else if (c.op === "pen") s.pen = c.on;
      else if (c.op === "setpen") s.block = c.block;
      else if (c.op === "repeat") for (let k = 0; k < c.n; k++) exec(c.body, depth + 1);
      else if (c.op === "call") exec(c.body || procs[c.name] || [], depth + 1);
    }
  };
  exec(prog, 0);
}

// text: the whole editor. Returns what the Turtle would say for each line, the blocks it lays, and the Talk box lines.
export function runProgram(text) {
  const lines = String(text || "").split(/\r?\n/);
  const procs = {}, procSrc = {}, log = [], talk = [], segs = [], blocks = new Map(), order = [];
  let state = { ...START }, rec = null, errors = 0, clipped = false;
  const say = (line, src, msg, kind = "ok") => { log.push({ line, src, msg, kind }); if (kind === "err") errors++; };
  const addTalk = (kind, src) => {
    const last = talk.at(-1);
    // Lines that only walk can share one Talk box line: the Turtle walks them in the same order from the same spot.
    if (kind === "walk" && last?.kind === "walk") {
      const joined = `${last.text} ${src}`;
      try { runLogo(parse(joined, procs), last.from, procs, PLAYER); last.text = joined; return; } catch {}
    }
    talk.push({ kind, text: src, from: { ...state } });
  };
  // body: the word's saved lines, its inputs first (":sides :size repeat :sides [...]"), read by the pack's own parseWord (0.8.7).
  const teach = (n, name, body, src) => {
    const bad = nameProblem(name);
    if (bad) { say(n, src, bad, "err"); return; }
    try {
      procs[name] = parseWord(body, procs, name); procSrc[name] = body;
      const ps = procs[name].params || [];
      say(n, src, `I learned ${name.toUpperCase()}. Say ${ps.length ? sampleCall(name, ps) : name.toUpperCase()} and watch.`);
      addTalk("to", `to ${name} ${body} end`.replace(/\s+/g, " "));
    } catch (e) { say(n, src, e instanceof LogoError ? `Inside ${name.toUpperCase()}: ${e.message}` : "I couldn't learn that one.", "err"); }
  };
  // While a word records, it may call itself, and its inputs read as placeholder numbers (as in the game).
  const inner = r => ({ ...procs, [r.name]: Object.assign([], { params: r.params, body: "" }) });
  const walk = (n, src) => {
    let prog, res;
    try { prog = parse(src, procs); } catch (e) { say(n, src, e instanceof LogoError ? e.message : HINT_UNKNOWN, "err"); return; }
    if (Math.hypot(state.x - PLAYER.x, state.z - PLAYER.z) > LOGO_CAPS.radius) { say(n, src, "I'm too far from you to walk. Say TURTLE HERE and I'll come.", "err"); return; }
    try { res = runLogo(prog, state, procs, PLAYER); } catch (e) { say(n, src, e instanceof LogoError ? e.message : "I tripped on that one. Try a smaller program.", "err"); return; }
    addTalk("walk", src);
    trace(prog, { ...state }, procs, segs);
    for (const c of res.path) { order.push(c); if (c.draw) blocks.set(`${c.x},${c.y},${c.z}`, c); }
    state = res.state;
    let m = res.path.length ? `Done: ${res.cells.length} block${res.cells.length === 1 ? "" : "s"}.` : (state.pen ? "I turned. Nothing to walk yet." : "Pen is up. PD puts it down.");
    if (res.clipped) { clipped = true; m += res.clipBy === "top" ? " I stopped at the top of the world." : res.clipBy === "bottom" ? " I stopped at the bottom of the world." : ` I stopped at the edge of my reach, ${LOGO_CAPS.radius} blocks from you.`; }
    say(n, src, m);
  };

  lines.forEach((rawLine, idx) => {
    const n = idx + 1, src = rawLine.trim();
    if (!src) return;
    if (rec) {
      const r = route(src, { procs });
      if (r.kind === "control" && r.cmd === "end") { const done = rec; rec = null; teach(n, done.name, withHead(done.params, done.lines.join(" ")), src); return; }
      if (r.kind === "control" && r.cmd === "cancel") { say(n, src, `Stopped recording ${rec.name.toUpperCase()}.`); rec = null; return; }
      if (r.kind === "control") { say(n, src, `Say END first, then ${r.cmd.toUpperCase()}.`, "err"); return; }
      if (r.kind === "help") { say(n, src, LOGO_HELP, "note"); return; }
      if (r.kind === "hint") { say(n, src, r.text, "err"); return; }
      try { parse(src, inner(rec), rec.env); } catch (e) { say(n, src, `${e instanceof LogoError ? e.message : HINT_UNKNOWN} (Not added.)`, "err"); return; }
      if (rec.lines.length >= LOGO_CAPS.stack) { say(n, src, `That's ${LOGO_CAPS.stack} lines, my most. Say END.`, "err"); return; }
      rec.lines.push(src); say(n, src, `${rec.lines.length}: ${src}`, "note"); return;
    }
    const r = route(src, { procs });
    if (r.kind === "help") say(n, src, LOGO_HELP, "note");
    else if (r.kind === "hint") say(n, src, r.text, "err");
    else if (r.kind === "bang") say(n, src, "In this box you can type Logo. Try FD 5 RT 90.", "err");
    else if (r.kind === "control") {
      if (r.cmd === "home") { state = { ...START, block: state.block, pen: state.pen }; addTalk("home", "home"); say(n, src, "Back home where I started."); }
      else if (r.cmd === "cs") { blocks.clear(); order.length = 0; segs.length = 0; state = { ...START }; addTalk("cs", "cs"); say(n, src, "Cleared my trail. I'm home."); }
      else if (r.cmd === "end") say(n, src, "Nothing to END. Start a word with TO SQUARE first.", "err");
      else if (r.cmd === "cancel") say(n, src, "Nothing is recording now.", "err");
      else if (r.cmd === "read") say(n, src, "In the game, READ reads the Book and Quill in your hand. Here every line runs top to bottom.", "note");
      else say(n, src, `${BOX_ONLY[r.cmd] || r.cmd.toUpperCase()} works in the game's Talk box. Here every line runs top to bottom.`, "note");
    } else if (r.kind === "to") {
      const to = parseTo(src);
      if (to.done) teach(n, to.name, to.body, src);
      else {
        const sp = splitParams(to.body), ins = sp.params.length ? ` with ${sp.params.map(v => ":" + v.toUpperCase()).join(" and ")}` : "";
        rec = { name: to.name, params: sp.params, env: sp.params.length ? sampleEnv(sp.params) : null, lines: [] };
        say(n, src, `Recording ${to.name.toUpperCase()}${ins}. Then your lines, then END.`, "note");
        if (sp.body) { try { parse(sp.body, inner(rec), rec.env); rec.lines.push(sp.body); } catch (e) { say(n, src, `${e.message} (Not added.)`, "err"); } }
      }
    } else walk(n, r.text);
  });
  if (rec) say(lines.length, "", `${rec.name.toUpperCase()} is still recording. Add END on its own line.`, "err");
  const cells = [...blocks.values()];
  return { log, errors, cells, count: cells.length, path: order, segs, state, procs, procSrc, talk: talk.map(t => t.text), clipped };
}

// Open a program in /logo/: the program rides in the link after #program= (the page never sends it anywhere), and the page
// reads it into the editor. /builds/ uses this for "Open it in Turtle Logo".
export const PROGRAM_MAX = 20000;
export const logoLink = text => `/logo/#program=${encodeURIComponent(String(text || ""))}`;
export function programFromHash(hash) {
  const m = /^#program=([\s\S]*)$/.exec(String(hash || ""));
  if (!m) return null;
  let t; try { t = decodeURIComponent(m[1]); } catch { return null; }
  return t.trim() && t.length <= PROGRAM_MAX ? t.replace(/\r\n?/g, "\n") : null;
}
