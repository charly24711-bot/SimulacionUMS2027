import { describe, expect, it } from 'vitest';
import { getPatientSceneForUnit } from '../../data/scenes/patientScenes';
import { summarizeFindingRecords } from './findingRecognition';

describe('datos de los casos publicados', () => {
  const ALL_UNITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

  it('las once unidades publicadas tienen hallazgos con al menos 4 clave', () => {
    for (const unit of ALL_UNITS) {
      const scene = getPatientSceneForUnit(unit);
      const findings = scene.findings ?? [];
      expect(findings.length, `U${unit}`).toBeGreaterThanOrEqual(6);
      expect(findings.filter((f) => f.isKey).length, `U${unit}`).toBeGreaterThanOrEqual(4);
      for (const f of findings) {
        expect(f.triggerQuestionIds.length, `U${unit} ${f.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('cada hallazgo apunta a preguntas que existen en el caso', () => {
    for (const unit of ALL_UNITS) {
      const scene = getPatientSceneForUnit(unit);
      const ids = new Set(scene.questions.map((q) => q.id));
      for (const f of scene.findings ?? []) {
        for (const trigger of f.triggerQuestionIds) {
          expect(ids.has(trigger), `U${unit} ${f.id} -> ${trigger}`).toBe(true);
        }
      }
    }
  });

  it('los ids de hallazgos no se repiten dentro de un caso', () => {
    for (const unit of ALL_UNITS) {
      const scene = getPatientSceneForUnit(unit);
      const ids = (scene.findings ?? []).map((f) => f.id);
      expect(new Set(ids).size, `U${unit}`).toBe(ids.length);
    }
  });
});

describe('summarizeFindingRecords', () => {
  it('agrega recuperación, puntaje y falsos positivos del curso', () => {
    const r = summarizeFindingRecords([
      { findingKeyTotal: 4, findingKeyMarked: 4, findingScore: 100, findingFalsePositives: [] },
      { findingKeyTotal: 4, findingKeyMarked: 2, findingScore: 50, findingFalsePositives: ['Inventado'] },
      { findingKeyTotal: 4, findingKeyMarked: 3, findingScore: 75, findingFalsePositives: ['Inventado'] },
    ]);

    expect(r.totalAttempts).toBe(3);
    expect(r.recallPercent).toBe(75);
    expect(r.averageScore).toBe(75);
    expect(r.totalFalsePositives).toBe(2);
    expect(r.topFalsePositives[0]).toEqual({ label: 'Inventado', count: 2 });
  });

  it('ignora registros sin hallazgos y devuelve ceros si no hay datos', () => {
    expect(summarizeFindingRecords([{ findingKeyTotal: 0 }])).toEqual({
      totalAttempts: 0,
      averageKeyMarked: 0,
      averageKeyTotal: 0,
      recallPercent: 0,
      averageScore: 0,
      totalFalsePositives: 0,
      topFalsePositives: [],
    });
  });
});
