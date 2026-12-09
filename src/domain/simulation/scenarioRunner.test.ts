import { describe, expect, it } from 'vitest';
import { createInitialPhysiology } from '../physiology/physiologyEngine';
import {
  applyIntervention,
  createSimulationSession,
  type ClinicalScenario,
} from './scenarioRunner';
import { generateDebriefingReport, toUpmsGrade } from '../debriefing/debriefingEngine';
import { enqueueSimulationErrorCards, scheduleCard } from '../study/fsrsEngine';

const sampleScenario: ClinicalScenario = {
  id: 'test-hemorrhage',
  title: 'Hemorragia Masiva en Extremidad',
  subtitle: 'Trauma arterial femoral por accidente de tránsito',
  mode: 'sala-roja',
  courseCode: 'MED303',
  unitRef: 'Unidad 4 y 6',
  guidelineRef: 'AHA/ARC 2024 · ATLS 10ª ed. · PHTLS',
  difficulty: 'Crítico',
  durationLimitSec: 300,
  patientSummary: 'Varón de 26 años con sangrado pulsátil en muslo derecho.',
  initialPhysiology: createInitialPhysiology({
    hr: 128,
    sbp: 82,
    dbp: 50,
    spo2: 94,
    rr: 26,
    etco2: 30,
    temp: 35.8,
    gcs: 13,
    rhythm: 'sinus_tachy',
    capillaryRefillSec: 4.2,
    bleedingRateMlPerMin: 260,
    airwayPatent: true,
  }),
  interventions: [
    {
      id: 'tourniquet',
      label: 'Aplicar torniquete proximal',
      category: 'circulation',
      description: 'Control inmediato de hemorragia exsanguinante.',
      isCritical: true,
      guidelineCitation: 'AHA/ARC 2024 · Stop the Bleed',
      flashcardId: 'fc-hemorragia-torniquete',
      effects: {
        stopBleeding: true,
        hrDelta: -18,
        sbpDelta: 16,
        dbpDelta: 10,
      },
    },
    {
      id: 'iv-fluids',
      label: 'Reanimación con cristaloides tibios',
      category: 'circulation',
      description: 'Bolo balanceado tras control del foco hemorrágico.',
      isCritical: true,
      requiresIds: ['tourniquet'],
      prematurePenaltyFeedback: 'Reanimar con volumen antes de frenar el sangrado masivo aumenta la pérdida hemática.',
      guidelineCitation: 'ATLS 10ª ed. · Shock Hipovolémico',
      flashcardId: 'fc-shock-indice',
      effects: {
        hrDelta: -16,
        sbpDelta: 18,
        dbpDelta: 10,
        spo2Delta: 3,
      },
    },
    {
      id: 'sedation-wrong',
      label: 'Administrar sedación profunda sin vía aérea',
      category: 'drugs',
      description: 'Intervención contraindicada en shock hipovolémico no controlado.',
      isCritical: false,
      isHarmful: true,
      harmfulFeedback: 'La sedación profunda agrava la hipotensión y deprime el impulso ventilatorio.',
      guidelineCitation: 'ATLS 10ª ed.',
      flashcardId: 'fc-shock-indice',
      effects: {
        sbpDelta: -20,
        spo2Delta: -8,
      },
    },
  ],
};

describe('scenarioRunner + debriefingEngine + fsrsEngine', () => {
  it('flags premature intervention before hemorrhage control and rewards proper sequence', () => {
    let session = createSimulationSession(sampleScenario);

    // Attempt IV fluids before tourniquet -> premature
    session = applyIntervention(session, 'iv-fluids', sampleScenario);
    expect(session.timeline[0].verdict).toBe('premature');
    expect(session.errorFlashcardIds).toContain('fc-shock-indice');

    // Now apply tourniquet -> stops bleeding and achieves critical hit
    session = applyIntervention(session, 'tourniquet', sampleScenario);
    expect(session.physiology.bleedingRateMlPerMin).toBe(0);
    expect(session.timeline[1].verdict).toBe('critical_hit');

    // Apply IV fluids again now that prerequisite is met
    session = applyIntervention(session, 'iv-fluids', sampleScenario);
    expect(session.timeline[2].verdict).toBe('critical_hit');
    expect(session.physiology.vitals.sbp).toBeGreaterThan(100);
  });

  it('computes official UPMS 1-5 grading scale and INACSL/PEARLS debriefing report', () => {
    expect(toUpmsGrade(59)).toEqual({ numeric: 1, label: 'UNO' });
    expect(toUpmsGrade(60)).toEqual({ numeric: 2, label: 'DOS' });
    expect(toUpmsGrade(75)).toEqual({ numeric: 3, label: 'TRES' });
    expect(toUpmsGrade(88)).toEqual({ numeric: 4, label: 'CUATRO' });
    expect(toUpmsGrade(95)).toEqual({ numeric: 5, label: 'CINCO' });

    let session = createSimulationSession(sampleScenario);
    session = applyIntervention(session, 'tourniquet', sampleScenario);
    session = applyIntervention(session, 'sedation-wrong', sampleScenario);

    const report = generateDebriefingReport(session, sampleScenario, 'Estudiante UPMS');
    expect(report.criticalActionsAchieved.map((a) => a.id)).toContain('tourniquet');
    expect(report.criticalActionsMissed.map((a) => a.id)).toContain('iv-fluids');
    expect(report.harmfulOrPrematureActions).toHaveLength(1);
    expect(report.recommendedFlashcardIds).toContain('fc-shock-indice');
    expect(report.pearls.analysis.length).toBeGreaterThan(0);
  });

  it('schedules FSRS cards and prioritizes simulation errors immediately', () => {
    const now = new Date('2026-12-02T15:00:00Z');
    const deck = enqueueSimulationErrorCards({}, ['fc-hemorragia-torniquete'], now);
    expect(deck['fc-hemorragia-torniquete'].source).toBe('simulation_error');
    expect(deck['fc-hemorragia-torniquete'].dueAtIso).toBe(now.toISOString());

    const reviewed = scheduleCard(deck['fc-hemorragia-torniquete'], 'good', now);
    expect(reviewed.reps).toBe(1);
    expect(reviewed.stabilityDays).toBeGreaterThan(0);
    expect(new Date(reviewed.dueAtIso).getTime()).toBeGreaterThan(now.getTime());
  });

  it('allows complementary interventions when stabilized while blocking failed/ended sessions', () => {
    const scenarioWithBonus: ClinicalScenario = {
      ...sampleScenario,
      interventions: [
        ...sampleScenario.interventions,
        {
          id: 'warm-blanket',
          label: 'Aplicar manta térmica',
          category: 'circulation',
          description: 'Prevención de hipotermia post-estabilización.',
          isCritical: false,
          guidelineCitation: 'ATLS 10ª ed.',
          effects: { hrDelta: -2 },
        },
      ],
    };

    let session = createSimulationSession(scenarioWithBonus);
    session = applyIntervention(session, 'tourniquet', scenarioWithBonus);
    session = applyIntervention(session, 'iv-fluids', scenarioWithBonus);
    expect(session.status).toBe('stabilized');

    const afterBonus = applyIntervention(session, 'warm-blanket', scenarioWithBonus);
    expect(afterBonus.completedIds).toContain('warm-blanket');

    const endedSession = { ...afterBonus, status: 'ended' as const };
    const afterEnded = applyIntervention(endedSession, 'sedation-wrong', scenarioWithBonus);
    expect(afterEnded.timeline).toHaveLength(afterBonus.timeline.length);
  });
});
