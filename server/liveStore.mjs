import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const SQLITE_PATH = path.join(DATA_DIR, 'upms_live.sqlite');

let dbInstance = null;

function getDb() {
  if (dbInstance) return dbInstance;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const db = new DatabaseSync(SQLITE_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS live_attempts (
      attempt_id TEXT PRIMARY KEY,
      student_name TEXT NOT NULL,
      student_sex TEXT NOT NULL DEFAULT 'M',
      unit_number INTEGER NOT NULL,
      unit_title TEXT NOT NULL,
      patient_name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      current_step TEXT NOT NULL DEFAULT '1. Diálogo',
      started_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      critical_done INTEGER NOT NULL DEFAULT 0,
      critical_total INTEGER NOT NULL DEFAULT 5,
      distractors_count INTEGER NOT NULL DEFAULT 0,
      exam_done INTEGER NOT NULL DEFAULT 0,
      exam_total INTEGER NOT NULL DEFAULT 5,
      glasgow_total INTEGER,
      glasgow_expected INTEGER,
      glasgow_exact INTEGER,
      studies_count INTEGER NOT NULL DEFAULT 0,
      dx_label TEXT,
      dx_correct INTEGER,
      teacher_note TEXT,
      teacher_grade INTEGER
    );

    CREATE TABLE IF NOT EXISTS live_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attempt_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      label TEXT NOT NULL,
      detail TEXT,
      severity TEXT NOT NULL DEFAULT 'info',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_live_events_attempt ON live_events(attempt_id, id DESC);
  `);
  dbInstance = db;
  return db;
}

export function recordLiveEvent(payload) {
  const db = getDb();
  const now = new Date().toISOString();
  const attemptId = String(payload.attemptId || '').trim();
  if (!attemptId) {
    throw new Error('Missing attemptId');
  }

  const existing = db
    .prepare('SELECT * FROM live_attempts WHERE attempt_id = ?')
    .get(attemptId);

  const studentName = String(payload.studentName || existing?.student_name || 'Estudiante UPMS').slice(0, 80);
  const studentSex = payload.studentSex === 'F' ? 'F' : (existing?.student_sex || 'M');
  const unitNumber = Number(payload.unitNumber ?? existing?.unit_number ?? 1);
  const unitTitle = String(payload.unitTitle || existing?.unit_title || `Unidad ${unitNumber}`).slice(0, 120);
  const patientName = String(payload.patientName || existing?.patient_name || 'Paciente').slice(0, 80);
  const status = payload.eventType === 'encounter_completed' ? 'completed' : (existing?.status || 'active');
  const currentStep = String(payload.currentStep || existing?.current_step || '1. Diálogo').slice(0, 40);

  const criticalDone = Number(payload.criticalDone ?? existing?.critical_done ?? 0);
  const criticalTotal = Number(payload.criticalTotal ?? existing?.critical_total ?? 5);
  const distractorsCount = Number(payload.distractorsCount ?? existing?.distractors_count ?? 0);
  const examDone = Number(payload.examDone ?? existing?.exam_done ?? 0);
  const examTotal = Number(payload.examTotal ?? existing?.exam_total ?? 5);
  const studiesCount = Number(payload.studiesCount ?? existing?.studies_count ?? 0);

  const glasgowTotal = payload.glasgowTotal !== undefined ? Number(payload.glasgowTotal) : (existing?.glasgow_total ?? null);
  const glasgowExpected = payload.glasgowExpected !== undefined ? Number(payload.glasgowExpected) : (existing?.glasgow_expected ?? null);
  const glasgowExact =
    payload.glasgowExact !== undefined
      ? (payload.glasgowExact ? 1 : 0)
      : (existing?.glasgow_exact ?? null);

  const dxLabel = payload.dxLabel !== undefined ? String(payload.dxLabel).slice(0, 180) : (existing?.dx_label ?? null);
  const dxCorrect =
    payload.dxCorrect !== undefined
      ? (payload.dxCorrect ? 1 : 0)
      : (existing?.dx_correct ?? null);

  if (!existing) {
    db.prepare(`
      INSERT INTO live_attempts (
        attempt_id, student_name, student_sex, unit_number, unit_title, patient_name,
        status, current_step, started_at, updated_at,
        critical_done, critical_total, distractors_count,
        exam_done, exam_total, glasgow_total, glasgow_expected, glasgow_exact,
        studies_count, dx_label, dx_correct
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      attemptId, studentName, studentSex, unitNumber, unitTitle, patientName,
      status, currentStep, now, now,
      criticalDone, criticalTotal, distractorsCount,
      examDone, examTotal, glasgowTotal, glasgowExpected, glasgowExact,
      studiesCount, dxLabel, dxCorrect,
    );
  } else {
    db.prepare(`
      UPDATE live_attempts SET
        student_name = ?, student_sex = ?, status = ?, current_step = ?, updated_at = ?,
        critical_done = ?, critical_total = ?, distractors_count = ?,
        exam_done = ?, exam_total = ?, glasgow_total = ?, glasgow_expected = ?, glasgow_exact = ?,
        studies_count = ?, dx_label = ?, dx_correct = ?
      WHERE attempt_id = ?
    `).run(
      studentName, studentSex, status, currentStep, now,
      criticalDone, criticalTotal, distractorsCount,
      examDone, examTotal, glasgowTotal, glasgowExpected, glasgowExact,
      studiesCount, dxLabel, dxCorrect,
      attemptId,
    );
  }

  const eventType = String(payload.eventType || 'interaction').slice(0, 48);
  const label = String(payload.label || eventType).slice(0, 180);
  const detail = payload.detail ? String(payload.detail).slice(0, 320) : null;
  const severity = ['info', 'ok', 'warn', 'danger'].includes(payload.severity) ? payload.severity : 'info';

  db.prepare(`
    INSERT INTO live_events (attempt_id, event_type, label, detail, severity, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(attemptId, eventType, label, detail, severity, now);

  return getLiveSnapshot();
}

export function addTeacherFeedback({ attemptId, note, grade }) {
  const db = getDb();
  const id = String(attemptId || '').trim();
  if (!id) throw new Error('Missing attemptId');

  const existing = db.prepare('SELECT * FROM live_attempts WHERE attempt_id = ?').get(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const cleanNote = note !== undefined ? String(note).slice(0, 500) : (existing.teacher_note ?? null);
  const cleanGrade =
    grade !== undefined && grade !== null && grade !== ''
      ? Math.max(1, Math.min(5, Number(grade)))
      : (existing.teacher_grade ?? null);

  db.prepare(`
    UPDATE live_attempts SET teacher_note = ?, teacher_grade = ?, updated_at = ?
    WHERE attempt_id = ?
  `).run(cleanNote, cleanGrade, now, id);

  db.prepare(`
    INSERT INTO live_events (attempt_id, event_type, label, detail, severity, created_at)
    VALUES (?, 'teacher_feedback', 'Devolución docente registrada', ?, 'ok', ?)
  `).run(id, cleanNote || (cleanGrade ? `Nota de proceso: ${cleanGrade}/5` : 'Validado por docente'), now);

  return getLiveSnapshot();
}

export function getLiveSnapshot() {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM live_attempts ORDER BY updated_at DESC LIMIT 60')
    .all();

  const eventsStmt = db.prepare(
    'SELECT id, event_type, label, detail, severity, created_at FROM live_events WHERE attempt_id = ? ORDER BY id DESC LIMIT 25',
  );

  const alertCounts = new Map();
  let activeCount = 0;
  let dangerCount = 0;
  let completedCount = 0;

  const attempts = rows.map((r) => {
    const events = eventsStmt.all(r.attempt_id).map((e) => ({
      id: e.id,
      eventType: e.event_type,
      label: e.label,
      detail: e.detail,
      severity: e.severity,
      createdAt: e.created_at,
    }));

    const hasDanger = r.dx_correct === 0 || r.distractors_count >= 2 || events.some((e) => e.severity === 'danger');
    const hasWarn = !hasDanger && (r.distractors_count === 1 || r.glasgow_exact === 0);
    const trafficLight = hasDanger ? 'red' : hasWarn ? 'amber' : 'green';

    if (r.status === 'active') activeCount += 1;
    if (r.status === 'completed') completedCount += 1;
    if (trafficLight === 'red') dangerCount += 1;

    for (const ev of events) {
      if (ev.severity === 'danger' || ev.severity === 'warn') {
        const key = `U${r.unit_number} · ${ev.label}`;
        alertCounts.set(key, (alertCounts.get(key) || 0) + 1);
      }
    }

    return {
      attemptId: r.attempt_id,
      studentName: r.student_name,
      studentSex: r.student_sex,
      unitNumber: r.unit_number,
      unitTitle: r.unit_title,
      patientName: r.patient_name,
      status: r.status,
      currentStep: r.current_step,
      startedAt: r.started_at,
      updatedAt: r.updated_at,
      criticalDone: r.critical_done,
      criticalTotal: r.critical_total,
      distractorsCount: r.distractors_count,
      examDone: r.exam_done,
      examTotal: r.exam_total,
      glasgowTotal: r.glasgow_total,
      glasgowExpected: r.glasgow_expected,
      glasgowExact: r.glasgow_exact === null ? null : Boolean(r.glasgow_exact),
      studiesCount: r.studies_count,
      dxLabel: r.dx_label,
      dxCorrect: r.dx_correct === null ? null : Boolean(r.dx_correct),
      teacherNote: r.teacher_note,
      teacherGrade: r.teacher_grade,
      trafficLight,
      events,
    };
  });

  // Sort red alerts first among active attempts
  attempts.sort((a, b) => {
    const rank = (x) => (x.status === 'active' && x.trafficLight === 'red' ? 0 : x.status === 'active' ? 1 : 2);
    const diff = rank(a) - rank(b);
    if (diff !== 0) return diff;
    return b.updatedAt.localeCompare(a.updatedAt);
  });

  const classroomAlerts = Array.from(alertCounts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    generatedAt: new Date().toISOString(),
    summary: {
      totalAttempts: attempts.length,
      activeCount,
      dangerCount,
      completedCount,
    },
    classroomAlerts,
    attempts,
  };
}
