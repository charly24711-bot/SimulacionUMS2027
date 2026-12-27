import type { DebriefingReport } from '../domain/debriefing/debriefingEngine';
import { normalizeCedula, type FsrsDeckState } from '../domain/study/fsrsEngine';
import { DEMO_LIVE, DEMO_RECOGNITION } from '../data/demo/demoData';

function teacherHeaders(token?: string, extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra ?? {}) };
  if (token) headers['X-Teacher-Token'] = token;
  return headers;
}

export async function authenticateTeacherPin(
  pin: string,
): Promise<{ ok: boolean; token?: string; error?: string }> {
  try {
    const resp = await fetch('/api/teacher/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    const data = (await resp.json()) as { ok?: boolean; token?: string; error?: string };
    if (!resp.ok || !data.ok || !data.token) {
      return { ok: false, error: data.error || 'PIN docente incorrecto.' };
    }
    return { ok: true, token: data.token };
  } catch {
    return { ok: false, error: 'No se pudo conectar con el servidor de sala.' };
  }
}

export async function checkTeacherSession(token: string): Promise<boolean> {
  if (!token) return false;
  try {
    const resp = await fetch('/api/teacher/session', {
      headers: teacherHeaders(token),
    });
    return resp.ok;
  } catch {
    return false;
  }
}

export async function logoutTeacherSession(token: string): Promise<void> {
  if (!token) return;
  try {
    await fetch('/api/teacher/logout', {
      method: 'POST',
      headers: teacherHeaders(token),
    });
  } catch {
    // Ignore logout network errors
  }
}

export async function fetchStudentFsrsDeck(
  cedula: string,
): Promise<{ deck: FsrsDeckState; updatedAt: string | null } | null> {
  const clean = normalizeCedula(cedula);
  if (!clean) return null;
  try {
    const resp = await fetch(`/api/fsrs?cedula=${encodeURIComponent(clean)}`);
    if (!resp.ok) return null;
    const data = (await resp.json()) as { deck?: FsrsDeckState; updatedAt?: string | null };
    return {
      deck: data.deck && typeof data.deck === 'object' ? data.deck : {},
      updatedAt: data.updatedAt ?? null,
    };
  } catch {
    return null;
  }
}

export async function syncStudentFsrsDeck(input: {
  cedula: string;
  studentName: string;
  deck: FsrsDeckState;
  mode?: 'merge' | 'replace';
}): Promise<FsrsDeckState | null> {
  const clean = normalizeCedula(input.cedula);
  if (!clean) return null;
  try {
    const resp = await fetch('/api/fsrs', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cedula: clean,
        studentName: input.studentName,
        deck: input.deck,
        mode: input.mode ?? 'merge',
      }),
      keepalive: true,
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as { deck?: FsrsDeckState };
    return data.deck && typeof data.deck === 'object' ? data.deck : null;
  } catch {
    return null;
  }
}

/** Modo demostración: sin servidor se muestran datos de ejemplo (marcados). */
export const isDemoMode = import.meta.env.VITE_DEMO_DATA === 'true';

export interface ForumReply {
  id: string;
  authorName: string;
  role: 'estudiante' | 'docente';
  text: string;
  createdAtIso: string;
}

export interface ForumPost {
  id: string;
  unitNumber: number;
  authorName: string;
  role: 'estudiante' | 'docente';
  title: string;
  body: string;
  createdAtIso: string;
  replies: ForumReply[];
}

export async function syncSessionToBackend(report: DebriefingReport): Promise<boolean> {
  try {
    const resp = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    });
    return resp.ok;
  } catch {
    return false;
  }
}

export interface RecognitionRecord {
  id: string;
  createdAtIso: string;
  studentName: string;
  unitNumber: number;
  unitTitle: string;
  patientName: string;
  criticalAsked: number;
  criticalTotal: number;
  coveragePercent: number;
  distractors: number;
  missedLabels: string[];
  score: number;
  level: string;
  /** M2 — marcado de hallazgos. */
  findingKeyTotal?: number;
  findingKeyMarked?: number;
  findingScore?: number;
  findingFalsePositives?: string[];
  /** M3 — conducta final. */
  conductaScore?: number;
  conductaCorrect?: number;
  conductaTotal?: number;
  conductaErrors?: string[];
  /** Evaluación pupilar (decisión clínica). */
  pupilsSymmetry?: string;
  pupilsReflex?: string;
  pupilsCorrect?: boolean;
}

export type RecognitionRecordInput = Omit<RecognitionRecord, 'id' | 'createdAtIso'>;

/** Persiste el informe de reconocimiento (anamnesis) de un encuentro MED303. */
export async function syncRecognitionRecord(input: RecognitionRecordInput): Promise<boolean> {
  try {
    const resp = await fetch('/api/recognition', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      keepalive: true,
    });
    return resp.ok;
  } catch {
    return false;
  }
}

export async function fetchRecognitionRecords(
  teacherToken?: string,
): Promise<RecognitionRecord[] | null> {
  try {
    const resp = await fetch('/api/recognition', {
      headers: teacherHeaders(teacherToken),
    });
    if (!resp.ok) return isDemoMode ? DEMO_RECOGNITION : null;
    const data = (await resp.json()) as { records?: RecognitionRecord[] };
    return Array.isArray(data.records) ? data.records : null;
  } catch {
    return isDemoMode ? DEMO_RECOGNITION : null;
  }
}

