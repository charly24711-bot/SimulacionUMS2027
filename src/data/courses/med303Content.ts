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
];
