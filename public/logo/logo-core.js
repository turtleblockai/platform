// Turtle Logo (draft) core: copied word for word from the TurtleBlock AI world pack 0.8.8-speed
// (turtleblockai-world, packs/turtle_bp/scripts/main.js, between "--- logo start ---" and startLogo).
// Same tokenizer, parser, caps, and block walk the in-game Turtle uses, so the page shows what the Turtle lays.
// Do not edit by hand: copy it again from the pack when the pack changes.
const LOGO_CAPS = { line: 4000, side: 200, radius: 128, path: 20000, steps: 20000, depth: 16, repeat: 360, undo: 20, keep: 20000, stack: 100, watch: 300, layer: 45, most: 1200, save: 30000, recordMs: 300000, name: 20 };
const PEN_DEFAULT = "minecraft:lime_wool";
const PEN_OK = new Set(["stone", "cobblestone", "dirt", "grass_block", "sand", "sandstone", "smooth_sandstone", "glass", "gold_block",
  "iron_block", "emerald_block", "diamond_block", "lapis_block", "redstone_block", "quartz_block", "bricks", "stone_bricks", "glowstone",
  "sea_lantern", "hay_block", "bookshelf", "pumpkin", "melon_block", "snow", "clay", "moss_block", "copper_block", "amethyst_block",
  "honeycomb_block", "obsidian", "prismarine", "oak_log", "birch_log", "spruce_log", "deepslate", "calcite", "tuff", "mud_bricks"]);
const PEN_FAMILY = /^[a-z_]*(wool|concrete|terracotta|stained_glass|planks)$/;
const COLORS = new Set(["white", "red", "blue", "green", "lime", "yellow", "orange", "pink", "purple", "black", "gray", "cyan", "brown", "magenta"]);
const BASE_WORDS = new Set(["fd", "forward", "bk", "back", "backward", "rt", "right", "lt", "left", "pu", "penup", "pd", "pendown",
  "setpen", "setpc", "up", "down", "repeat", "to", "end", "home", "cs", "clearscreen", "undo", "help", "stack", "list", "del", "run", "clear", "turtle", "here", "cancel", "read", "speed"]);
// Words that walk or turn: on their own, with no number, they read like chat ("up", "back"), so they get a hint instead of acting.
const MOVE_WORDS = { fd: "FD 5", forward: "FD 5", bk: "BK 5", back: "BK 5", backward: "BK 5", rt: "RT 90", right: "RT 90", lt: "LT 90", left: "LT 90", up: "UP 2", down: "DOWN 2" };

class LogoError extends Error {}
// An entity that's gone. isValid is a method on script API 1.x and a property on 2.x; this reads both.
const gone = e => !e || (typeof e.isValid === "function" ? e.isValid() === false : e.isValid === false);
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
  for (const raw of String(text).toLowerCase().replace(/[\[\]()*\/+]/g, m => ` ${m} `).split(/[\s,;]+/)) {
    if (!raw) continue;
    if (Object.prototype.hasOwnProperty.call(procs, raw)) out.push(raw);
    else if (/^([a-z]+-?\d+(\.\d+)?)+$/.test(raw)) out.push(...raw.match(/[a-z]+|-?\d+(\.\d+)?/g));
    else out.push(raw);
  }
  return out;
}

// Words with inputs (0.8.7, Bryan yes 12-31-2026): TO POLY :SIDES :SIZE, then REPEAT :SIDES [FD :SIZE RT 360 / :SIDES], then END,
// then POLY 6 5. Up to 3 inputs a word, letters only. A number can be a sum: + - * / and ( ), with :NAME for an input.
// A call with its numbers is filled in when the line is read (each input gets its number, then the word's lines are read again),
// so the walk itself stays the same as before, and old words without inputs are read and walked exactly as they were.
const INPUTS = { most: 3, fills: 2000, examples: [6, 5, 4] };
const IS_NUM = t => t !== undefined && /^-?\d+(\.\d+)?$/.test(t);
const IS_VAR = t => t !== undefined && /^:[a-z][a-z0-9_]*$/.test(t);
const STARTS_NUM = t => IS_NUM(t) || IS_VAR(t) || t === "(" || t === "-";
const MATH_MARKS = new Set(["(", ")", "+", "-", "*", "/"]);
const roundNum = v => Math.round(v * 1e12) / 1e12 + 0; // like the step direction: last-bit noise never survives
// A word's inputs ride at the front of its saved lines: ":sides :size repeat :sides [...]". Returns { params, body }.
function splitParams(src) {
  const toks = String(src || "").trim().split(/\s+/), params = [];
  while (toks.length && /^:/.test(toks[0])) params.push(toks.shift().toLowerCase());
  return { params: params.map(v => v.slice(1)), body: toks.join(" ") };
}
function paramProblem(params) {
  if (params.length > INPUTS.most) return `A word takes up to ${INPUTS.most} inputs, like ${viaLine("TO POLY :SIDES :SIZE")}.`;
  for (const v of params) if (!/^[a-z]+$/.test(v) || v.length > LOGO_CAPS.name) return `Name each input with letters after a colon, like :SIDES.`;
  if (new Set(params).size !== params.length) return "Each input needs its own name.";
  return null;
}
const sampleCall = (name, params) => [String(name).toUpperCase(), ...params.map((_, k) => INPUTS.examples[k])].join(" ");
// A Logo example as this learner types it (0.8.7): by /logo a line with a number or a ":" goes in quotes, since the game's
// own parser refuses a bare number and a bare ":" word before the Turtle ever hears it (preview, 12-31-2026: a bare
// /logo to poly :sides :size never arrived). The Talk box and a book keep plain Logo: TO POLY :SIDES.
const viaLine = code => REPLY_VIA === "slash" ? (/[\d:]/.test(code) ? `/logo "${String(code).toLowerCase()}"` : `/logo ${String(code).toLowerCase()}`) : String(code).toUpperCase();
const paramHead = params => (params || []).map(v => `:${v}`).join(" ");
const withHead = (params, body) => [paramHead(params), body].filter(Boolean).join(" ");
// Placeholder numbers while a word with inputs is taught: 1 for each input (only checks that the lines read as Logo).
const sampleEnv = params => Object.fromEntries(params.map(v => [v, 1]));
// A taught word, read from its saved lines (inputs first). The result is its commands, with .params and .body kept on it.
function parseWord(src, procs = {}, name) {
  const { params, body } = splitParams(src);
  const bad = paramProblem(params); if (bad) logoErr(bad);
  const self = name ? { [name]: Object.assign([], { params, body: "" }) } : {};
  const list = parse(body, { ...procs, ...self }, params.length ? sampleEnv(params) : null);
  return Object.assign(list, { params, body });
}

