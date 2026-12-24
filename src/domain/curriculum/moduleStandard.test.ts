import { describe, expect, it } from 'vitest';
import { getPatientSceneForUnit } from '../../data/scenes/patientScenes';
import { PUBLISHED_UNITS, validateModule } from './moduleStandard';

describe('estándar de módulos MED303', () => {
  it('todos los módulos publicados cumplen el estándar', () => {
    for (const unit of PUBLISHED_UNITS) {
      const v = validateModule(getPatientSceneForUnit(unit));
      const errores = v.issues.filter((i) => i.severity === 'error').map((i) => i.message);
      expect(errores, `U${String(unit).padStart(2, '0')}: ${errores.join(' · ')}`).toEqual([]);
      expect(v.ok).toBe(true);
      expect(v.score).toBeGreaterThanOrEqual(95);
    }
  });

  it('ningún módulo publicado apunta a preguntas inexistentes', () => {
    for (const unit of PUBLISHED_UNITS) {
      const v = validateModule(getPatientSceneForUnit(unit));
      const triggers = v.issues.filter((i) => i.code === 'hallazgo-trigger');
      expect(triggers, `U${unit}`).toEqual([]);
    }
  });

  it('informe de módulos pendientes (no falla)', () => {
    for (let unit = 1; unit <= 11; unit++) {
      const v = validateModule(getPatientSceneForUnit(unit));
      const estado = v.ok ? 'PUBLICADO' : `PENDIENTE (${v.score}%)`;
      const errores = v.issues.filter((i) => i.severity === 'error').length;
      // eslint-disable-next-line no-console
      console.log(
        `U${String(unit).padStart(2, '0')} ${estado.padEnd(18)} errores=${errores} ` +
          `preg=${v.counts.questions} crit=${v.counts.critical} hall=${v.counts.findings}/${v.counts.keyFindings} ` +
          `est=${v.counts.studies} dx=${v.counts.differentials}`,
      );
    }
    expect(true).toBe(true);
  });
});
