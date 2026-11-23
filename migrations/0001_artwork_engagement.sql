-- Phase B: Private aggregate artwork engagement tables (no IP addresses, no PII).
-- Run locally:  npx wrangler d1 migrations apply petalwake-artwork-engagement --local
-- Run remotely: npx wrangler d1 migrations apply petalwake-artwork-engagement --remote

CREATE TABLE IF NOT EXISTS artwork_appreciations (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	artwork_id TEXT NOT NULL,
	visitor_hash TEXT NOT NULL,
	locale_at_action TEXT NOT NULL CHECK (locale_at_action IN ('en', 'ja')),
	active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
	created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	UNIQUE (artwork_id, visitor_hash)
);

CREATE INDEX IF NOT EXISTS idx_artwork_appreciations_artwork_active
	ON artwork_appreciations (artwork_id, active);

CREATE INDEX IF NOT EXISTS idx_artwork_appreciations_locale_active
	ON artwork_appreciations (artwork_id, locale_at_action, active);

CREATE TABLE IF NOT EXISTS artwork_share_events (
	id TEXT PRIMARY KEY,
	artwork_id TEXT NOT NULL,
	locale TEXT NOT NULL CHECK (locale IN ('en', 'ja')),
	method TEXT NOT NULL CHECK (method IN ('native_share', 'copy_link')),
	created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_artwork_share_events_artwork_created
	ON artwork_share_events (artwork_id, created_at);

CREATE INDEX IF NOT EXISTS idx_artwork_share_events_method_created
	ON artwork_share_events (method, created_at);
