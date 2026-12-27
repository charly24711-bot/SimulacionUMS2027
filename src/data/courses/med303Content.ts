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
    id: 'case-06',
    unitNumber: 1,
    title: 'Triaje START en colisión con múltiples víctimas',
    vignette:
      'Accidente vial con 12 lesionados en ruta. Al aplicar triaje START, un paciente de 40 años no puede caminar, presenta frecuencia respiratoria de 34 rpm, pulso radial palpable y obedece órdenes simples.',
    question: '¿Qué prioridad START corresponde asignar y cuál es la conducta inmediata?',
    options: [
      'Prioridad ROJA (inmediata): etiquetar y continuar el triaje sin demorarse en maniobras prolongadas',
      'Prioridad VERDE (leve): indicarle que camine por sus medios hacia el punto de encuentro',
      'Prioridad AMARILLA (diferible): esperar porque obedece órdenes y conserva pulso radial',
      'Prioridad NEGRA (expectante): no trasladar por presentar taquipnea severa',
    ],
    correctIndex: 0,
    rationale:
      'En el algoritmo START, cualquier víctima que no camina y tiene FR > 30 rpm se clasifica de inmediato como Prioridad ROJA, independientemente del resto de los pasos, para no demorar la clasificación global.',
    guideline: 'MED303 U1 · OMS / START Triage',
    flashcardId: 'fc-triage-start',
  },
  {
    id: 'case-12',
    unitNumber: 1,
    title: 'Reconocimiento de signos ciertos de muerte en área rural',
    vignette:
      'Víctima hallada tras varias horas de un colapso sin testigos en zona rural de Alto Paraná; no tiene pulso ni respiración y presenta livideces cadavéricas fijas en zonas declives y rigidez generalizada.',
    question: 'Según los criterios de Soporte Vital Básico y marco médico-legal, ¿cuál es la conducta correcta?',
    options: [
      'Iniciar compresiones torácicas y desfibrilación durante al menos 30 minutos obligatoriamente',
      'Reconocer signos ciertos de muerte (livideces fijas y rigidez cadavérica), no iniciar RCP y notificar a la autoridad médica y legal',
      'Trasladar en vehículo particular al centro de salud realizando respiraciones boca a boca',
      'Administrar adrenalina intramuscular para comprobar ausencia de respuesta',
    ],
    correctIndex: 1,
    rationale:
      'La rigidez cadavérica y las livideces fijas son signos ciertos e irreversibles de muerte; ante ellos no está indicada la RCP y corresponde preservar la escena y notificar a la autoridad competente.',
    guideline: 'MED303 U1 · AHA / Marco Médico-Legal',
    flashcardId: 'fc-reconocimiento-muerte',
  },
  {
    id: 'case-07',
    unitNumber: 2,
    title: 'Cinemática de colisión frontal de alta energía sin cinturón',
    vignette:
      'Conductor de 28 años impacta frontalmente a 70 km/h sin cinturón de seguridad contra un muro; el volante está deformado y el parabrisas fracturado en tela de araña. Al ingreso está lúcido, con dolor epigástrico leve y PA 112/72 mmHg.',
    question: 'Según los principios de energía cinética y trauma cerrado, ¿cuál es la conducta correcta?',
    options: [
      'Dar el alta en el lugar porque sus signos vitales iniciales son normales',
      'Sospechar lesiones internas ocultas (tórax, abdomen y columna cervical), monitorizar y derivar a centro de trauma',
      'Indicar analgésico oral y observación domiciliaria durante 24 horas',
      'Descartar traumatismo craneoencefálico porque no presentó pérdida de conciencia',
    ],
    correctIndex: 1,
    rationale:
      'El mecanismo de alta energía (Ec = ½ m·v²) y la deformación del volante/parabrisas predicen lesiones por cavitación y desaceleración (hígado, bazo, aorta, columna cervical) aun antes de que aparezca hipotensión.',
    guideline: 'MED303 U2 · PHTLS 10ª ed.',
    flashcardId: 'fc-energia-cinetica',
  },
  {
    id: 'case-08',
    unitNumber: 3,
    title: 'Seguridad de escena con cable eléctrico sobre vehículo',
    vignette:
      'Tras una tormenta, un poste cae sobre un automóvil y un cable de media tensión chispea sobre el capó mojado. El conductor, lúcido, pide auxilio desde el interior mientras testigos intentan abrir la puerta.',
    question: '¿Cuál es la conducta prioritaria según seguridad de escena y marco prehospitalario?',
    options: [
      'Abrir la puerta rápidamente con guantes descartables para extraer al conductor',
      'Apartar el cable eléctrico con un objeto metálico antes de evaluar al paciente',
      'Asegurar el perímetro, impedir el ingreso de terceros, activar SEME/bomberos y corte eléctrico, e indicar al ocupante permanecer dentro sin tocar partes metálicas',
      'Ingresar al habitáculo para iniciar evaluación primaria mientras llega la cuadrilla eléctrica',
    ],
    correctIndex: 2,
    rationale:
      'La regla de oro del escenario de acción es proteger primero al reanimador y a terceros para no multiplicar víctimas. No se ingresa a una escena electrificada hasta confirmar corte de suministro.',
    guideline: 'MED303 U3 · PHTLS / Marco Legal Prehospitalario',
    flashcardId: 'fc-seguridad-escena',
  },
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
    id: 'case-13',
    unitNumber: 4,
    title: 'Obstrucción grave de vía aérea por cuerpo extraño (OVACE)',
    vignette:
      'Comensal de 47 años se atraganta con un trozo de carne; se levanta agitado, se lleva ambas manos al cuello, no puede emitir sonidos ni toser y comienza a presentar cianosis peribucal.',
    question: '¿Cuál es la maniobra inmediata indicada en un adulto consciente con OVACE grave?',
    options: [
      'Ofrecerle agua tibia para ayudar a desplazar el alimento',
      'Realizar un barrido digital a ciegas en la garganta antes de cualquier otra maniobra',
      'Aplicar compresiones abdominales subdiafragmáticas (maniobra de Heimlich) hasta desobstruir o hasta que pierda la conciencia',
      'Acostarlo en decúbito supino y aguardar la ambulancia sin intervenir',
    ],
    correctIndex: 2,
    rationale:
      'La imposibilidad de toser o hablar confirma OVACE grave. Las compresiones abdominales (Heimlich) generan presión intratorácica expulsiva; si pierde la conciencia, se inicia RCP inmediata.',
    guideline: 'MED303 U4 · AHA/ARC 2024',
    flashcardId: 'fc-ovace-adulto',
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
    id: 'case-14',
    unitNumber: 6,
    title: 'Herida penetrante precordial con shock obstructivo',
    vignette:
      'Varón de 26 años con herida punzocortante en región precordial ingresa agitado con PA 78/52 mmHg, ingurgitación yugular marcada, ruidos cardíacos velados y murmullo vesicular conservado en ambos hemitórax.',
    question: '¿Qué cuadro de alto riesgo sugiere esta tríada clásica y qué hallazgo lo diferencia del neumotórax a tensión?',
    options: [
      'Taponamiento cardíaco (Tríada de Beck); se diferencia porque el murmullo vesicular permanece conservado en ambos hemitórax',
      'Neumotórax a tensión derecho; requiere descompresión pleural inmediata en hemitórax derecho',
      'Crisis hipertensiva con edema pulmonar; administrar diurético vía oral',
      'Shock anafiláctico; indicar antihistamínico oral y observación',
    ],
    correctIndex: 0,
    rationale:
      'Hipotensión, ingurgitación yugular y ruidos cardíacos velados conforman la Tríada de Beck del taponamiento cardíaco; a diferencia del neumotórax a tensión, la entrada de aire bilateral está conservada.',
    guideline: 'MED303 U6 · ATLS 10ª ed.',
    flashcardId: 'fc-taponamiento-beck',
  },
  {
    id: 'case-15',
    unitNumber: 6,
    title: 'TEC grave en siniestro de motocicleta sin casco (ASIS Alto Paraná)',
    vignette:
      'Motociclista de 21 años sin casco sufre colisión urbana; al evaluarlo abre los ojos solo al estímulo doloroso (O2), emite sonidos incomprensibles (V2) y retira la extremidad al dolor (M4), con anisocoria derecha.',
    question: '¿Cuál es su puntaje de Glasgow y qué conducta prioritaria determina?',
    options: [
      'Glasgow 12 (TEC leve); indicar analgesia oral y control domiciliario',
      'Glasgow 8 (TEC grave): alto riesgo de compromiso de vía aérea y herniación; activar SEME, mantener control cervical y priorizar traslado urgente a neurotrauma',
      'Glasgow 10 (TEC moderado); incorporarlo sentado y darle líquidos para reanimarlo',
      'Glasgow 6; hiperextender el cuello para ventilar mejor y bajar la presión arterial con hipotensores',
    ],
    correctIndex: 1,
    rationale:
      'O2 + V2 + M4 = Glasgow 8 (TEC grave). Sumado a anisocoria sugiere hipertensión endocraneana/herniación; requiere protección de vía aérea y columna cervical, evitar hipoxia/hipotensión y traslado urgente.',
    guideline: 'MED303 U6 · ATLS / PHTLS TEC',
    flashcardId: 'fc-tec-glasgow',
  },
  {
    id: 'case-09',
    unitNumber: 7,
    title: 'Evaluación secundaria y fractura cerrada de pierna',
    vignette:
      'Ciclista de 24 años sufre caída con deformidad dolorosa en tercio medio de la pierna derecha, piel íntegra y signos vitales estables tras completar la evaluación primaria (XABCDE).',
    question: '¿Qué verificación es obligatoria antes y después de inmovilizar la extremidad?',
    options: [
      'Traccionar e intentar reducir manualmente la fractura hasta alinear el hueso en la escena',
      'Evaluar el estado neurovascular distal (pulso, llenado capilar, sensibilidad y movilidad) e inmovilizar incluyendo rodilla y tobillo',
      'Aplicar vendaje compresivo ajustado solo sobre el foco de fractura sin incluir articulaciones',
      'Solicitar al paciente que apoye el pie para confirmar si la fractura es completa',
    ],
    correctIndex: 1,
    rationale:
      'En traumatismos osteoarticulares debe verificarse el estado neurovascular distal antes y después de ferulizar, inmovilizando siempre la articulación proximal y la distal sin manipular el foco.',
    guideline: 'MED303 U7 · PHTLS / ATLS',
    flashcardId: 'fc-fractura-inmovilizacion',
  },
  {
    id: 'case-16',
    unitNumber: 7,
    title: 'Trauma ocular laboral con cuerpo extraño empalado',
    vignette:
      'Operario de construcción sufre impacto de una esquirla metálica que queda empalada en el globo ocular derecho; está consciente, con dolor intenso y signos vitales estables.',
    question: '¿Cuál es la conducta prehospitalaria correcta ante un cuerpo extraño empalado en el ojo?',
    options: [
      'Retirar cuidadosamente la esquirla con una pinza y lavar con agua a presión',
      'Aplicar colirio anestésico y colocar un vendaje compresivo firme sobre el ojo herido',
      'No retirar el objeto, estabilizarlo con protector rígido sin comprimir el globo, cubrir ambos ojos para reducir el movimiento conjugado y trasladar',
      'Pedir al paciente que mueva el ojo en todas las direcciones para evaluar la visión',
    ],
    correctIndex: 2,
    rationale:
      'Retirar o comprimir un objeto empalado ocular puede vaciar el contenido intraocular. Debe estabilizarse sin presión y cubrir ambos ojos para evitar el movimiento conjugado.',
    guideline: 'MED303 U7 · PHTLS Trauma Ocular',
    flashcardId: 'fc-trauma-ocular-evisceracion',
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
  {
    id: 'case-17',
    unitNumber: 8,
    title: 'Quemadura eléctrica de media tensión con lesiones cutáneas pequeñas',
    vignette:
      'Electricista de 35 años sufre descarga eléctrica con pequeña marca de entrada en mano derecha y salida en pie izquierdo; refiere palpitaciones y dolor muscular profundo en el antebrazo.',
    question: '¿Por qué una quemadura eléctrica con mínima afectación cutánea se clasifica siempre como grave?',
    options: [
      'Porque el daño cutáneo reducido garantiza ausencia de lesiones internas',
      'Porque la corriente atraviesa tejidos profundos produciendo necrosis muscular oculta, rabdomiólisis y arritmias cardíacas; exige monitorización y traslado hospitalario',
      'Porque solo requiere pomada antibiótica y control ambulatorio en 48 horas',
      'Porque debe aplicarse hielo directo en ambos puntos de contacto durante 30 minutos',
    ],
    correctIndex: 1,
    rationale:
      'En las quemaduras eléctricas la lesión visible es solo la punta del iceberg: la energía atraviesa nervios, vasos, músculo y corazón, con riesgo de paro arrítmico y síndrome compartimental.',
    guideline: 'MED303 U8 · ABA / ATLS Quemaduras',
    flashcardId: 'fc-quemaduras-especiales',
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
    id: 'case-18',
    unitNumber: 9,
    title: 'Ofidismo por mordedura de serpiente (ASIS Paraguay / Alto Paraná)',
    vignette:
      'Trabajador rural de 39 años sufre mordedura de serpiente (yarará / Bothrops) en el tobillo derecho hace 25 minutos; presenta dolor urente, edema progresivo en el pie y dos marcas puntiformes sangrantes.',
    question: '¿Cuál es la conducta prehospitalaria correcta según las guías de toxicología vigentes en Paraguay?',
    options: [
      'Colocar un torniquete apretado por encima de la rodilla y realizar cortes en cruz para succionar el veneno',
      'Aplicar hielo directo sobre la herida y ofrecer alcohol o infusiones caseras para neutralizar la toxina',
      'Mantener al paciente en reposo, retirar anillos o calzado ajustado, lavar suavemente con agua y jabón, inmovilizar el miembro en posición neutra y trasladar de inmediato a un hospital con suero antiofídico',
      'Esperar 6 horas en domicilio para comprobar si aparece sangrado sistémico antes de acudir a urgencias',
    ],
    correctIndex: 2,
    rationale:
      'En ofidismo el torniquete, los cortes, la succión y el hielo agravan la necrosis tisular y la infección. El tratamiento definitivo es el suero antiofídico intrahospitalario oportuno.',
    guideline: 'MED303 U9 · MSPBS Paraguay / Toxicología',
    flashcardId: 'fc-ofidismo-paraguay',
  },
  {
    id: 'case-19',
    unitNumber: 9,
    title: 'Intoxicación por monóxido de carbono en ambiente cerrado',
    vignette:
      'Familia hallada en habitación cerrada con brasero encendido durante una madrugada fría; dos adultos presentan cefalea intensa, náuseas y confusión, pero el oxímetro de pulso marca 98%.',
    question: '¿Cómo debe interpretarse esa lectura de SpO2 y cuál es la conducta prioritaria?',
    options: [
      'Descartar intoxicación por monóxido de carbono porque 98% garantiza oxigenación tisular normal',
      'Retirar a todas las víctimas del ambiente contaminado de inmediato, activar SEME y administrar oxígeno al 100%, ya que el oxímetro convencional no distingue la carboxihemoglobina',
      'Ventilar parcialmente la habitación y ofrecer café caliente para revertir la confusión',
      'Inducir el vómito para eliminar el gas absorbido por vía digestiva',
    ],
    correctIndex: 1,
    rationale:
      'La pulsioximetría estándar lee la carboxihemoglobina como oxihemoglobina, dando valores falsamente normales. El rescate del ambiente y el oxígeno al 100% son prioritarios.',
    guideline: 'MED303 U9 · Toxicología Clínica / ATLS',
    flashcardId: 'fc-toxicos-corrosivos',
  },
  {
    id: 'case-10',
    unitNumber: 10,
    title: 'Traumatismo cerrado en gestante de 30 semanas',
    vignette:
      'Gestante de 30 semanas sufre caída doméstica con traumatismo abdominal leve; al acostarla en decúbito supino plano refiere mareo, diaforesis y PA desciende a 88/54 mmHg sin sangrado vaginal visible.',
    question: '¿Qué maniobra inmediata corrige la causa hemodinámica específica del embarazo avanzado?',
    options: [
      'Mantenerla en decúbito supino estricto con las piernas colgando',
      'Realizar desplazamiento manual del útero hacia la izquierda (o inclinación lateral izquierda de 15–30°) y administrar oxígeno suplementario',
      'Colocarla en decúbito lateral derecho para aliviar la presión gástrica',
      'Efectuar tacto vaginal repetido en la escena para descartar trabajo de parto',
    ],
    correctIndex: 1,
    rationale:
      'A partir de las 20 semanas de gestación, el útero grávido en decúbito supino comprime la vena cava inferior (síndrome aortocava) y reduce el retorno venoso; desplazar el útero hacia la izquierda restaura la precarga.',
    guideline: 'MED303 U10 · ATLS Embarazo / NRP',
    flashcardId: 'fc-trauma-embarazo',
  },
  {
    id: 'case-20',
    unitNumber: 10,
    title: 'Parto extrahospitalario inminente y cuidados del recién nacido',
    vignette:
      'Multípara de 39 semanas en sala de espera presenta contracciones cada 2 minutos, pujo involuntario y coronamiento cefálico visible. Al nacer, el recién nacido llora vigorosamente y presenta buen tono muscular.',
    question: '¿Cuál es la secuencia inmediata correcta de recepción neonatal y manejo del cordón umbilical?',
    options: [
      'Traccionar firmemente el cordón umbilical para acelerar la salida de la placenta y sumergir al bebé en agua tibia',
      'Secar suavemente con paños tibios y secos, prevenir hipotermia (contacto piel con piel), despejar la vía aérea si es necesario, evaluar APGAR al 1º y 5º minuto y NO traccionar el cordón',
      'Indicarle a la madre que cruce las piernas antes del nacimiento para retrasar el parto hasta el hospital',
      'Administrar agua azucarada por vía oral al recién nacido antes de abrigarlo',
    ],
    correctIndex: 1,
    rationale:
      'El secado y la normotermia inmediata previenen la hipotermia neonatal, el puntaje APGAR guía la necesidad de reanimación y traccionar el cordón conlleva riesgo de inversión uterina y hemorragia.',
    guideline: 'MED303 U10 · NRP / Atención del Parto',
    flashcardId: 'fc-apgar',
  },
  {
    id: 'case-11',
    unitNumber: 11,
    title: 'Sospecha de lesión cervical tras caída de altura',
    vignette:
      'Trabajador cae de un andamio de 3 metros; refiere dolor intenso en región cervical y hormigueo en ambas manos. La escena es segura y la unidad de emergencias está en camino.',
    question: '¿Cuál es la conducta adecuada de inmovilización y transporte?',
    options: [
      'Sentarlo con cuidado y trasladarlo en automóvil particular para ganar tiempo',
      'Flexionar suavemente el cuello para verificar si el dolor aumenta antes de inmovilizar',
      'Mantener estabilización manual en línea neutra, restringir el movimiento espinal en bloque y aguardar traslado especializado',
      'Girarlo rápidamente de costado sin asistencia para revisar la espalda',
    ],
    correctIndex: 2,
    rationale:
      'Ante dolor cervical y parestesias tras caída de altura debe asumirse lesión raquimedular inestable: mantener alineación neutra y movilización en bloque hasta el traslado especializado.',
    guideline: 'MED303 U11 · PHTLS / ATLS Transporte',
    flashcardId: 'fc-cervical-trauma',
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
  {
    id: 'fc-energia-cinetica',
    unitNumber: 2,
    tag: 'Energía Cinética · U2',
    front: '¿Por qué la velocidad influye más que la masa en el daño por trauma cerrado y qué es la cavitación?',
    back: 'Porque Ec = ½ m·v²: al duplicar la velocidad, la energía cinética se cuadruplica. La cavitación es el desplazamiento tisular por la onda de choque, generando cavidad temporal (trauma cerrado) o permanente (penetrante).',
    guideline: 'MED303 U2 · PHTLS 10ª ed.',
  },
  {
    id: 'fc-cinturon-moto',
    unitNumber: 2,
    tag: 'Cinemática · U2',
    front: '¿Qué lesiones internas deben sospecharse ante el "signo del cinturón" abdominal o una eyección de motocicleta?',
    back: 'Signo del cinturón: lesión mesentérica, intestinal/duodenal y fractura lumbar (Chance). Eyección de motocicleta: traumatismo craneoencefálico, lesión cervical, fracturas pélvicas/femorales y trauma toracoabdominal cerrado.',
    guideline: 'MED303 U2 · PHTLS 10ª ed.',
  },
  {
    id: 'fc-seguridad-escena',
    unitNumber: 3,
    tag: 'Escenario · U3',
    front: '¿Cuál es el orden de prioridades en la seguridad de la escena y cuándo se justifica un retiro de emergencia?',
    back: 'Prioridad: 1) seguridad del reanimador, 2) equipo, 3) terceros y 4) paciente. El retiro de emergencia solo se realiza ante peligro inminente e incontrolable (fuego, explosión, derrumbe o atmósfera tóxica).',
    guideline: 'MED303 U3 · PHTLS',
  },
  {
    id: 'fc-legal-derechos',
    unitNumber: 3,
    tag: 'Aspectos Legales · U3',
    front: '¿En qué se diferencia el consentimiento expreso del consentimiento implícito en atención prehospitalaria?',
    back: 'Consentimiento expreso: el paciente adulto y lúcido autoriza la atención tras ser informado. Consentimiento implícito: se presume en pacientes inconscientes o incapaces de decidir ante amenaza vital.',
    guideline: 'MED303 U3 · Marco Legal Prehospitalario',
  },
  {
    id: 'fc-ovace-adulto',
    unitNumber: 4,
    tag: 'OVACE · U4',
    front: '¿Cómo se diferencia el manejo de la OVACE leve de la OVACE grave en un adulto consciente?',
    back: 'OVACE leve (tos efectiva, habla): animar a seguir tosiendo y vigilar sin golpear la espalda. OVACE grave (tos inefectiva o silencio): compresiones abdominales subdiafragmáticas (Heimlich); si pierde la conciencia, iniciar RCP.',
    guideline: 'MED303 U4 · AHA/ARC 2024',
  },
  {
    id: 'fc-evaluacion-secundaria',
    unitNumber: 7,
    tag: 'Evaluación Secundaria · U7',
    front: '¿Cuándo se realiza la evaluación secundaria y qué significa la nemotecnia SAMPLE?',
    back: 'Solo tras estabilizar la evaluación primaria (XABCDE). SAMPLE: Signos y síntomas, Alergias, Medicamentos, Patologías previas, Libaciones/última ingesta y Eventos previos al incidente.',
    guideline: 'MED303 U7 · PHTLS / ATLS',
  },
  {
    id: 'fc-fractura-inmovilizacion',
    unitNumber: 7,
    tag: 'Traumatismos · U7',
    front: '¿Cuáles son las 3 reglas clave al ferulizar una fractura de extremidad en el ámbito prehospitalario?',
    back: '1) Evaluar pulso, llenado capilar, sensibilidad y movilidad distal ANTES y DESPUÉS. 2) Inmovilizar abarcando la articulación proximal y la distal. 3) No reducir ni reintroducir fragmentos óseos en la escena.',
    guideline: 'MED303 U7 · PHTLS / ATLS',
  },
  {
    id: 'fc-toxicos-corrosivos',
    unitNumber: 9,
    tag: 'Intoxicaciones · U9',
    front: '¿Qué maniobra está contraindicada en ingestión de corrosivos y cuál es la conducta clave ante monóxido de carbono (CO)?',
    back: 'En corrosivos está contraindicado inducir el vómito o el lavado gástrico (riesgo de perforación y doble quemadura). En intoxicación por CO: retirar de la fuente y administrar oxígeno al 100% aunque la SpO2 aparente ser normal.',
    guideline: 'MED303 U9 · Toxicología Clínica',
  },
  {
    id: 'fc-trauma-embarazo',
    unitNumber: 10,
    tag: 'Embarazo · U10',
    front: '¿Por qué una gestante > 20 semanas puede hipotensarse en decúbito supino y cómo se corrige?',
    back: 'El útero grávido comprime la vena cava inferior (síndrome de compresión aortocava), disminuyendo el retorno venoso. Se corrige con desplazamiento manual del útero hacia la izquierda o inclinación lateral izquierda de 15–30°.',
    guideline: 'MED303 U10 · ATLS Embarazo',
  },
  {
    id: 'fc-transporte-principios',
    unitNumber: 11,
    tag: 'Transporte · U11',
    front: '¿Cuáles son los principios generales del transporte seguro de una víctima traumatizada?',
    back: 'Estabilizar primero las amenazas inmediatas a la vida (XABCDE), inmovilizar en bloque ante sospecha espinal, evitar traslados improvisados riesgosos si llega soporte especializado y monitorizar continuamente hasta el centro receptor adecuado.',
    guideline: 'MED303 U11 · PHTLS Transporte',
  },
  {
    id: 'fc-reconocimiento-muerte',
    unitNumber: 1,
    tag: 'Reconocimiento de Muerte · U1',
    front: '¿Qué diferencia a los signos inciertos de los signos ciertos de muerte en el ámbito prehospitalario?',
    back: 'Signos inciertos (ausencia aparente de pulso o respiración) exigen confirmar e iniciar RCP. Signos ciertos e irreversibles (rigidez cadavérica, livideces fijas, decapitación o descomposición) contraindican la RCP y requieren notificación médico-legal.',
    guideline: 'MED303 U1 · AHA / Marco Médico-Legal',
  },
  {
    id: 'fc-taponamiento-beck',
    unitNumber: 6,
    tag: 'Alto Riesgo · U6',
    front: '¿Cuáles son los 3 signos de la Tríada de Beck en el taponamiento cardíaco y cómo se distingue del neumotórax a tensión?',
    back: 'Tríada de Beck: 1) hipotensión arterial, 2) ingurgitación yugular y 3) ruidos cardíacos velados. A diferencia del neumotórax a tensión, en el taponamiento cardíaco el murmullo vesicular bilateral está conservado.',
    guideline: 'MED303 U6 · ATLS 10ª ed.',
  },
  {
    id: 'fc-hemotorax-volet',
    unitNumber: 6,
    tag: 'Trauma Torácico · U6',
    front: '¿Cómo se diferencian clínicamente el hemotórax masivo y el tórax inestable (volet costal)?',
    back: 'Hemotórax masivo: shock hipovolémico + abolición del murmullo vesicular + MATIDEZ a la percusión. Tórax inestable: ≥ 2 costillas fracturadas en ≥ 2 segmentos con movimiento torácico paradójico y contusión pulmonar subyacente.',
    guideline: 'MED303 U6 · ATLS 10ª ed.',
  },
  {
    id: 'fc-tec-glasgow',
    unitNumber: 6,
    tag: 'TEC / Glasgow · U6',
    front: '¿Cómo se clasifica el Traumatismo Craneoencefálico (TEC) según la Escala de Coma de Glasgow y qué alerta una anisocoria?',
    back: 'Glasgow (O 1–4, V 1–5, M 1–6; total 3–15): Leve 13–15 · Moderado 9–12 · Grave ≤ 8 (alto riesgo de pérdida de vía aérea). La anisocoria en TEC es signo de alarma de hipertensión endocraneana y herniación cerebral.',
    guideline: 'MED303 U6 · ATLS / PHTLS TEC',
  },
  {
    id: 'fc-trauma-ocular-evisceracion',
    unitNumber: 7,
    tag: 'Trauma Especial · U7',
    front: '¿Cuál es la regla de oro prehospitalaria ante un cuerpo extraño ocular empalado y ante una evisceración abdominal?',
    back: 'Ocular: NO retirar el objeto, estabilizar con protector rígido sin comprimir el globo y cubrir ambos ojos. Evisceración abdominal: NO reintroducir las asas intestinales; cubrir con gasas estériles humedecidas en solución fisiológica tibia.',
    guideline: 'MED303 U7 · PHTLS 10ª ed.',
  },
  {
    id: 'fc-wallace-grados',
    unitNumber: 8,
    tag: 'Quemaduras · U8',
    front: '¿Cómo distribuye los porcentajes la Regla de los 9 de Wallace en adultos y cómo se diferencian los grados 1º, 2º y 3º?',
    back: 'Wallace adulto: cabeza 9%, cada miembro superior 9%, tronco anterior 18%, tronco posterior 18%, cada miembro inferior 18% y periné 1%. Grados: 1º eritema doloroso sin ampollas; 2º flictenas muy dolorosas; 3º escara blanquecina/carbonizada indolora.',
    guideline: 'MED303 U8 · ABA / ATLS Quemaduras',
  },
  {
    id: 'fc-quemaduras-especiales',
    unitNumber: 8,
    tag: 'Químicas y Eléctricas · U8',
    front: '¿Cuál es el manejo inicial clave en quemaduras químicas y por qué toda quemadura eléctrica es grave?',
    back: 'Químicas: retirar ropa contaminada, cepillar si es polvo seco e irrigar con abundante agua continua ≥ 20 min (sin neutralizantes caseros). Eléctricas: daño muscular profundo oculto, rabdomiólisis y riesgo de arritmias cardíacas.',
    guideline: 'MED303 U8 · ABA / ATLS Quemaduras',
  },
  {
    id: 'fc-ofidismo-paraguay',
    unitNumber: 9,
    tag: 'Ofidismo · U9 · ASIS PY',
    front: 'Ante una mordedura de serpiente en Paraguay (yarará / cascabel), ¿qué se DEBE hacer y qué está CONTRAINDICADO?',
    back: 'HACER: reposo absoluto, retirar anillos/calzado, lavar suavemente con agua y jabón, inmovilizar el miembro en posición neutra y trasladar a hospital con suero antiofídico. CONTRAINDICADO: torniquete, cortes, succión, hielo o remedios caseros.',
    guideline: 'MED303 U9 · MSPBS Paraguay / Toxicología',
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
  {
    id: 'q11',
    unitNumber: 1,
    prompt: 'Durante un incidente con múltiples víctimas bajo protocolo START, un paciente no puede caminar y presenta frecuencia respiratoria de 34 rpm. ¿Qué prioridad corresponde?',
    options: [
      'Roja (inmediata)',
      'Amarilla (diferible)',
      'Verde (leve)',
      'Negra (expectante)',
    ],
    correctIndex: 0,
    explanation: 'En triaje START, una FR > 30 rpm en víctima que no camina define automáticamente Prioridad ROJA.',
  },
  {
    id: 'q12',
    unitNumber: 2,
    prompt: 'Según la fórmula de energía cinética (Ec = ½ m·v²), si la velocidad de un impacto vehicular se duplica manteniendo igual masa, la energía transferida a los tejidos:',
    options: [
      'Permanece constante',
      'Se duplica',
      'Se cuadruplica',
      'Aumenta solo un 25%',
    ],
    correctIndex: 2,
    explanation: 'Como la velocidad está elevada al cuadrado, duplicarla multiplica por cuatro la energía cinética y la cavitación tisular.',
  },
  {
    id: 'q13',
    unitNumber: 3,
    prompt: 'Al llegar a un accidente en la vía pública con una víctima adulta lúcida, ¿cuál es el principio correcto de actuación?',
    options: [
      'Abordar al paciente de inmediato sin evaluar peligros ambientales y atenderlo aunque rechace la ayuda',
      'Verificar primero la seguridad de la escena (yo, equipo, terceros) e identificarse solicitando consentimiento expreso al paciente lúcido',
      'Mover al paciente antes de evaluar la escena para despejar el tránsito',
      'Delegar la atención a cualquier testigo sin activar el sistema de emergencias',
    ],
    correctIndex: 1,
    explanation: 'La seguridad de la escena siempre precede al contacto y el paciente adulto lúcido tiene derecho a otorgar o rechazar su consentimiento informado.',
  },
  {
    id: 'q14',
    unitNumber: 4,
    prompt: 'Un adulto consciente se atraganta comiendo, no puede hablar ni toser y se lleva ambas manos al cuello. ¿Cuál es la maniobra inmediata indicada?',
    options: [
      'Ofrecerle agua para que pase el alimento',
      'Introducir los dedos a ciegas en la garganta para intentar extraer el objeto',
      'Colocarlo en decúbito supino y esperar 2 minutos',
      'Aplicar compresiones abdominales subdiafragmáticas (maniobra de Heimlich) hasta desobstruir o pérdida de conciencia',
    ],
    correctIndex: 3,
    explanation: 'En OVACE grave en adulto consciente se indican compresiones abdominales (Heimlich); si pierde la conciencia, se inicia RCP inmediata.',
  },
  {
    id: 'q15',
    unitNumber: 7,
    prompt: 'Durante la evaluación secundaria de un paciente estable con fractura cerrada de pierna, ¿qué control es obligatorio al ferulizar?',
    options: [
      'Comprobar pulso distal, llenado capilar, sensibilidad y movilidad antes y después, inmovilizando articulación proximal y distal',
      'Reducir manualmente la angulación ósea antes de colocar la férula',
      'Vendar únicamente sobre el foco de fractura dejando libres rodilla y tobillo',
      'Omitir el control de signos vitales porque la evaluación primaria ya finalizó',
    ],
    correctIndex: 0,
    explanation: 'El control neurovascular distal pre y post inmovilización y la inclusión de las articulaciones proximal y distal previenen compromiso vascular y nervioso.',
  },
  {
    id: 'q16',
    unitNumber: 6,
    prompt: '¿Qué combinación de signos clínicos corresponde a la Tríada de Beck en el taponamiento cardíaco?',
    options: [
      'Hipertensión arterial, bradicardia y respiración irregular',
      'Hipotensión arterial, ingurgitación yugular y ruidos cardíacos velados',
      'Fiebre, rigidez de nuca y fotofobia',
      'Taquipnea, hiperresonancia y desviación traqueal con abolición unilateral del murmullo vesicular',
    ],
    correctIndex: 1,
    explanation: 'La Tríada de Beck (hipotensión, ingurgitación yugular y ruidos cardíacos apagados/velados) orienta a taponamiento cardíaco con murmullo vesicular conservado.',
  },
  {
    id: 'q17',
    unitNumber: 6,
    prompt: 'En un traumatismo craneoencefálico (TEC), ¿a partir de qué puntaje en la Escala de Coma de Glasgow se define TEC grave con alto riesgo de compromiso de la vía aérea?',
    options: [
      'Glasgow de 13 a 15',
      'Glasgow de 11 a 12',
      'Glasgow igual o menor a 8',
      'Únicamente cuando el Glasgow es 3',
    ],
    correctIndex: 2,
    explanation: 'Un Glasgow ≤ 8 define TEC grave e implica incapacidad para proteger la vía aérea, requiriendo activación inmediata de soporte avanzado y traslado urgente.',
  },
  {
    id: 'q18',
    unitNumber: 7,
    prompt: 'Ante una herida abdominal penetrante con evisceración de asas intestinales en la escena, ¿cuál es la conducta prehospitalaria correcta?',
    options: [
      'No reintroducir las asas; cubrirlas sin comprimir con gasas estériles humedecidas en solución fisiológica y trasladar de inmediato',
      'Reintroducir cuidadosamente las asas en la cavidad abdominal y colocar faja apretada',
      'Aplicar gasas secas y polvo cicatrizante directamente sobre el intestino expuesto',
      'Administrar agua por boca para prevenir deshidratación mientras llega la ambulancia',
    ],
    correctIndex: 0,
    explanation: 'Reintroducir asas contaminadas agrava la peritonitis y puede dañar el mesenterio; deben protegerse húmedas, estériles y sin compresión.',
  },
  {
    id: 'q19',
    unitNumber: 8,
    prompt: 'Según la Regla de los 9 de Wallace en un adulto, ¿qué porcentaje de Superficie Corporal Quemada (SCQ) corresponde a la quemadura completa del tronco anterior y todo el miembro superior derecho?',
    options: [
      '14%',
      '18%',
      '22%',
      '27%',
    ],
    correctIndex: 3,
    explanation: 'Tronco anterior equivale a 18% y un miembro superior completo a 9% (18% + 9% = 27% SCQ).',
  },
  {
    id: 'q20',
    unitNumber: 9,
    prompt: 'En una mordedura de serpiente (ofidismo) en Paraguay, ¿cuál es la conducta prehospitalaria correcta?',
    options: [
      'Aplicar torniquete proximal firme, realizar cortes en la herida y succionar el veneno',
      'Mantener en reposo, retirar anillos/calzado ajustado, lavar suavemente con agua y jabón, inmovilizar en posición neutra y trasladar a un hospital con suero antiofídico',
      'Colocar hielo directo durante 1 hora y administrar alcohol al paciente',
      'Esperar 12 horas en el domicilio para observar si aparecen complicaciones hemorrágicas',
    ],
    correctIndex: 1,
    explanation: 'El torniquete, los cortes, la succión y el hielo empeoran la necrosis local; el manejo seguro es reposo, inmovilización neutra y traslado inmediato para suero antiofídico.',
  },
];
