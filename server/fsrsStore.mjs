import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DEFAULT_DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DEFAULT_SQLITE_PATH = path.join(DEFAULT_DATA_DIR, 'upms_live.sqlite');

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

    CREATE TABLE IF NOT EXISTS student_fsrs_decks (
      cedula TEXT PRIMARY KEY,
      student_name TEXT NOT NULL DEFAULT '',
      deck_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  dbCache.set(dbPath, db);
  return db;
}

export function closeFsrsDb(overridePath) {
  const dbPath = resolveDbPath(overridePath);
  const db = dbCache.get(dbPath);
  if (db) {
    db.close();
    dbCache.delete(dbPath);
  }
}

export function normalizeCedula(raw) {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 32);
}

export function sanitizeFsrsDeck(rawDeck) {
  if (!rawDeck || typeof rawDeck !== 'object' || Array.isArray(rawDeck)) {
    return {};
  }
  const clean = {};
  const entries = Object.entries(rawDeck).slice(0, 200);
  for (const [key, value] of entries) {
    if (!value || typeof value !== 'object') continue;
    const cardId = String(value.cardId || key).trim().slice(0, 80);
    if (!cardId) continue;
    const stabilityDays = Number(value.stabilityDays);
    const difficulty = Number(value.difficulty);
    const reps = Number(value.reps);
    const lapses = Number(value.lapses);
    const dueAtIso =
      typeof value.dueAtIso === 'string' && value.dueAtIso.length >= 10
        ? value.dueAtIso.slice(0, 40)
        : new Date().toISOString();
    const source = value.source === 'simulation_error' ? 'simulation_error' : 'curriculum';
    clean[cardId] = {
      cardId,
      stabilityDays: Number.isFinite(stabilityDays) ? Math.max(0, stabilityDays) : 0,
      difficulty: Number.isFinite(difficulty) ? Math.min(10, Math.max(1, difficulty)) : 5,
      reps: Number.isFinite(reps) ? Math.max(0, Math.floor(reps)) : 0,
      lapses: Number.isFinite(lapses) ? Math.max(0, Math.floor(lapses)) : 0,
      dueAtIso,
      source,
    };
  }
  return clean;
}

export function mergeFsrsDecks(local, remote) {
  const merged = { ...remote };
  for (const [cardId, localCard] of Object.entries(local)) {
    const remoteCard = merged[cardId];
    if (!remoteCard) {
      merged[cardId] = localCard;
      continue;
    }
    const localActivity = (localCard.reps || 0) + (localCard.lapses || 0);
    const remoteActivity = (remoteCard.reps || 0) + (remoteCard.lapses || 0);
    if (localActivity > remoteActivity) {
      merged[cardId] = localCard;
    } else if (localActivity === remoteActivity) {
      if (localCard.source === 'simulation_error' && remoteCard.source !== 'simulation_error') {
        merged[cardId] = localCard;
      } else if (
        remoteCard.source !== 'simulation_error' &&
        localCard.dueAtIso > remoteCard.dueAtIso
      ) {
        merged[cardId] = localCard;
      }
    }
  }
  return merged;
}

export function getStudentFsrsDeck(rawCedula, overridePath) {
  const cedula = normalizeCedula(rawCedula);
  if (!cedula) {
    return { cedula: '', studentName: '', deck: {}, updatedAt: null };
  }
  const db = getDb(overridePath);
  const row = db
    .prepare('SELECT cedula, student_name, deck_json, updated_at FROM student_fsrs_decks WHERE cedula = ?')
    .get(cedula);
  if (!row) {
    return { cedula, studentName: '', deck: {}, updatedAt: null };
  }
  let parsed = {};
  try {
    parsed = sanitizeFsrsDeck(JSON.parse(row.deck_json));
  } catch {
    parsed = {};
  }
  return {
    cedula: row.cedula,
    studentName: row.student_name || '',
    deck: parsed,
    updatedAt: row.updated_at || null,
  };
}

export function saveStudentFsrsDeck({ cedula: rawCedula, studentName = '', deck, mode = 'merge' }, overridePath) {
  const cedula = normalizeCedula(rawCedula);
  if (!cedula) {
    throw new Error('Missing or invalid cedula');
  }
  const db = getDb(overridePath);
  const sanitizedIncoming = sanitizeFsrsDeck(deck);
  const existing = getStudentFsrsDeck(cedula, overridePath);
  const finalDeck =
    mode === 'replace'
      ? sanitizedIncoming
      : mergeFsrsDecks(sanitizedIncoming, existing.deck);
  const cleanName = String(studentName || existing.studentName || '').trim().slice(0, 100);
  const updatedAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO student_fsrs_decks (cedula, student_name, deck_json, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(cedula) DO UPDATE SET
      student_name = excluded.student_name,
      deck_json = excluded.deck_json,
      updated_at = excluded.updated_at
  `).run(cedula, cleanName, JSON.stringify(finalDeck), updatedAt);

  return {
    cedula,
    studentName: cleanName,
    deck: finalDeck,
    updatedAt,
  };
}
