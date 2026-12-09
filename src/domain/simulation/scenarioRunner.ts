import {
  clamp,
  computeMap,
  computeShockIndex,
  evaluateAlertLevel,
  stepPhysiology,
  type PhysiologyState,
  type RhythmType,
  type VitalSigns,
} from '../physiology/physiologyEngine';

export type InterventionCategory =
  | 'airway'
  | 'breathing'
  | 'circulation'
  | 'drugs'
  | 'diagnostics'
  | 'march';

export type InterventionVerdict =
  | 'critical_hit'
  | 'helpful'
  | 'neutral'
  | 'premature'
  | 'harmful';

export interface InterventionEffect {
  hrDelta?: number;
  sbpDelta?: number;
  dbpDelta?: number;
  spo2Delta?: number;
  rrDelta?: number;
  etco2Delta?: number;
  gcsDelta?: number;
  capillaryRefillDelta?: number;
  setRhythm?: RhythmType;
  stopBleeding?: boolean;
  openAirway?: boolean;
  relievePneumothorax?: boolean;
  treatAnaphylaxis?: boolean;
  startCpr?: boolean;
  oxygenFlowLpm?: number;
}

export interface ClinicalIntervention {
  id: string;
  label: string;
  category: InterventionCategory;
  marchStage?: 'M' | 'A' | 'R' | 'C' | 'H';
  description: string;
  isCritical: boolean;
  isHarmful?: boolean;
  requiresIds?: string[];
  requiresRhythm?: RhythmType[];
  prematurePenaltyFeedback?: string;
  harmfulFeedback?: string;
  successFeedback?: string;
  guidelineCitation: string;
  flashcardId?: string;
  effects: InterventionEffect;
}

export interface ClinicalScenario {
  id: string;
  title: string;
  subtitle: string;
  mode: 'sala-roja' | 'march';
  courseCode: string;
  unitRef: string;
  guidelineRef: string;
  difficulty: 'Intermedio' | 'Avanzado' | 'Crítico';
  durationLimitSec: number;
  patientSummary: string;
  kineticMechanism?: string;
  initialPhysiology: PhysiologyState;
  interventions: ClinicalIntervention[];
}

export interface TimelineEvent {
  id: string;
  elapsedSec: number;
  interventionId: string;
  label: string;
  verdict: InterventionVerdict;
  feedback: string;
  guidelineCitation: string;
  vitalsSnapshot: VitalSigns;
}

export type SessionStatus = 'running' | 'stabilized' | 'failed' | 'ended';

export interface SimulationSession {
  scenarioId: string;
  status: SessionStatus;
  physiology: PhysiologyState;
  completedIds: string[];
  achievedCriticalIds: string[];
  errorFlashcardIds: string[];
  timeline: TimelineEvent[];
  outcomeMessage: string;
}

export function createSimulationSession(scenario: ClinicalScenario): SimulationSession {
  return {
    scenarioId: scenario.id,
    status: 'running',
    physiology: {
      ...scenario.initialPhysiology,
      vitals: { ...scenario.initialPhysiology.vitals },
    },
    completedIds: [],
    achievedCriticalIds: [],
    errorFlashcardIds: [],
    timeline: [],
    outcomeMessage: '',
  };
}