// Parse a line into commands. procs: words this learner already taught me. env: a word's inputs and their numbers (inside a word).
function parse(text, procs = {}, env = null, ctx = { depth: 0, fills: 0 }) {
  const toks = tokenize(text, procs);
  let i = 0;
  const factor = () => {
    const t = toks[i];
    if (IS_NUM(t)) { i++; return Number(t); }
    if (IS_VAR(t)) {
      i++; const v = t.slice(1);
      if (env && Object.prototype.hasOwnProperty.call(env, v)) return env[v];
      const names = env ? Object.keys(env) : [];
      logoErr(names.length ? `I don't know :${v.toUpperCase()}. This word's inputs are ${names.map(n => ":" + n.toUpperCase()).join(" and ")}.`
        : `:${v.toUpperCase()} works inside a word with inputs, like ${viaLine("TO POLY :SIDES")}.`);
    }
    if (t === "(") { i++; const v = sum(); if (toks[i++] !== ")") logoErr("I'm missing a ) in that number."); return v; }
    if (t === "-") { i++; return -factor(); }
    logoErr(t === undefined || t === ")" || MATH_MARKS.has(t) ? "Put a number after + - * or /, like RT 360 / 5." : `Put a number after + - * or /, like RT 360 / 5, not ${t.toUpperCase()}.`);
  };
  const product = () => {
    let v = factor();
    while (toks[i] === "*" || toks[i] === "/") {
      const op = toks[i++], r = factor();
      if (op === "/" && r === 0) logoErr("I can't divide by 0. Check the numbers you gave.");
      v = op === "*" ? v * r : v / r;
    }
    return v;
  };
  const sum = () => {
    let v = product();
    while (toks[i] === "+" || toks[i] === "-") { const op = toks[i++], r = product(); v = op === "+" ? v + r : v - r; }
    return v;
  };
  const num = (cmd, dflt) => {
    const t = toks[i];
    if (IS_NUM(t) && !MATH_MARKS.has(toks[i + 1])) { i++; return Number(t); }
    if (STARTS_NUM(t)) return roundNum(sum());
    if (dflt !== undefined) return dflt;
    logoErr(`${cmd.toUpperCase()} needs a number, like ${cmd.toUpperCase()} 5.`);
  };
  // A call to a word with inputs: one number for each, then its lines read again with those numbers.
  const callWith = (t, w) => {
    const ps = w.params, need = `${t.toUpperCase()} needs ${ps.length} number${ps.length === 1 ? "" : "s"}, like ${viaLine(sampleCall(t, ps))}.`;
    const args = ps.map(() => { if (!STARTS_NUM(toks[i])) logoErr(need); return roundNum(sum()); });
    if (IS_NUM(toks[i]) || IS_VAR(toks[i])) logoErr(need);
    if (ctx.depth >= LOGO_CAPS.depth) logoErr("Your words call each other too deep for me. Try fewer layers.");
    const root = ctx.root || ctx; if (++root.fills > INPUTS.fills) logoErr("That program is too long for me to walk. Try a smaller REPEAT.");
    let body;
    try { body = parse(w.body || "", procs, Object.fromEntries(ps.map((v, k) => [v, args[k]])), { depth: ctx.depth + 1, fills: ctx.fills, root: ctx.root || ctx }); }
    catch (e) { if (e instanceof LogoError && !/^Inside |too deep|too long/.test(e.message)) logoErr(`Inside ${t.toUpperCase()}: ${e.message}`); throw e; }
    return { op: "call", name: t, args, body };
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
      else if (Object.prototype.hasOwnProperty.call(procs, t)) list.push(procs[t]?.params?.length ? callWith(t, procs[t]) : { op: "call", name: t });
      else if (IS_VAR(t)) { if (!env || !Object.prototype.hasOwnProperty.call(env, t.slice(1))) { i--; factor(); } logoErr(`What should I do with ${t.toUpperCase()}? Put a word first, like FD ${t.toUpperCase()}.`); }
      else if (MATH_MARKS.has(t)) logoErr("+ - * / and ( ) go in a number, like RT 360 / 5.");
      else if (BASE_WORDS.has(t)) logoErr(`${viaSay(t)} on its own line.`);
      else if (/^-?\d/.test(t)) { const num = t.replace(/[?!.,;:]+$/, ""); logoErr(`What should I do with ${num}? Put a word first, like FD ${num}.`); }
      // By /logo, a door's name (/logo words) points at its own command (0.8.6, Bryan's live try 12-31-2026).
      else if (REPLY_VIA === "slash" && SLASH_DOORS.has(t)) logoErr(`${t.toUpperCase()} is a command of its own. Type /${t}, without /logo.`);
      else logoErr(`I don't know ${t.toUpperCase()} yet. Teach me with ${viaWord(`to ${t}`)}, or try ${viaTry("fd 5 rt 90")}.`);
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
const TO_HELP = "Like this: TO SQUARE, then your lines, then END.";
// /logo TO with no name (0.8.5): one example line, nothing to fix.
const TO_HELP_SLASH = "Like this: /logo to square";
// 0.8.6: an instruction names what this learner types. A line that came by /logo gets "Type /logo end"; the Talk box keeps "Say END".
// REPLY_VIA is the route of the line being answered (set by talk()); a recording's own route wins while it is open.
let REPLY_VIA;
// The slash commands that are doors of their own, so "/logo words" means /words.
const SLASH_DOORS = new Set(["polygon", "words", "book", "blocks", "roam"]);
const viaWord = (w, via = REPLY_VIA) => via === "slash" ? `/logo ${String(w).toLowerCase()}` : String(w).toUpperCase();
const viaVerb = (via = REPLY_VIA) => via === "slash" ? "Type" : "Say";
const viaSay = (w, via = REPLY_VIA) => `${viaVerb(via)} ${viaWord(w, via)}`;
// A Logo line to try: by /logo it goes in quotes when it has a number, since the game refuses a bare number.
const viaTry = (code, via = REPLY_VIA) => via === "slash" ? (/[\d:]/.test(code) ? `/logo "${code.toLowerCase()}"` : `/logo ${code.toLowerCase()}`) : code.toUpperCase();

// --- Logo lines (0.8.4) ---
// A program read top to bottom: one move a line, and a REPEAT's moves indented under it, with its ] on a line of its own.
// The lines join back into the same program (tools/test-lines.mjs checks it), so the Talk box, chat, and a Book and Quill
// can all show a word the way a learner reads it. Words stay as they were written; only the layout changes.
const LOGO_LINES = { chat: 30, box: 30, teach: 12, page: 12, indent: "  " };
const ONE_NUMBER = new Set(["fd", "forward", "bk", "back", "backward", "rt", "right", "lt", "left", "up", "down"]);
// text: one Logo program. procs: the words it may call. Returns [{ d, text }] (d is how deep in REPEATs), or throws LogoError.
function logoLines(text, procs = {}, env = null) {
  parse(text, procs, env);
  const toks = tokenize(text, procs), out = [];
  let i = 0;
  // One number as written: 5, or a sum like 360 / :SIDES (0.8.7). Returns "" when no number is there.
  const numText = () => {
    const got = []; let want = true, depth = 0;
    while (i < toks.length) {
      const t = toks[i];
      if (want && (t === "(" || t === "-")) { if (t === "(") depth++; got.push(t); i++; continue; }
      if (want && (IS_NUM(t) || IS_VAR(t))) { got.push(IS_VAR(t) ? t.toUpperCase() : t); i++; want = false; continue; }
      if (!want && t === ")" && depth > 0) { depth--; got.push(t); i++; continue; }
      if (!want && ["+", "-", "*", "/"].includes(t)) { got.push(t); i++; want = true; continue; }
      break;
    }
    return got.join(" ").replace(/\( /g, "(").replace(/ \)/g, ")");
  };
  const lay = (d, stop) => {
    while (i < toks.length && toks[i] !== stop) {
      const t = toks[i++];
      if (ONE_NUMBER.has(t)) { const n = numText(); out.push({ d, text: n ? `${t.toUpperCase()} ${n}` : t.toUpperCase() }); }
      else if (t === "setpen" || t === "setpc") out.push({ d, text: `${t.toUpperCase()} ${toks[i++]}` });
      else if (t === "repeat") { const n = numText(); i++; out.push({ d, text: `REPEAT ${n} [` }); lay(d + 1, "]"); i++; out.push({ d, text: "]" }); }
      else if (procs[t]?.params?.length) out.push({ d, text: [t.toUpperCase(), ...procs[t].params.map(() => numText())].join(" ") });
      else out.push({ d, text: t.toUpperCase() });
    }
  };
  lay(0, undefined);
  return out;
}
// A taught word as lines: TO NAME, its moves one level in, then END.
function wordLines(name, src, procs = {}) {
  const { params, body } = splitParams(src), ps = { ...procs, [name]: Object.assign([], { params, body: "" }) };
  const head = [`TO ${String(name).toUpperCase()}`, ...params.map(v => `:${v.toUpperCase()}`)].join(" ");
  return [{ d: 0, text: head }, ...logoLines(body, ps, params.length ? sampleEnv(params) : null).map(l => ({ d: l.d + 1, text: l.text })), { d: 0, text: "END" }];
}
const lineText = l => `${LOGO_LINES.indent.repeat(l.d)}${l.text}`;
// Numbered for reading, like LIST: "1: TO SQUARE". most: lines shown before "and N more lines".
function numberedLines(lines, most = Infinity) {
  const shown = lines.slice(0, most), out = shown.map((l, k) => `${k + 1}: ${lineText(l)}`);
  if (lines.length > shown.length) out.push(`and ${lines.length - shown.length} more lines`);
  return out.join("\n");
}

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

// One block's step along heading h (degrees): east (x) and north (minus z), rounded to 12 decimals. Same in every engine
// (V8 on the web, the game's engine in the world): a last-bit difference in sin or cos never survives the rounding.
const DIR_ROUND = 1e12;
const stepDir = (h, sign = 1) => { const r = h * Math.PI / 180, q = v => Math.round(v * DIR_ROUND) / DIR_ROUND + 0; return [q(Math.sin(r)) * sign, q(-Math.cos(r)) * sign]; };

// How fast I walk, in steps per beat (a beat is every other tick, a tenth of a second). A flat drawing goes at least one step
// a beat, and a long one speeds up to finish in about 30 seconds (watch beats). A build that climbs (it lays blocks on two or more
// levels) gives each layer about 4.5 seconds (layer beats), so you can watch the wall rise, never slower than one step a beat,
// and the whole build stays under 2 minutes (most beats): a taller one goes faster.
// SPEED (0.8.8, Bryan's idea 12-25-2026, yes 12-31-2026): a learner sets how fast their Turtle builds, SPEED 1 to 5, kept for
// this session only. 3 is the pace above. 1 is twice as slow (to watch it), 5 is three times as quick. Whatever the speed, a build
// never takes more than 3 times the steps a beat it takes at 3, and never more than 2 minutes in all.
const SPEEDS = { 1: 0.5, 2: 0.75, 3: 1, 4: 2, 5: 3 }, SPEED_USUAL = 3;
function paceOf(path, speed = SPEED_USUAL) {
  const n = path.length; if (!n) return 1;
  const ys = new Set(); for (const c of path) if (c.draw) ys.add(c.y);
  const base = ys.size < 2 ? Math.max(1, Math.ceil(n / LOGO_CAPS.watch)) : Math.max(1, n / Math.min(ys.size * LOGO_CAPS.layer, LOGO_CAPS.most));
  const f = SPEEDS[speed] ?? 1;
  if (f === 1) return base;
  return Math.min(base * 3, Math.max(base * f, n / LOGO_CAPS.most));
}
// "speed" alone, or "speed 4" (also "speed five"?): { cmd: "speed", n } with n a number or NaN when it isn't 1 to 5.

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
  // The step direction is rounded to 12 decimals (stepDir), so the game's JavaScript and the web page's pick the same blocks:
  // their sin and cos can differ in the last bit, and at RT 120 that last bit decides which way a half block rounds.
  const forward = n => {
    if (clipped) return;
    const [ux, uz] = stepDir(s.h, Math.sign(n)), y = Math.round(s.y);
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
      else if (c.op === "call") exec(c.body || procs[c.name] || [], depth + 1);
    }
  };
  exec(prog, 0);
  if (clipped) { s.x = Math.round(s.x); s.z = Math.round(s.z); const last = path.at(-1); if (last) { s.x = last.x; s.y = last.y; s.z = last.z; } else { s.x = s0.x; s.y = s0.y; s.z = s0.z; } }
  return { path, cells, state: s, clipped, clipBy };
}

