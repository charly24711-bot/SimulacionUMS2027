import { describe, expect, it } from 'vitest';
import { getPatientSceneForUnit } from '../../data/scenes/patientScenes';
import type { PatientQuestionOption, PatientSceneSpec } from './patientDialogue';
import {
  DISTRACTOR_PENALTY,
  MAX_DISTRACTOR_PENALTY,
  scoreAnamnesis,
  summarizeAnamnesis,
  toAnamnesisLevel,
} from './anamnesisScoring';

function criticalOf(scene: PatientSceneSpec): PatientQuestionOption[] {
  return scene.questions.filter((q) => (q.category ?? 'critical') === 'critical');
}

function question(id: string, category: PatientQuestionOption['category']): PatientQuestionOption {
  return {
    id,
    label: `Pregunta ${id}`,
    keywords: [id],
    patientReply: `Respuesta ${id}`,
    clinicalClue: `Perla ${id}`,
    cameraPreset: 'face',
    category,
  };
}

function makeScene(questions: PatientQuestionOption[]): PatientSceneSpec {
  return { questions } as unknown as PatientSceneSpec;
}

describe('scoreAnamnesis', () => {
  it('sin preguntas registradas la cobertura es 0 y todas las críticas quedan como brecha', () => {
    const scene = getPatientSceneForUnit(1);
    const criticals = criticalOf(scene);

    const result = scoreAnamnesis(scene, [], []);

    expect(criticals.length).toBeGreaterThan(0);
    expect(result.criticalTotal).toBe(criticals.length);
    expect(result.criticalAsked).toBe(0);
    expect(result.coveragePercent).toBe(0);
    expect(result.score).toBe(0);
    expect(result.level).toBe('insuficiente');
    expect(result.missedCritical).toHaveLength(criticals.length);
  });

  it('explorar todas las preguntas críticas da cobertura completa y nivel destacado', () => {
    const scene = getPatientSceneForUnit(1);
    const asked = criticalOf(scene).map((q) => q.id);

    const result = scoreAnamnesis(scene, asked, []);

    expect(result.coveragePercent).toBe(100);
    expect(result.score).toBe(100);
    expect(result.level).toBe('destacado');
    expect(result.missedCritical).toHaveLength(0);
    expect(result.feedback.join(' ')).toMatch(/Cobertura completa/);
  });

  it('cada pregunta irrelevante resta puntaje aunque se haya explorado todo lo crítico', () => {
    const scene = getPatientSceneForUnit(1);
    const asked = criticalOf(scene).map((q) => q.id);
    const distractors = scene.questions
      .filter((q) => q.category === 'distractor')
      .slice(0, 2)
      .map((q) => q.id);

    const result = scoreAnamnesis(scene, asked, distractors);

    expect(result.coveragePercent).toBe(100);
    expect(result.distractors).toBe(distractors.length);
    expect(result.score).toBe(100 - distractors.length * DISTRACTOR_PENALTY);
    expect(result.level).toBe('logrado');
  });

  it('la penalidad por distractores tiene techo', () => {
    const scene = makeScene([
      question('c1', 'critical'),
      question('d1', 'distractor'),
      question('d2', 'distractor'),
      question('d3', 'distractor'),
      question('d4', 'distractor'),
      question('d5', 'distractor'),
      question('d6', 'distractor'),
    ]);

    const result = scoreAnamnesis(scene, ['c1'], ['d1', 'd2', 'd3', 'd4', 'd5', 'd6']);

    expect(result.distractors).toBe(6);
    expect(result.score).toBe(100 - MAX_DISTRACTOR_PENALTY);
  });

  it('ignora ids que no pertenecen al escenario', () => {
    const scene = getPatientSceneForUnit(1);
    const asked = criticalOf(scene).map((q) => q.id);

    const result = scoreAnamnesis(scene, [...asked, 'id-inexistente'], ['otro-inexistente']);

    expect(result.distractors).toBe(0);
    expect(result.score).toBe(100);
    expect(result.criticalAsked).toBe(asked.length);
  });

  it('un caso sin preguntas críticas no se penaliza', () => {
    const scene = makeScene([question('s1', 'secondary')]);
    const result = scoreAnamnesis(scene, ['s1'], []);

    expect(result.coveragePercent).toBe(100);
    expect(result.score).toBe(100);
  });
});

describe('toAnamnesisLevel', () => {
  it('respeta los umbrales de la escala', () => {
    expect(toAnamnesisLevel(0)).toBe('insuficiente');
    expect(toAnamnesisLevel(59)).toBe('insuficiente');
    expect(toAnamnesisLevel(60)).toBe('en-desarrollo');
    expect(toAnamnesisLevel(79)).toBe('en-desarrollo');
    expect(toAnamnesisLevel(80)).toBe('logrado');
    expect(toAnamnesisLevel(90)).toBe('logrado');
    expect(toAnamnesisLevel(91)).toBe('destacado');
  });
});

describe('summarizeAnamnesis', () => {
  it('promedia cobertura y ordena las brechas más frecuentes del curso', () => {
    const summary = summarizeAnamnesis([
      { coveragePercent: 100, distractors: 0, missedLabels: [] },
      { coveragePercent: 50, distractors: 2, missedLabels: ['¿Puede caminar?', '¿Siente falta de aire?'] },
      { coveragePercent: 50, distractors: 4, missedLabels: ['¿Puede caminar?'] },
    ]);

    expect(summary.totalAttempts).toBe(3);
    expect(summary.averageCoverage).toBe(67);
    expect(summary.averageDistractors).toBe(2);
    expect(summary.topMissed[0]).toEqual({ label: '¿Puede caminar?', count: 2 });
    expect(summary.topMissed[1].count).toBe(1);
  });

  it('sin registros devuelve un resumen vacío', () => {
    expect(summarizeAnamnesis([])).toEqual({
      totalAttempts: 0,
      averageCoverage: 0,
      averageDistractors: 0,
      topMissed: [],
    });
  });
});