function applyPhysiologyEffects(
  state: PhysiologyState,
  effect: InterventionEffect,
): PhysiologyState {
  const v = state.vitals;
  const rhythm = effect.setRhythm ?? v.rhythm;

  let hr = clamp(v.hr + (effect.hrDelta ?? 0), 0, 195);
  let sbp = clamp(v.sbp + (effect.sbpDelta ?? 0), 0, 220);
  let dbp = clamp(v.dbp + (effect.dbpDelta ?? 0), 0, 140);
  const spo2 = clamp(v.spo2 + (effect.spo2Delta ?? 0), 45, 100);
  const rr = clamp(v.rr + (effect.rrDelta ?? 0), 0, 44);
  const etco2 = clamp(v.etco2 + (effect.etco2Delta ?? 0), 4, 65);
  const gcs = clamp(v.gcs + (effect.gcsDelta ?? 0), 3, 15);
  const cap = clamp(v.capillaryRefillSec + (effect.capillaryRefillDelta ?? 0), 1.2, 8);

  if (rhythm === 'sinus' && v.rhythm === 'vfib') {
    hr = Math.max(hr, 82);
    sbp = Math.max(sbp, 106);
    dbp = Math.max(dbp, 68);
  }

  const nextVitals: VitalSigns = {
    hr: Math.round(hr),
    sbp: Math.round(sbp),
    dbp: Math.round(dbp),
    map: computeMap(Math.round(sbp), Math.round(dbp)),
    spo2: Math.round(spo2),
    rr: Math.round(rr),
    etco2: Math.round(etco2),
    temp: v.temp,
    gcs: Math.round(gcs),
    shockIndex: computeShockIndex(Math.round(hr), Math.round(sbp)),
    rhythm,
    capillaryRefillSec: Number(cap.toFixed(1)),
  };

  return {
    ...state,
    vitals: nextVitals,
    bleedingRateMlPerMin: effect.stopBleeding ? 0 : state.bleedingRateMlPerMin,
    airwayPatent: effect.openAirway ? true : state.airwayPatent,
    tensionPneumothorax: effect.relievePneumothorax ? false : state.tensionPneumothorax,
    anaphylaxisActive: effect.treatAnaphylaxis ? false : state.anaphylaxisActive,
    cprActive: effect.startCpr ? true : state.cprActive,
    oxygenFlowLpm: effect.oxygenFlowLpm ?? state.oxygenFlowLpm,
    criticalAlert: evaluateAlertLevel(nextVitals),
  };
}

