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
