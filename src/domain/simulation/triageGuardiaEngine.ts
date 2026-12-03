export type StartPriority = 'ROJO' | 'AMARILLO' | 'VERDE' | 'NEGRO';

export interface GuardiaPatient {
  id: string;
  name: string;
  age: number;
  summary: string;
  canWalk: boolean;
  respiratoryRate: number;
  capillaryRefillSec: number;
  obeysCommands: boolean;
  spo2: number;
  heartRate: number;
  bp: string;
  expectedPriority: StartPriority;
  rationale: string;
  scenarioMode: 'sala-roja' | 'march';
  scenarioId: string;
}

export interface GuardiaWave {
  id: string;
  title: string;
  context: string;
  timeLimitSec: number;
  patients: GuardiaPatient[];
}

export const GUARDIA_WAVES: GuardiaWave[] = [
  {
    id: 'wave-colision-cde',
    title: 'Colisión Múltiple · Ruta PY02 Ciudad del Este',
    context:
      'Ingresan 3 víctimas simultáneas a la guardia de urgencias. Clasifique cada paciente según el protocolo START y seleccione quién ingresa primero a Sala Roja.',
    timeLimitSec: 90,
    patients: [
      {
        id: 'gp-1',
        name: 'Carlos Mendoza',
        age: 29,
        summary: 'Contusión en antebrazo derecho, camina por sus propios medios y exige atención inmediata por dolor leve.',
        canWalk: true,
        respiratoryRate: 18,
        capillaryRefillSec: 1.4,
        obeysCommands: true,
        spo2: 98,
        heartRate: 92,
        bp: '122/78',
        expectedPriority: 'VERDE',
        rationale: 'Camina por sus propios medios → Prioridad VERDE (diferible). No debe desplazar a un código ROJO.',
        scenarioMode: 'march',
        scenarioId: 'march-moto-trauma',
      },
      {
        id: 'gp-2',
        name: 'Mateo Benítez',
        age: 34,
        summary: 'No logra incorporarse, disnea progresiva, dolor costal derecho y sudoración fría.',
        canWalk: false,
        respiratoryRate: 34,
        capillaryRefillSec: 3.1,
        obeysCommands: true,
        spo2: 88,
        heartRate: 128,
        bp: '88/56',
        expectedPriority: 'ROJO',
        rationale: 'FR > 30 rpm (34) y llenado capilar > 2 s → Prioridad ROJA inmediata.',
        scenarioMode: 'sala-roja',
        scenarioId: 'sr-shock-hemorragico',
      },
      {
        id: 'gp-3',
        name: 'Elena Duarte',
        age: 41,
        summary: 'Fractura cerrada de pierna izquierda; no camina, pero respira tranquila y obedece órdenes.',
        canWalk: false,
        respiratoryRate: 20,
        capillaryRefillSec: 1.6,
        obeysCommands: true,
        spo2: 96,
        heartRate: 98,
        bp: '116/74',
        expectedPriority: 'AMARILLO',
        rationale: 'No camina, pero FR < 30 rpm, perfusión < 2 s y obedece órdenes → Prioridad AMARILLA (urgente diferible).',
        scenarioMode: 'march',
        scenarioId: 'march-moto-trauma',
      },
    ],
  },
];

export interface GuardiaEvaluation {
  scorePercent: number;
  correctTags: number;
  totalPatients: number;
  firstPickCorrect: boolean;
  feedback: string[];
}

export function evaluateGuardiaTriage(
  wave: GuardiaWave,
  assignedTags: Record<string, StartPriority | undefined>,
  firstPatientId: string | null,
  remainingSec: number,
): GuardiaEvaluation {
  let correctTags = 0;
  const feedback: string[] = [];

  for (const p of wave.patients) {
    const picked = assignedTags[p.id];
    if (picked === p.expectedPriority) {
      correctTags++;
      feedback.push(`✓ ${p.name}: clasificado correctamente como ${p.expectedPriority}.`);
    } else {
      feedback.push(
        `✗ ${p.name}: marcaste ${picked ?? 'SIN CLASIFICAR'}, correspondía ${p.expectedPriority}. ${p.rationale}`,
      );
    }
  }

  const redPatient = wave.patients.find((p) => p.expectedPriority === 'ROJO');
  const firstPickCorrect = Boolean(redPatient && firstPatientId === redPatient.id);
  if (firstPickCorrect) {
    feedback.push(`✓ Priorización correcta: ingresaste primero a ${redPatient?.name} (código ROJO).`);
  } else {
    feedback.push(
      `✗ Error crítico de priorización: debías ingresar primero a ${redPatient?.name ?? 'código ROJO'}, el retraso agrava la hipoxia.`,
    );
  }

  const tagScore = (correctTags / wave.patients.length) * 60;
  const orderScore = firstPickCorrect ? 30 : 0;
  const timeBonus = remainingSec >= 30 && firstPickCorrect ? 10 : remainingSec > 0 && firstPickCorrect ? 5 : 0;

  return {
    scorePercent: Math.round(tagScore + orderScore + timeBonus),
    correctTags,
    totalPatients: wave.patients.length,
    firstPickCorrect,
    feedback,
  };
}