export function applyIntervention(
  session: SimulationSession,
  interventionId: string,
  scenario?: ClinicalScenario,
): SimulationSession {
  // Note: scenario lookup can be passed directly; for ergonomic testing we also support embedded registry fallback
  if (!scenario) {
    throw new Error('Scenario definition is required to apply intervention.');
  }
  if (session.status === 'failed' || session.status === 'ended') return session;

  const action = scenario.interventions.find((i) => i.id === interventionId);
  if (!action) return session;

  const errorFlashcardIds = [...session.errorFlashcardIds];
  const recordFlashcard = (id?: string) => {
    if (id && !errorFlashcardIds.includes(id)) {
      errorFlashcardIds.push(id);
    }
  };

  // 1. Check harmful action
  if (action.isHarmful) {
    const nextPhys = applyPhysiologyEffects(session.physiology, action.effects);
    recordFlashcard(action.flashcardId);
    const event: TimelineEvent = {
      id: `evt-${session.timeline.length + 1}`,
      elapsedSec: nextPhys.elapsedSec,
      interventionId: action.id,
      label: action.label,
      verdict: 'harmful',
      feedback: action.harmfulFeedback ?? 'Intervención contraindicada en este contexto clínico.',
      guidelineCitation: action.guidelineCitation,
      vitalsSnapshot: nextPhys.vitals,
    };
    return {
      ...session,
      physiology: nextPhys,
      errorFlashcardIds,
      timeline: [...session.timeline, event],
    };
  }

  // 2. Check prerequisite sequence (e.g., MARCH M before A/R/C, or rhythm check before shock)
  const missingPrereqs = (action.requiresIds ?? []).filter(
    (reqId) => !session.completedIds.includes(reqId),
  );
  const wrongRhythm =
    action.requiresRhythm && !action.requiresRhythm.includes(session.physiology.vitals.rhythm);

  if (missingPrereqs.length > 0 || wrongRhythm) {
    recordFlashcard(action.flashcardId);
    const event: TimelineEvent = {
      id: `evt-${session.timeline.length + 1}`,
      elapsedSec: session.physiology.elapsedSec,
      interventionId: action.id,
      label: action.label,
      verdict: 'premature',
      feedback:
        action.prematurePenaltyFeedback ??
        'Secuencia prematura: resuelva primero la amenaza vital prioritaria del protocolo.',
      guidelineCitation: action.guidelineCitation,
      vitalsSnapshot: session.physiology.vitals,
    };
    return {
      ...session,
      errorFlashcardIds,
      timeline: [...session.timeline, event],
    };
  }

  // 3. Apply valid intervention
  const alreadyCompleted = session.completedIds.includes(action.id);
  const nextPhys = alreadyCompleted
    ? session.physiology
    : applyPhysiologyEffects(session.physiology, action.effects);

  const completedIds = alreadyCompleted
    ? session.completedIds
    : [...session.completedIds, action.id];

  const achievedCriticalIds =
    action.isCritical && !session.achievedCriticalIds.includes(action.id)
      ? [...session.achievedCriticalIds, action.id]
      : session.achievedCriticalIds;

  const verdict: InterventionVerdict = action.isCritical ? 'critical_hit' : 'helpful';
  const event: TimelineEvent = {
    id: `evt-${session.timeline.length + 1}`,
    elapsedSec: nextPhys.elapsedSec,
    interventionId: action.id,
    label: action.label,
    verdict,
    feedback:
      action.successFeedback ??
      (action.isCritical
        ? 'Acción crítica ejecutada oportunamente según guía clínica.'
        : 'Intervención de soporte aplicada correctamente.'),
    guidelineCitation: action.guidelineCitation,
    vitalsSnapshot: nextPhys.vitals,
  };

  // Check if all critical interventions are completed and patient is no longer in arrest
  const totalCriticalIds = scenario.interventions
    .filter((i) => i.isCritical)
    .map((i) => i.id);
  const allCriticalDone = totalCriticalIds.every((id) => achievedCriticalIds.includes(id));
  const stabilized =
    allCriticalDone &&
    nextPhys.bleedingRateMlPerMin === 0 &&
    !nextPhys.tensionPneumothorax &&
    !nextPhys.anaphylaxisActive &&
    nextPhys.airwayPatent &&
    nextPhys.vitals.rhythm !== 'vfib' &&
    nextPhys.vitals.rhythm !== 'asystole';

  return {
    ...session,
    status: stabilized ? 'stabilized' : session.status,
    physiology: nextPhys,
    completedIds,
    achievedCriticalIds,
    errorFlashcardIds,
    timeline: [...session.timeline, event],
    outcomeMessage: stabilized
      ? 'Paciente estabilizado hemodinámicamente. Todas las acciones críticas completadas.'
      : session.outcomeMessage,
  };
}

export function tickSimulation(
  session: SimulationSession,
  scenario: ClinicalScenario,
  deltaSec: number,
): SimulationSession {
  if (session.status === 'failed' || session.status === 'ended') return session;

  const nextPhys = stepPhysiology(session.physiology, deltaSec);

  if (nextPhys.elapsedSec >= scenario.durationLimitSec) {
    return {
      ...session,
      status: 'ended',
      physiology: nextPhys,
      outcomeMessage: 'Tiempo límite del escenario alcanzado. Revise el Debriefing INACSL/PEARLS.',
    };
  }

  if (
    nextPhys.vitals.rhythm === 'asystole' &&
    scenario.initialPhysiology.vitals.rhythm !== 'asystole' &&
    scenario.initialPhysiology.vitals.rhythm !== 'vfib'
  ) {
    return {
      ...session,
      status: 'failed',
      physiology: nextPhys,
      outcomeMessage:
        'Deterioro crítico irreversible a asistolia por demora en el control de la causa primaria.',
    };
  }

  return {
    ...session,
    physiology: nextPhys,
  };
}
