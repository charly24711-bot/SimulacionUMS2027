import type { PatientQuestionOption, PatientSceneSpec } from './patientDialogue';

/**
 * Rúbrica de Anamnesis — MED303 (Decisión D1).
 *
 * La competencia evaluada NO es prescribir ni intervenir: es **reconocer**.
 * Este motor mide qué información obtuvo el alumno interrogando al paciente:
 * cobertura de preguntas críticas, uso de preguntas irrelevantes (distractores)
 * y las brechas que quedaron sin explorar.
 */

export type AnamnesisLevel = 'insuficiente' | 'en-desarrollo' | 'logrado' | 'destacado';

export interface MissedCriticalQuestion {
  id: string;
  label: string;
  clinicalClue: string;
}

export interface AnamnesisScore {
  /** Preguntas dirigidas respondidas por el paciente (no distractores). */
  totalDirected: number;
  secondaryAsked: number;
  criticalTotal: number;
  criticalAsked: number;
  /** 0–100: proporción de preguntas críticas exploradas. */
  coveragePercent: number;
  distractors: number;
  distractorIds: string[];
  missedCritical: MissedCriticalQuestion[];
  /** 0–100: cobertura menos penalidad por preguntas irrelevantes. */
  score: number;
  level: AnamnesisLevel;
  feedback: string[];
}

export const DISTRACTOR_PENALTY = 6;
export const MAX_DISTRACTOR_PENALTY = 24;

function categoryOf(option: PatientQuestionOption): 'critical' | 'secondary' | 'distractor' {
  return option.category ?? 'critical';
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function toAnamnesisLevel(score: number): AnamnesisLevel {
  if (score >= 91) return 'destacado';
  if (score >= 80) return 'logrado';
  if (score >= 60) return 'en-desarrollo';
  return 'insuficiente';
}

/**
 * Evalúa la entrevista del alumno contra el guion clínico del caso.
 * Solo se consideran ids que existan en el escenario (ignora ruido).
 */
export function scoreAnamnesis(
  scene: PatientSceneSpec,
  askedIds: readonly string[],
  distractorIds: readonly string[] = [],
): AnamnesisScore {
  const askedSet = new Set(askedIds);
  const distractorSet = new Set(distractorIds);

  const criticalQuestions = scene.questions.filter((q) => categoryOf(q) === 'critical');
  const secondaryQuestions = scene.questions.filter((q) => categoryOf(q) === 'secondary');
  const distractorQuestions = scene.questions.filter((q) => categoryOf(q) === 'distractor');

  const criticalAskedList = criticalQuestions.filter((q) => askedSet.has(q.id));
  const secondaryAsked = secondaryQuestions.filter((q) => askedSet.has(q.id)).length;

  const criticalTotal = criticalQuestions.length;
  const criticalAsked = criticalAskedList.length;

  // Sin preguntas críticas definidas no hay brecha que penalizar.
  const coveragePercent =
    criticalTotal === 0 ? 100 : clampPercent((criticalAsked / criticalTotal) * 100);

  const registeredDistractors = distractorQuestions
    .filter((q) => distractorSet.has(q.id))
    .map((q) => q.id);

  const penalty = Math.min(registeredDistractors.length * DISTRACTOR_PENALTY, MAX_DISTRACTOR_PENALTY);
  const finalScore = clampPercent(coveragePercent - penalty);

  const missedCritical: MissedCriticalQuestion[] = criticalQuestions
    .filter((q) => !askedSet.has(q.id))
    .map((q) => ({ id: q.id, label: q.label, clinicalClue: q.clinicalClue }));

  const feedback: string[] = [];

  if (criticalTotal === 0) {
    feedback.push('Este caso no define preguntas críticas: la entrevista no se penaliza.');
  } else if (criticalAsked === criticalTotal) {
    feedback.push(
      `Cobertura completa: exploró las ${criticalTotal} preguntas críticas del caso antes de decidir.`,
    );
  } else {
    feedback.push(
      `Exploró ${criticalAsked} de ${criticalTotal} preguntas críticas (${coveragePercent}%). Omitió información que cambia la conducta clínica.`,
    );
  }

  if (missedCritical.length > 0) {
    const first = missedCritical[0];
    feedback.push(
      `Brecha prioritaria: "${first.label}". ${first.clinicalClue}`,
    );
  }

  if (registeredDistractors.length > 0) {
    feedback.push(
      `Registró ${registeredDistractors.length} pregunta(s) irrelevante(s) para la urgencia: cada una retrasa la atención del hallazgo que define la conducta.`,
    );
  } else if (criticalTotal > 0 && criticalAsked > 0) {
    feedback.push('Entrevista dirigida sin preguntas irrelevantes: priorizó información clínica útil.');
  }

  return {
    totalDirected: criticalAsked + secondaryAsked,
    secondaryAsked,
    criticalTotal,
    criticalAsked,
    coveragePercent,
    distractors: registeredDistractors.length,
    distractorIds: registeredDistractors,
    missedCritical,
    score: finalScore,
    level: toAnamnesisLevel(finalScore),
    feedback,
  };
}

export interface AnamnesisRecordSummary {
  totalAttempts: number;
  averageCoverage: number;
  averageDistractors: number;
  topMissed: { label: string; count: number }[];
}

/** Agrega los registros del curso para el tablero docente. */
export function summarizeAnamnesis(
  records: readonly {
    coveragePercent: number;
    distractors: number;
    missedLabels: readonly string[];
  }[],
): AnamnesisRecordSummary {
  if (records.length === 0) {
    return { totalAttempts: 0, averageCoverage: 0, averageDistractors: 0, topMissed: [] };
  }

  const avg = (values: number[]) =>
    values.reduce((acc, v) => acc + v, 0) / (values.length || 1);

  const missedCounts = new Map<string, number>();
  for (const record of records) {
    for (const label of record.missedLabels) {
      missedCounts.set(label, (missedCounts.get(label) ?? 0) + 1);
    }
  }

  return {
    totalAttempts: records.length,
    averageCoverage: Math.round(avg(records.map((r) => r.coveragePercent))),
    averageDistractors: Math.round(avg(records.map((r) => r.distractors)) * 10) / 10,
    topMissed: [...missedCounts.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
  };
}
