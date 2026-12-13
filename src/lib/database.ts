import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const file = process.env.HATTRICK_DB_PATH || join(process.cwd(), 'data', 'hattrick-3x3.sqlite');
mkdirSync(dirname(file), { recursive: true });
const db = new DatabaseSync(file);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS app_state (
    state_key TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS fiba_raw_feeds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message_hash TEXT NOT NULL UNIQUE,
    match_id TEXT,
    feed_type TEXT NOT NULL,
    received_at TEXT NOT NULL,
    payload TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_fiba_raw_match_type
    ON fiba_raw_feeds(match_id, feed_type, received_at);
  CREATE TABLE IF NOT EXISTS fiba_live_snapshots (
    match_id TEXT NOT NULL,
    feed_type TEXT NOT NULL,
    received_at TEXT NOT NULL,
    payload TEXT NOT NULL,
    PRIMARY KEY(match_id, feed_type)
  );
`);

export function readState<T>(key: string, fallback: T): T {
  const row = db.prepare('SELECT payload FROM app_state WHERE state_key = ?').get(key) as { payload: string } | undefined;
  if (!row) return fallback;
  try { return JSON.parse(row.payload) as T; } catch { return fallback; }
}

export function writeState(key: string, payload: unknown): void {
  db.prepare(`INSERT INTO app_state(state_key,payload,updated_at) VALUES(?,?,CURRENT_TIMESTAMP)
    ON CONFLICT(state_key) DO UPDATE SET payload=excluded.payload,updated_at=CURRENT_TIMESTAMP`)
    .run(key, JSON.stringify(payload));
}

export function saveFibaFeed(input: { matchId?: string | null; message: Record<string, unknown>; receivedAt?: string }): { inserted: boolean; feedType: string; matchId: string | null } {
  const { createHash } = require('node:crypto') as typeof import('node:crypto');
  const feedType = String(input.message.type || 'unknown');
  const matchId = input.matchId || (typeof input.message.matchId === 'string' ? input.message.matchId : null);
  const receivedAt = input.receivedAt || new Date().toISOString();
  const payload = JSON.stringify(input.message);
  const hash = createHash('sha256').update(`${matchId || ''}|${feedType}|${payload}`).digest('hex');
  const result = db.prepare(`INSERT OR IGNORE INTO fiba_raw_feeds(message_hash,match_id,feed_type,received_at,payload)
    VALUES(?,?,?,?,?)`).run(hash, matchId, feedType, receivedAt, payload);
  if (matchId) {
    db.prepare(`INSERT INTO fiba_live_snapshots(match_id,feed_type,received_at,payload) VALUES(?,?,?,?)
      ON CONFLICT(match_id,feed_type) DO UPDATE SET received_at=excluded.received_at,payload=excluded.payload`)
      .run(matchId, feedType, receivedAt, payload);
  }
  return { inserted: Number(result.changes) > 0, feedType, matchId };
}

export function getFibaStatus() {
  const total = db.prepare('SELECT COUNT(*) AS count FROM fiba_raw_feeds').get() as { count: number };
  const latest = db.prepare('SELECT feed_type,match_id,received_at FROM fiba_raw_feeds ORDER BY id DESC LIMIT 1').get() as { feed_type: string; match_id: string | null; received_at: string } | undefined;
  return { storedMessages: total.count, latest: latest || null, databaseFile: file };
}
