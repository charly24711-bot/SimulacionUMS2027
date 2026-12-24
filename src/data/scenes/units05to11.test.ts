import { describe, expect, it } from 'vitest';
import { getPatientSceneForUnit } from './patientScenes';
import {
  resolveAutonomousPatientReply,
  resolveDoctorAudioUrl,
} from '../../domain/dialogue/patientDialogue';
import {
  DISTRACTOR_PENALTY,
  scoreAnamnesis,
} from '../../domain/dialogue/anamnesisScoring';
import {
  FALSE_POSITIVE_PENALTY,
  scoreFindings,
} from '../../domain/dialogue/findingRecognition';
import {
  PREMATURE_PENALTY,
  WRONG_PENALTY,
  scoreConducta,
} from '../../domain/simulation/conducta';
import { getExpectedGlasgowForScene } from '../../domain/clinical/glasgowScale';
import { validateModule } from '../../domain/curriculum/moduleStandard';

interface UnitSpecExpectation {
  unitNumber: number;
  patientName: string;
  expectedGlasgowTotal: number;
  expectedPoster: string;
  correctDxId: string;
  primaryConductaId: string;
  dependentConductaId: string;
  wrongConductaId: string;
  sampleFreeText: Array<{ prompt: string; expectedId: string }>;
}

const UNITS_05_TO_11: UnitSpecExpectation[] = [
  {
    unitNumber: 5,
    patientName: 'Elena Duarte',
    expectedGlasgowTotal: 14,
    expectedPoster: '/assets/images/u05_paciente_elena_frame.jpg',
    correctDxId: 'u5-dx-sca-fv',
    primaryConductaId: 'u5-cond-codigo-azul',
    dependentConductaId: 'u5-cond-reposo',
    wrongConductaId: 'u5-cond-caminar',
    sampleFreeText: [
      { prompt: '¿Cómo es el dolor en el pecho y hacia dónde se irradia?', expectedId: 'u5-q1' },
      { prompt: '¿Tiene hipertensión, fuma o antecedentes cardíacos?', expectedId: 'u5-q2' },
      { prompt: '¿Siente palpitaciones, falta de aire o desmayo?', expectedId: 'u5-q3' },
    ],
  },
  {
    unitNumber: 6,
    patientName: 'Carlos Méndez',
    expectedGlasgowTotal: 13,
    expectedPoster: '/assets/images/u06_paciente_carlos_frame.jpg',
    correctDxId: 'u6-dx-neumotorax',
    primaryConductaId: 'u6-cond-codigo-rojo',
    dependentConductaId: 'u6-cond-descompresion',
    wrongConductaId: 'u6-cond-rx',
    sampleFreeText: [
      { prompt: '¿Golpeó el lado derecho del pecho contra el volante?', expectedId: 'u6-q1' },
      { prompt: '¿Tiene asimetría torácica y presión en el cuello yugular?', expectedId: 'u6-q2' },
      { prompt: '¿Ve manchas negras o tiene las manos frías por shock?', expectedId: 'u6-q3' },
    ],
  },
  {
    unitNumber: 7,
    patientName: 'Andrés Giménez',
    expectedGlasgowTotal: 15,
    expectedPoster: '/assets/images/u07_paciente_andres_frame.jpg',
    correctDxId: 'u7-dx-fractura-cerrada',
    primaryConductaId: 'u7-cond-inmovilizar',
    dependentConductaId: 'u7-cond-pulso-distal',
    wrongConductaId: 'u7-cond-traccionar',
    sampleFreeText: [
      { prompt: '¿Desde qué altura de la escalera cayó al suelo?', expectedId: 'u7-q1' },
      { prompt: '¿Siente hormigueo en los dedos o pulso distal en la mano?', expectedId: 'u7-q2' },
      { prompt: '¿Cuál es su mano dominante y trabajo manual?', expectedId: 'u7-s1' },
    ],
  },
  {
    unitNumber: 8,
    patientName: 'Jorge Vera',
    expectedGlasgowTotal: 14,
    expectedPoster: '/assets/images/u08_paciente_jorge_frame.jpg',
    correctDxId: 'u8-dx-inhalacion',
    primaryConductaId: 'u8-cond-via-aerea',
    dependentConductaId: 'u8-cond-cubrir-esteril',
    wrongConductaId: 'u8-cond-hielo',
    sampleFreeText: [
      { prompt: '¿Respiró humo negro con flema oscura y voz ronca?', expectedId: 'u8-q1' },
      { prompt: '¿Estimar extensión con Regla de los 9 de Wallace y ampollas?', expectedId: 'u8-q3' },
      { prompt: '¿Tiene anillos o reloj en la muñeca quemada?', expectedId: 'u8-q5' },
    ],
  },
  {
    unitNumber: 9,
    patientName: 'Gabriel Acosta',
    expectedGlasgowTotal: 13,
    expectedPoster: '/assets/images/u09_paciente_gabriel_frame.jpg',
    correctDxId: 'u9-dx-anafilaxia',
    primaryConductaId: 'u9-cond-adrenalina',
    dependentConductaId: 'u9-cond-supino',
    wrongConductaId: 'u9-cond-antihistaminico',
    sampleFreeText: [
      { prompt: '¿Qué antibiótico amoxicilina recibió y cuándo salieron las ronchas?', expectedId: 'u9-q1' },
      { prompt: '¿Siente estridor, silbido y lengua hinchada en la garganta?', expectedId: 'u9-q2' },
      { prompt: '¿Toma betabloqueantes o IECA diariamente?', expectedId: 'u9-s1' },
    ],
  },
  {
    unitNumber: 10,
    patientName: 'Camila Rojas',
    expectedGlasgowTotal: 15,
    expectedPoster: '/assets/images/u10_paciente_camila_frame.jpg',
    correctDxId: 'u10-dx-expulsivo',
    primaryConductaId: 'u10-cond-recepcion',
    dependentConductaId: 'u10-cond-apgar',
    wrongConductaId: 'u10-cond-cruzar-piernas',
    sampleFreeText: [
      { prompt: '¿Es su primer parto y salió líquido amniótico claro?', expectedId: 'u10-q1' },
      { prompt: '¿Cuál es su grupo sanguíneo, factor Rh y carnet perinatal?', expectedId: 'u10-s1' },
      { prompt: '¿Cada cuántos minutos son las contracciones y ganas de pujar?', expectedId: 'u10-q4' },
    ],
  },
  {
    unitNumber: 11,
    patientName: 'Ramón Paredes',
    expectedGlasgowTotal: 15,
    expectedPoster: '/assets/images/u11_paciente_ramon_frame.jpg',
    correctDxId: 'u11-dx-cervical',
    primaryConductaId: 'u11-cond-inmovilizar',
    dependentConductaId: 'u11-cond-traslado',
    wrongConductaId: 'u11-cond-auto-particular',
    sampleFreeText: [
      { prompt: '¿Dónde siente el dolor en línea media de la nuca cervical?', expectedId: 'u11-q1' },
      { prompt: '¿Siente corriente eléctrica y hormigueo en dedos de manos y pies?', expectedId: 'u11-q2' },
      { prompt: '¿Algún testigo intentó moverlo o sentarlo antes?', expectedId: 'u11-s2' },
    ],
  },
];

