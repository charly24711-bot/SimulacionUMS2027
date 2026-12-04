import { describe, expect, it } from 'vitest';
import { getPatientSceneForUnit } from '../../data/scenes/patientScenes';
import {
  resolveAutonomousPatientReply,
  resolveDoctorAudioUrl,
} from './patientDialogue';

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

  it('resolves male and female dubbed doctor audio URLs for every Unit 01 question', () => {
    const u1 = getPatientSceneForUnit(1);
    expect(u1.questions.length).toBe(10);
    for (const q of u1.questions) {
      const maleUrl = resolveDoctorAudioUrl(q, 'M');
      const femaleUrl = resolveDoctorAudioUrl(q, 'F');
      expect(maleUrl).toMatch(/^\/assets\/audio\/u01_doc_m_/);
      expect(femaleUrl).toMatch(/^\/assets\/audio\/u01_doc_f_/);
      expect(maleUrl).not.toBe(femaleUrl);
    }
  });
});
