export type RhythmType =
  | 'sinus'
  | 'sinus_tachy'
  | 'vfib'
  | 'vtach'
  | 'asystole'
  | 'brady';

export type AlertLevel = 'none' | 'warning' | 'critical' | 'arrest';

export interface VitalSigns {
  hr: number;
  sbp: number;
  dbp: number;
  map: number;
  spo2: number;
  rr: number;
  etco2: number;
  temp: number;
  gcs: number;
  shockIndex: number;
  rhythm: RhythmType;
  capillaryRefillSec: number;
}

export interface InitialPhysiologyInput {
  hr: number;
  sbp: number;
  dbp: number;
  spo2: number;
  rr: number;
  etco2: number;
  temp: number;
  gcs: number;
  rhythm: RhythmType;
  capillaryRefillSec: number;
  bleedingRateMlPerMin?: number;
  airwayPatent?: boolean;
  tensionPneumothorax?: boolean;
  anaphylaxisActive?: boolean;
  cprActive?: boolean;
}

export interface PhysiologyState {
  vitals: VitalSigns;
  bleedingRateMlPerMin: number;
  bloodLossMl: number;
  airwayPatent: boolean;
  tensionPneumothorax: boolean;
  anaphylaxisActive: boolean;
  cprActive: boolean;
  oxygenFlowLpm: number;
  criticalAlert: AlertLevel;
  elapsedSec: number;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function computeMap(sbp: number, dbp: number): number {
  if (sbp <= 0 && dbp <= 0) return 0;
  return Math.round((sbp + 2 * dbp) / 3);
}

export function computeShockIndex(hr: number, sbp: number): number {
  if (sbp <= 0 || hr <= 0) return 0;
  return Number((hr / sbp).toFixed(2));
}

export function evaluateAlertLevel(vitals: VitalSigns): AlertLevel {
  if (vitals.rhythm === 'vfib' || vitals.rhythm === 'asystole' || vitals.sbp === 0) {
    return 'arrest';
  }
  if (
    vitals.rhythm === 'vtach' ||
    vitals.sbp < 85 ||
    vitals.spo2 < 88 ||
    vitals.shockIndex >= 1.2 ||
    vitals.gcs <= 8
  ) {
    return 'critical';
  }
  if (
    vitals.sbp < 95 ||
    vitals.spo2 < 93 ||
    vitals.hr > 115 ||
    vitals.hr < 50 ||
    vitals.shockIndex >= 0.9
  ) {
    return 'warning';
  }
  return 'none';
}

export function createInitialPhysiology(input: InitialPhysiologyInput): PhysiologyState {
  const map = computeMap(input.sbp, input.dbp);
  const shockIndex = computeShockIndex(input.hr, input.sbp);
  const vitals: VitalSigns = {
    hr: input.hr,
    sbp: input.sbp,
    dbp: input.dbp,
    map,
    spo2: input.spo2,
    rr: input.rr,
    etco2: input.etco2,
    temp: input.temp,
    gcs: input.gcs,
    shockIndex,
    rhythm: input.rhythm,
    capillaryRefillSec: input.capillaryRefillSec,
  };

  return {
    vitals,
    bleedingRateMlPerMin: input.bleedingRateMlPerMin ?? 0,
    bloodLossMl: 0,
    airwayPatent: input.airwayPatent ?? true,
    tensionPneumothorax: input.tensionPneumothorax ?? false,
    anaphylaxisActive: input.anaphylaxisActive ?? false,
    cprActive: input.cprActive ?? false,
    oxygenFlowLpm: 0,
    criticalAlert: evaluateAlertLevel(vitals),
    elapsedSec: 0,
  };
}

export function stepPhysiology(state: PhysiologyState, deltaSec: number): PhysiologyState {
  if (deltaSec <= 0) return state;

  let {
    hr,
    sbp,
    dbp,
    spo2,
    rr,
    etco2,
    temp,
    gcs,
    rhythm,
    capillaryRefillSec,
  } = state.vitals;

  let bloodLossMl = state.bloodLossMl;
  const dtMin = deltaSec / 60;

  // Uncontrolled active hemorrhage -> progressive hypovolemic shock
  if (state.bleedingRateMlPerMin > 0 && rhythm !== 'asystole') {
    const lost = state.bleedingRateMlPerMin * dtMin;
    bloodLossMl += lost;
    const shockFactor = lost / 100;
    sbp = clamp(sbp - shockFactor * 6.5, 0, 220);
    dbp = clamp(dbp - shockFactor * 4.2, 0, 140);
    hr = clamp(hr + shockFactor * 7.5, 0, 185);
    spo2 = clamp(spo2 - shockFactor * 1.4, 50, 100);
    capillaryRefillSec = clamp(capillaryRefillSec + shockFactor * 0.45, 1.2, 8);
    if (sbp < 70) gcs = clamp(gcs - 0.15 * deltaSec, 3, 15);
    if (sbp <= 42) {
      rhythm = 'asystole';
      hr = 0;
      sbp = 0;
      dbp = 0;
      etco2 = 4;
      gcs = 3;
    }
  }

  // Obstructed airway or severe anaphylaxis -> rapid desaturation & bronchospasm
  if (!state.airwayPatent && rhythm !== 'asystole') {
    spo2 = clamp(spo2 - 0.35 * deltaSec, 45, 100);
    rr = clamp(rr + 0.08 * deltaSec, 0, 42);
    hr = clamp(hr + 0.18 * deltaSec, 0, 175);
    if (spo2 < 65) {
      gcs = clamp(gcs - 0.1 * deltaSec, 3, 15);
    }
  }

  if (state.anaphylaxisActive && rhythm !== 'asystole') {
    sbp = clamp(sbp - 0.28 * deltaSec, 48, 220);
    dbp = clamp(dbp - 0.18 * deltaSec, 28, 140);
    spo2 = clamp(spo2 - 0.22 * deltaSec, 55, 100);
    hr = clamp(hr + 0.22 * deltaSec, 0, 175);
  }

  // Tension pneumothorax -> obstructive shock & hypoxia
  if (state.tensionPneumothorax && rhythm !== 'asystole') {
    sbp = clamp(sbp - 0.32 * deltaSec, 45, 220);
    dbp = clamp(dbp - 0.2 * deltaSec, 25, 140);
    spo2 = clamp(spo2 - 0.28 * deltaSec, 55, 100);
    hr = clamp(hr + 0.25 * deltaSec, 0, 180);
    rr = clamp(rr + 0.1 * deltaSec, 0, 44);
  }

  // Cardiac arrest dynamics
  if (rhythm === 'vfib' || rhythm === 'asystole') {
    sbp = 0;
    dbp = 0;
    hr = 0;
    rr = 0;
    etco2 = state.cprActive ? clamp(etco2 + 0.25 * deltaSec, 8, 22) : clamp(etco2 - 0.2 * deltaSec, 2, 12);
    spo2 = state.cprActive ? clamp(spo2 - 0.05 * deltaSec, 65, 92) : clamp(spo2 - 0.35 * deltaSec, 45, 100);
    gcs = 3;
  } else if (state.oxygenFlowLpm > 0 && state.airwayPatent && !state.tensionPneumothorax) {
    spo2 = clamp(spo2 + 0.14 * deltaSec, 50, 99);
  }

  const nextVitals: VitalSigns = {
    hr: Math.round(hr),
    sbp: Math.round(sbp),
    dbp: Math.round(dbp),
    map: computeMap(Math.round(sbp), Math.round(dbp)),
    spo2: Math.round(spo2),
    rr: Math.round(rr),
    etco2: Math.round(etco2),
    temp: Number(temp.toFixed(1)),
    gcs: Math.round(gcs),
    shockIndex: computeShockIndex(Math.round(hr), Math.round(sbp)),
    rhythm,
    capillaryRefillSec: Number(capillaryRefillSec.toFixed(1)),
  };

  return {
    ...state,
    vitals: nextVitals,
    bloodLossMl: Math.round(bloodLossMl),
    criticalAlert: evaluateAlertLevel(nextVitals),
    elapsedSec: Number((state.elapsedSec + deltaSec).toFixed(1)),
  };
}

/**
 * Generates realistic normalized ECG voltage sample (-1.0 to 1.2) for real-time Canvas monitors.
 */
export function sampleEcgWaveform(rhythm: RhythmType, timeSec: number, hr: number): number {
  if (rhythm === 'asystole') {
    return Math.sin(timeSec * 2.5) * 0.015;
  }

  if (rhythm === 'vfib') {
    return (
      Math.sin(timeSec * 29.0) * 0.32 +
      Math.sin(timeSec * 47.3 + 1.1) * 0.22 +
      Math.cos(timeSec * 19.7 + 2.4) * 0.18
    );
  }

  if (rhythm === 'vtach') {
    const period = 60 / Math.max(hr, 150);
    const phase = (timeSec % period) / period;
    return Math.sin(phase * Math.PI * 2) * 0.72 + Math.sin(phase * Math.PI * 4) * 0.22;
  }

  const effectiveHr = Math.max(hr, 35);
  const period = 60 / effectiveHr;
  const p = (timeSec % period) / period;

  // P wave
  if (p > 0.1 && p < 0.19) {
    const x = (p - 0.145) / 0.045;
    return 0.16 * Math.exp(-x * x * 3.2);
  }
  // Q dip
  if (p >= 0.22 && p < 0.245) {
    return -0.18 * Math.sin(((p - 0.22) / 0.025) * Math.PI);
  }
  // R spike
  if (p >= 0.245 && p < 0.285) {
    return 1.05 * Math.sin(((p - 0.245) / 0.04) * Math.PI);
  }
  // S dip
  if (p >= 0.285 && p < 0.32) {
    return -0.28 * Math.sin(((p - 0.285) / 0.035) * Math.PI);
  }
  // T wave
  if (p >= 0.44 && p < 0.6) {
    const x = (p - 0.52) / 0.08;
    return 0.28 * Math.exp(-x * x * 2.8);
  }

  return 0;
}

/**
 * Generates realistic pulse oximetry (plethysmograph) waveform with dicrotic notch.
 */
export function samplePlethWaveform(timeSec: number, hr: number, spo2: number): number {
  if (hr <= 0 || spo2 <= 0) return 0;
  const period = 60 / Math.max(hr, 35);
  const p = (timeSec % period) / period;
  const amplitude = clamp((spo2 - 55) / 45, 0.2, 1);

  const systolic = Math.exp(-Math.pow((p - 0.22) / 0.1, 2));
  const dicrotic = 0.42 * Math.exp(-Math.pow((p - 0.48) / 0.14, 2));
  return amplitude * (systolic + dicrotic) - 0.35;
}
