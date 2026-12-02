import { describe, expect, it } from 'vitest';
import { getPatientSceneForUnit } from '../../data/scenes/patientScenes';
import { resolveAutonomousPatientReply } from './patientDialogue';

describe('patientDialogue', () => {
  it('provides a valid 3D scene for all 11 official MED303 units', () => {
    for (let u = 1; u <= 11; u++) {
      const scene = getPatientSceneForUnit(u);
      expect(scene.unitNumber).toBe(u);
      expect(scene.initialSpeech.length).toBeGreaterThan(20);
      expect(scene.questions.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('matches free-text clinical history questions and focuses the right camera zone', () => {
    const u4 = getPatientSceneForUnit(4);
    const res = resolveAutonomousPatientReply(u4, '¿Dónde está sangrando exactamente?');
    expect(res.matchedQuestionId).toBeDefined();
    expect(res.cameraPreset).toBe('focal');
  });
});
