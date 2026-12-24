/**
 * M2 — Marcado de hallazgos (Decisión D1: el reconocimiento es la competencia central).
 *
 * El alumno escucha al paciente y marca los hallazgos que reconoce. Este motor mide:
 *  - RECUPERACIÓN (sensibilidad): cuántos hallazgos clave reconoció de los que el
 *    paciente efectivamente reveló con sus respuestas.
 *  - PRECISIÓN: cuántos marcó que el paciente NUNCA dijo (falso positivo) o que
 *    todavía no había revelado.
 *  - PENALIDAD por marcar de más, con techo.
 */

export interface FindingSpec {
  id: string;
  label: string;
  /** Preguntas del banco que revelan este hallazgo (vacío = siempre disponible). */
  triggerQuestionIds: string[];
  /** Hallazgo clave: entra en la cuenta de recuperación. */
  isKey: boolean;
  /** Perla clínica que se muestra al marcarlo. */
  clue?: string;
}

export interface FindingMarkScore {
  /** Hallazgos que el paciente llegó a revelar con las preguntas hechas. */
  revealedTotal: number;
  keyTotal: number;
  keyMarked: number;
  /** 0–100: proporción de hallazgos clave revelados que el alumno marcó. */
  recallPercent: number;
  /** Hallazgos marcados de más (no revelados o inexistentes). */
  falsePositives: string[];
  /** 0–100: de lo que marcó, cuánto era legítimo. */
  precisionPercent: number;
  /** 0–100: recuperación menos penalidad por falsos positivos. */
  score: number;
  level: FindingLevel;
  feedback: string[];
}

export type FindingLevel = 'insuficiente' | 'en-desarrollo' | 'logrado' | 'destacado';

export const FALSE_POSITIVE_PENALTY = 8;
export const MAX_FALSE_POSITIVE_PENALTY = 24;

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function toFindingLevel(score: number): FindingLevel {
  if (score >= 91) return 'destacado';
  if (score >= 80) return 'logrado';
  if (score >= 60) return 'en-desarrollo';
  return 'insuficiente';
}

/** Un hallazgo está revelado si alguna de sus preguntas disparadoras fue formulada. */
export function isRevealed(finding: FindingSpec, askedIds: readonly string[]): boolean {
  if (finding.triggerQuestionIds.length === 0) return true;
  const asked = new Set(askedIds);
  return finding.triggerQuestionIds.some((id) => asked.has(id));
}

export function scoreFindings(
  findings: readonly FindingSpec[],
  askedIds: readonly string[],
  markedIds: readonly string[],
): FindingMarkScore {
  const marked = new Set(markedIds);
  const revealed = findings.filter((f) => isRevealed(f, askedIds));
  const revealedIds = new Set(revealed.map((f) => f.id));

  // Denominador: TODOS los hallazgos clave del caso. Si el alumno no los preguntó,
  // no puede reclamar que los reconoció (la entrevista se mide aparte, en M1).
  const keyAll = findings.filter((f) => f.isKey);
  const keyMarked = keyAll.filter((f) => marked.has(f.id) && revealedIds.has(f.id)).length;

  const recallPercent = keyAll.length === 0 ? 100 : clampPercent((keyMarked / keyAll.length) * 100);

  // Falso positivo: marcó algo que no existe en el caso o que el paciente no reveló.
  const knownIds = new Set(findings.map((f) => f.id));
  const falsePositiveIds = [...marked].filter((id) => !revealedIds.has(id) || !knownIds.has(id));
  const falsePositives = falsePositiveIds
    .map((id) => findings.find((f) => f.id === id)?.label ?? id);

  const penalty = Math.min(falsePositiveIds.length * FALSE_POSITIVE_PENALTY, MAX_FALSE_POSITIVE_PENALTY);
  const score = clampPercent(recallPercent - penalty);

  const legitimateMarks = [...marked].filter((id) => revealedIds.has(id)).length;
  const precisionPercent = marked.size === 0 ? 100 : clampPercent((legitimateMarks / marked.size) * 100);

  const feedback: string[] = [];
  if (keyAll.length === 0) {
    feedback.push('Este caso no define hallazgos clave: el marcado no se penaliza.');
  } else if (keyMarked === keyAll.length) {
    feedback.push(`Reconoció los ${keyAll.length} hallazgos clave del caso.`);
  } else {
    feedback.push(
      `Reconoció ${keyMarked} de ${keyAll.length} hallazgos clave del caso. Los que faltan son información que el paciente le dio (o que no llegó a preguntar).`,
    );
  }

  if (falsePositives.length > 0) {
    feedback.push(
      `Marcó ${falsePositives.length} hallazgo(s) que el paciente no refirió: ${falsePositives.join('; ')}. En una historia clínica, eso es inventar síntomas.`,
    );
  }

  return {
    revealedTotal: revealed.length,
    keyTotal: keyAll.length,
    keyMarked,
    recallPercent,
    falsePositives,
    precisionPercent,
    score,
    level: toFindingLevel(score),
    feedback,
  };
}

/** Hallazgos que el paciente ya reveló, para mostrarlos como opciones marcables. */
export function getRevealedFindings(
  findings: readonly FindingSpec[],
  askedIds: readonly string[],
): FindingSpec[] {
  return findings.filter((f) => isRevealed(f, askedIds));
}

export interface FindingRecordSummary {
  totalAttempts: number;
  averageKeyMarked: number;
  averageKeyTotal: number;
  recallPercent: number;
  averageScore: number;
  totalFalsePositives: number;
  topFalsePositives: { label: string; count: number }[];
}

/** Agrega los informes de hallazgos del curso para el tablero docente. */
export function summarizeFindingRecords(
  records: readonly {
    findingKeyTotal?: number;
    findingKeyMarked?: number;
    findingScore?: number;
    findingFalsePositives?: readonly string[];
  }[],
): FindingRecordSummary {
  const valid = records.filter((r) => (r.findingKeyTotal ?? 0) > 0);

  if (valid.length === 0) {
    return {
      totalAttempts: 0,
      averageKeyMarked: 0,
      averageKeyTotal: 0,
      recallPercent: 0,
      averageScore: 0,
      totalFalsePositives: 0,
      topFalsePositives: [],
    };
  }

  const avg = (values: number[]) =>
    values.reduce((acc, v) => acc + v, 0) / (values.length || 1);

  const totalMarked = valid.reduce((acc, r) => acc + (r.findingKeyMarked ?? 0), 0);
  const totalKey = valid.reduce((acc, r) => acc + (r.findingKeyTotal ?? 0), 0);

  const counts = new Map<string, number>();
  for (const record of valid) {
    for (const label of record.findingFalsePositives ?? []) {
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
  }

  return {
    totalAttempts: valid.length,
    averageKeyMarked: Math.round(avg(valid.map((r) => r.findingKeyMarked ?? 0)) * 10) / 10,
    averageKeyTotal: Math.round(avg(valid.map((r) => r.findingKeyTotal ?? 0)) * 10) / 10,
    recallPercent: Math.round((totalMarked / (totalKey || 1)) * 100),
    averageScore: Math.round(avg(valid.map((r) => r.findingScore ?? 0))),
    totalFalsePositives: [...counts.values()].reduce((acc, v) => acc + v, 0),
    topFalsePositives: [...counts.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
  };
}
