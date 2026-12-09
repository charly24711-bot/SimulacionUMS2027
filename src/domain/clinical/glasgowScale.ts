import type { PatientSceneSpec } from '../dialogue/patientDialogue';

export interface GlasgowOption {
  score: number;
  label: string;
  shortLabel: string;
}

export type PupilFinding =
  | 'isocoricas_reactivas'
  | 'anisocoria'
  | 'miosis_bilateral'
  | 'midriasis_arreactiva';

export interface PupilOption {
  id: PupilFinding;
  label: string;
}

export interface PupilReactionSpec {
  leftMmRest: number;
  rightMmRest: number;
  leftMmLight: number;
  rightMmLight: number;
  reactsLeft: boolean;
  reactsRight: boolean;
}

export interface GlasgowExpectedProfile {
  eye: number;
  verbal: number;
  motor: number;
  total: number;
  pupils: PupilFinding;
  observationCue: string;
  eyeManeuverResult: string;
  verbalManeuverResult: string;
  motorManeuverResult: string;
  pupilReaction: PupilReactionSpec;
  clinicalRationale: string;
}

export interface GlasgowSubmission {
  eye: number;
  verbal: number;
  motor: number;
  pupils: PupilFinding;
}

export interface GlasgowEvaluation {
  submittedTotal: number;
  expectedTotal: number;
  severity: 'Leve (13–15)' | 'Moderado (9–12)' | 'Grave (≤ 8 · Vía aérea)';
  isExactMatch: boolean;
  isWithinOnePoint: boolean;
  pupilsCorrect: boolean;
  feedback: string;
  clinicalClue: string;
}

export const GLASGOW_EYE_OPTIONS: GlasgowOption[] = [
  { score: 4, label: '4 · Apertura ocular espontánea', shortLabel: '4 Espontánea' },
  { score: 3, label: '3 · Al estímulo verbal', shortLabel: '3 Verbal' },
  { score: 2, label: '2 · Al estímulo doloroso', shortLabel: '2 Dolor' },
  { score: 1, label: '1 · Sin apertura ocular', shortLabel: '1 Ninguna' },
];

export const GLASGOW_VERBAL_OPTIONS: GlasgowOption[] = [
  { score: 5, label: '5 · Orientada y coherente', shortLabel: '5 Orientada' },
  { score: 4, label: '4 · Confusa / desorientada', shortLabel: '4 Confusa' },
  { score: 3, label: '3 · Palabras inapropiadas', shortLabel: '3 Inaprop.' },
  { score: 2, label: '2 · Sonidos incomprensibles', shortLabel: '2 Sonidos' },
  { score: 1, label: '1 · Sin respuesta verbal', shortLabel: '1 Ninguna' },
];

export const GLASGOW_MOTOR_OPTIONS: GlasgowOption[] = [
  { score: 6, label: '6 · Obedece órdenes', shortLabel: '6 Obedece' },
  { score: 5, label: '5 · Localiza el dolor', shortLabel: '5 Localiza' },
  { score: 4, label: '4 · Retira al dolor', shortLabel: '4 Retira' },
  { score: 3, label: '3 · Flexión anormal (decorticación)', shortLabel: '3 Flexión' },
  { score: 2, label: '2 · Extensión anormal (descerebración)', shortLabel: '2 Extensión' },
  { score: 1, label: '1 · Sin respuesta motora', shortLabel: '1 Ninguna' },
];

export const PUPIL_OPTIONS: PupilOption[] = [
  { id: 'isocoricas_reactivas', label: 'Isocóricas y reactivas' },
  { id: 'anisocoria', label: 'Anisocoria (alerta HIC)' },
  { id: 'miosis_bilateral', label: 'Miosis bilateral puntiforme' },
  { id: 'midriasis_arreactiva', label: 'Midriasis arreactiva' },
];

export function classifyGlasgowSeverity(
  total: number,
): 'Leve (13–15)' | 'Moderado (9–12)' | 'Grave (≤ 8 · Vía aérea)' {
  if (total <= 8) return 'Grave (≤ 8 · Vía aérea)';
  if (total <= 12) return 'Moderado (9–12)';
  return 'Leve (13–15)';
}

