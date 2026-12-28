// Turtle Cam feed (12-28-2026, Bryan's yes 8:04 AM PT: "Approve the live Turtle Cam feed with the Worker endpoint and counts
// leaving the server"). A new data class: Turtle Cam frames plus counts only.
//
// POST /api/terraria/cam  from the world's sender only: signed (HMAC-SHA256 over "<ts>.<body>" with the Worker secret
//                         TURTLECAM_SECRET), size-capped, rate-limited, and checked against the allowlisted schema below.
// GET  /api/terraria/cam  the lane's delayed frames (never one under 10 minutes old) for /terraria/.
//
// Limits (same as turtleblockai-world docs/CAM-FEED.md): the Turtle's own blocks only, kid-derived shapes as 5 by 5 tiles,
// a "company" frame (nothing else) while anyone is near, a 10-minute delay, no names, gamertags, ids, chat, or book text
// (there is no free string anywhere in either payload), counts as day-total buckets only, and fixed retention: the newest
// 60 frames and 14 days of counts per lane. The lane comes from the host: turtleblockai.com is "live", any other host
// (a branch preview) is "preview", so preview frames never show on the live page.
// No imports, so the offline tests (scripts/validate-turtle-cam.mjs) run this file as it ships.

export const CAM_LIMITS = {
  bodyMax: 8192,        // bytes
  delayMin: 10,         // a frame is refused, and never served, until it is this many minutes old
  maxAgeMin: 60,        // older frames are refused
  framesKept: 60,       // per lane: one hour of footage
  countsDaysKept: 14,   // per lane
  postsPerMinute: 4,    // per lane, signed posts
  clockSkewSec: 300,    // the signature's timestamp must be this close to now
};
const STUDIO = 20, TILE = 5;
const PHASES = ["rest", "roam", "build", "nap", "wait", "company"];
const KINDS = ["", "ring", "mirror", "spiral", "stretch", "echo", "spots"];
export const CAM_CODES = ["retry_after_clean", "word_revised", "roam_cell_taken_back", "refusal", "book_read", "polygon_found", "polygon_miss",
  "roam_rest", "roam_idea_from_line", "roam_idea_from_looking", "roam_knock_heard", "roam_knock_unheard", "turtle_bored",
  ...KINDS.filter(Boolean).map(k => `roam_sketch_${k}`)];
const EVIDENCE: Record<string, string> = { preview: "preview_synthetic", live: "server_play" };
const LIVE_HOSTS = ["turtleblockai.com", "www.turtleblockai.com"];
const DAY = /^\d{4}-\d\d-\d\d$/;

type D1Like = { prepare: (sql: string) => any; batch: (s: any[]) => Promise<any[]> };
export type CamEnv = { DB?: D1Like; TURTLECAM_SECRET?: string };

const isInt = (v: unknown, lo: number, hi: number) => typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
const keysAre = (o: any, want: string) => Object.keys(o).sort().join() === want;

export function frameProblem(f: any): string {
  if (!f || typeof f !== "object" || Array.isArray(f)) return "not an object";
  if (f.ph === "company") return keysAre(f, "m,ph,v") && f.v === 1 && isInt(f.m, 0, 1e9) ? "" : "company frame carries more than v, m, ph";
  if (!keysAre(f, "b,c,k,m,own,ph,t,tu,v")) return "keys";
  if (f.v !== 1) return "version";
  if (!isInt(f.m, 0, 1e9)) return "minute";
  if (!PHASES.includes(f.ph)) return "phase";
  if (!KINDS.includes(f.k)) return "kind";
  if (f.b !== 0 && f.b !== 1) return "bored";
  if (!isInt(f.own, 0, 400)) return "own";
  const pair = (a: any, hi: number) => Array.isArray(a) && a.length === 2 && isInt(a[0], 0, hi) && isInt(a[1], 0, hi);
  if (!Array.isArray(f.c) || f.c.length > 400 || !f.c.every((a: any) => pair(a, STUDIO - 1))) return "cells";
  if (!Array.isArray(f.t) || f.t.length > 16 || !f.t.every((a: any) => pair(a, STUDIO / TILE - 1))) return "tiles";
  if (new Set(f.c.map(String)).size !== f.c.length || new Set(f.t.map(String)).size !== f.t.length) return "repeats";
  const tiles = new Set(f.t.map(String));
  if (f.c.some(([x, z]: number[]) => tiles.has(`${Math.floor(x / TILE)},${Math.floor(z / TILE)}`))) return "a fine cell inside a coarse tile";
  if (f.own < f.c.length + (f.t.length ? 1 : 0)) return "own below what is drawn";
  if (f.tu !== null && !(Array.isArray(f.tu) && f.tu.length === 3 && isInt(f.tu[0], 0, STUDIO - 1) && isInt(f.tu[1], 0, STUDIO - 1) && isInt(f.tu[2], 0, 7))) return "turtle";
  return "";
}

