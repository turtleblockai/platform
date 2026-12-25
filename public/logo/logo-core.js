// Turtle Logo (draft) core: copied word for word from the TurtleBlock AI world pack 0.5.2
// (turtleblockai-world, packs/turtle_bp/scripts/main.js, between "--- logo start ---" and startLogo).
// Same tokenizer, parser, caps, and block walk the in-game Turtle uses, so the page shows what the Turtle lays.
// Do not edit by hand: copy it again from the pack when the pack changes.
const LOGO_CAPS = { line: 4000, side: 200, radius: 128, path: 20000, steps: 20000, depth: 16, repeat: 360, undo: 20, keep: 20000, stack: 100, watch: 300, save: 30000, recordMs: 300000, name: 20 };
const PEN_DEFAULT = "minecraft:lime_wool";
const PEN_OK = new Set(["stone", "cobblestone", "dirt", "grass_block", "sand", "sandstone", "smooth_sandstone", "glass", "gold_block",
  "iron_block", "emerald_block", "diamond_block", "lapis_block", "redstone_block", "quartz_block", "bricks", "stone_bricks", "glowstone",
  "sea_lantern", "hay_block", "bookshelf", "pumpkin", "melon_block", "snow", "clay", "moss_block", "copper_block", "amethyst_block",
  "honeycomb_block", "obsidian", "prismarine", "oak_log", "birch_log", "spruce_log", "deepslate", "calcite", "tuff", "mud_bricks"]);
const PEN_FAMILY = /^[a-z_]*(wool|concrete|terracotta|stained_glass|planks)$/;
const COLORS = new Set(["white", "red", "blue", "green", "lime", "yellow", "orange", "pink", "purple", "black", "gray", "cyan", "brown", "magenta"]);
const BASE_WORDS = new Set(["fd", "forward", "bk", "back", "backward", "rt", "right", "lt", "left", "pu", "penup", "pd", "pendown",
  "setpen", "setpc", "up", "down", "repeat", "to", "end", "home", "cs", "clearscreen", "undo", "help", "stack", "list", "del", "run", "clear", "turtle", "here", "cancel"]);
// Words that walk or turn: on their own, with no number, they read like chat ("up", "back"), so they get a hint instead of acting.
const MOVE_WORDS = { fd: "FD 5", forward: "FD 5", bk: "BK 5", back: "BK 5", backward: "BK 5", rt: "RT 90", right: "RT 90", lt: "LT 90", left: "LT 90", up: "UP 2", down: "DOWN 2" };

class LogoError extends Error {}
const logoErr = m => { throw new LogoError(m); };

function penBlock(word) {
  const w = String(word || "").toLowerCase().replace(/^minecraft:/, "");
  if (COLORS.has(w)) return `minecraft:${w}_wool`;
  if (PEN_OK.has(w) || PEN_FAMILY.test(w)) return `minecraft:${w}`;
  return null;
}

// "fd72", "FD 72", "repeat4[fd5rt90]" all become the same tokens.
// A word the learner taught stays whole, so TO SQ2 then SQ2 calls SQ2 (not SQ and 2).
function tokenize(text, procs = {}) {
  const out = [];
  for (const raw of String(text).toLowerCase().replace(/[\[\]]/g, m => ` ${m} `).split(/[\s,;]+/)) {
    if (!raw) continue;
    if (Object.prototype.hasOwnProperty.call(procs, raw)) out.push(raw);
    else if (/^([a-z]+-?\d+(\.\d+)?)+$/.test(raw)) out.push(...raw.match(/[a-z]+|-?\d+(\.\d+)?/g));
    else out.push(raw);
  }
  return out;
}

