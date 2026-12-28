// Offline checks for the Turtle Cam feed endpoint (src/turtleCam.ts), run as it ships, on a stand-in D1 (node:sqlite).
// Likeliest breaks first: (1) something other than the world gets in (unsigned, wrong secret, replayed old timestamp, a
// flood), (2) a name or text rides in (extra keys, free strings, raw small counts), or an undelayed frame shows,
// (3) preview and live mix, or retention grows without bound. Then sizes, methods, and the shared vectors.
// Run: node --experimental-strip-types --no-warnings scripts/validate-turtle-cam.mjs
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { handleCamPost, handleCamGet, payloadProblem, signHex, CAM_LIMITS } from "../src/turtleCam.ts";

const VEC = JSON.parse(readFileSync(new URL("./turtle-cam-vectors.json", import.meta.url), "utf8"));
const errs = [], ok = (c, what) => { if (!c) errs.push(what); };

function fakeD1() {
  const db = new DatabaseSync(":memory:");
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    run: () => { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
    all: () => ({ results: /^\s*(SELECT|WITH)/i.test(sql) ? db.prepare(sql).all(...args) : (db.prepare(sql).run(...args), []) }),
    exec: () => (/^\s*SELECT/i.test(sql) ? { results: db.prepare(sql).all(...args) } : { results: [], meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
  });
  return { raw: db, prepare: sql => stmt(sql), batch: async list => list.map(s => s.exec()) };
}
const SECRET = "x".repeat(64);
const NOW = Date.UTC(2026, 11, 28, 18, 0, 0), NOW_M = Math.floor(NOW / 60000);
const PREVIEW = "https://hark-turtle-cam-feed-platform.studioworks.workers.dev/api/terraria/cam", LIVE = "https://turtleblockai.com/api/terraria/cam";
const frame = (m, extra = {}) => ({ v: 1, m, ph: "rest", k: "spots", c: [[1, 1], [2, 2]], t: [], tu: [3, 3, 2], own: 2, b: 0, ...extra });
const env = () => ({ DB: fakeD1(), TURTLECAM_SECRET: SECRET });
async function post(e, url, payload, o = {}) {
  const body = new TextEncoder().encode(typeof payload === "string" ? payload : JSON.stringify(payload));
  const ts = String(o.ts ?? Math.floor((o.now ?? NOW) / 1000));
  const sig = o.sig ?? await signHex(o.secret ?? SECRET, ts, body);
  const h = { "content-type": o.ctype ?? "application/json" };
  if (!o.unsigned) { h["x-turtlecam-ts"] = ts; h["x-turtlecam-sig"] = sig; }
  if (o.len) h["content-length"] = String(o.len);
  const r = await handleCamPost(new Request(url, { method: "POST", headers: h, body }), e, o.now ?? NOW);
  return { status: r.status, j: await r.json() };
}
const get = async (e, url, now = NOW) => (await handleCamGet(new Request(url), e, now)).json();
const fp = (lane, f) => ({ v: 1, kind: "frame", lane, frame: f });
const cp = (lane, day, b = { roam_rest: "5+" }, partial = 1) => ({ v: 1, kind: "counts", lane, day, partial, ev: lane === "live" ? "server_play" : "preview_synthetic", b });

// ---------- shared vectors (the world's sender uses the same file) ----------
ok(await signHex(VEC.secret, String(VEC.ts), new TextEncoder().encode(VEC.body)) === VEC.sig, "signature matches the shared vector");
VEC.good.forEach((p, i) => ok(payloadProblem(p) === "", `good vector ${i} passes (${payloadProblem(p)})`));
VEC.bad.forEach(b => ok(payloadProblem(b.p) !== "", `bad vector refused: ${b.why}`));

// ---------- (1) only the world gets in ----------
{
  const e = env();
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M - 12)), { unsigned: true })).status === 401, "unsigned: 401");
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M - 12)), { secret: "y".repeat(64) })).status === 401, "wrong secret: 401");
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M - 12)), { sig: "00".repeat(32) })).status === 401, "forged signature: 401");
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M - 12)), { ts: Math.floor(NOW / 1000) - 600 })).status === 401, "a replay 10 minutes later: 401");
  const r = await post(e, PREVIEW, fp("preview", frame(NOW_M - 12)));
  ok(r.status === 201 && r.j.lane === "preview", `signed good frame: 201 (got ${r.status} ${JSON.stringify(r.j)})`);
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M - 12)))).status === 409, "the same minute again: 409, stored once");
  let codes = []; for (let i = 0; i < 4; i++) codes.push((await post(e, PREVIEW, fp("preview", frame(NOW_M - 20 - i)))).status);
  ok(codes.join() === "201,201,429,429", `rate limit: 4 signed posts a minute per lane (got ${codes})`);
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M - 30)), { now: NOW + 61000, ts: Math.floor((NOW + 61000) / 1000) })).status === 201, "a minute later it opens again");
  ok((await post(e, LIVE, fp("live", frame(NOW_M - 30)))).status === 201, "the limit is per lane (live unaffected by preview)");
  const off = { DB: fakeD1() };
  ok((await post(off, PREVIEW, fp("preview", frame(NOW_M - 12)))).status === 503, "no Worker secret: 503, nothing stored");
  ok((await post({ DB: fakeD1(), TURTLECAM_SECRET: "short" }, PREVIEW, fp("preview", frame(NOW_M - 12)), { secret: "short" })).status === 503, "a short secret is treated as none");
}

