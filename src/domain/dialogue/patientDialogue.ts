export type CameraPreset = 'overview' | 'face' | 'chest' | 'focal';

export type PatientPosture =
  | 'distressed_chest'
  | 'hemorrhage_leg'
  | 'anaphylaxis_airway'
  | 'trauma_supine'
  | 'seated_alert';

export type FocalZone = 'chest' | 'thigh_right' | 'neck_airway' | 'head' | 'arm_left';

export interface PatientQuestionOption {
  id: string;
  label: string;
  keywords: string[];
  patientReply: string;
  clinicalClue: string;
  cameraPreset: CameraPreset;
}

export interface PatientSceneSpec {
  unitNumber: number;
  unitTitle: string;
  patientName: string;
  age: number;
  sex: 'M' | 'F';
  settingLabel: string;
  chiefComplaint: string;
  initialSpeech: string;
  posture: PatientPosture;
  focalZone: FocalZone;
  focalLabel: string;
  respiratoryRate: number;
  heartRate: number;
  spo2: number;
  bpText: string;
  perfusionState: 'normal' | 'pale' | 'cyanotic';
  videoUrl?: string;
  posterUrl?: string;
  introAudioUrl?: string;
  scenarioMode: 'sala-roja' | 'march';
  scenarioId: string;
  questions: PatientQuestionOption[];
}

export interface PatientDialogueResponse {
  replyText: string;
  clinicalClue: string;
  cameraPreset: CameraPreset;
  matchedQuestionId?: string;
}

/**
 * Clean Hexagonal Port for patient conversation.
 * Default implementation runs 100% autonomously in browser (0 TrueNAS load);
 * can be swapped with a Gemini API proxy adapter without modifying 3D UI.
 */
export interface PatientDialogueProvider {
  ask(scene: PatientSceneSpec, input: string): Promise<PatientDialogueResponse>;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function resolveAutonomousPatientReply(
  scene: PatientSceneSpec,
  userQuestion: string,
): PatientDialogueResponse {
  const norm = normalize(userQuestion);

  for (const option of scene.questions) {
    if (
      norm === normalize(option.label) ||
      option.keywords.some((kw) => norm.includes(normalize(kw)))
    ) {
      return {
        replyText: option.patientReply,
        clinicalClue: option.clinicalClue,
        cameraPreset: option.cameraPreset,
        matchedQuestionId: option.id,
      };
    }
  }

  return {
    replyText: `Doctor, me siento muy agitado... ${scene.chiefComplaint}. Por favor revíseme pronto, no aguanto mucho tiempo así.`,
    clinicalClue: `Enfoque la anamnesis en el motivo principal (${scene.focalLabel}) o utilice los botones de exploración clínica.`,
    cameraPreset: 'face',
  };
}

export const autonomousDialogueProvider: PatientDialogueProvider = {
  async ask(scene, input) {
    return resolveAutonomousPatientReply(scene, input);
  },
};