export async function fetchBackendSessions(): Promise<DebriefingReport[] | null> {  try {
    const resp = await fetch('/api/sessions');
    if (!resp.ok) return null;
    const data = (await resp.json()) as { sessions?: DebriefingReport[] };
    return Array.isArray(data.sessions) ? data.sessions : null;
  } catch {
    return null;
  }
}

export async function fetchForumPosts(): Promise<{ posts: ForumPost[]; online: boolean }> {
  try {
    const resp = await fetch('/api/forum');
    if (!resp.ok) throw new Error('HTTP error');
    const data = (await resp.json()) as { posts?: ForumPost[] };
    return { posts: data.posts ?? [], online: true };
  } catch {
    return { posts: [], online: false };
  }
}

export async function createForumPost(input: {
  unitNumber: number;
  authorName: string;
  role: 'estudiante' | 'docente';
  title: string;
  body: string;
}): Promise<ForumPost | null> {
  try {
    const resp = await fetch('/api/forum', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as { post?: ForumPost };
    return data.post ?? null;
  } catch {
    return null;
  }
}

export async function replyForumPost(input: {
  postId: string;
  authorName: string;
  role: 'estudiante' | 'docente';
  text: string;
}): Promise<ForumReply | null> {
  try {
    const resp = await fetch('/api/forum/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as { reply?: ForumReply };
    return data.reply ?? null;
  } catch {
    return null;
  }
}

export interface LiveEventItem {
  id: number;
  eventType: string;
  label: string;
  detail: string | null;
  severity: 'info' | 'ok' | 'warn' | 'danger';
  createdAt: string;
}

export interface LiveAttempt {
  attemptId: string;
  studentName: string;
  studentSex: 'M' | 'F';
  unitNumber: number;
  unitTitle: string;
  patientName: string;
  status: 'active' | 'completed';
  currentStep: string;
  startedAt: string;
  updatedAt: string;
  criticalDone: number;
  criticalTotal: number;
  distractorsCount: number;
  examDone: number;
  examTotal: number;
  glasgowTotal: number | null;
  glasgowExpected: number | null;
  glasgowExact: boolean | null;
  studiesCount: number;
  dxLabel: string | null;
  dxCorrect: boolean | null;
  teacherNote: string | null;
  teacherGrade: number | null;
  trafficLight: 'green' | 'amber' | 'red';
  events: LiveEventItem[];
}

export interface LiveSnapshot {
  generatedAt: string;
  summary: {
    totalAttempts: number;
    activeCount: number;
    dangerCount: number;
    completedCount: number;
  };
  classroomAlerts: { label: string; count: number }[];
  attempts: LiveAttempt[];
}

export interface LiveTelemetryPayload {
  attemptId: string;
  studentName: string;
  studentSex: 'M' | 'F';
  unitNumber: number;
  unitTitle: string;
  patientName: string;
  eventType: string;
  currentStep?: string;
  label: string;
  detail?: string;
  severity?: 'info' | 'ok' | 'warn' | 'danger';
  criticalDone?: number;
  criticalTotal?: number;
  distractorsCount?: number;
  examDone?: number;
  examTotal?: number;
  glasgowTotal?: number;
  glasgowExpected?: number;
  glasgowExact?: boolean;
  studiesCount?: number;
  dxLabel?: string;
  dxCorrect?: boolean;
}

export function sendLiveTelemetryEvent(payload: LiveTelemetryPayload): void {
  void fetch('/api/live/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {});
}

export async function fetchLiveSnapshot(
  teacherToken?: string,
): Promise<LiveSnapshot | null> {
  try {
    const resp = await fetch('/api/live/snapshot', {
      headers: teacherHeaders(teacherToken),
    });
    if (!resp.ok) return isDemoMode ? DEMO_LIVE : null;
    return (await resp.json()) as LiveSnapshot;
  } catch {
    return isDemoMode ? DEMO_LIVE : null;
  }
}

export function subscribeLiveStream(
  onSnapshot: (snap: LiveSnapshot) => void,
  onStatus?: (connected: boolean) => void,
  teacherToken?: string,
): () => void {
  if (typeof EventSource === 'undefined') {
    onStatus?.(false);
    return () => {};
  }
  const url = teacherToken
    ? `/api/live/stream?token=${encodeURIComponent(teacherToken)}`
    : '/api/live/stream';
  const es = new EventSource(url);
  es.onopen = () => onStatus?.(true);
  es.onmessage = (evt) => {
    try {
      const data = JSON.parse(evt.data) as LiveSnapshot;
      onSnapshot(data);
      onStatus?.(true);
    } catch {
      // Ignore malformed SSE payload
    }
  };
  es.onerror = () => onStatus?.(false);
  return () => {
    es.close();
  };
}

export async function sendTeacherFeedback(
  input: {
    attemptId: string;
    note?: string;
    grade?: number | null;
  },
  teacherToken?: string,
): Promise<LiveSnapshot | null> {
  try {
    const resp = await fetch('/api/live/feedback', {
      method: 'POST',
      headers: teacherHeaders(teacherToken, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(input),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as { snapshot?: LiveSnapshot };
    return data.snapshot ?? null;
  } catch {
    return null;
  }
}
