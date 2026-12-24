import { describe, expect, it } from 'vitest';
import { getPatientSceneForUnit } from './patientScenes';

describe('datos de conducta (M3)', () => {
  const ALL_UNITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

  it('las once unidades publicadas tienen conductas evaluables', () => {
    for (const unit of ALL_UNITS) {
      const scene = getPatientSceneForUnit(unit);
      const conductas = scene.conductas ?? [];
      const correctas = conductas.filter((c) => c.correcta);
      const incorrectas = conductas.filter((c) => !c.correcta);

      expect(conductas.length, `U${unit}`).toBeGreaterThanOrEqual(4);
      expect(correctas.length, `U${unit}`).toBeGreaterThanOrEqual(2);
      expect(incorrectas.length, `U${unit}`).toBeGreaterThanOrEqual(1);
    }
  });

  it('ninguna conducta exige un paso inexistente', () => {
    for (const unit of ALL_UNITS) {
      const scene = getPatientSceneForUnit(unit);
      const ids = new Set((scene.conductas ?? []).map((c) => c.id));
      for (const conducta of scene.conductas ?? []) {
        for (const req of conducta.requiresIds ?? []) {
          expect(ids.has(req), `U${unit} ${conducta.id} -> ${req}`).toBe(true);
        }
      }
    }
  });

  it('los ids de conducta no se repiten dentro de un caso', () => {
    for (const unit of ALL_UNITS) {
      const scene = getPatientSceneForUnit(unit);
      const ids = (scene.conductas ?? []).map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('toda conducta tiene retroalimentación', () => {
    for (const unit of ALL_UNITS) {
      for (const conducta of getPatientSceneForUnit(unit).conductas ?? []) {
        expect(conducta.feedback.trim().length, `${unit} ${conducta.id}`).toBeGreaterThan(10);
      }
    }
  });
});
