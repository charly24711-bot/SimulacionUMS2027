export type CameraPreset = 'overview' | 'face' | 'chest' | 'focal';

import type { FindingSpec } from './findingRecognition';
import type { ConductaOption } from '../simulation/conducta';

export type PatientPosture =
  | 'distressed_chest'
  | 'hemorrhage_leg'
  | 'anaphylaxis_airway'
  | 'trauma_supine'
  | 'seated_alert';

export type FocalZone = 'chest' | 'thigh_right' | 'neck_airway' | 'head' | 'arm_left';

export type QuestionCategory = 'critical' | 'secondary' | 'distractor';

export interface PatientQuestionOption {
  id: string;
  label: string;
  /** Optional natural spoken phrasing for the treating physician if different from the button label. */
  doctorSpeech?: string;
  keywords: string[];
  patientReply: string;
  clinicalClue: string;
  cameraPreset: CameraPreset;
  category?: QuestionCategory;
  audioUrl?: string;
  /** Optional lip-synced response video clip (e.g. from Google Flow) played when patient answers. */
  responseVideoUrl?: string;
  /** Whether responseVideoUrl already carries the patient's spoken voice track (default true). */
  responseVideoHasAudio?: boolean;
  doctorAudioUrlMale?: string;
  doctorAudioUrlFemale?: string;
}

export function resolveDoctorAudioUrl(
  option: PatientQuestionOption,
  studentSex: 'M' | 'F',
): string | undefined {
  return studentSex === 'F' ? option.doctorAudioUrlFemale : option.doctorAudioUrlMale;
}

export interface DiagnosticStudySpec {
  id: string;
  label: string;
  tag: string;
  result: string;
}

export interface DifferentialOptionSpec {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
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
  idleVideoUrl?: string;
  reactionVideoUrl?: string;
  examVideoUrl?: string;
  glasgowVideoUrl?: string;
  glasgowOcularVideoUrl?: string;
  glasgowVerbalVideoUrl?: string;
  glasgowMotorVideoUrl?: string;
  studyVideoUrl?: string;
  posterUrl?: string;
  introAudioUrl?: string;
  scenarioMode: 'sala-roja' | 'march';
  scenarioId: string;
  diagnosticStudies?: DiagnosticStudySpec[];
  differentialOptions?: DifferentialOptionSpec[];
  /** M2: hallazgos que el alumno puede reconocer y marcar. */
  findings?: FindingSpec[];
  /** M3: conductas que el alumno puede elegir al cerrar el caso. */
  conductas?: ConductaOption[];
  questions: PatientQuestionOption[];
}

export interface PatientDialogueResponse {
  replyText: string;
  clinicalClue: string;
  cameraPreset: CameraPreset;
  matchedQuestionId?: string;
  audioUrl?: string;
  category?: QuestionCategory;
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

  let bestMatch: { option: PatientQuestionOption; score: number } | null = null;

  for (const option of scene.questions) {
    if (norm === normalize(option.label)) {
      return {
        replyText: option.patientReply,
        clinicalClue: option.clinicalClue,
        cameraPreset: option.cameraPreset,
        matchedQuestionId: option.id,
        audioUrl: option.audioUrl,
        category: option.category ?? 'critical',
      };
    }

    const hits = option.keywords.reduce(
      (acc, kw) => (norm.includes(normalize(kw)) ? acc + 1 : acc),
      0,
    );
    if (hits > 0 && (!bestMatch || hits > bestMatch.score)) {
      bestMatch = { option, score: hits };
    }
  }

  if (bestMatch) {
    const { option } = bestMatch;
    return {
      replyText: option.patientReply,
      clinicalClue: option.clinicalClue,
      cameraPreset: option.cameraPreset,
      matchedQuestionId: option.id,
      audioUrl: option.audioUrl,
      category: option.category ?? 'critical',
    };
  }

  return {
    replyText: `Doctor, me siento muy agitado... ${scene.chiefComplaint}. Por favor revíseme pronto, no aguanto mucho tiempo así.`,
    clinicalClue: `Enfoque la anamnesis en el motivo principal (${scene.focalLabel}) o utilice las preguntas clínicas prioritarias.`,
    cameraPreset: 'face',
  };
}

export const autonomousDialogueProvider: PatientDialogueProvider = {
  async ask(scene, input) {
    return resolveAutonomousPatientReply(scene, input);
  },
};
