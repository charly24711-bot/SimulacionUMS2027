import med303Syllabus from '../../../data/programa-med303-primeros-auxilios.json';

export interface ClinicalCaseItem {
  id: string;
  unitNumber: number;
  title: string;
  vignette: string;
  question: string;
  options: string[];
  correctIndex: number;
  rationale: string;
  guideline: string;
  flashcardId: string;
}

export interface FlashcardItem {
  id: string;
  unitNumber: number;
  tag: string;
  front: string;
  back: string;
  guideline: string;
}

export interface ExamQuestion {
  id: string;
  unitNumber: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface UnitTheorySummary {
  unitNumber: number;
  title: string;
  topics: string[];
  keyPearls: string[];
  guidelineRef: string;
  estimatedMinutes: number;
  simulatorLink: string;
}

const KEY_PEARLS_BY_UNIT: Record<
  number,
  { pearls: string[]; guideline: string; estimatedMinutes: number }
> = {
  1: {
    pearls: [
      'La Cadena de Socorro articula reconocimiento temprano, activación del SEM, soporte básico y traslado definitivo.',
      'El triaje START clasifica víctimas en Rojo (inmediato), Amarillo (diferible), Verde (leve) y Negro (fallecido/expectante).',
    ],
    guideline: 'MED303 U1 · OMS / START Triage',
    estimatedMinutes: 12,
  },
  2: {
    pearls: [
      'La energía cinética (Ec = ½ m·v²) explica por qué duplicar la velocidad cuadruplica el daño tisular por cavitación.',
      'El mecanismo de lesión anticipa lesiones ocultas antes de que caiga la presión arterial.',
    ],
    guideline: 'MED303 U2 · PHTLS 10ª ed.',
    estimatedMinutes: 10,
  },
  3: {
    pearls: [
      'Regla de oro prehospitalaria: primero la seguridad de la escena (yo, mi equipo, el paciente).',
      'Toda atención debe respetar el consentimiento informado cuando el paciente está lúcido y los derechos de la víctima.',
    ],
    guideline: 'MED303 U3 · Marco Legal Prehospitalario',
    estimatedMinutes: 10,
  },
  4: {
    pearls: [
      'En hemorragia arterial exsanguinante de extremidad: presión directa y torniquete proximal 5–7 cm por encima de la herida, registrando la hora exacta.',
      'En OVACE grave (tos inefectiva o silencio): compresiones abdominales (Heimlich) en adulto consciente; si pierde conciencia, iniciar RCP.',
    ],
    guideline: 'MED303 U4 · AHA/ARC 2024 · Stop the Bleed',
    estimatedMinutes: 12,
  },
  5: {
    pearls: [
      'RCP de alta calidad: frecuencia 100–120 compresiones/min, profundidad 5–6 cm, descompresión torácica completa y pausas < 10 s.',
      'Ritmos desfibrilables: Fibrilación Ventricular (FV) y Taquicardia Ventricular sin pulso (TVsp).',
    ],
    guideline: 'MED303 U5 · AHA 2024 / ILCOR 2025 / ERC 2025',
    estimatedMinutes: 15,
  },
  6: {
    pearls: [
      'Neumotórax a tensión es diagnóstico CLÍNICO (hipotensión + ausencia de murmullo vesicular + ingurgitación yugular/desviación traqueal): descomprimir sin esperar radiografía.',
      'Índice de Shock (FC / PAS) ≥ 0.9 alerta hipoperfusión oculta; ≥ 1.2 indica shock crítico.',
    ],
    guideline: 'MED303 U6 · ATLS 10ª ed.',
    estimatedMinutes: 15,
  },
  7: {
    pearls: [
      'La evaluación secundaria (SAMPLE + examen físico cefalocaudal) se realiza únicamente tras estabilizar la evaluación primaria.',
      'En fracturas cerradas o abiertas: inmovilizar incluyendo articulación proximal y distal, evaluando pulso distal antes y después.',
    ],
    guideline: 'MED303 U7 · PHTLS / ATLS',
    estimatedMinutes: 12,
  },
  8: {
    pearls: [
      'Regla de los 9 de Wallace para estimar Superficie Corporal Quemada (SCQ) en adultos; irrigar con agua a temperatura ambiente, nunca hielo.',
      'Sospechar lesión por inhalación ante quemaduras en espacio cerrado, esputo carbonáceo, vibrisas quemadas o estridor.',
    ],
    guideline: 'MED303 U8 · ABA / ATLS Quemaduras',
    estimatedMinutes: 12,
  },
  9: {
    pearls: [
      'En reacción anafiláctica severa, la adrenalina IM 0.5 mg (muslo anterolateral) es el único tratamiento de primera línea.',
      'En tóxicos corrosivos está contraindicado inducir el vómito o realizar lavado gástrico por riesgo de doble quemadura esofágica.',
    ],
    guideline: 'MED303 U9 · WAO 2024 · Toxicología Clínica',
    estimatedMinutes: 15,
  },
  10: {
    pearls: [
      'El puntaje APGAR evalúa 5 parámetros (Apariencia, Pulso, Gesto, Actividad, Respiración) al minuto 1 y 5 de vida.',
      'En trauma y embarazo > 20 semanas, desplazar el útero hacia la izquierda para evitar compresión de la vena cava inferior.',
    ],
    guideline: 'MED303 U10 · NRP / ATLS Embarazo',
    estimatedMinutes: 12,
  },
  11: {
    pearls: [
      'Ante sospecha de lesión cervical: restricción de movimiento espinal en bloque y tracción mandibular sin hiperextensión.',
      'El traslado se inicia tras controlar amenazas inmediatas a la vida (XABCDE) hacia el centro de complejidad adecuado.',
    ],
    guideline: 'MED303 U11 · PHTLS Transporte',
    estimatedMinutes: 10,
  },
};

export const MED303_SYLLABUS = med303Syllabus;

export const MED303_THEORY_UNITS: UnitTheorySummary[] = med303Syllabus.units.map((u) => ({
  unitNumber: u.number,
  title: u.title,
  topics: u.topics,
  keyPearls: KEY_PEARLS_BY_UNIT[u.number]?.pearls ?? [],
  guidelineRef: KEY_PEARLS_BY_UNIT[u.number]?.guideline ?? 'Programa Oficial UPMS MED303',
  estimatedMinutes: KEY_PEARLS_BY_UNIT[u.number]?.estimatedMinutes ?? 12,
  simulatorLink: u.simulatorLink,
}));

export const MED303_CASES: ClinicalCaseItem[] = [
  {
    id: 'case-01',
    unitNumber: 4,
    title: 'Sangrado arterial en taller mecánico',
    vignette:
      'Operario de 32 años sufre corte profundo en cara interna del muslo con amoladora. Sangre rojo brillante sale en chorro pulsátil y empapa el piso en segundos.',
    question: '¿Cuál es la conducta inmediata más efectiva para salvar la vida del paciente?',
    options: [
      'Colocar vía periférica e infundir 2 litros de solución fisiológica primero',
      'Aplicar presión directa firme y torniquete proximal 5–7 cm por encima de la herida registrando la hora',
      'Elevar el miembro y aplicar hielo local sobre la herida abierta',
      'Esperar la ambulancia sin tocar la herida para evitar infecciones',
    ],
    correctIndex: 1,
    rationale:
      'La hemorragia exsanguinante mata en minutos. Según AHA/ARC 2024 y Stop the Bleed, el control mecánico inmediato (presión directa + torniquete proximal bien ajustado) precede a cualquier otra maniobra.',
    guideline: 'AHA/ARC 2024 · Stop the Bleed',
    flashcardId: 'fc-hemorragia-torniquete',
  },
  {
    id: 'case-02',
    unitNumber: 5,
    title: 'Paro cardíaco presenciado en campus universitario',
    vignette:
      'Un adulto de 55 años cae inconsciente en el pasillo. No responde al llamado, no respira con normalidad (gasping) y no tiene pulso carotídeo.',
    question: '¿Cuál es la secuencia inicial correcta según AHA 2024 / ILCOR 2025?',
    options: [
      'Buscar un vaso de agua y esperar 2 minutos a ver si reacciona',
      'Dar 5 respiraciones boca a boca antes de revisar el pecho',
      'Activar emergencias, pedir un DEA e iniciar compresiones torácicas (100–120/min, 5–6 cm) de inmediato',
      'Trasladarlo en silla al consultorio antes de iniciar compresiones',
    ],
    correctIndex: 2,
    rationale:
      'El gasping es signo de paro cardíaco. Cada minuto sin RCP ni desfibrilación reduce la supervivencia 7–10%.',
    guideline: 'AHA 2024 · ILCOR 2025',
    flashcardId: 'fc-rcp-calidad',
  },
  {
    id: 'case-03',
    unitNumber: 6,
    title: 'Deterioro brusco en trauma torácico cerrado',
    vignette:
      'Motociclista con golpe torácico derecho presenta disnea extrema, PA 76/48 mmHg, FC 138 lpm, SpO2 83%, ingurgitación yugular y abolición del murmullo vesicular derecho.',
    question: '¿Qué cuadro sospecha y cuál es la conducta prioritaria?',
    options: [
      'Neumotórax a tensión: descompresión torácica inmediata sin esperar radiografía',
      'Contusión muscular leve: analgésico oral y radiografía en 2 horas',
      'Crisis de ansiedad: respiración en bolsa de papel',
      'Neumonía adquirida en la comunidad: antibiótico oral',
    ],
    correctIndex: 0,
    rationale:
      'El neumotórax a tensión produce shock obstructivo rápidamente letal; su diagnóstico es clínico y la descompresión es inmediata.',
    guideline: 'ATLS 10ª ed. · Trauma Torácico',
    flashcardId: 'fc-neumotorax-tension',
  },
  {
    id: 'case-04',
    unitNumber: 9,
    title: 'Reacción aguda tras picadura de avispa',
    vignette:
      'Paciente de 19 años desarrolla ronchas generalizadas, voz ronca, sibilancias y mareo (PA 80/50 mmHg) 10 minutos después de una picadura.',
    question: '¿Cuál es el fármaco de primera línea e insustituible?',
    options: [
      'Difenhidramina vía oral únicamente',
      'Hidrocortisona IV como única droga',
      'Adrenalina intramuscular (0.3–0.5 mg, 1:1000) en cara anterolateral del muslo',
      'Salbutamol nebulizado sin adrenalina',
    ],
    correctIndex: 2,
    rationale:
      'La adrenalina IM es el único medicamento que revierte rápidamente el edema laríngeo, el broncoespasmo y la vasodilatación del shock anafiláctico.',
    guideline: 'WAO 2024 · ERC 2025',
    flashcardId: 'fc-anafilaxia-adrenalina',
  },
  {
    id: 'case-05',
    unitNumber: 8,
    title: 'Quemadura en ambiente cerrado',
    vignette:
      'Víctima rescatada de incendio domiciliario con quemaduras faciales, vibrisas nasales chamuscadas y esputo carbonáceo.',
    question: '¿Cuál es el riesgo inmediato más crítico a vigilar?',
    options: [
      'Obstrucción progresiva de la vía aérea por lesión térmica de inhalación',
      'Infección micótica superficial en las primeras 2 horas',
      'Hipercalcemia aguda',
      'Deshidratación leve manejable solo con vía oral',
    ],
    correctIndex: 0,
    rationale:
      'El edema de la vía aérea supraglótica progresa rápidamente en lesiones por inhalación; requiere oxígeno de alto flujo y preparación temprana para asegurar vía aérea.',
    guideline: 'ATLS · Lesión por Inhalación',
    flashcardId: 'fc-quemadura-inhalacion',
  },
];

export const MED303_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-hemorragia-torniquete',
    unitNumber: 4,
    tag: 'Hemorragias · U4',
    front: '¿Dónde se coloca un torniquete en hemorragia arterial de extremidad y qué dato es obligatorio anotar?',
    back: '5 a 7 cm por encima (proximal) de la herida, nunca sobre una articulación, ajustado hasta detener el sangrado y el pulso distal. Anotar obligatoriamente la HORA exacta de colocación.',
    guideline: 'AHA/ARC 2024 · Stop the Bleed',
  },
  {
    id: 'fc-shock-indice',
    unitNumber: 6,
    tag: 'Shock · U6',
    front: '¿Cómo se calcula el Índice de Shock (IS) y qué valores indican alerta y gravedad?',
    back: 'IS = Frecuencia Cardíaca / Presión Arterial Sistólica (FC/PAS). Normal: 0.5–0.7. Alerta de hipoperfusión oculta: ≥ 0.9. Shock crítico con alta mortalidad: ≥ 1.2.',
    guideline: 'ATLS 10ª ed.',
  },
  {
    id: 'fc-rcp-calidad',
    unitNumber: 5,
    tag: 'RCP · U5',
    front: 'Enumere los 5 pilares de la RCP de alta calidad en adultos (AHA 2024 / ILCOR 2025).',
    back: '1) Frecuencia 100–120/min. 2) Profundidad 5–6 cm. 3) Permitir descompresión torácica completa. 4) Minimizar interrupciones (< 10 s). 5) Evitar hiperventilación.',
    guideline: 'AHA 2024 · ILCOR 2025',
  },
  {
    id: 'fc-dea-ritmos',
    unitNumber: 5,
    tag: 'DEA · U5',
    front: '¿Cuáles son los dos ritmos de paro cardíaco DESFIBRILABLES y cuáles NO se desfibrilan?',
    back: 'Desfibrilables: Fibrilación Ventricular (FV) y Taquicardia Ventricular sin pulso (TVsp). No desfibrilables: Asistolia y Actividad Eléctrica Sin Pulso (AESP).',
    guideline: 'AHA 2024 · ERC 2025',
  },
  {
    id: 'fc-march-orden',
    unitNumber: 4,
    tag: 'MARCH / XABCDE · U4-U6',
    front: '¿Qué significa la sigla MARCH en trauma prehospitalario y por qué la M va antes que la A?',
    back: 'M: Massive hemorrhage · A: Airway · R: Respiration · C: Circulation · H: Hypothermia/Head injury. La hemorragia masiva mata más rápido que la obstrucción de vía aérea.',
    guideline: 'PHTLS 10ª ed. · CoTCCC',
  },
  {
    id: 'fc-neumotorax-tension',
    unitNumber: 6,
    tag: 'Alto Riesgo · U6',
    front: '¿Qué hallazgos clínicos definen el neumotórax a tensión y por qué NO se pide radiografía previa?',
    back: 'Disnea severa, ausencia unilateral de murmullo vesicular, timpanismo, hipotensión (shock obstructivo) e ingurgitación yugular. Es emergencia clínica inmediata: esperar imagen puede causar paro.',
    guideline: 'ATLS 10ª ed.',
  },
  {
    id: 'fc-triada-letal',
    unitNumber: 6,
    tag: 'Trauma · U6',
    front: '¿Cuáles son los tres componentes de la tríada letal del trauma?',
    back: '1) Hipotermia, 2) Acidosis metabólica y 3) Coagulopatía. Se retroalimentan entre sí y disparan la mortalidad si no se controla sangrado y temperatura.',
    guideline: 'PHTLS · ATLS',
  },
  {
    id: 'fc-anafilaxia-adrenalina',
    unitNumber: 9,
    tag: 'Anafilaxia · U9',
    front: 'Dosis, vía y sitio de elección de la adrenalina en anafilaxia severa del adulto.',
    back: 'Adrenalina 0.3–0.5 mg (solución 1:1000) vía INTRAMUSCULAR en la cara anterolateral del muslo. Puede repetirse cada 5–15 min según respuesta.',
    guideline: 'WAO 2024 · ERC 2025',
  },
  {
    id: 'fc-quemadura-inhalacion',
    unitNumber: 8,
    tag: 'Quemaduras · U8',
    front: 'Cite 4 signos de alarma de lesión térmica por inhalación de vía aérea.',
    back: 'Quemaduras faciales, vibrisas nasales chamuscadas, esputo carbonáceo, disfonía/estridor o antecedente de incendio en espacio cerrado.',
    guideline: 'ATLS Quemaduras',
  },
  {
    id: 'fc-cervical-trauma',
    unitNumber: 11,
    tag: 'Transporte · U11',
    front: '¿Qué maniobra de apertura de vía aérea debe emplearse ante sospecha de lesión cervical?',
    back: 'Tracción mandibular (jaw-thrust) manteniendo alineación neutra y restricción de movimiento cervical, evitando la hiperextensión del cuello.',
    guideline: 'MED303 U11 · ATLS',
  },
  {
    id: 'fc-apgar',
    unitNumber: 10,
    tag: 'Parto / RN · U10',
    front: '¿Qué 5 parámetros evalúa el puntaje APGAR y en qué minutos se registra?',
    back: 'Apariencia (color), Pulso (FC), Gesto (irritabilidad refleja), Actividad (tono muscular) y Respiración. Se evalúa al 1º y 5º minuto de vida (0 a 10 puntos).',
    guideline: 'MED303 U10 · NRP',
  },
  {
    id: 'fc-triage-start',
    unitNumber: 1,
    tag: 'Triage · U1',
    front: '¿Qué significa cada color del sistema de triaje START en incidentes con múltiples víctimas?',
    back: 'Verde: camina (diferible/leve) · Rojo: amenaza vital inmediata (FR > 30, llenado capilar > 2 s o no obedece órdenes) · Amarillo: diferible pero requiere atención · Negro: fallecido/sin respiración tras abrir vía aérea.',
    guideline: 'MED303 U1 · START',
  },
];