// Parse a line into commands. procs: words this learner already taught me.
function parse(text, procs = {}) {
  const toks = tokenize(text, procs);
  let i = 0;
  const num = (cmd, dflt) => {
    const t = toks[i];
    if (t !== undefined && /^-?\d+(\.\d+)?$/.test(t)) { i++; return Number(t); }
    if (dflt !== undefined) return dflt;
    logoErr(`${cmd.toUpperCase()} needs a number, like ${cmd.toUpperCase()} 5.`);
  };
  const block = stopAt => {
    const list = [];
    while (i < toks.length && toks[i] !== stopAt) {
      const t = toks[i++];
      if (t === "fd" || t === "forward") list.push({ op: "fd", n: num("fd", 1) });
      else if (t === "bk" || t === "back" || t === "backward") list.push({ op: "fd", n: -num("bk", 1) });
      else if (t === "rt" || t === "right") list.push({ op: "rt", n: num("rt", 90) });
      else if (t === "lt" || t === "left") list.push({ op: "rt", n: -num("lt", 90) });
      else if (t === "up") list.push({ op: "up", n: num("up", 1) });
      else if (t === "down") list.push({ op: "up", n: -num("down", 1) });
      else if (t === "pu" || t === "penup") list.push({ op: "pen", on: false });
      else if (t === "pd" || t === "pendown") list.push({ op: "pen", on: true });
      else if (t === "setpen" || t === "setpc") {
        const b = penBlock(toks[i]);
        if (!b) logoErr(toks[i] ? `I can't draw with ${toks[i]}. Try SETPEN stone, SETPEN red, or SETPEN blue_concrete.` : "SETPEN needs a block, like SETPEN stone.");
        i++; list.push({ op: "setpen", block: b });
      } else if (t === "repeat") {
        const n = num("repeat");
        if (n < 0 || n > LOGO_CAPS.repeat || n !== Math.floor(n)) logoErr(`REPEAT takes a whole number from 0 to ${LOGO_CAPS.repeat}.`);
        if (toks[i++] !== "[") logoErr("REPEAT needs square brackets: REPEAT 4 [FD 5 RT 90].");
        const body = block("]");
        if (toks[i++] !== "]") logoErr("I'm missing a ] to close the REPEAT.");
        list.push({ op: "repeat", n, body });
      } else if (t === "[" || t === "]") logoErr("Square brackets go after REPEAT, like REPEAT 4 [FD 5 RT 90].");
      else if (Object.prototype.hasOwnProperty.call(procs, t)) list.push({ op: "call", name: t });
      else if (BASE_WORDS.has(t)) logoErr(`Say ${t.toUpperCase()} on its own line.`);
      else if (/^-?\d/.test(t)) logoErr(`What should I do with ${t}? Put a word first, like FD ${t}.`);
      else logoErr(`I don't know ${t.toUpperCase()} yet. Teach me with TO ${t.toUpperCase()}, or try FD 5 RT 90.`);
    }
    return list;
  };
  const prog = block(undefined);
  if (i < toks.length) logoErr("There's an extra ] in there.");
  return prog;
}