export function getExpectedGlasgowForScene(scene: PatientSceneSpec): GlasgowExpectedProfile {
  // Unit-specific clinical neurological baselines
  if (scene.unitNumber === 1) {
    return {
      eye: 4,
      verbal: 5,
      motor: 6,
      total: 15,
      pupils: 'isocoricas_reactivas',
      observationCue:
        'Ojos abiertos espontáneamente; dice su nombre y lugar (Ciudad del Este) aunque con disnea; obedece órdenes simples. Pupilas simétricas de 3 mm reactivas a la luz.',
      eyeManeuverResult:
        'Al aproximarse, el paciente mantiene ambos ojos abiertos de forma espontánea y fija la mirada en usted.',
      verbalManeuverResult:
        'Responde con claridad: "Me llamo Mateo Benítez, estoy en Ciudad del Este", aunque entrecortado por la disnea.',
      motorManeuverResult:
        'Al pedirle que apriete sus manos y levante dos dedos, obedece la orden de inmediato con fuerza simétrica.',
      pupilReaction: {
        leftMmRest: 3.5,
        rightMmRest: 3.5,
        leftMmLight: 2.0,
        rightMmLight: 2.0,
        reactsLeft: true,
        reactsRight: true,
      },
      clinicalRationale:
        'GCS 15/15 (O4 V5 M6) en paciente con Triaje START código ROJO por FR > 30 rpm e hipoperfusión.',
    };
  }

  if (scene.unitNumber === 2) {
    return {
      eye: 4,
      verbal: 4,
      motor: 6,
      total: 14,
      pupils: 'isocoricas_reactivas',
      observationCue:
        'Abre los ojos espontáneamente; refiere haberse quedado aturdido tras el impacto con casco rajado y duda al ubicar el momento exacto (levemente confuso); mueve extremidades a la orden. Pupilas isocóricas reactivas.',
      eyeManeuverResult:
        'Mantiene apertura ocular espontánea con gesto de dolor agudo, sin necesidad de estímulo verbal.',
      verbalManeuverResult:
        'Habla con frases completas pero confuso: "No me acuerdo bien qué día es hoy ni hacia dónde iba en la moto...".',
      motorManeuverResult:
        'Obedece órdenes simples: mueve los dedos de ambas manos y pies cuando se le solicita sin movilizar el cuello.',
      pupilReaction: {
        leftMmRest: 3.5,
        rightMmRest: 3.5,
        leftMmLight: 2.2,
        rightMmLight: 2.2,
        reactsLeft: true,
        reactsRight: true,
      },
      clinicalRationale:
        'GCS 14/15 (O4 V4 M6) tras eyección de alta energía: vigilar deterioro neurológico seriado y mantener restricción espinal.',
    };
  }

  if (scene.unitNumber === 3) {
    return {
      eye: 4,
      verbal: 5,
      motor: 6,
      total: 15,
      pupils: 'isocoricas_reactivas',
      observationCue:
        'Apertura ocular espontánea; conversa lúcida y describe con precisión los riesgos de la escena (cables caídos, olor a nafta); mueve todos los dedos de la mano izquierda a la orden. Pupilas isocóricas reactivas.',
      eyeManeuverResult:
        'Mantiene ojos abiertos de forma espontánea, alerta al entorno vial y al equipo de salud.',
      verbalManeuverResult:
        'Responde coherente y orientada: describe el choque, la ubicación del cable caído y otorga consentimiento informado expreso.',
      motorManeuverResult:
        'Obedece órdenes motoras completas; moviliza los dedos del brazo izquierdo con sensibilidad distal conservada pese al dolor en el antebrazo.',
      pupilReaction: {
        leftMmRest: 3.5,
        rightMmRest: 3.5,
        leftMmLight: 2.0,
        rightMmLight: 2.0,
        reactsLeft: true,
        reactsRight: true,
      },
      clinicalRationale:
        'GCS 15/15 (O4 V5 M6): paciente plenamente lúcida y capaz de otorgar consentimiento informado; prioridad #1 absoluta: asegurar el perímetro.',
    };
  }

  if (scene.spo2 < 88 || scene.perfusionState === 'cyanotic') {
    return {
      eye: 3,
      verbal: 4,
      motor: 5,
      total: 12,
      pupils: 'isocoricas_reactivas',
      observationCue:
        'Abre los ojos al llamado verbal; lenguaje confuso e inquietud por hipoxemia severa; localiza el estímulo doloroso. Pupilas isocóricas con respuesta lenta.',
      eyeManeuverResult:
        'Permanece con los ojos cerrados; los abre brevemente recién cuando lo llama en voz alta.',
      verbalManeuverResult:
        'Responde desorientado e inquieto, sin lograr precisar dónde está ni qué sucedió.',
      motorManeuverResult:
        'No cumple órdenes complejas; ante presión leve en el lecho ungueal/trapecio, dirige su mano a retirar el estímulo.',
      pupilReaction: {
        leftMmRest: 4.0,
        rightMmRest: 4.0,
        leftMmLight: 2.6,
        rightMmLight: 2.6,
        reactsLeft: true,
        reactsRight: true,
      },
      clinicalRationale:
        'GCS 12/15 (O3 V4 M5) secundario a hipoxia/hipoperfusión: priorizar O₂ alto flujo y reevaluar cada 5 minutos.',
    };
  }

  if (scene.spo2 < 92 || scene.perfusionState === 'pale') {
    return {
      eye: 3,
      verbal: 4,
      motor: 6,
      total: 13,
      pupils: 'isocoricas_reactivas',
      observationCue:
        'Abre los ojos al estímulo verbal; discurso algo confuso por hipoperfusión; obedece órdenes motoras simples. Pupilas isocóricas reactivas.',
      eyeManeuverResult:
        'Ojos semicerrados por somnolencia; abre los ojos claramente al estímulo verbal del médico.',
      verbalManeuverResult:
        'Responde con lentitud y leve confusión temporal debido a hipoperfusión.',
      motorManeuverResult:
        'Aprieta la mano y mueve los dedos correctamente al indicárselo.',
      pupilReaction: {
        leftMmRest: 3.5,
        rightMmRest: 3.5,
        leftMmLight: 2.2,
        rightMmLight: 2.2,
        reactsLeft: true,
        reactsRight: true,
      },
      clinicalRationale:
        'GCS 13/15 (O3 V4 M6): déficit neurológico leve por bajo gasto/hipoxemia; reevaluar tras estabilizar ABCDE.',
    };
  }

  return {
    eye: 4,
    verbal: 5,
    motor: 6,
    total: 15,
    pupils: 'isocoricas_reactivas',
    observationCue:
      'Apertura ocular espontánea; paciente lúcido y orientado en tiempo y espacio; obedece órdenes motoras sin déficit focal. Pupilas isocóricas reactivas.',
    eyeManeuverResult:
      'Mantiene apertura ocular espontánea y contacto visual sostenido.',
    verbalManeuverResult:
      'Conversa de manera lúcida, orientada en persona, tiempo y espacio.',
    motorManeuverResult:
      'Obedece todas las órdenes motoras sin asimetría ni déficit focal.',
    pupilReaction: {
      leftMmRest: 3.5,
      rightMmRest: 3.5,
      leftMmLight: 2.0,
      rightMmLight: 2.0,
      reactsLeft: true,
      reactsRight: true,
    },
    clinicalRationale:
      'GCS 15/15 (O4 V5 M6) sin focalidad neurológica aguda al examen inicial.',
  };
}

