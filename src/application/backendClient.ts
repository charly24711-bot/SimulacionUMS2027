import type { DebriefingReport } from '../domain/debriefing/debriefingEngine';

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

export async function fetchBackendSessions(): Promise<DebriefingReport[] | null> {
  try {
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

export async function fetchLiveSnapshot(): Promise<LiveSnapshot | null> {
  try {
    const resp = await fetch('/api/live/snapshot');
    if (!resp.ok) return null;
    return (await resp.json()) as LiveSnapshot;
  } catch {
    return null;
  }
}

export function subscribeLiveStream(
  onSnapshot: (snap: LiveSnapshot) => void,
  onStatus?: (connected: boolean) => void,
): () => void {
  if (typeof EventSource === 'undefined') {
    onStatus?.(false);
    return () => {};
  }
  const es = new EventSource('/api/live/stream');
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

export async function sendTeacherFeedback(input: {
  attemptId: string;
  note?: string;
  grade?: number | null;
}): Promise<LiveSnapshot | null> {
  try {
    const resp = await fetch('/api/live/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as { snapshot?: LiveSnapshot };
    return data.snapshot ?? null;
  } catch {
    return null;
  }
}
