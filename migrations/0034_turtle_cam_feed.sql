-- Turtle Cam feed (12-28-2026, Bryan's yes 8:04 AM PT). Frames plus counts only; the Worker also creates these if missing.
-- Retention is fixed in src/turtleCam.ts: newest 60 frames and 14 days of counts per lane; older rows are deleted on write.
CREATE TABLE IF NOT EXISTS turtle_cam_frames (lane TEXT NOT NULL, m INTEGER NOT NULL, frame_json TEXT NOT NULL, received_at INTEGER NOT NULL, PRIMARY KEY (lane, m));
CREATE TABLE IF NOT EXISTS turtle_cam_counts (lane TEXT NOT NULL, day TEXT NOT NULL, counts_json TEXT NOT NULL, received_at INTEGER NOT NULL, PRIMARY KEY (lane, day));
CREATE TABLE IF NOT EXISTS turtle_cam_posts (lane TEXT NOT NULL, at INTEGER NOT NULL);