export function evaluateGlasgowSubmission(
  expected: GlasgowExpectedProfile,
  submitted: GlasgowSubmission,
): GlasgowEvaluation {
  const submittedTotal = submitted.eye + submitted.verbal + submitted.motor;
  const severity = classifyGlasgowSeverity(submittedTotal);
  const isExactMatch =
    submitted.eye === expected.eye &&
    submitted.verbal === expected.verbal &&
    submitted.motor === expected.motor;
  const isWithinOnePoint = Math.abs(submittedTotal - expected.total) <= 1;
  const pupilsCorrect = submitted.pupils === expected.pupils;

  let feedback: string;
  if (isExactMatch && pupilsCorrect) {
    feedback = `Excelente valoración neurológica: GCS ${submittedTotal}/15 (O${submitted.eye} V${submitted.verbal} M${submitted.motor}) · ${severity}.`;
  } else if (isWithinOnePoint && pupilsCorrect) {
    feedback = `Aproximación válida (GCS ${submittedTotal}/15 vs esperado ${expected.total}/15 · O${expected.eye} V${expected.verbal} M${expected.motor}).`;
  } else {
    feedback = `Revisar puntuación: registraste GCS ${submittedTotal}/15 (O${submitted.eye} V${submitted.verbal} M${submitted.motor}), pero el hallazgo clínico corresponde a GCS ${expected.total}/15 (O${expected.eye} V${expected.verbal} M${expected.motor}).`;
  }

  return {
    submittedTotal,
    expectedTotal: expected.total,
    severity,
    isExactMatch,
    isWithinOnePoint,
    pupilsCorrect,
    feedback,
    clinicalClue: expected.clinicalRationale,
  };
}