// ---------- (2) no names, no text, no undelayed frames ----------
{
  const e = env();
  for (const b of VEC.bad) { const s = (await post(e, PREVIEW, b.p)).status; ok(s === 422, `signed but bad (${b.why}): 422 (got ${s})`); }
  ok((await post(e, PREVIEW, "{not json")).status === 400, "bad json: 400");
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M - 9)))).status === 422, "a frame 9 minutes old: refused (10-minute delay)");
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M + 5)))).status === 422, "a future frame: refused");
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M - 61)))).status === 422, "a frame over an hour old: refused");
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M - 10)))).status === 201, "exactly 10 minutes: accepted");
  const rows = e.DB.raw.prepare("SELECT frame_json FROM turtle_cam_frames").all().map(r => r.frame_json).join("\n");
  ok(!/Fake Kid|FakeKid|gamertag|chat|name|book|x0|"id"/.test(rows), "nothing stored carries a name, an id, chat, or text");
  const g = await get(e, PREVIEW, NOW);
  ok(g.frames.length === 1 && g.frames.every(f => NOW_M - f.m >= CAM_LIMITS.delayMin), "GET serves only frames at least 10 minutes old");
  // a frame stored at the edge, read back a minute earlier than its delay allows (clock edge): not served
  ok((await get(e, PREVIEW, NOW - 60000)).frames.length === 0, "GET never serves a frame under its delay, even one stored");
  ok(JSON.stringify(await get(e, PREVIEW)).indexOf("counts\"") === -1, "GET serves frames only, never the counts");
  // counts: live only for a finished day, buckets only
  const day = new Date(NOW).toISOString().slice(0, 10), yday = new Date(NOW - 86400000).toISOString().slice(0, 10);
  ok((await post(e, LIVE, cp("live", day))).status === 422, "live counts for today: refused (finished days only)");
  ok((await post(e, LIVE, cp("live", yday))).status === 201, "live counts for yesterday: 201");
  ok((await post(e, LIVE, cp("live", yday, { roam_rest: "10+" }))).status === 409, "a day's counts are stored once (no hour-by-hour diffs)");
  ok((await post(e, PREVIEW, cp("preview", day))).status === 201, "preview counts for today: 201 (practice copy)");
  ok((await post(e, LIVE, { ...cp("live", yday), ev: "preview_synthetic" })).status === 422, "live counts labeled synthetic: refused");
}

// ---------- (3) lanes stay apart, retention is fixed ----------
{
  const e = env();
  ok((await post(e, LIVE, fp("preview", frame(NOW_M - 12)))).status === 422, "a preview payload sent to the live host: refused");
  ok((await post(e, PREVIEW, fp("live", frame(NOW_M - 12)))).status === 422, "a live payload sent to a preview host: refused");
  await post(e, PREVIEW, fp("preview", frame(NOW_M - 12)));
  ok((await get(e, LIVE)).frames.length === 0 && (await get(e, LIVE)).lane === "live", "the live page never sees preview frames");
  ok((await get(e, PREVIEW)).lane === "preview" && (await get(e, PREVIEW)).evidence_class === "preview_synthetic", "the preview reads its own lane, labeled synthetic");
  const e2 = env();
  for (let i = 0; i < 70; i++) { const t = NOW + i * 60000; await post(e2, LIVE, fp("live", frame(Math.floor(t / 60000) - 12)), { now: t, ts: Math.floor(t / 1000) }); }
  const n = e2.DB.raw.prepare("SELECT COUNT(*) AS n FROM turtle_cam_frames WHERE lane = 'live'").get().n;
  ok(n === CAM_LIMITS.framesKept, `retention: the newest ${CAM_LIMITS.framesKept} frames kept (got ${n})`);
  const after = NOW + 69 * 60000;
  ok((await get(e2, LIVE, after)).frames.length <= CAM_LIMITS.framesKept, "GET returns at most the kept frames");
  for (let i = 0; i < 20; i++) { const t = NOW + i * 86400000; const d = new Date(t - 86400000).toISOString().slice(0, 10); await post(e2, LIVE, cp("live", d), { now: t, ts: Math.floor(t / 1000) }); }
  const nd = e2.DB.raw.prepare("SELECT COUNT(*) AS n FROM turtle_cam_counts WHERE lane = 'live'").get().n;
  ok(nd === CAM_LIMITS.countsDaysKept, `retention: the newest ${CAM_LIMITS.countsDaysKept} days of counts kept (got ${nd})`);
  const np = e2.DB.raw.prepare("SELECT COUNT(*) AS n FROM turtle_cam_posts").get().n;
  ok(np < 10, `the rate-limit log prunes itself (got ${np})`);
}