const bucketOk = (v: unknown) => v === "a few" || (typeof v === "string" && /^[1-9][0-9]{0,6}\+$/.test(v) && Number(v.slice(0, -1)) % 5 === 0);

// The whole envelope: exactly one of two shapes. "" when good.
export function payloadProblem(p: any): string {
  if (!p || typeof p !== "object" || Array.isArray(p)) return "not an object";
  if (p.v !== 1) return "version";
  if (typeof p.lane !== "string" || !Object.prototype.hasOwnProperty.call(EVIDENCE, p.lane)) return "lane";
  if (p.kind === "frame") {
    if (!keysAre(p, "frame,kind,lane,v")) return "frame envelope keys";
    const why = frameProblem(p.frame); return why ? `frame: ${why}` : "";
  }
  if (p.kind === "counts") {
    if (!keysAre(p, "b,day,ev,kind,lane,partial,v")) return "counts envelope keys";
    if (typeof p.day !== "string" || !DAY.test(p.day)) return "day";
    if (p.partial !== 0 && p.partial !== 1) return "partial";
    if (p.ev !== EVIDENCE[p.lane]) return "evidence class does not match the lane";
    if (!p.b || typeof p.b !== "object" || Array.isArray(p.b) || Object.keys(p.b).length > CAM_CODES.length) return "buckets";
    for (const [k, v] of Object.entries(p.b)) { if (!CAM_CODES.includes(k)) return "code"; if (!bucketOk(v)) return "bucket"; }
    return "";
  }
  return "kind";
}

export const laneOf = (url: URL) => (LIVE_HOSTS.includes(url.hostname) ? "live" : "preview");

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
export async function signHex(secret: string, ts: string, body: Uint8Array) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const msg = new Uint8Array(ts.length + 1 + body.length);
  msg.set(new TextEncoder().encode(`${ts}.`), 0); msg.set(body, ts.length + 1);
  return hex(await crypto.subtle.sign("HMAC", key, msg));
}
function sameHex(a: string, b: string) {
  if (typeof a !== "string" || a.length !== b.length || !/^[0-9a-f]+$/.test(a)) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS turtle_cam_frames (lane TEXT NOT NULL, m INTEGER NOT NULL, frame_json TEXT NOT NULL, received_at INTEGER NOT NULL, PRIMARY KEY (lane, m))",
  "CREATE TABLE IF NOT EXISTS turtle_cam_counts (lane TEXT NOT NULL, day TEXT NOT NULL, counts_json TEXT NOT NULL, received_at INTEGER NOT NULL, PRIMARY KEY (lane, day))",
  "CREATE TABLE IF NOT EXISTS turtle_cam_posts (lane TEXT NOT NULL, at INTEGER NOT NULL)",
];
async function ensure(db: D1Like) { await db.batch(SCHEMA.map(s => db.prepare(s))); }

const json = (status: number, body: unknown, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...extra } });

