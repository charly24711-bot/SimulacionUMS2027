import type { DebriefingReport } from '../domain/debriefing/debriefingEngine';
import type { FsrsDeckState } from '../domain/study/fsrsEngine';

const FSRS_KEY = 'upms_sim_fsrs_deck_v1';
const REPORTS_KEY = 'upms_sim_debriefing_reports_v1';
const STUDENT_KEY = 'upms_sim_student_name_v1';
const STUDENT_PROFILE_KEY = 'upms_sim_student_profile_v1';

export type StudentSex = 'M' | 'F';

export interface StudentProfile {
  name: string;
  cedula: string;
  sex: StudentSex;
  registered: boolean;
}

const DEFAULT_STUDENT_NAME = 'Estudiante de Medicina — UPMS CDE';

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
    return localStorage.getItem(STUDENT_KEY) || DEFAULT_STUDENT_NAME;
  } catch {
    return DEFAULT_STUDENT_NAME;
  }
}

export function saveStudentName(name: string): void {
  try {
    localStorage.setItem(STUDENT_KEY, name.trim() || DEFAULT_STUDENT_NAME);
  } catch {
    // Ignore
  }
}

export function loadStudentProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STUDENT_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudentProfile>;
      return {
        name: (parsed.name || loadStudentName()).trim() || DEFAULT_STUDENT_NAME,
        cedula: (parsed.cedula || '').trim(),
        sex: parsed.sex === 'F' ? 'F' : 'M',
        registered: Boolean(parsed.registered),
      };
    }
  } catch {
    // Fall back to defaults below
  }
  return {
    name: loadStudentName(),
    cedula: '',
    sex: 'M',
    registered: false,
  };
}

export function saveStudentProfile(profile: StudentProfile): StudentProfile {
  const normalized: StudentProfile = {
    name: profile.name.trim() || DEFAULT_STUDENT_NAME,
    cedula: profile.cedula.trim(),
    sex: profile.sex === 'F' ? 'F' : 'M',
    registered: profile.registered,
  };
  saveStudentName(normalized.name);
  try {
    localStorage.setItem(STUDENT_PROFILE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
  return normalized;
}
