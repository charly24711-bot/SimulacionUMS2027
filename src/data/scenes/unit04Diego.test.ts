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

describe('Unidad 04 · Diego Villalba — suite integral de cierre', () => {
  const scene = getPatientSceneForUnit(4);

  it('define metadatos clínicos, signos vitales iniciales y los 5 clips de maniobras', () => {
    expect(scene.unitNumber).toBe(4);
    expect(scene.patientName).toBe('Diego Villalba');
    expect(scene.heartRate).toBe(132);
    expect(scene.spo2).toBe(93);
    expect(scene.respiratoryRate).toBe(28);
    expect(scene.bpText).toBe('80/48 mmHg');

    expect(scene.posterUrl).toBe('/assets/images/u04_paciente_diego_frame.jpg');
    expect(scene.idleVideoUrl).toBe('/assets/videos/u04_idle.mp4');
    expect(scene.examVideoUrl).toBe('/assets/videos/u04_exam_ausculta.mp4');
    expect(scene.glasgowVideoUrl).toBe('/assets/videos/u04_glasgow_ocular.mp4');
    expect(scene.glasgowOcularVideoUrl).toBe('/assets/videos/u04_glasgow_ocular.mp4');
    expect(scene.glasgowVerbalVideoUrl).toBe('/assets/videos/u04_glasgow_verbal.mp4');
    expect(scene.glasgowMotorVideoUrl).toBe('/assets/videos/u04_glasgow_motor.mp4');
    expect(scene.studyVideoUrl).toBe('/assets/videos/u04_estudio_toma.mp4');
  });

  it('tiene 10 preguntas completas (5 críticas, 2 secundarias, 3 distractores) con videos y voces M/F válidas', () => {
    expect(scene.questions).toHaveLength(10);

    const ids = scene.questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(10);

    const critical = scene.questions.filter((q) => q.category === 'critical');
    const secondary = scene.questions.filter((q) => q.category === 'secondary');
    const distractors = scene.questions.filter((q) => q.category === 'distractor');

    expect(critical).toHaveLength(5);
    expect(secondary).toHaveLength(2);
    expect(distractors).toHaveLength(3);

    for (const q of scene.questions) {
      expect(q.label.trim().length, `${q.id} label`).toBeGreaterThan(10);
      expect(q.doctorSpeech?.trim().length ?? 0, `${q.id} doctorSpeech`).toBeGreaterThan(10);
      expect(q.patientReply.trim().length, `${q.id} patientReply`).toBeGreaterThan(15);
      expect(q.clinicalClue.trim().length, `${q.id} clinicalClue`).toBeGreaterThan(15);
      expect(q.keywords.length, `${q.id} keywords`).toBeGreaterThanOrEqual(4);
      expect(q.responseVideoUrl, `${q.id} responseVideoUrl`).toMatch(/^\/assets\/videos\/u04_/);
      expect(q.responseVideoHasAudio, `${q.id} responseVideoHasAudio`).toBe(true);

      const maleUrl = resolveDoctorAudioUrl(q, 'M');
      const femaleUrl = resolveDoctorAudioUrl(q, 'F');
      expect(maleUrl).toMatch(/^\/assets\/audio\/u04_doc_m_/);
      expect(femaleUrl).toMatch(/^\/assets\/audio\/u04_doc_f_/);
      expect(maleUrl).not.toBe(femaleUrl);
    }
  });

  it('empareja cada pregunta del banco y consultas en texto libre con la respuesta esperada', () => {
    for (const q of scene.questions) {
      const res = resolveAutonomousPatientReply(scene, q.label);
      expect(res.matchedQuestionId, `label de ${q.id}`).toBe(q.id);
      expect(res.replyText).toBe(q.patientReply);
    }

    const freeTextCases: Array<{ prompt: string; expectedId: string }> = [
      { prompt: '¿Dónde le duele y cómo sale la sangre del muslo?', expectedId: 'u4-q1' },
      { prompt: '¿Tiene mareo, sed o visión borrosa por shock?', expectedId: 'u4-q2' },
      { prompt: '¿Puede hablar y toser o tiene algo atascado en la garganta?', expectedId: 'u4-q3' },
      { prompt: '¿Alguien puso torniquete o presión directa sobre el trapo?', expectedId: 'u4-q4' },
      { prompt: '¿Se golpeó la cabeza o siente el pie derecho dormido?', expectedId: 'u4-q5' },
      { prompt: '¿Es alérgico o toma anticoagulantes?', expectedId: 'u4-s1' },
      { prompt: '¿Cuándo fue su última ingesta o comida?', expectedId: 'u4-s2' },
      { prompt: '¿Tiene seguro laboral IPS en el taller?', expectedId: 'u4-d1' },
      { prompt: '¿Quiere tomar un vaso de agua?', expectedId: 'u4-d2' },
      { prompt: '¿Tiene la vacuna antitetánica al día?', expectedId: 'u4-d3' },
    ];

    for (const tc of freeTextCases) {
      const res = resolveAutonomousPatientReply(scene, tc.prompt);
      expect(res.matchedQuestionId, `free-text: "${tc.prompt}"`).toBe(tc.expectedId);
    }
  });

  it('evalúa correctamente la anamnesis (M1): cobertura total, omisiones y distractores', () => {
    const criticalIds = scene.questions.filter((q) => q.category === 'critical').map((q) => q.id);
    const distractorIds = scene.questions.filter((q) => q.category === 'distractor').map((q) => q.id);

    const empty = scoreAnamnesis(scene, [], []);
    expect(empty.criticalTotal).toBe(5);
    expect(empty.score).toBe(0);
    expect(empty.level).toBe('insuficiente');

    const perfect = scoreAnamnesis(scene, criticalIds, []);
    expect(perfect.coveragePercent).toBe(100);
    expect(perfect.score).toBe(100);
    expect(perfect.level).toBe('destacado');

    const withDistractors = scoreAnamnesis(scene, criticalIds, distractorIds);
    expect(withDistractors.distractors).toBe(3);
    expect(withDistractors.score).toBe(100 - 3 * DISTRACTOR_PENALTY);
  });

  it('evalúa correctamente el reconocimiento de hallazgos (M2): 5 clave + 2 secundarios y control de falsos positivos', () => {
    const findings = scene.findings ?? [];
    expect(findings).toHaveLength(7);

    const keyFindings = findings.filter((f) => f.isKey);
    expect(keyFindings).toHaveLength(5);

    const criticalIds = ['u4-q1', 'u4-q2', 'u4-q3', 'u4-q4', 'u4-q5'];
    const perfect = scoreFindings(
      findings,
      criticalIds,
      keyFindings.map((f) => f.id),
    );
    expect(perfect.recallPercent).toBe(100);
    expect(perfect.precisionPercent).toBe(100);
    expect(perfect.falsePositives).toHaveLength(0);
    expect(perfect.score).toBe(100);
    expect(perfect.level).toBe('destacado');

    const hallucinated = scoreFindings(findings, ['u4-q1'], ['u4-fc-arterial', 'u4-fc-shock']);
    expect(hallucinated.keyMarked).toBe(1);
    expect(hallucinated.falsePositives).toHaveLength(1);
    expect(hallucinated.score).toBe(20 - FALSE_POSITIVE_PENALTY);
  });

  it('valida estudios diagnósticos (4) y diagnóstico diferencial (1 correcto + 2 distractores)', () => {
    const studies = scene.diagnosticStudies ?? [];
    expect(studies).toHaveLength(4);
    expect(new Set(studies.map((s) => s.id)).size).toBe(4);
    for (const s of studies) {
      expect(s.result.trim().length).toBeGreaterThan(20);
    }

    const diffs = scene.differentialOptions ?? [];
    expect(diffs).toHaveLength(3);
    const correctDiffs = diffs.filter((d) => d.correct);
    expect(correctDiffs).toHaveLength(1);
    expect(correctDiffs[0].id).toBe('u4-dx-arterial');
    for (const d of diffs) {
      expect(d.feedback.trim().length).toBeGreaterThan(20);
    }
  });

  it('valida conductas (M3) y Opción A: secuencia clínica, penalizaciones, clips de consecuencia y monitor en vivo', () => {
    const conductas = scene.conductas ?? [];
    expect(conductas).toHaveLength(6);

    const perfect = scoreConducta(conductas, [
      'u4-cond-torniquete',
      'u4-cond-seme',
      'u4-cond-hipotermia',
    ]);
    expect(perfect.score).toBe(100);
    expect(perfect.level).toBe('destacado');
    expect(perfect.missing).toHaveLength(0);
    expect(perfect.selectedWrong).toHaveLength(0);
    expect(perfect.premature).toHaveLength(0);

    const premature = scoreConducta(conductas, ['u4-cond-seme']);
    expect(premature.premature).toHaveLength(1);
    expect(premature.score).toBe(Math.round((1 / 3) * 100 - PREMATURE_PENALTY));

    const wrong = scoreConducta(conductas, [
      'u4-cond-torniquete',
      'u4-cond-seme',
      'u4-cond-hipotermia',
      'u4-cond-aflojar',
    ]);
    expect(wrong.selectedWrong).toHaveLength(1);
    expect(wrong.score).toBe(100 - WRONG_PENALTY);

    const torniquete = conductas.find((c) => c.id === 'u4-cond-torniquete')!;
    expect(torniquete.actionVideoUrl).toBe('/assets/videos/u04_accion_ok.mp4');
    expect(torniquete.doctorAudioUrlMale).toBe('/assets/audio/u04_doc_m_accion_ok.mp3');
    expect(torniquete.doctorAudioUrlFemale).toBe('/assets/audio/u04_doc_f_accion_ok.mp3');
    expect(torniquete.vitalsAfter).toBeDefined();
    expect(torniquete.vitalsAfter!.heartRate).toBeLessThan(scene.heartRate);
    expect(torniquete.vitalsAfter!.spo2).toBeGreaterThan(scene.spo2);
    expect(torniquete.vitalsAfter!.respiratoryRate).toBeLessThan(scene.respiratoryRate);

    const wrongConductas = conductas.filter((c) => !c.correcta);
    expect(wrongConductas).toHaveLength(3);
    for (const wc of wrongConductas) {
      expect(wc.actionVideoUrl).toBe('/assets/videos/u04_accion_error.mp4');
      expect(wc.vitalsAfter, `${wc.id} vitalsAfter`).toBeDefined();
      expect(wc.vitalsAfter!.heartRate).toBeGreaterThan(scene.heartRate);
      expect(wc.vitalsAfter!.spo2).toBeLessThan(scene.spo2);
      expect(wc.vitalsAfter!.respiratoryRate).toBeGreaterThan(scene.respiratoryRate);
    }
  });
});
