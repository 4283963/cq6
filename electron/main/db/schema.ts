import type { Database } from 'sql.js'

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS phonemes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  symbol TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS blendshapes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phoneme_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  value REAL NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (phoneme_id) REFERENCES phonemes(id) ON DELETE CASCADE,
  UNIQUE(phoneme_id, name)
);

CREATE INDEX IF NOT EXISTS idx_blendshapes_phoneme_id ON blendshapes(phoneme_id);
`

export function initSchema(db: Database): void {
  db.run('PRAGMA foreign_keys = ON')
  db.exec(SCHEMA_SQL)
}
