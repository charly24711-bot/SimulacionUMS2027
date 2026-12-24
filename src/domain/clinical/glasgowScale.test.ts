import { describe, expect, it } from 'vitest';
import {
  assessPupils,
  classifyGlasgowSeverity,
  evaluateGlasgowSubmission,
  getExpectedGlasgowForScene,
} from './glasgowScale';
import { PATIENT_SCENES_BY_UNIT } from '../../data/scenes/patientScenes';

describe('glasgowScale', () => {
  it('classifies severity bands accurately', () => {
    expect(classifyGlasgowSeverity(15)).toBe('Leve (13–15)');
    expect(classifyGlasgowSeverity(13)).toBe('Leve (13–15)');
    expect(classifyGlasgowSeverity(12)).toBe('Moderado (9–12)');
    expect(classifyGlasgowSeverity(9)).toBe('Moderado (9–12)');
    expect(classifyGlasgowSeverity(8)).toBe('Grave (≤ 8 · Vía aérea)');
    expect(classifyGlasgowSeverity(3)).toBe('Grave (≤ 8 · Vía aérea)');
  });

  it('derives GCS 15 for Unit 1 and GCS 14 for Unit 2 high-energy trauma', () => {
    const u1 = getExpectedGlasgowForScene(PATIENT_SCENES_BY_UNIT[1]);
    const u2 = getExpectedGlasgowForScene(PATIENT_SCENES_BY_UNIT[2]);

    expect(u1.total).toBe(15);
    expect(u1.eye + u1.verbal + u1.motor).toBe(15);
    expect(u2.total).toBe(14);
    expect(u2.verbal).toBe(4);
  });

  it('validates exact and mismatched student submissions', () => {
    const expected = getExpectedGlasgowForScene(PATIENT_SCENES_BY_UNIT[2]);

    const exact = evaluateGlasgowSubmission(expected, {
      eye: 4,
      verbal: 4,
      motor: 6,
      pupils: 'isocoricas_reactivas',
    });
    expect(exact.isExactMatch).toBe(true);
    expect(exact.pupilsCorrect).toBe(true);
    expect(exact.submittedTotal).toBe(14);

    const wrong = evaluateGlasgowSubmission(expected, {
      eye: 2,
      verbal: 2,
      motor: 4,
      pupils: 'anisocoria',
    });
    expect(wrong.isExactMatch).toBe(false);
    expect(wrong.pupilsCorrect).toBe(false);
    expect(wrong.severity).toBe('Grave (≤ 8 · Vía aérea)');
  });
});

describe('assessPupils', () => {
  it('acepta simétricas y reactivas como correcto en un caso normal', () => {
    const r = assessPupils('simetricas', 'reactivas', 'isocoricas_reactivas', false);
    expect(r.correct).toBe(true);
    expect(r.feedback).toMatch(/examen normal/i);
  });

  it('en trauma el feedback menciona herniación', () => {
    const r = assessPupils('simetricas', 'reactivas', 'isocoricas_reactivas', true);
    expect(r.correct).toBe(true);
    expect(r.feedback).toMatch(/herniación/);
  });

  it('marcar asimétricas cuando el caso es normal es incorrecto', () => {
    const r = assessPupils('asimetricas', 'reactivas', 'isocoricas_reactivas', true);
    expect(r.correct).toBe(false);
    expect(r.feedback).toMatch(/no coincide/i);
  });

  it('marcar arreactivas cuando el caso es reactivo es incorrecto', () => {
    const r = assessPupils('simetricas', 'arreactivas', 'isocoricas_reactivas', false);
    expect(r.correct).toBe(false);
  });
});