// "to square repeat 4 [fd 5 rt 90] end" teaches a word in one line; "to square" alone starts recording it.
// Only "to NAME" with a one-word name starts one; "to the nether" is chat, and route() gives it a hint instead.
function parseTo(text) {
  const m = String(text).trim().match(/^to\s+([a-z][a-z0-9_]*)(?=\s|\[|$)\s*([\s\S]*)$/i);
  if (!m) return null;
  const name = m[1].toLowerCase();
  let rest = m[2].trim(), done = false;
  if (/(^|\s)end$/i.test(rest)) { done = true; rest = rest.replace(/(^|\s)end$/i, "").trim(); }
  return { name, body: rest, done };
}

// A name I can learn: a letter, then letters, digits, or _, up to 20; not one of my words, and not a word plus a number (FD5 reads as FD 5).
function nameProblem(name) {
  const n = String(name || "").toLowerCase();
  if (BASE_WORDS.has(n)) return `${n.toUpperCase()} is already one of my words. Pick a new name.`;
  if (!/^[a-z][a-z0-9_]*$/.test(n) || n.length > LOGO_CAPS.name) return `Pick a name of one word, up to ${LOGO_CAPS.name} letters, like SQUARE or SQ2.`;
  const parts = n.match(/^([a-z]+)-?\d/);
  if (parts && BASE_WORDS.has(parts[1])) return `${n.toUpperCase()} reads as ${parts[1].toUpperCase()} and a number. Pick a new name, like MY${n.toUpperCase()}.`;
  return null;
}
const TO_HELP = "To teach me a word, say TO and a one-word name, like TO SQUARE. Then your lines, then END.";

const snapHeading = deg => ((Math.round((((deg % 360) + 360) % 360) / 15) * 15) % 360);
// Bedrock yaw: 0 = south, 90 = west, 180 = north, -90 = east. Logo: 0 = north, 90 = east.
// The player's facing snaps to the nearest of N, E, S, W, so a first FD runs straight along the grid.
const snapCardinal = deg => ((Math.round((((deg % 360) + 360) % 360) / 90) * 90) % 360);
const yawToHeading = yaw => snapCardinal(Number(yaw || 0) + 180);
const keyOf = c => `${c.x},${c.y},${c.z}`;
// Grass, flowers, snow layers and the like are nobody's work: the trail covers them. Only solid blocks someone else laid are skipped.
const REPLACEABLE = /^minecraft:(air|cave_air|void_air|short_grass|tall_grass|grass|fern|large_fern|dead_bush|deadbush|snow_layer|vine|seagrass|tall_seagrass|.*flower.*|dandelion|poppy|blue_orchid|allium|azure_bluet|.*tulip|oxeye_daisy|cornflower|lily_of_the_valley|wither_rose|sunflower|lilac|rose_bush|peony|double_plant|red_flower|yellow_flower|torchflower|pink_petals|bush|firefly_bush|leaf_litter|short_dry_grass|tall_dry_grass|wildflowers|hanging_roots|glow_lichen|sweet_berry_bush|brown_mushroom|red_mushroom|fire|light_block.*)$/;
const replaceable = b => !b || b.isAir || REPLACEABLE.test(String(b.typeId || ""));
// Ground the server hasn't loaded yet: getBlock throws an unloaded-chunk error or hands back nothing.
const unloadedErr = e => /unloaded|chunk/i.test(`${e?.name || ""} ${e?.message || e || ""}`);

// Walks commands from state s0. Returns { path, cells, state, clipped }: path is every cell the Turtle steps on, in order
// ({ x, y, z, draw, block, h }); cells are the ones it draws. Throws LogoError on caps. center: the player, for the reach limit.
function runLogo(prog, s0, procs = {}, center = null) {
  const s = { ...s0 };
  const path = [], cells = [], seen = new Set();
  let steps = 0, clipped = false, clipBy = null;
  const out = (x, y, z) => (y < -64 || y > 319) ? (y > 319 ? "top" : "bottom") : (center && Math.hypot(x - center.x, z - center.z) > LOGO_CAPS.radius) ? "reach" : null;
  // Lays the cells from (x0,z0) to (x1,z1) on one level, 8-connected, no repeats (Bresenham).
  const visit = (x, y, z) => {
    const why = out(x, y, z);
    if (why) { clipped = true; clipBy = clipBy || why; return false; }
    const key = `${x},${y},${z}`, draw = s.pen && !seen.has(key);
    const c = { x, y, z, draw, block: s.block, h: s.h };
    path.push(c);
    if (draw) { seen.add(key); cells.push(c); }
    if (cells.length > LOGO_CAPS.line) logoErr(`That's more than ${LOGO_CAPS.line} blocks in one go. Make it smaller, or split it up.`);
    if (path.length > LOGO_CAPS.path) logoErr("That's a very long walk for me. Try a smaller REPEAT.");
    return true;
  };
  const line = (x0, z0, x1, z1, y) => {
    const dx = Math.abs(x1 - x0), dz = Math.abs(z1 - z0), sx = x1 > x0 ? 1 : -1, sz = z1 > z0 ? 1 : -1;
    let err = dx - dz, x = x0, z = z0;
    while (x !== x1 || z !== z1) {
      const e2 = 2 * err;
      if (e2 > -dz) { err -= dz; x += sx; }
      if (e2 < dx) { err += dx; z += sz; }
      if (!visit(x, y, z)) return false;
    }
    return true;
  };
  // FD: one block per unit along the heading on the ground plane. The float position keeps odd angles (RT 72) true,
  // each unit lands on its rounded cell, and y stays where the Turtle stands.
  const forward = n => {
    if (clipped) return;
    const r = s.h * Math.PI / 180, ux = Math.sin(r) * Math.sign(n), uz = -Math.cos(r) * Math.sign(n), y = Math.round(s.y);
    for (let k = 0; k < Math.abs(n) && !clipped; k++) {
      const cx = Math.round(s.x), cz = Math.round(s.z);
      const step = Math.min(1, Math.abs(n) - k);
      const nx = s.x + ux * step, nz = s.z + uz * step;
      if (!line(cx, cz, Math.round(nx), Math.round(nz), y)) return;
      s.x = Math.abs(nx - Math.round(nx)) < 1e-9 ? Math.round(nx) : nx; s.z = Math.abs(nz - Math.round(nz)) < 1e-9 ? Math.round(nz) : nz;
    }
  };
  const climb = n => {
    if (clipped) return;
    const x = Math.round(s.x), z = Math.round(s.z), y0 = Math.round(s.y), d = Math.sign(n);
    for (let k = 1; k <= Math.abs(Math.round(n)); k++) { if (!visit(x, y0 + d * k, z)) return; s.y = y0 + d * k; }
  };
  const exec = (list, depth) => {
    if (depth > LOGO_CAPS.depth) logoErr("Your words call each other too deep for me. Try fewer layers.");
    for (const c of list) {
      if (++steps > LOGO_CAPS.steps) logoErr("That program is too long for me to walk. Try a smaller REPEAT.");
      if (c.op === "fd") {
        if (Math.abs(c.n) > LOGO_CAPS.side) logoErr(`${LOGO_CAPS.side} is my longest side. Try FD ${LOGO_CAPS.side} or less.`);
        forward(c.n);
      } else if (c.op === "rt") s.h = (((s.h + c.n) % 360) + 360) % 360;
      else if (c.op === "up") {
        if (Math.abs(c.n) > LOGO_CAPS.side) logoErr(`${LOGO_CAPS.side} is as far up or down as I go.`);
        climb(c.n);
      } else if (c.op === "pen") s.pen = c.on;
      else if (c.op === "setpen") s.block = c.block;
      else if (c.op === "repeat") for (let k = 0; k < c.n; k++) exec(c.body, depth + 1);
      else if (c.op === "call") exec(procs[c.name] || [], depth + 1);
    }
  };
  exec(prog, 0);
  if (clipped) { s.x = Math.round(s.x); s.z = Math.round(s.z); const last = path.at(-1); if (last) { s.x = last.x; s.y = last.y; s.z = last.z; } else { s.x = s0.x; s.y = s0.y; s.z = s0.z; } }
  return { path, cells, state: s, clipped, clipBy };
}

// Papert-style hints: a question back, a nudge, never the whole answer for a challenge.
const HINTS = [
  [/\bstar\b/, "How many turns make a star? Try RT 144. Five of them. Why 144?"],
  [/\b(polygon|hexagon|pentagon|octagon|sides?)\b/, "Pick a number of sides. Turn 360 divided by that each time. What do you turn for 6 sides?"],
  [/\bcircle\b/, "Try REPEAT 36 [FD 2 RT 10]. 36 x 10 = 360."],
  [/\bsquare\b/, "A square is four sides and four corners. What goes inside REPEAT 4 [ ]?"],
  [/\btriangle\b/, "A triangle turns three times to come home. 360 divided by 3 is what? Try REPEAT 3 [FD 8 RT ?]."],
  [/\b(stack|list|del|run|record)\b/, "Say STACK, then one line at a time. I number each one. LIST shows them, DEL 2 drops line 2, END stops, RUN plays them all."],
  [/\b(procedure|teach|define|word)\b|^to\b/, "Teach me a word: TO SQUARE, then REPEAT 4 [FD 5 RT 90], then END. Now just say SQUARE."],
  [/\brepeat\b/, "REPEAT 4 [FD 5 RT 90] does the part in brackets 4 times. Change the 4. What happens?"],
  [/\b(pen|setpen|pu|pd|penup|pendown|colou?r)\b/, "PU lifts my pen so I walk without drawing. PD puts it down. SETPEN red changes the block."],
  [/\b(angle|degrees?|360)\b/, "A full turn is 360. RT 90 is a quarter. RT 180 turns me around. What's RT 45?"],
  [/\b(rt|right)\b/, "RT turns me right. RT 90 is a corner. Four corners make a square."],
  [/\b(lt|left)\b/, "LT turns me left. LT 90 then RT 90: where am I facing?"],
  [/\b(turn|turns)\b/, "RT turns me right and LT turns me left, by degrees. Four RT 90 bring me back the way I started."],
  [/\b(fd|forward)\b/, "FD 5 walks me 5 blocks the way I face, laying a trail. Try FD 10. Then FD 1."],
  [/\b(bk|back|backward)\b/, "BK walks me backward without turning. FD 5 BK 5: where do I end up?"],
  [/\b(up|down|tall|tower)\b/, "UP 3 lifts me 3 blocks and DOWN 3 brings me back. Can you build a wall with REPEAT and UP?"],
  [/\b(undo|oops|mistake)\b/, "UNDO takes back your last line. Mistakes are how the Turtle learns, too."],
  [/\b(home|cs|clearscreen|clear|lost|where)\b/, "HOME walks me back to where I started. TURTLE HERE brings me to you. CS clears my trail."],
  [/\blogo\b/, "Logo is how you talk to me: hold a scute, use it, and type FD 5 RT 90. What shape do you see in your head?"],
];
const HINT_UNKNOWN = "Try it and watch my trail. Change one number.";
const LOGO_HELP = "Hold a scute, use it, and type Logo in the box. I walk it: FD 5 forward, BK 5 back, RT 90 and LT 90 turn, PU pen up, PD pen down, SETPEN stone, UP 2 and DOWN 2, REPEAT 4 [FD 5 RT 90]. STACK records lines (LIST, DEL 2, CLEAR, END, then RUN). TO SQUARE ... END teaches me a word. UNDO, HOME, CS, TURTLE HERE. Ask me with TURTLE ... or end with a ?";

function hint(text) {
  const t = String(text).toLowerCase().replace(/^turtle[\s,:!]*/, "");
  for (const [re, line] of HINTS) if (re.test(t)) return line;
  return HINT_UNKNOWN;
}

const codeShaped = raw => /^[a-z]{2}-?\d{2,3}$/i.test(String(raw).trim());
const normCode = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
// Words that steer me or the stack, said on their own line.
function control(raw) {
  const l = String(raw || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (/^turtle here[.!]?$/.test(l)) return { cmd: "here" };
  const m = l.match(/^(stack|list|run|clear|end|home|cs|clearscreen|undo|cancel)$/) || l.match(/^(del|delete) (\d+)$/);
  if (!m) return null;
  return { cmd: m[1] === "clearscreen" ? "cs" : m[1] === "delete" ? "del" : m[1], n: m[2] ? Number(m[2]) : undefined };
}

// Decides what a line is. quest: { code, solved, procs }.
function route(raw, quest = {}) {
  const t = String(raw || "").trim(), l = t.toLowerCase();
  if (!t) return { kind: "empty" };
  if (l === "!turtle" || l === "help" || /^turtle[\s,:!]*(help)?[\s?!.]*$/.test(l)) return { kind: "help" };
  if (quest.code && !quest.solved && codeShaped(t) && normCode(t) === normCode(quest.code)) return { kind: "code" };
  const c = control(t); if (c) return { kind: "control", ...c };
  if (l.startsWith("!")) return { kind: "bang" };
  const asked = /^turtle\b/.test(l) || l.endsWith("?");
  if (asked) {
    const rest = l.replace(/^turtle[\s,:!]*/, "");
    if (!rest.endsWith("?")) { try { parse(rest, quest.procs || {}); return { kind: "logo", text: rest }; } catch {} }
    return { kind: "hint", text: hint(l) };
  }
  if (/^to\b/.test(l)) {
    const to = parseTo(t);
    if (!to) return { kind: "hint", text: TO_HELP };
    const bad = nameProblem(to.name);
    if (bad) return { kind: "hint", text: bad };
    // A first line after the name has to be Logo, or it's chat ("to the nether"): a hint, and nothing starts recording.
    if (to.body && !to.done) { try { parse(to.body, { ...(quest.procs || {}), [to.name]: [] }); } catch { return { kind: "hint", text: TO_HELP }; } }
    return { kind: "to", text: t };
  }
  const move = bareMove(l);
  if (move) return { kind: "hint", text: move };
  if (quest.code && !quest.solved && codeShaped(t)) { try { parse(t, quest.procs || {}); } catch { return { kind: "code" }; } }
  return { kind: "logo", text: t };
}
// "up", "back", "left" alone (no number) read like chat: say how, don't walk.
function bareMove(line) {
  const w = String(line || "").trim().toLowerCase().replace(/[.!]+$/, "");
  return Object.prototype.hasOwnProperty.call(MOVE_WORDS, w) ? `${w.toUpperCase()} needs a number. Try ${MOVE_WORDS[w]}.` : null;
}

// Chat is everyone's: I act only on lines meant for me. "turtle ..." always reaches me; otherwise only clear Logo
// (a Logo word with its number, REPEAT, SETPEN, a one-line TO ... END, or a word this learner taught me), and while
// a learner is recording, their END, LIST, DEL, CLEAR, CANCEL. Returns { act, text } or { hint } or null (leave it alone).
const CHAT_LEAD = new Set(["fd", "forward", "bk", "back", "backward", "rt", "right", "lt", "left", "up", "down", "repeat", "setpen", "setpc", "pu", "penup", "pd", "pendown"]);
function chatRoute(raw, procs = {}, recording = false) {
  const t = String(raw || "").trim(), l = t.toLowerCase();
  if (!t || l.startsWith("!")) return null;
  if (/^turtle\b/.test(l)) {
    const rest = t.replace(/^turtle[\s,:!]*/i, "").trim();
    if (!rest || /^help[?!.]*$/i.test(rest)) return { act: true, text: "turtle" };
    if (/^here[.!]?$/i.test(rest)) return { act: true, text: "turtle here" };
    if (rest.endsWith("?")) return { act: true, text: t };
    return { act: true, text: rest };
  }
  const c = control(t);
  if (c) return recording && ["end", "list", "del", "clear", "cancel"].includes(c.cmd) ? { act: true, text: t } : null;
  if (/^to\b/.test(l)) { const to = parseTo(t); return to && to.done && !nameProblem(to.name) ? { act: true, text: t } : null; }
  if (bareMove(l)) return { hint: `Talking to me? Say turtle ${MOVE_WORDS[l.replace(/[.!]+$/, "")]}.` };
  let toks; try { parse(t, procs); toks = tokenize(t, procs); } catch { return null; }
  const lead = toks[0], taught = Object.prototype.hasOwnProperty.call(procs, lead);
  if (!taught && !CHAT_LEAD.has(lead)) return null;
  if (!taught && !/\d/.test(t) && !toks.includes("setpen") && !toks.includes("setpc")) return null; // "pd" or "back up" alone stays chat
  return { act: true, text: t };
}

// Reads saved words. A 0.5.1 save cut at 30,000 characters isn't whole JSON: keep every word that's still whole.
function readWords(raw) {
  const s = String(raw || "");
  if (!s) return {};
  try { const o = JSON.parse(s); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch {}
  const out = {};
  for (const m of s.matchAll(/"([a-z][a-z0-9_]*)":"((?:[^"\\]|\\.)*)"(?=[,}])/g)) { try { out[m[1]] = JSON.parse(`"${m[2]}"`); } catch {} }
  return out;
}

export { LOGO_CAPS, PEN_DEFAULT, BASE_WORDS, LogoError, penBlock, tokenize, parse, parseTo, nameProblem, TO_HELP, snapHeading, runLogo, hint, HINT_UNKNOWN, LOGO_HELP, control, route, bareMove };