export const MED303_EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 'q1',
    unitNumber: 4,
    prompt: 'En el protocolo XABCDE / MARCH ante un politraumatizado con sangrado arterial pulsátil en extremidad, ¿cuál es la primera acción?',
    options: [
      'Intubación orotraqueal inmediata',
      'Control de hemorragia exsanguinante (presión directa / torniquete proximal)',
      'Evaluación neurológica con escala de Glasgow',
      'Colocación de manta térmica',
    ],
    correctIndex: 1,
    explanation: 'La hemorragia masiva (X / M) es la primera causa prevenible de muerte rápida en trauma.',
  },
  {
    id: 'q2',
    unitNumber: 5,
    prompt: '¿Cuál es el rango correcto de frecuencia y profundidad para compresiones torácicas en RCP del adulto?',
    options: [
      '60–80 compresiones/min y 3 cm',
      '80–90 compresiones/min y 4 cm',
      '100–120 compresiones/min y 5–6 cm',
      '140–160 compresiones/min y 8 cm',
    ],
    correctIndex: 2,
    explanation: 'Las guías AHA 2024 e ILCOR 2025 establecen 100–120/min y 5–6 cm de profundidad.',
  },
  {
    id: 'q3',
    unitNumber: 5,
    prompt: '¿Qué ritmo cardíaco en un paciente sin pulso requiere descarga eléctrica inmediata con DEA/desfibrilador?',
    options: [
      'Asistolia',
      'Actividad eléctrica sin pulso (AESP)',
      'Fibrilación ventricular (FV)',
      'Bradicardia sinusal con pulso fuerte',
    ],
    correctIndex: 2,
    explanation: 'Solo FV y TV sin pulso son ritmos desfibrilables.',
  },
  {
    id: 'q4',
    unitNumber: 6,
    prompt: 'Un paciente traumatizado tiene FC 130 lpm y PA 80/50 mmHg. ¿Cuál es su Índice de Shock y su interpretación?',
    options: [
      '0.61 — Normal',
      '1.63 — Shock crítico con alto riesgo de descompensación',
      '0.80 — Leve sin relevancia clínica',
      '2.60 — Hipertensión reactiva',
    ],
    correctIndex: 1,
    explanation: 'IS = 130 / 80 = 1.63 (≥ 1.2 indica shock crítico grave).',
  },
  {
    id: 'q5',
    unitNumber: 9,
    prompt: '¿Cuál es el tratamiento farmacológico de primera línea en una reacción anafiláctica severa?',
    options: [
      'Adrenalina intramuscular en cara anterolateral del muslo',
      'Antihistamínico oral exclusivamente',
      'Corticosteroide oral y alta domiciliaria',
      'Analgésico antiinflamatorio IV',
    ],
    correctIndex: 0,
    explanation: 'La adrenalina IM es el único fármaco de primera línea que revierte la anafilaxia.',
  },
  {
    id: 'q6',
    unitNumber: 6,
    prompt: 'Ante hipotensión, ingurgitación yugular y ausencia unilateral de murmullo vesicular tras trauma torácico, ¿qué conducta corresponde?',
    options: [
      'Solicitar tomografía de tórax antes de intervenir',
      'Descompresión torácica inmediata por sospecha de neumotórax a tensión',
      'Administrar diurético IV',
      'Colocar al paciente en decúbito prono',
    ],
    correctIndex: 1,
    explanation: 'El neumotórax a tensión es un diagnóstico clínico de resolución inmediata.',
  },
  {
    id: 'q7',
    unitNumber: 8,
    prompt: 'En el manejo inicial prehospitalario de una quemadura térmica reciente, está indicado:',
    options: [
      'Aplicar hielo directo y pasta dental sobre las ampollas',
      'Romper todas las flictenas inmediatamente en la escena',
      'Enfriar con agua limpia a temperatura ambiente y cubrir con gasa estéril no adherente',
      'Cubrir con aceite o pomadas grasas caseras',
    ],
    correctIndex: 2,
    explanation: 'El hielo agrava la isquemia tisular y las sustancias caseras aumentan el riesgo de infección.',
  },
  {
    id: 'q8',
    unitNumber: 9,
    prompt: 'Ante la ingestión reciente de un tóxico corrosivo (álcali o ácido fuerte), ¿qué maniobra está CONTRAINDICADA?',
    options: [
      'Evaluar la vía aérea y signos vitales',
      'Inducir el vómito o colocar sonda para lavado gástrico',
      'Trasladar de inmediato a un servicio de urgencias',
      'Identificar el envase del producto ingerido',
    ],
    correctIndex: 1,
    explanation: 'Inducir el vómito re-expone el esófago y la vía aérea al agente cáustico, agravando la perforación.',
  },
  {
    id: 'q9',
    unitNumber: 10,
    prompt: '¿A qué minutos tras el nacimiento se evalúa clásicamente el puntaje de APGAR?',
    options: [
      'Al 1º y 5º minuto de vida',
      'A los 15 y 30 minutos de vida',
      'A la 1ª y 6ª hora de vida',
      'Únicamente a las 24 horas',
    ],
    correctIndex: 0,
    explanation: 'El puntaje APGAR se registra al minuto 1 y al minuto 5 (y se repite si es < 7).',
  },
  {
    id: 'q10',
    unitNumber: 11,
    prompt: 'En un paciente inconsciente por accidente vehicular con sospecha de lesión cervical, ¿cómo se abre la vía aérea?',
    options: [
      'Hiperextensión forzada del cuello',
      'Tracción mandibular manteniendo control e inmovilización cervical neutra',
      'Flexión cervical hacia el esternón',
      'Rotación lateral de la cabeza 90 grados',
    ],
    correctIndex: 1,
    explanation: 'La tracción mandibular protege la médula cervical ante fracturas inestables.',
  },
];