// Papert-style hints: a question back, a nudge, never the whole answer for a challenge.
const HINTS = [
  [/\b(books?|quill)\b/, "Write Logo in a Book and Quill: TO SQUARE, your lines, then END, over as many pages as you like. Crouch and use the book, or say READ, and I read it all."],
  [/\bstar\b/, "How many turns make a star? Try RT 144. Five of them. Why 144?"],
  [/\b(polygon|hexagon|pentagon|octagon|sides?)\b/, "Pick a number of sides. Turn 360 divided by that each time. What do you turn for 6 sides?"],
  [/\bcircle\b/, "Try REPEAT 36 [FD 2 RT 10]. 36 x 10 = 360."],
  [/\bsquare\b/, "A square is four sides and four corners. What goes inside REPEAT 4 [ ]?"],
  [/\btriangle\b/, "A triangle turns three times to come home. 360 divided by 3 is what? Try REPEAT 3 [FD 8 RT ?]."],
  [/\b(stack|list|del|run|record)\b/, "Say STACK, then one line at a time. I number each one. LIST shows them, DEL 2 drops line 2, END stops, RUN plays them all."],
  [/\b(procedure|teach|define|word)\b|^to\b/, "Teach me a word: TO SQUARE, then REPEAT 4 [FD 5 RT 90], then END. Now just say SQUARE."],
  [/\b(speed|faster|slower|quick|quicker|slow)\b/, "SPEED 1 to 5 sets how fast I build. 3 is my usual. Try SPEED 5, then build."],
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
const LOGO_HELP = "Hold a scute, use it, and type Logo in the box. I walk it.\nFD 5 and BK 5 walk. RT 90 and LT 90 turn. UP 2 and DOWN 2 climb.\nPU lifts my pen, PD puts it down, and SETPEN stone picks my block.\nREPEAT 4 [FD 5 RT 90] does the part in brackets 4 times.\nTO SQUARE, your lines, then END teaches me a word.\nWords take numbers: TO POLY :SIDES, REPEAT :SIDES [FD 5 RT 360 / :SIDES], END, POLY 6.\nSPEED 1 to 5 sets how fast I build. 3 is my usual.\nIn chat: /logo to square, then /logo \"fd 5 rt 90\" a line at a time, then /logo end.\nSTACK records lines: LIST, DEL 2, CLEAR, END, then RUN.\nWrite a whole program in a Book and Quill, then crouch and use it, or say READ.\nUNDO, HOME, CS, and TURTLE HERE help too. Ask me with TURTLE ... or end with a ?";
// /logo help (0.8.6): the chat bar's own words, every one a line a learner can type as it stands.
const LOGO_HELP_SLASH = [
  '/logo "repeat 4 [fd 5 rt 90]" walks it now. Numbers go in quotes.',
  "/logo to square starts a word. Send each line with /logo, then /logo end saves it.",
  "/logo list shows the word so far, and /logo cancel drops it.",
  "/logo square walks your word. /words square shows it.",
  '/logo "to poly :sides" starts a word with an input. A line with a : goes in quotes.',
].join("\n");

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
  if (/^read( (my|the|your|this))?( book)?[.!]?$/.test(l)) return { cmd: "read" };
  const sp = l.match(/^speed(?: (\S+))?[.!]?$/);
  if (sp) return { cmd: "speed", n: sp[1] === undefined ? undefined : (/^[1-5]$/.test(sp[1]) ? Number(sp[1]) : NaN) };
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
    const sp = splitParams(to.body), pbad = paramProblem(sp.params);
    if (pbad) return { kind: "hint", text: pbad };
    if (sp.body && !to.done) { const open = Math.max(0, openBrackets(sp.body)); try { parse(sp.body + " ]".repeat(open), { ...(quest.procs || {}), [to.name]: Object.assign([], { params: sp.params, body: "" }) }, sp.params.length ? sampleEnv(sp.params) : null); } catch { return { kind: "hint", text: TO_HELP }; } }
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

// --- Book of Words (0.6.0) ---
// A learner writes Logo over many lines and pages in a Book and Quill. I read the whole book: every TO ... END
// becomes a word I know, then the lines outside the words walk as one program. A problem names its page and line.
// Pages join as lines; a REPEAT whose [ ] runs over lines (or onto the next page) reads as one line.
const BOOK_CAPS = { pages: 50, page: 256 };
const WORDS_TITLE = "Words I know";
const BOOK_IDS = new Set(["minecraft:writable_book", "minecraft:written_book"]);
const isWordsPage = s => String(s || "").split(/\r?\n/)[0].trim().toLowerCase() === WORDS_TITLE.toLowerCase();
// The TO and END page (0.8.6): page 1 of a book from /book. I never read its own lines as Logo, but a line a
// learner adds on that page is read like any other. Under 256 characters, one page.
const GUIDE_TITLE = "How to teach me a word";
const GUIDE_PAGE = [GUIDE_TITLE, "TO SQUARE starts a word.", "Each line is a step. Nothing walks yet.", "END saves it. SQUARE walks it.",
  "In chat, start each line with /logo.", "Numbers go in quotes:", "/logo to square", '/logo "repeat 4 [fd 5 rt 90]"', "/logo end", "I number your lines."].join("\n");
const GUIDE_LINES = new Set(GUIDE_PAGE.split("\n").map(t => t.trim().toLowerCase()));
const isGuidePage = s => (String(s || "").split(/\r?\n/).find(t => t.trim()) || "").trim().toLowerCase() === GUIDE_TITLE.toLowerCase();
const isGuideLine = t => GUIDE_LINES.has(String(t).trim().toLowerCase());
// The guide and nothing a learner wrote: a page I may keep, the same as a blank one.
const guideOnly = s => isGuidePage(s) && String(s).split(/\r?\n/).every(t => !t.trim() || isGuideLine(t));
const andList = names => { const a = names.map(n => n.toUpperCase()); return a.length < 3 ? a.join(" and ") : `${a.slice(0, -1).join(", ")}, and ${a.at(-1)}`; };
const openBrackets = s => (s.match(/\[/g) || []).length - (s.match(/\]/g) || []).length;

// pages: the book's page texts. known: words this learner already knows. Returns
// { order, src, procs, top, topText } or { error: { page, line, msg } }, with page and line counted from 1.
function bookProgram(pages, known = {}) {
  const raw = [];
  (pages || []).forEach((pg, pi) => { if (isWordsPage(pg)) return; const guide = isGuidePage(pg);
    String(pg ?? "").split(/\r?\n/).forEach((t, li) => { if (!(guide && isGuideLine(t))) raw.push({ text: t.trim(), page: pi + 1, line: li + 1 }); }); });
  const lines = [];
  for (let i = 0; i < raw.length; i++) {
    if (!raw[i].text) continue;
    const at = raw[i]; let text = at.text; const parts = [at];
    while ((openBrackets(text) > 0 || /\brepeat\s+\d+$/i.test(text)) && i + 1 < raw.length) { i++; if (raw[i].text) { text += " " + raw[i].text; parts.push(raw[i]); } }
    lines.push({ page: at.page, line: at.line, text, parts });
  }
  const fail = (at, msg) => ({ error: { page: at.page, line: at.line, msg } });
  const words = [], top = [];
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i], l = ln.text.toLowerCase();
    if (/^to\b/.test(l)) {
      const to = parseTo(ln.text);
      if (!to) return fail(ln, "TO needs a one-word name, like TO SQUARE.");
      const bad = nameProblem(to.name); if (bad) return fail(ln, bad);
      const NAME = to.name.toUpperCase(), body = [], sp = splitParams(to.body), pbad = paramProblem(sp.params);
      if (pbad) return fail(ln, pbad);
      if (sp.body) body.push({ ...ln, text: sp.body });
      if (!to.done) {
        let closed = false;
        while (++i < lines.length) {
          const b = lines[i], bl = b.text.toLowerCase();
          if (bl === "end") { closed = true; break; }
          if (/^to\b/.test(bl)) return fail(b, `TO ${NAME} needs its END before the next TO.`);
          if (/\send$/.test(bl)) { body.push({ ...b, text: b.text.replace(/\s+end$/i, "") }); closed = true; break; }
          body.push(b);
        }
        if (!closed) return fail(ln, `TO ${NAME} never reached its END. Write END after its last line.`);
      }
      words.push({ name: to.name, params: sp.params, body });
    } else if (l === "end") return fail(ln, "This END has no TO before it.");
    else if (control(ln.text)) return fail(ln, `Say ${ln.text.toUpperCase()} in the Talk box. A book holds moves and the words you teach me, like FD 5 RT 90.`);
    else top.push(ln);
  }
  // Every word in the book is known before any is read, so a word can use one written later.
  const names = { ...known }; for (const w of words) names[w.name] = Object.assign([], { params: w.params, body: w.body.map(b => b.text).join(" ") });
  const procs = { ...known }, src = {}, order = [];
  // A REPEAT over many lines that can't be read: the problem is named at the line that holds it (0.8.4), found as the
  // first run of its lines that fails the same way once its open brackets are closed. Bracket problems stay on the REPEAT.
  const where = (b, msg, env = null) => {
    const ps = b.parts || [];
    for (let k = 1; k < ps.length; k++) {
      let t = ps.slice(0, k).map(x => x.text).join(" "); const open = openBrackets(t); if (open > 0) t += " ]".repeat(open);
      try { parse(t, names, env); } catch (e) { if (e instanceof LogoError && e.message === msg) return ps[k - 1]; }
    }
    return b;
  };
  const check = (b, text, inner, env = null) => { try { parse(text, names, env); return null; } catch (e) { if (e instanceof LogoError) return fail(where(b, e.message, env), inner ? `Inside ${inner}: ${e.message}` : e.message); throw e; } };
  for (const w of words) {
    const env = w.params.length ? sampleEnv(w.params) : null;
    for (const b of w.body) { const bad = check(b, b.text, w.name.toUpperCase(), env); if (bad) return bad; }
    const text = withHead(w.params, w.body.map(b => b.text).join(" "));
    procs[w.name] = parseWord(text, names, w.name); src[w.name] = text;
    if (!order.includes(w.name)) order.push(w.name);
  }
  for (const t of top) { const bad = check(t, t.text); if (bad) return bad; }
  for (const w of order) names[w] = procs[w];
  return { order, src, procs, top, topText: top.map(t => t.text).join(" ") };
}

