import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export function openDb(path) {
  mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS links (
      code TEXT PRIMARY KEY,
      target_url TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      click_count INTEGER NOT NULL DEFAULT 0
    );
  `);

  return db;
}

export function buildStore(db) {
  const insert = db.prepare(
    'INSERT INTO links (code, target_url, created_at) VALUES (?, ?, ?)'
  );
  const getByCode = db.prepare('SELECT * FROM links WHERE code = ?');
  const deleteByCode = db.prepare('DELETE FROM links WHERE code = ?');
  const bumpClicks = db.prepare(
    'UPDATE links SET click_count = click_count + 1 WHERE code = ?'
  );

  return {
    create(code, targetUrl) {
      insert.run(code, targetUrl, Date.now());
    },
    find(code) {
      return getByCode.get(code);
    },
    remove(code) {
      return deleteByCode.run(code).changes > 0;
    },
    recordClick(code) {
      bumpClicks.run(code);
    },
  };
}
