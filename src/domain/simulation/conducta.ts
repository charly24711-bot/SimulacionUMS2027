/**
 * M3 — Conducta y activación del SEME (Decisión D1).
 *
 * Evalúa la decisión final del alumno: qué hace con el paciente. En primeros
 * auxilios la conducta correcta muchas veces es "no intervenir: asegurar,
 * activar y trasladar". También controla la SECUENCIA (no se activa el SEME
 * antes de asegurar la escena).
 */

export interface ConductaVitalsOverride {
  heartRate: number;
  bpText: string;
  spo2: number;
  respiratoryRate: number;
}

export interface ConductaOption {
  id: string;
  label: string;
  /** true = conducta correcta; false = error o acción contraindicada. */
  correcta: boolean;
  /** Acciones que deben haberse elegido antes (orden clínico). */
  requiresIds?: string[];
  feedback: string;
  /** Guía o criterio que respalda la conducta. */
  citation?: string;
  /** Clip de consecuencia del paciente (Opción A) al ejecutar la conducta. */
  actionVideoUrl?: string;
  /** Etiqueta táctica mostrada sobre el video de consecuencia. */
  actionVideoLabel?: string;
  /** Subtítulo de la respuesta del paciente en el video de consecuencia. */
  patientReply?: string;
  /** Frase breve del médico antes del clip de respuesta (si aplica). */
  doctorSpeech?: string;
  doctorAudioUrlMale?: string;
  doctorAudioUrlFemale?: string;
  /** Cambio inmediato de signos vitales reflejado en el monitor en vivo. */
  vitalsAfter?: ConductaVitalsOverride;
}

export type ConductaLevel = 'insuficiente' | 'en-desarrollo' | 'logrado' | 'destacado';

export interface ConductaScore {
  correctTotal: number;
  correctSelected: number;
  missing: ConductaOption[];
  selectedWrong: ConductaOption[];
  /** Correctas elegidas sin cumplir el paso previo. */
  premature: ConductaOption[];
  /** 0–100. */
  score: number;
  level: ConductaLevel;
  feedback: string[];
}

export const WRONG_PENALTY = 15;
export const PREMATURE_PENALTY = 10;

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function toConductaLevel(score: number): ConductaLevel {
  if (score >= 91) return 'destacado';
  if (score >= 80) return 'logrado';
  if (score >= 60) return 'en-desarrollo';
  return 'insuficiente';
}

export function scoreConducta(
  options: readonly ConductaOption[],
  selectedIds: readonly string[],
): ConductaScore {
  const selected = new Set(selectedIds);
  const correctas = options.filter((o) => o.correcta);
  const elegidas = correctas.filter((o) => selected.has(o.id));
  const missing = correctas.filter((o) => !selected.has(o.id));

  const selectedWrong = options.filter((o) => !o.correcta && selected.has(o.id));

  const premature = elegidas.filter(
    (o) => (o.requiresIds?.length ?? 0) > 0 && !o.requiresIds!.every((id) => selected.has(id)),
  );

  const base = correctas.length === 0 ? 100 : (elegidas.length / correctas.length) * 100;
  const score = clampPercent(base - selectedWrong.length * WRONG_PENALTY - premature.length * PREMATURE_PENALTY);

  const feedback: string[] = [];

  if (correctas.length === 0) {
    feedback.push('Este caso no define una conducta evaluable.');
  } else if (elegidas.length === correctas.length && selectedWrong.length === 0) {
    feedback.push('Conducta completa y segura: hizo lo que correspondía y no agregó acciones riesgosas.');
  } else {
    feedback.push(`Completó ${elegidas.length} de ${correctas.length} acciones de conducta correctas.`);
  }

  if (missing.length > 0) {
    feedback.push(
      `Omitió: ${missing.map((m) => `"${m.label}"`).join('; ')}. En primeros auxilios, omitir la activación del sistema de emergencias o el traslado es un error crítico.`,
    );
  }

  if (selectedWrong.length > 0) {
    feedback.push(
      `Acciones contraindicadas o riesgosas: ${selectedWrong.map((w) => `"${w.label}"`).join('; ')}.`,
    );
  }

  if (premature.length > 0) {
    feedback.push(
      `Secuencia incorrecta: ${premature.map((p) => `"${p.label}"`).join('; ')} requiere(n) un paso previo que no ejecutó.`,
    );
  }

  return {
    correctTotal: correctas.length,
    correctSelected: elegidas.length,
    missing,
    selectedWrong,
    premature,
    score,
    level: toConductaLevel(score),
    feedback,
  };
}