// The word list I write back: one word a line, or a run of words, never past one page.
function wordsPage(names) {
  const up = names.map(n => n.toUpperCase());
  const one = `${WORDS_TITLE}\n${up.join("\n")}`;
  if (one.length <= BOOK_CAPS.page) return one;
  let s = `${WORDS_TITLE}\n`, k = 0;
  for (; k < up.length; k++) { const next = `${s}${k ? ", " : ""}${up[k]}`; if (`${next}, and ${up.length - k - 1} more`.length > BOOK_CAPS.page) break; s = next; }
  return k < up.length ? `${s}${k ? ", " : ""}and ${up.length - k} more` : s;
}

const isBook = it => !!it && BOOK_IDS.has(it.typeId);
function bookOf(item) { try { return item?.getComponent?.("minecraft:book") || null; } catch { return null; } }
// The page texts, or null when this script API can't read books.
function bookPages(item) {
  const b = bookOf(item); if (!b) return null;
  const n = Number(b.pageCount ?? 0), out = [];
  for (let i = 0; i < n; i++) { let t = ""; try { t = b.getPageContent(i) ?? ""; } catch {} out.push(String(t)); }
  return out;
}
const bookSigned = item => item?.typeId === "minecraft:written_book" || bookOf(item)?.isSigned === true;
// Writes my word list into the book: it replaces only my own page, or adds one at the end. A learner's page is never touched.
function putWordsPage(item, text) {
  const b = bookOf(item), pages = bookPages(item);
  if (!b || !pages) return "nobook";
  const mine = pages.findIndex(isWordsPage);
  if (mine >= 0) { if (pages[mine] === text) return "same"; b.setPageContent(mine, text); return "replaced"; }
  if (pages.length >= BOOK_CAPS.pages) return "full";
  b.setContents([...pages, text]); return "added";
}
// A word as book pages (0.8.4): a new page for TO NAME, then up to 12 lines and 256 characters a page.
function wordPages(lines) {
  const pages = []; let cur = [];
  for (const l of lines) {
    const t = lineText(l).slice(0, BOOK_CAPS.page);
    if (cur.length && (cur.length >= LOGO_LINES.page || [...cur, t].join("\n").length > BOOK_CAPS.page)) { pages.push(cur.join("\n")); cur = []; }
    cur.push(t);
  }
  if (cur.length) pages.push(cur.join("\n"));
  return pages;
}
// Puts a word's pages in the book. Its own pages from before (a page starting TO NAME, through the page with its END, with
// nothing after that END) are written over; otherwise the pages go after the learner's own, before my word list. A blank
// book is used from page 1. The learner's other pages are never changed. Returns { wrote, page } (page counted from 1).
function putWordPages(item, name, pages) {
  const b = bookOf(item), have = bookPages(item);
  if (!b || !have) return { wrote: "nobook" };
  const n = String(name).toLowerCase();
  // A blank book (or one holding only my TO and END page, kept first) is used from its first free page.
  const list = have.every(t => !String(t).trim() || guideOnly(t)) ? have.filter(guideOnly) : [...have];
  const firstLine = t => (String(t).split(/\r?\n/).find(x => x.trim()) || "").trim().toLowerCase().replace(/\s+/g, " ");
  // The last TO NAME page wins when a book is read, so that's the one to write over.
  let at = -1, upto = -1;
  let start = -1; for (let i = list.length - 1; i >= 0 && start < 0; i--) if (!isWordsPage(list[i]) && firstLine(list[i]) === `to ${n}`) start = i;
  if (start >= 0) {
    for (let j = start; j < list.length && !isWordsPage(list[j]); j++) {
      const ls = String(list[j]).split(/\r?\n/);
      const e = ls.findIndex((x, k) => (j > start || k > 0) && x.trim().toLowerCase() === "end");
      if (e < 0) continue;
      if (!ls.slice(e + 1).some(x => x.trim())) { at = start; upto = j; } // anything after END on that page is the learner's: leave it all
      break;
    }
  }
  let next, wrote;
  if (at >= 0) {
    if (list.slice(at, upto + 1).join("\f") === pages.join("\f")) return { wrote: "same", page: at + 1 };
    next = [...list.slice(0, at), ...pages, ...list.slice(upto + 1)]; wrote = "replaced";
  } else {
    const w = list.findIndex(isWordsPage); at = w >= 0 ? w : list.length;
    next = [...list.slice(0, at), ...pages, ...list.slice(at)]; wrote = "added";
  }
  if (next.length > BOOK_CAPS.pages) return { wrote: "full" };
  b.setContents(next);
  return { wrote, page: at + 1 };
}
// A player's book: the offhand, the main hand, then the hotbar (only: one hand). Returns { item, put, where } or null.
function findBook(p, only) {
  let eq = null; try { eq = p?.getComponent?.("minecraft:equippable") || null; } catch {}
  for (const slot of only ? [only] : ["Offhand", "Mainhand"]) {
    let it; try { it = eq?.getEquipment?.(slot); } catch {}
    if (isBook(it)) return { item: it, where: slot, put: x => eq.setEquipment(slot, x) };
  }
  if (only === "Offhand") return null;
  let inv = null; try { inv = p?.getComponent?.("minecraft:inventory")?.container || null; } catch {}
  const sel = Number.isInteger(p?.selectedSlotIndex) ? p.selectedSlotIndex : 0;
  for (const i of only ? [sel] : [sel, 0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    let it; try { it = inv?.getItem?.(i); } catch {}
    if (isBook(it)) return { item: it, where: `slot ${i + 1}`, put: x => inv.setItem(i, x) };
  }
  return null;
}
// The first book in a chest or other container (operators and the console).
function containerBook(dim, at) {
  let inv = null; try { inv = dim?.getBlock?.(at)?.getComponent?.("minecraft:inventory")?.container || null; } catch {}
  for (let i = 0; i < (inv?.size ?? 0); i++) { let it; try { it = inv.getItem(i); } catch {} if (isBook(it)) return { item: it, where: `chest slot ${i + 1}`, put: x => inv.setItem(i, x) }; }
  return null;
}
// WORDS as the last line of a book asks for my word list. Returns the pages to read (that line left out) and ask.
// A learner who taught a word named WORDS keeps it: then the line is theirs.
function wordsAsk(pages, procs = {}) {
  const list = [...(pages || [])].map(t => String(t ?? ""));
  if (Object.prototype.hasOwnProperty.call(procs, "words")) return { pages: list, ask: false };
  for (let i = list.length - 1; i >= 0; i--) {
    if (isWordsPage(list[i]) || guideOnly(list[i])) continue;
    const lines = list[i].split(/\r?\n/);
    let k = lines.length - 1; while (k >= 0 && !lines[k].trim()) k--;
    if (k < 0) continue;
    if (!/^words[.!]?$/i.test(lines[k].trim())) return { pages: list, ask: false };
    lines.splice(k, 1); list[i] = lines.join("\n");
    return { pages: list, ask: true };
  }
  return { pages: list, ask: false };
}
// --- Book of Words end ---

// --- polygon start --- (0.8.0, pure parts; tested offline by tools/test-commands.mjs)
const POLY = { min: 3, max: 64, side: 5, sideMax: 40, hintAfter: 3, ttlMs: 1800000, save: 8000 };
const POLY_KEY = "tb:polyFound";
const POLY_BLANK = /\b(rt|right|lt|left)\s*(\]|$)/i; // a turn with no number, like the starter's RT ]
const NUM_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const numWord = n => (n >= 0 && n < NUM_WORDS.length ? NUM_WORDS[n] : String(n));
const capFirst = t => t.charAt(0).toUpperCase() + t.slice(1);
const polyStarter = (n, side) => `REPEAT ${n} [FD ${side} RT ]`;
const polyAsk = n => `${capFirst(numWord(n))} sides. How far should I turn at each corner? Fill in the turn and send it.`;
const polyHint = n => `${capFirst(numWord(n))} turns make one whole turn around.`;
// Two lines are the same Logo when they match after case and spacing.
const sameLogo = (a, b) => { const f = t => String(t || "").toLowerCase().replace(/\s*([\[\]])\s*/g, " $1 ").replace(/\s+/g, " ").trim(); return f(a) === f(b); };
function readPolyFound(raw) {
  try { const o = JSON.parse(String(raw || "{}")); if (!o || typeof o !== "object" || Array.isArray(o)) return {}; const out = {}; for (const [k, v] of Object.entries(o)) if (/^\d+$/.test(k) && typeof v === "string") out[k] = v; return out; } catch { return {}; }
}
// The whole turn of a program's commands (RT plus, LT minus), through REPEATs and taught words.
function turnOf(list, procs = {}, depth = 0) {
  if (depth > LOGO_CAPS.depth) return 0;
  let t = 0;
  for (const c of list || []) {
    if (c.op === "rt") t += c.n;
    else if (c.op === "repeat") t += c.n * turnOf(c.body, procs, depth + 1);
    else if (c.op === "call") t += turnOf(c.body || procs[c.name], procs, depth + 1);
  }
  return t;
}
// A line that is one REPEAT n [...] and nothing else: its whole turn. Anything else: null.
function polyTurn(text, procs, n) {
  let prog; try { prog = parse(text, procs); } catch { return null; }
  if (prog.length !== 1 || prog[0].op !== "repeat" || prog[0].n !== n) return null;
  return turnOf(prog, procs);
}
// Did I come home? Found = back at the start after one whole turn around (360, either way).
function polyJudge({ n, total, start, end }) {
  const dist = Math.hypot((end?.x ?? 0) - (start?.x ?? 0), (end?.z ?? 0) - (start?.z ?? 0)), a = Math.abs(total);
  if (dist < 0.5 && Math.abs(a - 360) <= 1) return { found: true, text: `I came back to where I started. You found the turn for ${n} sides.` };
  const turns = Math.round(a / 360);
  if (dist < 0.5 && turns >= 2 && Math.abs(a - 360 * turns) <= 1) return { found: false, home: true, text: "I came back to where I started, after going around more than once. Count my corners." };
  const d = Math.round(dist);
  return { found: false, dist, text: d < 1 ? "I stopped less than a block from my start. Should I turn more, or less?" : `I stopped ${d} block${d === 1 ? "" : "s"} from my start. Should I turn more, or less?` };
}
// --- polygon end ---
export { LOGO_CAPS, PEN_DEFAULT, BASE_WORDS, LogoError, penBlock, tokenize, parse, parseTo, nameProblem, TO_HELP, snapHeading, stepDir, paceOf, runLogo, hint, HINT_UNKNOWN, LOGO_HELP, control, route, bareMove, splitParams, paramProblem, parseWord, withHead, sampleEnv, sampleCall };
