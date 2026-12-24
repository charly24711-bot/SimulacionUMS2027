/**
 * Estándar de módulo clínico MED303 (Decisión D1).
 *
 * Un módulo está "publicado" cuando cumple TODOS los requisitos de este archivo.
 * El estándar vive en código para que no dependa de la memoria de nadie: si un
 * módulo se queda corto, el test lo dice.
 */
import type { PatientSceneSpec, PatientQuestionOption } from '../dialogue/patientDialogue';

export interface ModuleRequirements {
  minQuestions: number;
  minCritical: number;
  minSecondary: number;
  minDistractors: number;
  minFindings: number;
  minKeyFindings: number;
  minStudies: number;
  minDifferentials: number;
  minKeywordsPerQuestion: number;
}

export const MODULE_STANDARD: ModuleRequirements = {
  minQuestions: 10,
  minCritical: 5,
  minSecondary: 2,
  minDistractors: 3,
  minFindings: 6,
  minKeyFindings: 4,
  minStudies: 3,
  minDifferentials: 3,
  minKeywordsPerQuestion: 2,
};

export type IssueSeverity = 'error' | 'warning';

export interface ModuleIssue {
  code: string;
  severity: IssueSeverity;
  message: string;
}

export interface ModuleValidation {
  unitNumber: number;
  unitTitle: string;
  patientName: string;
  ok: boolean;
  score: number;
  counts: {
    questions: number;
    critical: number;
    secondary: number;
    distractors: number;
    findings: number;
    keyFindings: number;
    studies: number;
    differentials: number;
    withVideo: number;
  };
  issues: ModuleIssue[];
}

function categoryOf(q: PatientQuestionOption): 'critical' | 'secondary' | 'distractor' {
  return q.category ?? 'critical';
}

function ratio(value: number, target: number): number {
  if (target <= 0) return 1;
  return Math.max(0, Math.min(1, value / target));
}

/**
 * Valida un módulo contra el estándar.
 * Los "error" impiden publicarlo; los "warning" son mejoras deseables.
 */
export function validateModule(
  scene: PatientSceneSpec,
  req: ModuleRequirements = MODULE_STANDARD,
): ModuleValidation {
  const questions = scene.questions ?? [];
  const findings = scene.findings ?? [];
  const studies = scene.diagnosticStudies ?? [];
  const differentials = scene.differentialOptions ?? [];

  const critical = questions.filter((q) => categoryOf(q) === 'critical');
  const secondary = questions.filter((q) => categoryOf(q) === 'secondary');
  const distractors = questions.filter((q) => categoryOf(q) === 'distractor');
  const keyFindings = findings.filter((f) => f.isKey);
  const withVideo = questions.filter((q) => q.responseVideoUrl).length;

  const issues: ModuleIssue[] = [];
  const error = (code: string, message: string) =>
    issues.push({ code, severity: 'error', message });
  const warn = (code: string, message: string) =>
    issues.push({ code, severity: 'warning', message });

  if (questions.length < req.minQuestions) {
    error('preguntas', `Tiene ${questions.length} preguntas; el estándar pide ${req.minQuestions}.`);
  }
  if (critical.length < req.minCritical) {
    error('criticas', `Tiene ${critical.length} preguntas críticas; el estándar pide ${req.minCritical}.`);
  }
  if (secondary.length < req.minSecondary) {
    error('secundarias', `Tiene ${secondary.length} secundarias; el estándar pide ${req.minSecondary}.`);
  }
  if (distractors.length < req.minDistractors) {
    error('distractores', `Tiene ${distractors.length} distractores; el estándar pide ${req.minDistractors}.`);
  }

  const ids = new Set<string>();
  for (const q of questions) {
    if (ids.has(q.id)) error('id-duplicado', `Pregunta duplicada: ${q.id}.`);
    ids.add(q.id);
    if (!q.label?.trim()) error('label', `Pregunta ${q.id} sin enunciado.`);
    if (!q.patientReply?.trim()) error('respuesta', `Pregunta ${q.id} sin respuesta del paciente.`);
    if (!q.clinicalClue?.trim()) error('perla', `Pregunta ${q.id} sin perla clínica.`);
    if ((q.keywords?.length ?? 0) < req.minKeywordsPerQuestion) {
      error('keywords', `Pregunta ${q.id} con menos de ${req.minKeywordsPerQuestion} palabras clave.`);
    }
  }

  if (findings.length < req.minFindings) {
    error('hallazgos', `Tiene ${findings.length} hallazgos; el estándar pide ${req.minFindings}.`);
  }
  if (keyFindings.length < req.minKeyFindings) {
    error('hallazgos-clave', `Tiene ${keyFindings.length} clave; el estándar pide ${req.minKeyFindings}.`);
  }
  const findingIds = new Set<string>();
  for (const f of findings) {
    if (findingIds.has(f.id)) error('hallazgo-duplicado', `Hallazgo duplicado: ${f.id}.`);
    findingIds.add(f.id);
    for (const trigger of f.triggerQuestionIds ?? []) {
      if (!ids.has(trigger)) {
        error('hallazgo-trigger', `Hallazgo ${f.id} apunta a una pregunta inexistente: ${trigger}.`);
      }
    }
    if (!f.isKey && (f.triggerQuestionIds?.length ?? 0) === 0) {
      warn('hallazgo-sin-trigger', `Hallazgo ${f.id} sin preguntas disparadoras.`);
    }
  }

  if (studies.length < req.minStudies) {
    error('estudios', `Tiene ${studies.length} estudios; el estándar pide ${req.minStudies}.`);
  }
  for (const s of studies) {
    if (!s.result?.trim()) error('estudio-resultado', `Estudio ${s.id} sin resultado.`);
  }

  if (differentials.length < req.minDifferentials) {
    error('diferenciales', `Tiene ${differentials.length} diagnósticos; el estándar pide ${req.minDifferentials}.`);
  }
  const correct = differentials.filter((d) => d.correct).length;
  if (differentials.length > 0 && correct !== 1) {
    error('dx-correcto', `Debe haber exactamente un diagnóstico correcto (hay ${correct}).`);
  }

  if (withVideo === 0) {
    warn('sin-video', 'El módulo no tiene videos de respuesta: se muestra solo texto.');
  }

  const parts = [
    ratio(questions.length, req.minQuestions),
    ratio(critical.length, req.minCritical),
    ratio(secondary.length, req.minSecondary),
    ratio(distractors.length, req.minDistractors),
    ratio(findings.length, req.minFindings),
    ratio(keyFindings.length, req.minKeyFindings),
    ratio(studies.length, req.minStudies),
    ratio(differentials.length, req.minDifferentials),
  ];
  const score = Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100);

  return {
    unitNumber: scene.unitNumber,
    unitTitle: scene.unitTitle,
    patientName: scene.patientName,
    ok: !issues.some((i) => i.severity === 'error'),
    score,
    counts: {
      questions: questions.length,
      critical: critical.length,
      secondary: secondary.length,
      distractors: distractors.length,
      findings: findings.length,
      keyFindings: keyFindings.length,
      studies: studies.length,
      differentials: differentials.length,
      withVideo,
    },
    issues,
  };
}

/** Módulos que ya cumplen el estándar clínico y se muestran como publicados. */
export const PUBLISHED_UNITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

export function isPublished(unitNumber: number): boolean {
  return (PUBLISHED_UNITS as readonly number[]).includes(unitNumber);
}
