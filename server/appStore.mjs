import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DEFAULT_DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DEFAULT_SQLITE_PATH = path.join(DEFAULT_DATA_DIR, 'upms_live.sqlite');
const DEFAULT_LEGACY_JSON_PATH = path.join(DEFAULT_DATA_DIR, 'upms_db.json');

const SEED_FORUM_POST = {
  id: 'fp-seed-1',
  unitNumber: 1,
  authorName: 'Coordinación MED303 · UPMS',
  role: 'docente',
  title: 'Consigna Unidad 01: ¿Por qué FR > 30 rpm define código ROJO en START?',
  body: 'Compartan su análisis sobre el caso de Mateo Benítez: qué hallazgos al estetoscopio y en perfusión confirman la prioridad inmediata antes de trasladar.',
  createdAtIso: '2026-12-01T00:00:00.000Z',
  replies: [],
};

const dbCache = new Map();

function resolveDbPath(overridePath) {
  return overridePath || process.env.UPMS_SQLITE_PATH || DEFAULT_SQLITE_PATH;
}

function getDb(overridePath) {
  const dbPath = resolveDbPath(overridePath);
  if (dbCache.has(dbPath)) return dbCache.get(dbPath);

  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS simulation_sessions (
      row_id INTEGER PRIMARY KEY AUTOINCREMENT,
      acta_code TEXT UNIQUE NOT NULL,
      generated_at TEXT NOT NULL,
      student_name TEXT NOT NULL DEFAULT '',
      scenario_title TEXT NOT NULL DEFAULT '',
      overall_score REAL NOT NULL DEFAULT 0,
      passed INTEGER NOT NULL DEFAULT 0,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS recognition_records (
      row_id INTEGER PRIMARY KEY AUTOINCREMENT,
      record_id TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL,
      unit_number INTEGER NOT NULL DEFAULT 0,
      student_name TEXT NOT NULL DEFAULT '',
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS forum_posts (
      row_id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id TEXT UNIQUE NOT NULL,
      unit_number INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );
  `);

  if (dbPath !== ':memory:') {
    const legacyPath = process.env.UPMS_LEGACY_JSON_PATH || DEFAULT_LEGACY_JSON_PATH;
    const imported = db
      .prepare("SELECT value FROM app_meta WHERE key = 'legacy_json_imported'")
      .get();
    if (!imported && fs.existsSync(legacyPath)) {
      try {
        const legacyData = JSON.parse(fs.readFileSync(legacyPath, 'utf8'));
        importLegacyDataIntoDb(db, legacyData);
      } catch {
        // Ignore malformed legacy JSON; do not block startup
      }
      db.prepare(
        "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('legacy_json_imported', ?)",
      ).run(new Date().toISOString());
    }
  }

  ensureSeedForumPost(db);
  dbCache.set(dbPath, db);
  return db;
}

function ensureSeedForumPost(db) {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM forum_posts').get();
  if (Number(countRow?.cnt || 0) === 0) {
    db.prepare(`
      INSERT OR IGNORE INTO forum_posts (post_id, unit_number, created_at, payload_json)
      VALUES (?, ?, ?, ?)
    `).run(
      SEED_FORUM_POST.id,
      SEED_FORUM_POST.unitNumber,
      SEED_FORUM_POST.createdAtIso,
      JSON.stringify(SEED_FORUM_POST),
    );
  }
}

function importLegacyDataIntoDb(db, legacyData) {
  if (!legacyData || typeof legacyData !== 'object') return { sessions: 0, recognition: 0, forumPosts: 0 };

  let sessionsImported = 0;
  let recognitionImported = 0;
  let postsImported = 0;

  db.exec('BEGIN');
  try {
    const sessions = Array.isArray(legacyData.sessions) ? [...legacyData.sessions].reverse() : [];
    const insertSession = db.prepare(`
      INSERT OR IGNORE INTO simulation_sessions (
        acta_code, generated_at, student_name, scenario_title, overall_score, passed, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const s of sessions) {
      if (!s || !s.actaCode) continue;
      const res = insertSession.run(
        String(s.actaCode),
        String(s.generatedAtIso || new Date().toISOString()),
        String(s.studentName || ''),
        String(s.scenarioTitle || ''),
        Number(s.overallScore || 0),
        s.passed ? 1 : 0,
        JSON.stringify(s),
      );
      if (res.changes > 0) sessionsImported += 1;
    }

    const recognition = Array.isArray(legacyData.recognition)
      ? [...legacyData.recognition].reverse()
      : [];
    const insertRec = db.prepare(`
      INSERT OR IGNORE INTO recognition_records (
        record_id, created_at, unit_number, student_name, payload_json
      ) VALUES (?, ?, ?, ?, ?)
    `);
    for (const r of recognition) {
      if (!r || !r.id) continue;
      const res = insertRec.run(
        String(r.id),
        String(r.createdAtIso || new Date().toISOString()),
        Number(r.unitNumber || 0),
        String(r.studentName || ''),
        JSON.stringify(r),
      );
      if (res.changes > 0) recognitionImported += 1;
    }

    const posts = Array.isArray(legacyData.forumPosts) ? [...legacyData.forumPosts].reverse() : [];
    const insertPost = db.prepare(`
      INSERT OR IGNORE INTO forum_posts (post_id, unit_number, created_at, payload_json)
      VALUES (?, ?, ?, ?)
    `);
    for (const p of posts) {
      if (!p || !p.id) continue;
      const res = insertPost.run(
        String(p.id),
        Number(p.unitNumber || 1),
        String(p.createdAtIso || new Date().toISOString()),
        JSON.stringify(p),
      );
      if (res.changes > 0) postsImported += 1;
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    sessions: sessionsImported,
    recognition: recognitionImported,
    forumPosts: postsImported,
  };
}

export function importLegacySnapshot(legacyData, overridePath) {
  const db = getDb(overridePath);
  return importLegacyDataIntoDb(db, legacyData);
}

export function closeAppDb(overridePath) {
  const dbPath = resolveDbPath(overridePath);
  const db = dbCache.get(dbPath);
  if (db) {
    db.close();
    dbCache.delete(dbPath);
  }
}

export function listSessions(limit = 500, overridePath) {
  const db = getDb(overridePath);
  const rows = db
    .prepare('SELECT payload_json FROM simulation_sessions ORDER BY row_id DESC LIMIT ?')
    .all(limit);
  return rows
    .map((r) => {
      try {
        return JSON.parse(r.payload_json);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

export function saveSession(report, overridePath) {
  const db = getDb(overridePath);
  const res = db
    .prepare(`
      INSERT OR IGNORE INTO simulation_sessions (
        acta_code, generated_at, student_name, scenario_title, overall_score, passed, payload_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      String(report.actaCode),
      String(report.generatedAtIso || new Date().toISOString()),
      String(report.studentName || ''),
      String(report.scenarioTitle || ''),
      Number(report.overallScore || 0),
      report.passed ? 1 : 0,
      JSON.stringify(report),
    );
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM simulation_sessions').get();
  return {
    saved: true,
    inserted: res.changes > 0,
    total: Number(countRow?.cnt || 0),
  };
}

export function listRecognitionRecords(limit = 500, overridePath) {
  const db = getDb(overridePath);
  const rows = db
    .prepare('SELECT payload_json FROM recognition_records ORDER BY row_id DESC LIMIT ?')
    .all(limit);
  return rows
    .map((r) => {
      try {
        return JSON.parse(r.payload_json);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

export function saveRecognitionRecord(record, overridePath) {
  const db = getDb(overridePath);
  db.prepare(`
    INSERT OR REPLACE INTO recognition_records (
      record_id, created_at, unit_number, student_name, payload_json
    ) VALUES (?, ?, ?, ?, ?)
  `).run(
    String(record.id),
    String(record.createdAtIso || new Date().toISOString()),
    Number(record.unitNumber || 0),
    String(record.studentName || ''),
    JSON.stringify(record),
  );
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM recognition_records').get();
  return {
    saved: true,
    total: Number(countRow?.cnt || 0),
    record,
  };
}

export function listForumPosts(limit = 200, overridePath) {
  const db = getDb(overridePath);
  const rows = db
    .prepare('SELECT payload_json FROM forum_posts ORDER BY row_id DESC LIMIT ?')
    .all(limit);
  return rows
    .map((r) => {
      try {
        return JSON.parse(r.payload_json);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

export function createForumPost(post, overridePath) {
  const db = getDb(overridePath);
  db.prepare(`
    INSERT INTO forum_posts (post_id, unit_number, created_at, payload_json)
    VALUES (?, ?, ?, ?)
  `).run(
    String(post.id),
    Number(post.unitNumber || 1),
    String(post.createdAtIso || new Date().toISOString()),
    JSON.stringify(post),
  );
  return { post };
}

export function addForumReply(postId, reply, overridePath) {
  const db = getDb(overridePath);
  db.exec('BEGIN IMMEDIATE');
  try {
    const row = db
      .prepare('SELECT payload_json FROM forum_posts WHERE post_id = ?')
      .get(String(postId));
    if (!row) {
      db.exec('ROLLBACK');
      return null;
    }
    const post = JSON.parse(row.payload_json);
    if (!Array.isArray(post.replies)) post.replies = [];
    post.replies.push(reply);
    db.prepare('UPDATE forum_posts SET payload_json = ? WHERE post_id = ?').run(
      JSON.stringify(post),
      String(postId),
    );
    db.exec('COMMIT');
    return { reply, post };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