// ---------- sizes, types ----------
{
  const e = env();
  const big = frame(NOW_M - 12, { c: Array.from({ length: 400 }, (_, i) => [i % 20, Math.floor(i / 20)]), own: 400 });
  ok((await post(e, PREVIEW, fp("preview", big))).status === 201, "the largest legal frame fits");
  ok((await post(e, PREVIEW, "x".repeat(CAM_LIMITS.bodyMax + 1))).status === 413, "over 8 KB: 413");
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M - 13)), { len: 999999 })).status === 413, "a declared length over the cap: 413 before reading");
  ok((await post(e, PREVIEW, fp("preview", frame(NOW_M - 13)), { ctype: "text/plain" })).status === 415, "not JSON: 415");
  ok(!/TURTLECAM_SECRET/.test(readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8")), "the secret is not in wrangler.jsonc");
}


// ---------- the two small Cam fixes (12-28-2026, Bryan's yes 10:18 AM) ----------
{
  const js = readFileSync(new URL("../public/terraria/cam/cam-live.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../public/terraria/cam/cam.css", import.meta.url), "utf8");
  const page = readFileSync(new URL("../public/terraria/index.html", import.meta.url), "utf8");
  ok(/createElement\("button"\)/.test(js) && /btn\.type = "button"/.test(js) && /aria-controls/.test(js), "pause: a real button (keyboard reachable) that names the reel it controls");
  ok(js.includes('"Pause the Turtle Cam"') && js.includes('"Play the Turtle Cam"'), "pause: its label says the action, Pause or Play");
  ok(/prefers-reduced-motion: reduce/.test(js) && /@media\(prefers-reduced-motion:reduce\)\{\.campause\{display:none\}\}/.test(css), "pause: reduced motion keeps the reel still and the button out");
  ok(/\.camreel\.campaused img\{animation-play-state:paused\}|\.camreel\.campaused img[,{]/.test(css.replace(/\s+/g, "")) || css.includes(".camreel.campaused img{animation-play-state:paused}"), "pause: the paused class stops the reel");
  ok(/@media\(prefers-reduced-motion:no-preference\)\{[^@]*camcycle/.test(css), "reduced motion: the reel animates only when motion is allowed");
  ok(js.indexOf("campause") < js.indexOf("if (!window.fetch) return;"), "pause: works even where fetch is missing (the button comes first)");
  ok(page.includes("cam.css?v=cam-3") && page.includes("cam-live.js?v=cam-live-2"), "terraria: cache versions bumped for the new CSS and JS");
  const build = readFileSync(new URL("../public/build/index.html", import.meta.url), "utf8");
  const img = (build.match(/<img[^>]*cam-f09[^>]*>/g) || [])[0] || "";
  const set = (img.match(/srcset="([^"]+)"/) || [])[1] || "";
  ok(/344w/.test(set) && /688w/.test(set) && /1376w/.test(set) && /sizes="\(min-width: 768px\) 632px, calc\(100vw - 72px\)"/.test(img), "build log: the Cam image has a 1x, 2x, and 4x source with sizes");
  const webpSize = f => { const b = readFileSync(new URL(`../public/terraria/cam/${f}`, import.meta.url)); const c = b.indexOf("VP8L"); return c > 0 ? [1 + ((b[c + 9] | (b[c + 10] << 8)) & 0x3fff), 1 + (((b[c + 10] >> 6) | (b[c + 11] << 2) | (b[c + 12] << 10)) & 0x3fff)] : null; };
  const w2 = webpSize("cam-f09-2x.webp"), w4 = webpSize("cam-f09-4x.webp");
  ok(w2 && w2[0] === 688 && w2[1] === 892 && w4 && w4[0] === 1376 && w4[1] === 1784, `build log: the larger copies are exact 2x and 4x (${w2} ${w4})`);
  const bl = readFileSync(new URL("../src/buildLog.ts", import.meta.url), "utf8");
  ok(/srcset: CAM_F09_SRCSET/.test(bl) && /img\.srcset \?/.test(bl), "build log: the entry and the Worker fallback carry the same srcset");
}

if (errs.length) { console.error(`FAIL validate-turtle-cam (${errs.length}):\n- ${errs.join("\n- ")}`); process.exit(1); }
console.log("Turtle Cam feed checks passed: signed only (401 unsigned, forged, replayed), 4 posts a minute per lane, strict schema with no free strings (all bad vectors 422), 10-minute delay in and out, live counts for finished days only and stored once, lanes apart by host, retention 60 frames and 14 days, 8 KB cap.");
