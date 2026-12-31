// Turtle Builds (polygon theatres): the pure parts of /builds/, shared by the page and its offline check.
// The MakeCode is the build. The page runs that same code to draw it, so what you copy is what you see.
// The Turtle lines go through the world pack's own Logo walk (logo-run.js and logo-core.js), so its count is the Turtle's own.
import { runProgram, START, PLAYER, logoLink } from "../logo/logo-run.js?v=20261231-088";
import { LOGO_CAPS, parse, runLogo } from "../logo/logo-core.js?v=20261231-088";

export const SRC = "// TurtleBlock AI \u00b7 Turtle Builds: The Globe Theatre (1599), in every shape\n// MakeCode for Minecraft Education, JavaScript view.\n// HOW TO USE: stand where you want the middle of the yard, with open space\n// as wide as the build around you (the page says how wide). Type \"globe\" in chat.\n// Change the numbers below and type \"globe\" again to build your own theatre.\n\nlet SIDES = 20     // the Globe had about 20 sides. Try 14 for the Rose, 3 for a triangle, 48 for nearly a circle.\nlet SIDE = 5       // length of each outside side, in blocks\nlet FLOORS = 3     // three galleries of seats\nlet STORY = 4      // blocks from one gallery floor to the next\nlet DEPTH = 4      // how deep each gallery is, from yard to outside wall\n\n// ---------- 1. The turtle draws the footprint (Logo) ----------\n// REPEAT SIDES [FD SIDE RT 360/SIDES]\n// Each turn is 360 / SIDES degrees. All the turns add up to 360: one full trip around.\nlet xs: number[] = []\nlet zs: number[] = []\nfunction logoPolygon(n: number, side: number) {\n    xs = []; zs = []\n    let x = 0, z = 0, heading = 0\n    for (let k = 0; k < n; k++) {\n        xs.push(x); zs.push(z)\n        // FD: trig turns the turtle's heading into steps east (x) and north (z)\n        x += side * Math.sin(heading * Math.PI / 180)\n        z -= side * Math.cos(heading * Math.PI / 180)\n        heading += 360 / n          // RT 360/n\n    }\n    // Move the shape so its middle sits where you stand\n    let cx = 0, cz = 0\n    for (let k = 0; k < n; k++) { cx += xs[k] / n; cz += zs[k] / n }\n    for (let k = 0; k < n; k++) { xs[k] -= cx; zs[k] -= cz }\n}\n\n// apothem = distance from the middle to the middle of a side = SIDE / (2 tan(180/n))\nfunction apothem(): number { return SIDE / (2 * Math.tan(Math.PI / SIDES)) }\n\n// For one row of blocks (a z value), find where a smaller copy of the shape starts and stops.\n// k shrinks the shape: k = 1 is the full footprint, k = 0.5 is half size.\n// EPS: a tiny allowance, so a corner that lands on 6.9999999 instead of 7 still counts as 7.\nlet lo = 0, hi = 0\nlet EPS = 0.000001\nfunction row(z: number, k: number): boolean {\n    let a = 9999, b = -9999\n    for (let i = 0; i < SIDES; i++) {\n        let j = (i + 1) % SIDES\n        let z1 = zs[i] * k, z2 = zs[j] * k\n        if ((z >= Math.min(z1, z2) - EPS) && (z <= Math.max(z1, z2) + EPS) && Math.abs(z1 - z2) > EPS) {\n            let x = xs[i] * k + (z - z1) * (xs[j] - xs[i]) * k / (z2 - z1)\n            a = Math.min(a, x); b = Math.max(b, x)\n        }\n    }\n    lo = Math.ceil(a - EPS); hi = Math.floor(b + EPS)\n    return lo <= hi\n}\n\n// ---------- 2. Build: one fill per row, so the code stays short ----------\nlet ox = 0, oy = 0, oz = 0\nfunction box(block: Block, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {\n    blocks.fill(block, world(ox + x0, oy + y0, oz + z0), world(ox + x1, oy + y1, oz + z1), FillOperation.Replace)\n}\n// Fill the shape (shrunk by k) from height y0 to y1\nfunction shape(block: Block, k: number, y0: number, y1: number) {\n    let R = Math.ceil(apothem() / Math.cos(Math.PI / SIDES)) + 1\n    for (let z = -R; z <= R; z++) {\n        if (row(z, k)) box(block, lo, y0, z, hi, y1, z)\n    }\n}\n// k for a shape that is d blocks inside the outside wall\nfunction inset(d: number): number { return (apothem() - d) / apothem() }\n\nfunction buildTheatre() {\n    let p = player.position()\n    ox = p.getValue(Axis.X); oy = p.getValue(Axis.Y); oz = p.getValue(Axis.Z)\n    if (SIDES < 3) SIDES = 3\n    let a = apothem()\n    if (a < 7) { player.say(\"That shape is too small for a yard. Try a longer SIDE.\"); return }\n    if (DEPTH > Math.floor(a - 4)) DEPTH = Math.floor(a - 4)   // keeps an open yard at least 4 blocks from the middle\n    logoPolygon(SIDES, SIDE)\n    let TOP = FLOORS * STORY\n    let yard = inset(DEPTH)            // the open yard inside the galleries\n\n    shape(WHITE_CONCRETE, 1, -1, TOP)                 // a solid drum, white like plaster\n    for (let f = 0; f < FLOORS; f++) {                // hollow out each gallery\n        shape(AIR, inset(1), f * STORY, f * STORY + STORY - 1)\n        shape(PLANKS_OAK, inset(1), f * STORY - 1, f * STORY - 1)   // wooden floor\n    }\n    shape(HAY_BLOCK, 1, TOP, TOP)                     // thatched roof\n    shape(HAY_BLOCK, inset(1), TOP + 1, TOP + 1)\n    shape(AIR, yard, 0, TOP + 1)                      // open the yard to the sky\n    shape(DIRT, yard, -1, -1)                         // groundlings stand on dirt\n    for (let f = 1; f < FLOORS; f++) {                // railings on the upper galleries\n        shape(OAK_FENCE, inset(DEPTH - 1), f * STORY, f * STORY)\n        shape(AIR, yard, f * STORY, f * STORY)\n    }\n    // Timber posts at every corner, inside and out\n    for (let i = 0; i < SIDES; i++) {\n        let k = inset(DEPTH - 0.5)\n        box(LOG_OAK, Math.round(xs[i] * k), 0, Math.round(zs[i] * k), Math.round(xs[i] * k), TOP - 1, Math.round(zs[i] * k))\n        k = inset(0.5)\n        box(LOG_OAK, Math.round(xs[i] * k), 0, Math.round(zs[i] * k), Math.round(xs[i] * k), TOP - 1, Math.round(zs[i] * k))\n    }\n    // The stage: pushes into the yard from the south side. One block high, so you can hop up\n    let back = Math.floor(a * yard) + 1\n    let front = back - Math.min(8, Math.floor(a * yard))      // reaches about halfway into the yard\n    let w = Math.min(5, Math.floor(a * yard / 2))            // half the stage's width\n    box(PLANKS_SPRUCE, -w, 0, front, w, 0, back)\n    box(LOG_OAK, -w, 1, front, -w, 2 * STORY - 1, front)     // two pillars\n    box(LOG_OAK, w, 1, front, w, 2 * STORY - 1, front)\n    box(PLANKS_SPRUCE, -w, 2 * STORY, front, w, 2 * STORY, back)   // \"the heavens\": the painted roof over the stage\n    // Stairs: east side goes up to gallery 2, west side up to gallery 3\n    for (let f = 1; f < FLOORS; f++) {\n        let side = f % 2 == 1 ? 1 : -1\n        let base = (f - 1) * STORY\n        row(-3, yard)\n        let x = side > 0 ? hi + 1 : lo - 2\n        for (let s = 0; s < STORY; s++) {\n            let z = -3 + s\n            box(PLANKS_OAK, x, base - 1, z, x + 1, base + s, z)            // the step\n            box(AIR, x, base + s + 1, z, x + 1, base + s + 3, z)           // head room\n        }\n    }\n    // Front door for the groundlings, on the north side: dig north until the doorway is past the wall\n    let dz = -Math.floor(a * yard)\n    while (row(dz - 1, 1) && lo <= 1 && hi >= -1) dz--\n    box(AIR, -1, 0, dz - 1, 1, 2, -Math.floor(a * yard))\n    player.say(\"Your theatre: \" + SIDES + \" sides, each turn \" + Math.round(360 / SIDES * 10) / 10 + \" degrees. All the turns add up to 360.\")\n}\n\nplayer.onChat(\"globe\", buildTheatre)\n";

