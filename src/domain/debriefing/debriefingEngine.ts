import type {
  ClinicalIntervention,
  ClinicalScenario,
  SimulationSession,
  TimelineEvent,
} from '../simulation/scenarioRunner';

export interface UpmsGrade {
  numeric: 1 | 2 | 3 | 4 | 5;
  label: 'UNO' | 'DOS' | 'TRES' | 'CUATRO' | 'CINCO';
}

export interface PearlsDebriefing {
  reaction: string;
  description: string;
  analysis: string[];
  summary: string;
}

export interface DebriefingReport {
  actaCode: string;
  generatedAtIso: string;
  studentName: string;
  institution: string;
  campus: string;
  scenarioTitle: string;
  courseCode: string;
  unitRef: string;
  guidelineRef: string;
  durationSec: number;
  status: SimulationSession['status'];
  overallScore: number;
  passed: boolean;
  upmsGrade: UpmsGrade;
  criticalActionsAchieved: ClinicalIntervention[];
  criticalActionsMissed: ClinicalIntervention[];
  harmfulOrPrematureActions: TimelineEvent[];
  recommendedFlashcardIds: string[];
  pearls: PearlsDebriefing;
  timeline: TimelineEvent[];
}

/**
 * Official UPMS academic grading scale (verified from UPMS Planilla de Control de Proceso Académico):
 * 0-59: 1 (UNO) | 60-69: 2 (DOS) | 70-79: 3 (TRES) | 80-90: 4 (CUATRO) | 91-100: 5 (CINCO)
 */
export function toUpmsGrade(scorePercent: number): UpmsGrade {
  const s = Math.round(Math.max(0, Math.min(100, scorePercent)));
  if (s <= 59) return { numeric: 1, label: 'UNO' };
  if (s <= 69) return { numeric: 2, label: 'DOS' };
  if (s <= 79) return { numeric: 3, label: 'TRES' };
  if (s <= 90) return { numeric: 4, label: 'CUATRO' };
  return { numeric: 5, label: 'CINCO' };
}

export function formatElapsed(sec: number): string {
  const total = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function generateDebriefingReport(
  session: SimulationSession,
  scenario: ClinicalScenario,
  studentName = 'Estudiante de Medicina UPMS',
): DebriefingReport {
  const criticalActions = scenario.interventions.filter((i) => i.isCritical);
  const criticalActionsAchieved = criticalActions.filter((i) =>
    session.achievedCriticalIds.includes(i.id),
  );
  const criticalActionsMissed = criticalActions.filter(
    (i) => !session.achievedCriticalIds.includes(i.id),
  );

  const harmfulOrPrematureActions = session.timeline.filter(
    (evt) => evt.verdict === 'harmful' || evt.verdict === 'premature',
  );

  const baseCriticalRatio =
    criticalActions.length > 0
      ? (criticalActionsAchieved.length / criticalActions.length) * 100
      : 100;

  const penalty = harmfulOrPrematureActions.reduce(
    (acc, evt) => acc + (evt.verdict === 'harmful' ? 18 : 8),
    0,
  );

  const overallScore = Math.max(0, Math.min(100, Math.round(baseCriticalRatio - penalty)));
  const upmsGrade = toUpmsGrade(overallScore);
  const passed = overallScore >= 60;

  const recommendedFlashcardIds = Array.from(
    new Set([
      ...session.errorFlashcardIds,
      ...criticalActionsMissed
        .map((a) => a.flashcardId)
        .filter((id): id is string => Boolean(id)),
    ]),
  );

  const analysis: string[] = [];
  if (criticalActionsAchieved.length > 0) {
    analysis.push(
      `Fortalezas observadas: completó ${criticalActionsAchieved.length} de ${criticalActions.length} acciones críticas (${criticalActionsAchieved.map((a) => a.label).join('; ')}).`,
    );
  }
  if (criticalActionsMissed.length > 0) {
    analysis.push(
      `Brechas críticas a reforzar: se omitieron ${criticalActionsMissed.map((a) => `"${a.label}" (${a.guidelineCitation})`).join(', ')}.`,
    );
  }
  if (harmfulOrPrematureActions.length > 0) {
    analysis.push(
      `Seguridad del paciente y secuencia: se registraron ${harmfulOrPrematureActions.length} eventos prematuros o contraindicados que impactaron la estabilidad fisiológica.`,
    );
  }
  if (analysis.length === 0) {
    analysis.push('Desempeño alineado al protocolo clínico sin desvíos de seguridad.');
  }

  const now = new Date();
  const shortCode = `UPMS-SIM-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

  return {
    actaCode: shortCode,
    generatedAtIso: now.toISOString(),
    studentName,
    institution: 'Universidad Privada María Serrana',
    campus: 'Filial Ciudad del Este · Facultad de Ciencias de la Salud · Carrera de Medicina',
    scenarioTitle: scenario.title,
    courseCode: scenario.courseCode,
    unitRef: scenario.unitRef,
    guidelineRef: scenario.guidelineRef,
    durationSec: Math.round(session.physiology.elapsedSec),
    status: session.status,
    overallScore,
    passed,
    upmsGrade,
    criticalActionsAchieved,
    criticalActionsMissed,
    harmfulOrPrematureActions,
    recommendedFlashcardIds,
    pearls: {
      reaction:
        session.status === 'stabilized'
          ? '¿Qué momento del caso te generó mayor presión clínica y qué decisión sentiste que cambió la tendencia del monitor?'
          : 'En simulación segura (INACSL) el error es una oportunidad de aprendizaje: ¿qué señal del monitor te resultó más difícil priorizar bajo reloj?',
      description: `${scenario.patientSummary} Duración total de la práctica: ${formatElapsed(session.physiology.elapsedSec)}. Estado final: ${session.outcomeMessage || (session.status === 'stabilized' ? 'Paciente estabilizado.' : 'Simulación finalizada para análisis.')}`,
      analysis,
      summary:
        passed
          ? `Objetivo clínico alcanzado (${overallScore}% · Nota UPMS ${upmsGrade.numeric} - ${upmsGrade.label}). Consolide los conceptos clave en el mazo FSRS.`
          : `Desempeño por debajo del umbral institucional de 60% (${overallScore}% · Nota UPMS ${upmsGrade.numeric}). Se recomienda repasar las tarjetas FSRS generadas y repetir el escenario.`,
    },
    timeline: session.timeline,
  };
}
