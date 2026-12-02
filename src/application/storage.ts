import type { DebriefingReport } from '../domain/debriefing/debriefingEngine';
import type { FsrsDeckState } from '../domain/study/fsrsEngine';

const FSRS_KEY = 'upms_sim_fsrs_deck_v1';
const REPORTS_KEY = 'upms_sim_debriefing_reports_v1';
const STUDENT_KEY = 'upms_sim_student_name_v1';

export function loadFsrsDeck(): FsrsDeckState {
  try {
    const raw = localStorage.getItem(FSRS_KEY);
    return raw ? (JSON.parse(raw) as FsrsDeckState) : {};
  } catch {
    return {};
  }
}

export function saveFsrsDeck(deck: FsrsDeckState): void {
  try {
    localStorage.setItem(FSRS_KEY, JSON.stringify(deck));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function loadDebriefingHistory(): DebriefingReport[] {
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    return raw ? (JSON.parse(raw) as DebriefingReport[]) : [];
  } catch {
    return [];
  }
}

export function saveDebriefingReport(report: DebriefingReport): DebriefingReport[] {
  const existing = loadDebriefingHistory();
  const updated = [report, ...existing].slice(0, 25);
  try {
    localStorage.setItem(REPORTS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function loadStudentName(): string {
  try {
    return localStorage.getItem(STUDENT_KEY) || 'Estudiante de Medicina — UPMS CDE';
  } catch {
    return 'Estudiante de Medicina — UPMS CDE';
  }
}

export function saveStudentName(name: string): void {
  try {
    localStorage.setItem(STUDENT_KEY, name.trim() || 'Estudiante de Medicina — UPMS CDE');
  } catch {
    // Ignore
  }
}