export const N_MIN = 3, N_MAX = 64, S_MIN = 3, S_MAX = 60, D_MIN = 3, D_MAX = 6, F_MIN = 1, F_MAX = 4, STORY = 4;
export const R_CAP = 40;     // middle to a corner, at most: the build stays within 81 blocks across
export const A_MIN = 7;      // middle to a wall, at least, so there is room for a yard
export const YARD_MIN = 4;   // the open yard reaches at least this far from the middle
export const CIRCLE_AT = 36; // from here on, the sides are short enough that the wall reads as a circle
export const PRESETS = [
  { id: "triangle", label: "Triangle", n: 3, s: 36 },
  { id: "square", label: "Square", n: 4, s: 20 },
  { id: "pentagon", label: "Pentagon", n: 5, s: 14 },
  { id: "hexagon", label: "Hexagon", n: 6, s: 12 },
  { id: "octagon", label: "Octagon", n: 8, s: 9 },
  { id: "decagon", label: "Decagon", n: 10, s: 7 },
  { id: "dodecagon", label: "Dodecagon", n: 12, s: 6 },
  { id: "rose", label: "The Rose", n: 14, s: 5 },
  { id: "globe", label: "The Globe", n: 20, s: 5 },
  { id: "circle", label: "Circle-ish", n: 48, s: 3 },
];
export const DEFAULT = { n: 20, s: 5, f: 3, d: 4 };
const NAMES = { 3: "triangle", 4: "square", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon" };
export const shapeName = n => NAMES[n] || `${n}-sided shape`;

export const apothem = (n, s) => s / (2 * Math.tan(Math.PI / n));
export const circumradius = (n, s) => s / (2 * Math.sin(Math.PI / n));
// Shortest side that leaves a yard, longest that stays within R_CAP.
export function sideRange(n) {
  const lo = Math.max(S_MIN, Math.ceil(A_MIN * 2 * Math.tan(Math.PI / n) - 1e-9));
  const hi = Math.min(S_MAX, Math.floor(R_CAP * 2 * Math.sin(Math.PI / n) + 1e-9));
  return { lo, hi };
}
// Deepest gallery that still leaves the yard open (the MakeCode uses the same rule).
export const depthMax = (n, s) => Math.min(D_MAX, Math.floor(apothem(n, s) - YARD_MIN));

// want: what the sliders asked for. Returns the build that fits, and a friendly note for anything moved.
export function settle(want) {
  const n = Math.min(N_MAX, Math.max(N_MIN, Math.round(want.n)));
  const f = Math.min(F_MAX, Math.max(F_MIN, Math.round(want.f)));
  const { lo, hi } = sideRange(n);
  const s = Math.min(hi, Math.max(lo, Math.round(want.s)));
  const dHi = depthMax(n, s);
  const d = Math.min(dHi, Math.max(D_MIN, Math.round(want.d)));
  const notes = [];
  if (s > want.s) notes.push(`A ${shapeName(n)} needs sides of at least ${lo} blocks to fit a yard, so the side is ${lo}.`);
  if (s < want.s) notes.push(`With ${n} sides, ${hi} blocks is the longest side that keeps the build within ${2 * R_CAP + 1} blocks across, so the side is ${hi}.`);
  if (d < want.d) notes.push(`Gallery depth is ${d}, the deepest that still leaves an open yard ${YARD_MIN} blocks from the middle.`);
  if (n >= CIRCLE_AT) notes.push(`With ${n} sides each turn is only ${fmt(360 / n, 2)}°, so the wall reads as a circle. A circle is a polygon with sides too small to see.`);
  return { p: { n, s, f, d }, notes, range: { lo, hi, dHi } };
}

export function codeFor(p) {
  return SRC.replace(/let SIDES = \d+/, "let SIDES = " + p.n).replace(/let SIDE = \d+/, "let SIDE = " + p.s)
    .replace(/let FLOORS = \d+/, "let FLOORS = " + p.f).replace(/let DEPTH = \d+/, "let DEPTH = " + p.d);
}

// Runs the MakeCode with a tiny stand-in for Minecraft: every fill lands in a map of blocks.
export const BLOCKS = ["AIR", "WHITE_CONCRETE", "PLANKS_OAK", "HAY_BLOCK", "DIRT", "OAK_FENCE", "LOG_OAK", "PLANKS_SPRUCE"];
export function runCode(code) {
  const vox = new Map(); let fills = 0, said = "", handler = null;
  const api = { FillOperation: { Replace: 0 }, Axis: { X: 0, Y: 1, Z: 2 }, world: (x, y, z) => [x, y, z],
    blocks: { fill(b, p, q) { fills++; for (let x = Math.min(p[0], q[0]); x <= Math.max(p[0], q[0]); x++) for (let y = Math.min(p[1], q[1]); y <= Math.max(p[1], q[1]); y++) for (let z = Math.min(p[2], q[2]); z <= Math.max(p[2], q[2]); z++) vox.set(x + "," + y + "," + z, b); } },
    player: { position: () => ({ getValue: () => 0 }), say: s => said = s, onChat: (c, f) => handler = f } };
  const js = code.replace(/: (number|Block|boolean)(\[\])?/g, "");
  const names = Object.keys(api).concat(BLOCKS);
  new Function(...names, js)(...names.map(k => k in api ? api[k] : k));
  handler();
  return { vox, fills, said };
}
export function solidCount(vox) { let n = 0; for (const b of vox.values()) if (b !== "AIR") n++; return n; }

// The cells the 3D view draws. cut: slice away the near half (x + z > 1, above ground) to see inside.
export function isoCells(vox, cut) {
  const cells = [];
  for (const [k, b] of vox) {
    if (b === "AIR") continue;
    let [x, y, z] = k.split(",").map(Number); x = -x; z = -z;
    if (cut && x + z > 1 && y >= 0) continue;
    cells.push([x, y, z, b]);
  }
  return cells;
}

export const fmt = (v, d = 4) => String(+v.toFixed(d));
// The Turtle's taught word and its lines. The Turtle starts 2 blocks in front of you (TURTLE HERE), so it first walks
// with its pen up to a corner of the shape centered on you, then lays one ring per layer and climbs.
export const WORD = "ring";
// When 360 / n is not a whole number, the turn gets 8 decimals, so all the turns still add up to 360 to within a hair, layer after layer.
// A start that sits on (or within a hair of) a half block gets nudged a thousandth of a block: each block is the nearest one to
// the Turtle, and a corner right on the half could round one way on one layer and the other way on the next.
const nudge = v => { const w = +v.toFixed(4); return fmt(Math.abs(Math.abs(w - Math.trunc(w)) - 0.5) < 0.0005 ? w + 0.001 : w); };
export function turtleLines(p) {
  const a = apothem(p.n, p.s), layers = p.f * STORY, turn = fmt(360 / p.n, 8);
  const ring = `to ${WORD} repeat ${p.n} [fd ${p.s} rt ${turn}] end`;
  const start = `setpen white_concrete pu lt 90 fd ${nudge(a)} rt 90 bk ${nudge(PLAYER.z + p.s / 2)} pd`;
  // One Talk box line may lay at most LOGO_CAPS.line blocks: split the layers when a ring times the layers is more.
  // A ring is walked from the corner the Turtle really starts at, so the count is the one it lays.
  const at = runLogo(parse(start), { ...START }, {}, PLAYER).state;
  const perLayer = runLogo(parse(`repeat ${p.n} [fd ${p.s} rt ${turn}]`), at, {}, PLAYER).cells.length;
  const per = Math.max(1, Math.floor(LOGO_CAPS.line / perLayer));
  const climb = [];
  for (let left = layers; left > 0; left -= per) climb.push(`repeat ${Math.min(per, left)} [${WORD} pu up 1 pd]`);
  return { lines: ["turtle here", ring, start, ...climb], layers, perLayer, turn, split: climb.length > 1 };
}
// Walks the Turtle lines through the pack's own Logo, one Talk box line at a time.
export function turtleFor(p) {
  const t = turtleLines(p);
  const r = runProgram(t.lines.join("\n"));
  // TURTLE HERE only works in the game's Talk box (here every line already starts there), so it leads the list.
  const talk = ["turtle here", ...r.talk];
  // Blocks each Talk box line lays, walked the way the Turtle walks them.
  const procs = {}; let state = { ...START }; const perLine = [];
  for (const line of talk) {
    if (line === "turtle here") { perLine.push(0); continue; }
    const m = line.match(/^to (\w+) (.*) end$/);
    if (m) { procs[m[1]] = parse(m[2], { ...procs, [m[1]]: [] }); perLine.push(0); continue; }
    const res = runLogo(parse(line, procs), state, procs, PLAYER); state = res.state; perLine.push(res.cells.length);
  }
  const byLayer = new Map(); for (const c of r.cells) byLayer.set(c.y, (byLayer.get(c.y) || 0) + 1);
  return { ...t, talk, link: logoLink(talk.join("\n")), byLayer, count: r.count, cells: r.cells, errors: r.errors, clipped: r.clipped, log: r.log, perLine };
}

// The MakeCode's footprint (the ground layer under the build) and its outside wall: footprint cells with a side open to the outside.
export function footprint(vox) {
  const F = new Set();
  for (const [k, b] of vox) { const [x, y, z] = k.split(",").map(Number); if (y === -1 && b !== "AIR") F.add(x + "," + z); }
  const wall = new Set();
  for (const c of F) { const [x, z] = c.split(",").map(Number); if (![[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dz]) => F.has((x + dx) + "," + (z + dz)))) wall.add(c); }
  return { F, wall };
}
// How the Turtle's ring lines up with the MakeCode's outside wall, on the ground layer, in your frame (you at 0,0).
export function compare(vox, turtle) {
  const { F, wall } = footprint(vox);
  const ring = new Set(turtle.cells.filter(c => c.y === START.y).map(c => c.x + "," + (c.z - PLAYER.z)));
  let both = 0, inside = 0, near = 0;
  for (const c of ring) {
    if (wall.has(c)) both++; if (F.has(c)) inside++;
    const [x, z] = c.split(",").map(Number); let hit = false;
    for (let dx = -1; dx <= 1 && !hit; dx++) for (let dz = -1; dz <= 1 && !hit; dz++) hit = wall.has((x + dx) + "," + (z + dz));
    if (hit) near++;
  }
  return { ring: ring.size, wall: wall.size, both, inside, outside: ring.size - inside, near };
}
