CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  owner_key TEXT NOT NULL,
  title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 120),
  body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 10000),
  category TEXT NOT NULL DEFAULT 'General',
  classification TEXT NOT NULL DEFAULT 'Internal',
  pinned INTEGER NOT NULL DEFAULT 0 CHECK(pinned IN (0,1)),
  favourite INTEGER NOT NULL DEFAULT 0 CHECK(favourite IN (0,1)),
  archived INTEGER NOT NULL DEFAULT 0 CHECK(archived IN (0,1)),
  deleted INTEGER NOT NULL DEFAULT 0 CHECK(deleted IN (0,1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_notes_owner_updated ON notes(owner_key, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_owner_deleted ON notes(owner_key, deleted, archived);
CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  owner_key TEXT NOT NULL,
  action TEXT NOT NULL,
  record_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_owner_created ON audit_events(owner_key, created_at DESC);