describe('Unidades 05 a 11 — suite integral de módulos clínicos MED303', () => {
  for (const spec of UNITS_05_TO_11) {
    const unitTag = `U${String(spec.unitNumber).padStart(2, '0')}`;

    describe(`${unitTag} · ${spec.patientName}`, () => {
      const scene = getPatientSceneForUnit(spec.unitNumber);

      it('cumple al 100% el estándar de módulo y define póster clínico válido', () => {
        expect(scene.unitNumber).toBe(spec.unitNumber);
        expect(scene.patientName).toBe(spec.patientName);
        expect(scene.posterUrl).toBe(spec.expectedPoster);

        const validation = validateModule(scene);
        const errors = validation.issues.filter((i) => i.severity === 'error');
        expect(errors).toEqual([]);
        expect(validation.ok).toBe(true);
        expect(validation.score).toBe(100);
      });

      it('define 10 preguntas (5 críticas, 2 secundarias, 3 distractores) con voces M/F válidas y matching exacto', () => {
        expect(scene.questions).toHaveLength(10);
        expect(new Set(scene.questions.map((q) => q.id)).size).toBe(10);

        const critical = scene.questions.filter((q) => q.category === 'critical');
        const secondary = scene.questions.filter((q) => q.category === 'secondary');
        const distractors = scene.questions.filter((q) => q.category === 'distractor');

        expect(critical).toHaveLength(5);
        expect(secondary).toHaveLength(2);
        expect(distractors).toHaveLength(3);

        const unitPrefix = `u${String(spec.unitNumber).padStart(2, '0')}`;
        for (const q of scene.questions) {
          expect(q.label.trim().length, `${q.id} label`).toBeGreaterThan(10);
          expect(q.doctorSpeech?.trim().length ?? 0, `${q.id} doctorSpeech`).toBeGreaterThan(10);
          expect(q.patientReply.trim().length, `${q.id} patientReply`).toBeGreaterThan(15);
          expect(q.clinicalClue.trim().length, `${q.id} clinicalClue`).toBeGreaterThan(15);
          expect(q.keywords.length, `${q.id} keywords`).toBeGreaterThanOrEqual(4);

          const maleUrl = resolveDoctorAudioUrl(q, 'M');
          const femaleUrl = resolveDoctorAudioUrl(q, 'F');
          expect(maleUrl).toMatch(new RegExp(`^/assets/audio/${unitPrefix}_doc_m_`));
          expect(femaleUrl).toMatch(new RegExp(`^/assets/audio/${unitPrefix}_doc_f_`));
          expect(maleUrl).not.toBe(femaleUrl);

          const exact = resolveAutonomousPatientReply(scene, q.label);
          expect(exact.matchedQuestionId, `label exacto ${q.id}`).toBe(q.id);
        }

        for (const tc of spec.sampleFreeText) {
          const free = resolveAutonomousPatientReply(scene, tc.prompt);
          expect(free.matchedQuestionId, `free-text "${tc.prompt}"`).toBe(tc.expectedId);
        }
      });

      it('evalúa M1 anamnesis, M2 hallazgos (7 con 5 clave), 4 estudios, 3 diferenciales y Glasgow dedicado', () => {
        const criticalIds = scene.questions.filter((q) => q.category === 'critical').map((q) => q.id);
        const distractorIds = scene.questions.filter((q) => q.category === 'distractor').map((q) => q.id);

        expect(scoreAnamnesis(scene, criticalIds, []).score).toBe(100);
        expect(scoreAnamnesis(scene, criticalIds, distractorIds).score).toBe(
          100 - 3 * DISTRACTOR_PENALTY,
        );

        const findings = scene.findings ?? [];
        const keyFindings = findings.filter((f) => f.isKey);
        expect(findings).toHaveLength(7);
        expect(keyFindings).toHaveLength(5);

        const perfectM2 = scoreFindings(
          findings,
          criticalIds,
          keyFindings.map((f) => f.id),
        );
        expect(perfectM2.score).toBe(100);
        expect(perfectM2.falsePositives).toHaveLength(0);

        const fpM2 = scoreFindings(findings, [criticalIds[0]], [keyFindings[0].id, keyFindings[1].id]);
        expect(fpM2.falsePositives).toHaveLength(1);
        expect(fpM2.score).toBe(20 - FALSE_POSITIVE_PENALTY);

        expect(scene.diagnosticStudies ?? []).toHaveLength(4);
        const diffs = scene.differentialOptions ?? [];
        expect(diffs).toHaveLength(3);
        const correctDiffs = diffs.filter((d) => d.correct);
        expect(correctDiffs).toHaveLength(1);
        expect(correctDiffs[0].id).toBe(spec.correctDxId);

        const glasgow = getExpectedGlasgowForScene(scene);
        expect(glasgow.total).toBe(spec.expectedGlasgowTotal);
        expect(glasgow.eye + glasgow.verbal + glasgow.motor).toBe(spec.expectedGlasgowTotal);
      });

      it('valida M3 conductas: secuencia clínica, penalizaciones, voces de acción y reacción fisiológica del monitor', () => {
        const conductas = scene.conductas ?? [];
        expect(conductas).toHaveLength(6);

        const correctIds = conductas.filter((c) => c.correcta).map((c) => c.id);
        expect(correctIds).toHaveLength(3);

        const perfect = scoreConducta(conductas, correctIds);
        expect(perfect.score).toBe(100);
        expect(perfect.level).toBe('destacado');

        const premature = scoreConducta(conductas, [spec.dependentConductaId]);
        expect(premature.premature).toHaveLength(1);
        expect(premature.score).toBe(Math.round((1 / 3) * 100 - PREMATURE_PENALTY));

        const wrong = scoreConducta(conductas, [...correctIds, spec.wrongConductaId]);
        expect(wrong.selectedWrong).toHaveLength(1);
        expect(wrong.score).toBe(100 - WRONG_PENALTY);

        const primary = conductas.find((c) => c.id === spec.primaryConductaId)!;
        expect(primary.vitalsAfter).toBeDefined();
        expect(primary.vitalsAfter!.spo2).toBeGreaterThanOrEqual(scene.spo2);
        expect(primary.vitalsAfter!.heartRate).toBeLessThan(scene.heartRate);
        expect(primary.doctorAudioUrlMale).toBeDefined();
        expect(primary.doctorAudioUrlFemale).toBeDefined();

        const wrongOpts = conductas.filter((c) => !c.correcta);
        expect(wrongOpts).toHaveLength(3);
        for (const wc of wrongOpts) {
          expect(wc.vitalsAfter, `${wc.id} vitalsAfter`).toBeDefined();
          expect(wc.vitalsAfter!.spo2).toBeLessThan(scene.spo2);
        }
      });
    });
  }

  it('las unidades nuevas U07-U11 no repiten plantilla idéntica de secundarias (alergias/comida)', () => {
    const secondaryLabels = [7, 8, 9, 10, 11].flatMap((u) =>
      getPatientSceneForUnit(u)
        .questions.filter((q) => q.category === 'secondary')
        .map((q) => q.label.toLowerCase()),
    );
    expect(new Set(secondaryLabels).size).toBe(10);
    const allergyCount = secondaryLabels.filter((l) => l.includes('alergia')).length;
    const mealCount = secondaryLabels.filter((l) => l.includes('comió')).length;
    expect(allergyCount).toBeLessThanOrEqual(1);
    expect(mealCount).toBeLessThanOrEqual(1);
  });
});
