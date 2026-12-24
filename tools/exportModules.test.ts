import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'vitest';
import { getPatientSceneForUnit } from '../src/data/scenes/patientScenes';
import { validateModule } from '../src/domain/curriculum/moduleStandard';

/**
 * Exporta los módulos publicados a JSON para armar el paquete de revisión.
 * Se ejecuta con: npx vitest run tools/exportModules.test.ts
 */
describe('export de módulos para revisión', () => {
  it('escribe el JSON de las unidades publicadas', () => {
    const units = [1, 2, 3];
    const out = units.map((unit) => {
      const s = getPatientSceneForUnit(unit);
      const v = validateModule(s);
      return {
        unitNumber: s.unitNumber,
        unitTitle: s.unitTitle,
        patientName: s.patientName,
        age: s.age,
        sex: s.sex,
        setting: s.settingLabel,
        chiefComplaint: s.chiefComplaint,
        initialSpeech: s.initialSpeech,
        vitals: {
          fc: s.heartRate,
          fr: s.respiratoryRate,
          spo2: s.spo2,
          pa: s.bpText,
        },
        standard: {
          ok: v.ok,
          score: v.score,
          counts: v.counts,
        },
        questions: (s.questions ?? []).map((q) => ({
          id: q.id,
          label: q.label,
          category: q.category ?? 'critical',
          patientReply: q.patientReply,
          clue: q.clinicalClue,
          keywords: q.keywords,
          hasVideo: Boolean(q.responseVideoUrl),
        })),
        findings: (s.findings ?? []).map((f) => ({
          label: f.label,
          isKey: f.isKey,
          clue: f.clue ?? '',
          triggers: f.triggerQuestionIds,
        })),
        studies: (s.diagnosticStudies ?? []).map((st) => ({
          label: st.label,
          tag: st.tag,
          result: st.result,
        })),
        differentials: (s.differentialOptions ?? []).map((d) => ({
          label: d.label,
          correct: d.correct,
          feedback: d.feedback,
        })),
      };
    });

    const target = path.resolve(process.cwd(), 'docs', 'instrumentos', 'revision-modulos.json');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, JSON.stringify(out, null, 2), 'utf8');
    // eslint-disable-next-line no-console
    console.log('exportado:', target, out.length, 'módulos');
  });
});
