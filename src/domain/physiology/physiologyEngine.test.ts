import { describe, expect, it } from 'vitest';
import {
  computeMap,
  computeShockIndex,
  createInitialPhysiology,
  sampleEcgWaveform,
  stepPhysiology,
} from './physiologyEngine';

describe('physiologyEngine', () => {
  it('computes MAP and Shock Index accurately', () => {
    expect(computeMap(120, 80)).toBe(93);
    expect(computeShockIndex(130, 80)).toBe(1.63);
    expect(computeShockIndex(0, 0)).toBe(0);
  });

  it('deteriorates hemodynamics under uncontrolled massive bleeding', () => {
    const initial = createInitialPhysiology({
      hr: 118,
      sbp: 90,
      dbp: 58,
      spo2: 95,
      rr: 24,
      etco2: 32,
      temp: 36.2,
      gcs: 14,
      rhythm: 'sinus_tachy',
      capillaryRefillSec: 3.5,
      bleedingRateMlPerMin: 220,
      airwayPatent: true,
    });

    const after30s = stepPhysiology(initial, 30);
    expect(after30s.vitals.sbp).toBeLessThan(initial.vitals.sbp);
    expect(after30s.vitals.hr).toBeGreaterThan(initial.vitals.hr);
    expect(after30s.vitals.shockIndex).toBeGreaterThan(initial.vitals.shockIndex);
    expect(['warning', 'critical', 'arrest']).toContain(after30s.criticalAlert);
  });

  it('produces finite ECG samples for sinus, vfib, and asystole rhythms', () => {
    const sinusSample = sampleEcgWaveform('sinus', 0.15, 75);
    const vfibSample = sampleEcgWaveform('vfib', 0.42, 0);
    const asystoleSample = sampleEcgWaveform('asystole', 0.5, 0);

    expect(Number.isFinite(sinusSample)).toBe(true);
    expect(Number.isFinite(vfibSample)).toBe(true);
    expect(Math.abs(asystoleSample)).toBeLessThan(0.05);
  });
});