export async function handleCamPost(request: Request, env: CamEnv, now = Date.now()) {
  const secret = env.TURTLECAM_SECRET;
  if (!secret || secret.length < 32 || !env.DB) return json(503, { ok: false, error: "cam feed not configured" });
  const declared = Number(request.headers.get("content-length") || "0");
  if (declared > CAM_LIMITS.bodyMax) return json(413, { ok: false, error: "too large" });
  if (!(request.headers.get("content-type") || "").startsWith("application/json")) return json(415, { ok: false, error: "json only" });
  const buf = new Uint8Array(await request.arrayBuffer());
  if (buf.length > CAM_LIMITS.bodyMax) return json(413, { ok: false, error: "too large" });
  const ts = request.headers.get("x-turtlecam-ts") || "", sig = request.headers.get("x-turtlecam-sig") || "";
  if (!/^\d{9,11}$/.test(ts) || Math.abs(now / 1000 - Number(ts)) > CAM_LIMITS.clockSkewSec) return json(401, { ok: false, error: "unsigned or stale" });
  if (!sameHex(sig, await signHex(secret, ts, buf))) return json(401, { ok: false, error: "unsigned or stale" });
  let p: any; try { p = JSON.parse(new TextDecoder().decode(buf)); } catch { return json(400, { ok: false, error: "bad json" }); }
  const why = payloadProblem(p);
  if (why) return json(422, { ok: false, error: "schema", why });
  const lane = laneOf(new URL(request.url));
  if (p.lane !== lane) return json(422, { ok: false, error: "schema", why: "lane does not match this host" });
  const nowMin = Math.floor(now / 60000), today = new Date(now).toISOString().slice(0, 10);
  if (p.kind === "frame") {
    const age = nowMin - p.frame.m;
    if (age < CAM_LIMITS.delayMin) return json(422, { ok: false, error: "too fresh", why: `frames wait ${CAM_LIMITS.delayMin} minutes` });
    if (age > CAM_LIMITS.maxAgeMin) return json(422, { ok: false, error: "too old" });
  } else if (lane === "live" ? !(p.day < today) : p.day > today) {
    return json(422, { ok: false, error: "day", why: lane === "live" ? "live counts only for a finished day" : "future day" });
  }
  const db = env.DB;
  await ensure(db);
  const cut = now - 60000;
  const [recent] = await db.batch([
    db.prepare("SELECT COUNT(*) AS n FROM turtle_cam_posts WHERE lane = ? AND at > ?").bind(lane, cut),
    db.prepare("DELETE FROM turtle_cam_posts WHERE at <= ?").bind(now - 3600000),
  ]);
  if (Number(recent?.results?.[0]?.n ?? 0) >= CAM_LIMITS.postsPerMinute) return json(429, { ok: false, error: "slow down" }, { "retry-after": "60" });
  const steps = [db.prepare("INSERT INTO turtle_cam_posts (lane, at) VALUES (?, ?)").bind(lane, now)];
  let insert;
  if (p.kind === "frame") {
    insert = db.prepare("INSERT OR IGNORE INTO turtle_cam_frames (lane, m, frame_json, received_at) VALUES (?, ?, ?, ?)").bind(lane, p.frame.m, JSON.stringify(p.frame), now);
    steps.push(insert, db.prepare("DELETE FROM turtle_cam_frames WHERE lane = ? AND m NOT IN (SELECT m FROM turtle_cam_frames WHERE lane = ? ORDER BY m DESC LIMIT ?)").bind(lane, lane, CAM_LIMITS.framesKept));
  } else {
    insert = db.prepare("INSERT OR IGNORE INTO turtle_cam_counts (lane, day, counts_json, received_at) VALUES (?, ?, ?, ?)").bind(lane, p.day, JSON.stringify({ partial: p.partial, ev: p.ev, b: p.b }), now);
    steps.push(insert, db.prepare("DELETE FROM turtle_cam_counts WHERE lane = ? AND day NOT IN (SELECT day FROM turtle_cam_counts WHERE lane = ? ORDER BY day DESC LIMIT ?)").bind(lane, lane, CAM_LIMITS.countsDaysKept));
  }
  const out = await db.batch(steps);
  const changed = Number(out[1]?.meta?.changes ?? 0);
  return changed ? json(201, { ok: true, lane, kind: p.kind }) : json(409, { ok: true, lane, kind: p.kind, duplicate: true });
}

export async function handleCamGet(request: Request, env: CamEnv, now = Date.now()) {
  const lane = laneOf(new URL(request.url));
  const nowMin = Math.floor(now / 60000);
  const base = { lane, delay_min: CAM_LIMITS.delayMin, frames_kept: CAM_LIMITS.framesKept, now_m: nowMin,
    evidence_class: EVIDENCE[lane], what: "a drawing of the Turtle's own blocks; kids never appear" };
  // Frames only. The day counts stay in D1 for the Next Edge synthesis and are not served here.
  const cache = { "cache-control": "public, max-age=30" };
  if (!env.DB) return json(200, { ...base, frames: [] }, cache);
  try {
    const fr = await env.DB.prepare("SELECT frame_json FROM turtle_cam_frames WHERE lane = ? AND m <= ? ORDER BY m DESC LIMIT ?").bind(lane, nowMin - CAM_LIMITS.delayMin, CAM_LIMITS.framesKept).all();
    const frames = (fr?.results || []).map((r: any) => JSON.parse(r.frame_json)).filter((f: any) => frameProblem(f) === "").reverse();
    return json(200, { ...base, frames }, cache);
  } catch {
    return json(200, { ...base, frames: [] }, cache); // no table yet: nothing to show
  }
}
