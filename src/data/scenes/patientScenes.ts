import type { PatientSceneSpec } from '../../domain/dialogue/patientDialogue';

export const PATIENT_SCENES_BY_UNIT: Record<number, PatientSceneSpec> = {
  1: {
    unitNumber: 1,
    unitTitle: 'Introducción al Soporte Básico de Vida',
    patientName: 'Mateo Benítez',
    age: 34,
    sex: 'M',
    settingLabel: 'Área de Triaje START · Accidente Múltiple',
    chiefComplaint: 'Disnea progresiva y mareo tras colisión en autobús',
    initialSpeech:
      'Che doctor, ayúdeme na... iba en el colectivo cuando chocamos. Me falta el aire y el corazón me late rapidíterei.',
    posture: 'distressed_chest',
    focalZone: 'chest',
    focalLabel: 'Tórax · Evaluación Triaje START (FR > 30 / Perfusión)',
    respiratoryRate: 32,
    heartRate: 124,
    spo2: 90,
    bpText: '92/60 mmHg',
    perfusionState: 'pale',
    posterUrl: '/assets/images/u01_paciente_carlos_frame.jpg',
    videoUrl: '/assets/videos/u01_idle.mp4',
    idleVideoUrl: '/assets/videos/u01_idle.mp4',
    examVideoUrl: '/assets/videos/u01_exam_ausculta.mp4',
    glasgowVideoUrl: '/assets/videos/u01_glasgow_estimulo.mp4',
    glasgowOcularVideoUrl: '/assets/videos/u01_glasgow_ocular.mp4',
    glasgowVerbalVideoUrl: '/assets/videos/u01_glasgow_verbal.mp4',
    glasgowMotorVideoUrl: '/assets/videos/u01_glasgow_motor.mp4',
    studyVideoUrl: '/assets/videos/u01_estudio_toma.mp4',
    scenarioMode: 'march',
    scenarioId: 'march-moto-trauma',
    diagnosticStudies: [
      {
        id: 'u1-st-start',
        label: 'Clasificación Triaje START',
        tag: 'TRIAJE',
        result:
          'No camina + FR 32 rpm (> 30) + llenado capilar > 2 s → Prioridad ROJA (atención inmediata). Víctimas sin respiración tras abrir vía aérea = Prioridad NEGRA (reconocimiento de muerte en catástrofe).',
      },
      {
        id: 'u1-st-spo2',
        label: 'Oximetría y Frecuencia Resp.',
        tag: 'MONITOR',
        result: 'SpO₂ 90 % aire ambiente, FR 32 rpm con tiraje leve → hipoxemia aguda.',
      },
      {
        id: 'u1-st-ecg',
        label: 'ECG Portátil 12 Derivaciones',
        tag: 'CARDIO',
        result: 'Taquicardia sinusal 124 lpm secundaria a hipoxemia/dolor, sin elevación del ST.',
      },
      {
        id: 'u1-st-glu',
        label: 'Glucemia Capilar (HGT)',
        tag: 'LAB',
        result: '108 mg/dL (descarta hipoglucemia como causa del mareo).',
      },
    ],
    differentialOptions: [
      {
        id: 'u1-dx-yellow',
        label: 'Prioridad AMARILLA (diferible porque está lúcido y obedece órdenes)',
        correct: false,
        feedback: 'Error en START: aunque obedece órdenes, FR > 30 rpm e hipoperfusión definen código ROJO.',
      },
      {
        id: 'u1-dx-red',
        label: 'Código ROJO START · Trauma torácico con insuficiencia respiratoria e hipoperfusión',
        correct: true,
        feedback: 'Correcto: cumple criterios START de prioridad ROJA (no camina, FR 32, PA 92/60) → activar Cadena de Socorro y estabilización inmediata.',
      },
      {
        id: 'u1-dx-green',
        label: 'Prioridad VERDE · Crisis de ansiedad post-accidente',
        correct: false,
        feedback: 'Error grave: SpO₂ 90 % y PA 92/60 descartan ansiedad benigna.',
      },
    ],
    findings: [
      {
        id: 'u1-fc-no-camina',
        label: 'No puede caminar (se marea al intentarlo)',
        triggerQuestionIds: ['u1-q1'],
        isKey: true,
        clue: 'START: no deambula → descarta verde y obliga a evaluar respiración y perfusión.',
      },
      {
        id: 'u1-fc-disnea',
        label: 'Disnea de reposo con FR > 30 rpm',
        triggerQuestionIds: ['u1-q2'],
        isKey: true,
        clue: 'Taquipnea mayor a 30 rpm es criterio de prioridad ROJA en START.',
      },
      {
        id: 'u1-fc-dolor-costal',
        label: 'Dolor costal derecho que aumenta al inspirar',
        triggerQuestionIds: ['u1-q2'],
        isKey: true,
        clue: 'Dolor pleurítico focalizado: sospecha de lesión torácica oculta.',
      },
      {
        id: 'u1-fc-perfusion',
        label: 'Piel pálida y llenado capilar > 2 s',
        triggerQuestionIds: ['u1-q4'],
        isKey: true,
        clue: 'Hipoperfusión periférica: criterio de ROJO aunque esté lúcido.',
      },
      {
        id: 'u1-fc-orientado',
        label: 'Orientado en tiempo y espacio, obedece órdenes',
        triggerQuestionIds: ['u1-q3'],
        isKey: false,
        clue: 'Permite descartar compromiso de conciencia, pero no descarta gravedad.',
      },
      {
        id: 'u1-fc-sin-alergias',
        label: 'Sin alergias ni medicación de base',
        triggerQuestionIds: ['u1-s1'],
        isKey: false,
        clue: 'Dato SAMPLE: habilita procedimientos sin riesgo de reacción conocida.',
      },
      {
        id: 'u1-fc-golpe-cabeza',
        label: 'Golpeó la cabeza durante el accidente',
        triggerQuestionIds: ['u1-q5'],
        isKey: false,
        clue: 'Mecanismo con impacto craneal: mantener control cervical y reevaluar Glasgow.',
      },
    ],
    conductas: [
      {
        id: 'u1-cond-escena',
        label: 'Asegurar la escena y el control cervical antes de movilizar',
        correcta: true,
        feedback: 'Primero la seguridad de la escena y la columna: no se moviliza sin control cervical.',
        citation: 'START · PHTLS 10ª ed.',
      },
      {
        id: 'u1-cond-seme',
        label: 'Activar el SEME y trasladar como código rojo',
        correcta: true,
        requiresIds: ['u1-cond-escena'],
        feedback: 'Prioridad roja: activación inmediata y traslado con preaviso.',
        citation: 'START · Cadena de Socorro',
      },
      {
        id: 'u1-cond-oxigeno',
        label: 'Administrar oxígeno de alto flujo mientras se espera el traslado',
        correcta: true,
        requiresIds: ['u1-cond-escena'],
        feedback: 'SpO₂ 90 % con taquipnea: oxigenoterapia mientras se organiza el traslado.',
        citation: 'AHA/ILCOR · Soporte vital básico',
      },
      {
        id: 'u1-cond-alta',
        label: 'Dar de alta con analgesia oral',
        correcta: false,
        feedback: 'Error crítico: paciente con hipoperfusión y taquipnea no se da de alta.',
      },
      {
        id: 'u1-cond-esperar',
        label: 'Esperar la evolución en el lugar',
        correcta: false,
        feedback: 'Error: en código rojo la demora aumenta la mortalidad.',
      },
      {
        id: 'u1-cond-adrenalina',
        label: 'Administrar adrenalina intramuscular',
        correcta: false,
        feedback: 'Fuera de indicación: no hay anafilaxia. La adrenalina no es parte del manejo del trauma.',
      },
    ],
    questions: [
      {
        id: 'u1-q1',
        label: '¿Puede caminar hasta la zona segura?',
        doctorSpeech: 'Mateo, escúcheme bien: ¿puede levantarse y caminar hasta la zona segura?',
        keywords: ['caminar', 'camina', 'mover', 'parar', 'verde', 'start', 'levantarse'],
        patientReply:
          'Ndaikatúi doctor, cuando intento levantarme me mareo mucho y me duele el pecho al respirar.',
        clinicalClue: 'Triaje START: NO camina → descarta prioridad Verde; evaluar respiración y perfusión.',
        cameraPreset: 'overview',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u01_q1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u01_doc_m_q1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u01_doc_f_q1.mp3',
      },
      {
        id: 'u1-d1',
        label: '¿Qué línea de colectivo era y a qué hora salió?',
        doctorSpeech: 'Disculpe, ¿qué línea de colectivo era y a qué hora salió?',
        keywords: ['linea', 'empresa', 'hora', 'salio', 'chofer', 'boleto'],
        patientReply:
          'Era la línea doce que salió a las siete... pero che doctor, me falta el aire, ayúdeme primero na.',
        clinicalClue: 'Distractor en Triaje START: datos administrativos retrasan la atención de un código ROJO.',
        cameraPreset: 'face',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u01_d1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u01_doc_m_d1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u01_doc_f_d1.mp3',
      },
      {
        id: 'u1-q2',
        label: '¿Siente falta de aire o dolor al inspirar?',
        doctorSpeech: 'Dígame rápido, Mateo: ¿siente falta de aire o una puntada fuerte al inspirar?',
        keywords: ['aire', 'respir', 'pecho', 'dolor', 'duel', 'disnea', 'torax', 'ahogo'],
        patientReply:
          'Sí doctor, respiro muy rápido y corto, siento una puntada fuerte acá en el costado derecho, hasyeterei.',
        clinicalClue: 'FR 32 rpm (> 30 rpm en START) → Prioridad ROJA (atención inmediata).',
        cameraPreset: 'chest',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u01_q2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u01_doc_m_q2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u01_doc_f_q2.mp3',
      },
      {
        id: 'u1-s1',
        label: '¿Tiene alergias o toma medicación diaria?',
        doctorSpeech: 'Respóndame breve: ¿es alérgico a algún medicamento o toma medicación diaria?',
        keywords: ['alergia', 'alergico', 'medicacion', 'remedio', 'pastilla', 'toma', 'enfermedad'],
        patientReply:
          'No soy alérgico a nada doctor, y no tomo ninguna pastilla todos los días.',
        clinicalClue: 'SAMPLE (A/M): sin alergias ni anticoagulantes registrados; útil antes de procedimientos.',
        cameraPreset: 'face',
        category: 'secondary',
        responseVideoUrl: '/assets/videos/u01_s1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u01_doc_m_s1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u01_doc_f_s1.mp3',
      },
      {
        id: 'u1-q3',
        label: '¿Recuerda su nombre y qué día es hoy?',
        doctorSpeech: 'Míreme a los ojos, por favor: ¿recuerda su nombre completo y qué día es hoy?',
        keywords: ['nombre', 'dia', 'conciencia', 'orientado', 'ordenes', 'donde esta', 'llama'],
        patientReply:
          'Me llamo Mateo Benítez... estoy acá en Ciudad del Este, pero me cuesta concentrarme porque me falta el aire.',
        clinicalClue: 'Obedece órdenes simples, pero taquipnea > 30 y llenado capilar lento confirman código ROJO.',
        cameraPreset: 'face',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u01_q3.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u01_doc_m_q3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u01_doc_f_q3.mp3',
      },
      {
        id: 'u1-d2',
        label: '¿Usa anteojos o tiene antecedentes de miopía?',
        doctorSpeech: 'Una consulta aparte: ¿usa anteojos o tiene antecedentes de miopía?',
        keywords: ['anteojo', 'lentes', 'miopia', 'vista', 'oculista'],
        patientReply:
          'No uso anteojos doctor... no entiendo qué tiene que ver eso ahora, me cuesta respirar.',
        clinicalClue: 'Distractor clínico: irrelevante frente a compromiso respiratorio agudo.',
        cameraPreset: 'face',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u01_d2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u01_doc_m_d2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u01_doc_f_d2.mp3',
      },
      {
        id: 'u1-q4',
        label: 'Inspeccionar perfusión y zona de impacto',
        doctorSpeech: 'Voy a revisar sus manos, el pulso y la zona del golpe ahora mismo... ¿las siente frías o se marea?',
        keywords: ['inspeccion', 'pulso', 'llenado', 'capilar', 'signos', 'manos', 'frias', 'perfusion'],
        patientReply:
          'Tengo las manos frías y sudorosas doctor, siento que me voy a desmayar.',
        clinicalClue: 'Piel pálida y fría, llenado capilar > 2 s → activar Cadena de Socorro y traslado inmediato.',
        cameraPreset: 'focal',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u01_q4.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u01_doc_m_q4.mp3',
        doctorAudioUrlFemale: '/assets/audio/u01_doc_f_q4.mp3',
      },
      {
        id: 'u1-q5',
        label: '¿Golpeó la cabeza o perdió el conocimiento?',
        doctorSpeech: 'Muy importante, Mateo: ¿se golpeó la cabeza o perdió el conocimiento en algún momento?',
        keywords: ['cabeza', 'conocimiento', 'desmayo', 'golpe', 'inconsciente', 'cervical', 'cuello'],
        patientReply:
          'Me golpeé el costado contra el asiento pero no me desmayé doctor; me duele un poco la nuca al moverme.',
        clinicalClue: 'Sospecha de trauma asociado: mantener control cervical mientras se trata la hipoxia.',
        cameraPreset: 'face',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u01_q5.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u01_doc_m_q5.mp3',
        doctorAudioUrlFemale: '/assets/audio/u01_doc_f_q5.mp3',
      },
      {
        id: 'u1-s2',
        label: '¿A qué hora comió por última vez?',
        doctorSpeech: 'Un dato más para tener en cuenta: ¿a qué hora comió por última vez?',
        keywords: ['comio', 'comida', 'almuerzo', 'desayuno', 'ayuno', 'ultima ingesta'],
        patientReply:
          'Almorcé liviano al mediodía nomás doctor, hace como cuatro horas.',
        clinicalClue: 'SAMPLE (L): última ingesta hace 4 h; dato complementario para eventual vía aérea.',
        cameraPreset: 'overview',
        category: 'secondary',
        responseVideoUrl: '/assets/videos/u01_s2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u01_doc_m_s2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u01_doc_f_s2.mp3',
      },
      {
        id: 'u1-d3',
        label: '¿Quiere que avisemos primero en su trabajo?',
        doctorSpeech: 'Antes de seguir, ¿quiere que avisemos primero en su trabajo?',
        keywords: ['trabajo', 'jefe', 'avisar', 'empleo', 'oficina'],
        patientReply:
          'Después avisamos en el trabajo doctor, ahora por favor revíseme el pecho que me ahogo.',
        clinicalClue: 'Distractor: en prioridad ROJA primero se estabiliza ABCDE / MARCH.',
        cameraPreset: 'chest',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u01_d3.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u01_doc_m_d3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u01_doc_f_d3.mp3',
      },
    ],
  },
  2: {
    unitNumber: 2,
    unitTitle: 'Energía Cinética',
    patientName: 'Lucas Ferreira',
    age: 24,
    sex: 'M',
    settingLabel: 'Sala de Trauma · Impacto de Alta Energía',
    chiefComplaint: 'Choque en motocicleta a 70 km/h con eyección frontal',
    initialSpeech:
      'Doctor... salí volando de la moto cuando el auto cruzó. Tenía casco pero golpeé fuerte el pecho y el muslo contra el manubrio. Me duele todo el cuerpo.',
    posture: 'trauma_supine',
    focalZone: 'chest',
    focalLabel: 'Mecanismo de Alta Energía · Sospecha de Lesión Oculta',
    respiratoryRate: 28,
    heartRate: 126,
    spo2: 91,
    bpText: '88/54 mmHg',
    perfusionState: 'pale',
    posterUrl: '/assets/images/u02_paciente_lucas_frame.jpg',
    videoUrl: '/assets/videos/u02_idle.mp4',
    idleVideoUrl: '/assets/videos/u02_idle.mp4',
    glasgowVideoUrl: '/assets/videos/u02_glasgow_ocular.mp4',
    glasgowOcularVideoUrl: '/assets/videos/u02_glasgow_ocular.mp4',
    glasgowVerbalVideoUrl: '/assets/videos/u02_glasgow_verbal.mp4',
    glasgowMotorVideoUrl: '/assets/videos/u02_glasgow_motor.mp4',
    scenarioMode: 'march',
    scenarioId: 'march-moto-trauma',
    diagnosticStudies: [
      {
        id: 'u2-st-fast',
        label: 'Eco-FAST Abdominal / Torácico',
        tag: 'ECO',
        result:
          'Líquido libre en espacio de Morison (hemoperitoneo por trauma cerrado contra manubrio) y deslizamiento pleural disminuido en hemitórax derecho.',
      },
      {
        id: 'u2-st-rx',
        label: 'Rx de Tórax Portátil',
        tag: 'IMAGEN',
        result:
          'Fracturas costales derechas con hiperclaridad periférica compatible con trauma torácico cerrado de alta energía.',
      },
      {
        id: 'u2-st-lab',
        label: 'Gasometría Arterial y Lactato',
        tag: 'LAB',
        result: 'PaO₂ 61 mmHg, Lactato 3.6 mmol/L, Hb 9.8 g/dL → shock hipovolémico hemorrágico en curso.',
      },
      {
        id: 'u2-st-ecg',
        label: 'ECG 12 Derivaciones',
        tag: 'CARDIO',
        result: 'Taquicardia sinusal 126 lpm compensatoria a hipovolemia.',
      },
    ],
    differentialOptions: [
      {
        id: 'u2-dx-minor',
        label: 'Politraumatismo leve sin lesiones internas (alta con analgésicos)',
        correct: false,
        feedback: 'Peligroso: eyección a 70 km/h (Ec = ½ m·v²) con PA 88/54 y abdomen rígido obliga a asumir lesión interna grave.',
      },
      {
        id: 'u2-dx-isolated',
        label: 'Fractura aislada de fémur sin compromiso hemodinámico',
        correct: false,
        feedback: 'Incompleto: ignora el hemoperitoneo por impacto contra el manubrio y el trauma torácico/TEC (GCS 14).',
      },
      {
        id: 'u2-dx-shock',
        label: 'Trauma cerrado de alta energía con shock hipovolémico, sospecha de hemoperitoneo y TEC leve (GCS 14)',
        correct: true,
        feedback: 'Correcto: integra mecanismo cinético (eyección 5 m, ausencia de cinturón/carrocería protectora), shock (88/54) y control espinal.',
      },
    ],
    findings: [
      {
        id: 'u2-fc-energia',
        label: 'Eyección a 70 km/h (alta energía cinética)',
        triggerQuestionIds: ['u2-q1'],
        isKey: true,
        clue: 'Ec = ½·m·v²: traslada energía al cuerpo completo. Obliga a asumir lesiones ocultas.',
      },
      {
        id: 'u2-fc-tec',
        label: 'Golpe de cabeza con pérdida de conocimiento',
        triggerQuestionIds: ['u2-q2'],
        isKey: true,
        clue: 'Mecanismo de TEC: mantener control cervical y reevaluar Glasgow seriado.',
      },
      {
        id: 'u2-fc-dolor-abdomen',
        label: 'Dolor abdominal intenso tras impacto en el manubrio',
        triggerQuestionIds: ['u2-q3', 'u2-q4'],
        isKey: true,
        clue: 'Trauma cerrado contra manubrio: sospecha de hemoperitoneo.',
      },
      {
        id: 'u2-fc-nauseas',
        label: 'Náuseas y abdomen doloroso a la palpación',
        triggerQuestionIds: ['u2-q4'],
        isKey: true,
        clue: 'Signo de irritación peritoneal: FAST prioritario.',
      },
      {
        id: 'u2-fc-hipoperfusion',
        label: 'Mareo, frío y hormigueo en extremidades',
        triggerQuestionIds: ['u2-q5'],
        isKey: true,
        clue: 'Hipoperfusión periférica en paciente hipotenso: shock compensado que se descompensa.',
      },
      {
        id: 'u2-fc-alergias',
        label: 'Sin alergias ni medicación habitual',
        triggerQuestionIds: ['u2-s1'],
        isKey: false,
        clue: 'Dato SAMPLE: habilita analgesia y procedimientos.',
      },
      {
        id: 'u2-fc-ingesta',
        label: 'Última ingesta hace pocas horas',
        triggerQuestionIds: ['u2-s2'],
        isKey: false,
        clue: 'Relevante para eventual vía aérea o cirugía.',
      },
    ],
    conductas: [
      {
        id: 'u2-cond-columna',
        label: 'Inmovilizar la columna cervical y asegurar la escena',
        correcta: true,
        feedback: 'Mecanismo de alta energía con posible TEC: control espinal desde el inicio.',
        citation: 'PHTLS 10ª ed. · ATLS',
      },
      {
        id: 'u2-cond-perfusion',
        label: 'Controlar el sangrado y vigilar la perfusión',
        correcta: true,
        requiresIds: ['u2-cond-columna'],
        feedback: 'Hipoperfusión con sospecha de hemoperitoneo: controlar y monitorizar.',
        citation: 'ATLS · Shock hemorrágico',
      },
      {
        id: 'u2-cond-seme',
        label: 'Activar el SEME y trasladar a centro con capacidad quirúrgica',
        correcta: true,
        requiresIds: ['u2-cond-perfusion'],
        feedback: 'Shock que no responde: el destino debe tener cirugía y banco de sangre.',
        citation: 'ATLS · Triage y traslado',
      },
      {
        id: 'u2-cond-lab',
        label: 'Esperar los resultados de laboratorio antes de trasladar',
        correcta: false,
        feedback: 'Error: en shock hemorrágico el traslado no espera resultados.',
      },
      {
        id: 'u2-cond-alta',
        label: 'Alta con analgesia y control ambulatorio',
        correcta: false,
        feedback: 'Contraindicado: paciente hipotenso con sospecha de lesión interna.',
      },
    ],
    questions: [
      {
        id: 'u2-q1',
        label: '¿A qué velocidad circulaba y cómo fue el impacto?',
        doctorSpeech:
          'Lucas, dígame rápido: ¿a qué velocidad iba y cómo fue el golpe con el auto?',
        keywords: ['velocidad', 'choque', 'moto', 'como', 'impacto', 'setenta'],
        patientReply:
          'Iba como a setenta por hora, frené de golpe y salí despedido por encima del manubrio unos cinco metros.',
        clinicalClue:
          'Energía cinética alta (Ec = ½ m·v²): a diferencia de un automóvil con cinturón de seguridad, en moto toda la energía se transmite al cuerpo → asumir trauma cervical, torácico y abdominal oculto.',
        cameraPreset: 'overview',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u02_q1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u02_doc_m_q1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u02_doc_f_q1.mp3',
      },
      {
        id: 'u2-d1',
        label: '¿Qué marca y cilindrada es la motocicleta?',
        doctorSpeech: 'Disculpe, ¿qué marca y cilindrada era su motocicleta?',
        keywords: ['marca', 'cilindrada', 'modelo', 'moto', 'motor'],
        patientReply:
          'Es una moto ciento cincuenta doctor, pero ahora me duele muchísimo el pecho y la pierna.',
        clinicalClue:
          'Distractor: la marca del vehículo no cambia la prioridad clínica frente a un trauma de alta energía.',
        cameraPreset: 'face',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u02_d1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u02_doc_m_d1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u02_doc_f_d1.mp3',
      },
      {
        id: 'u2-q2',
        label: '¿Golpeó la cabeza o perdió el conocimiento?',
        doctorSpeech:
          'Muy importante, Lucas: ¿se golpeó la cabeza con el casco o perdió el conocimiento?',
        keywords: ['cabeza', 'casco', 'conocimiento', 'desmayo', 'aturdido', 'tec'],
        patientReply:
          'El casco se rajó en el frente... creo que me quedé aturdido unos segundos antes de que llegara la ambulancia.',
        clinicalClue:
          'Sospecha obligatoria de lesión cervical y TEC: mantener restricción espinal neutra y reevaluar Glasgow.',
        cameraPreset: 'face',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u02_q2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u02_doc_m_q2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u02_doc_f_q2.mp3',
      },
      {
        id: 'u2-s1',
        label: '¿Tiene alergias o toma medicación diaria?',
        doctorSpeech:
          'Respóndame breve: ¿tiene alguna alergia a medicamentos o toma medicación diaria?',
        keywords: ['alergia', 'medicacion', 'remedio', 'pastilla', 'enfermedad'],
        patientReply:
          'No soy alérgico a nada doctor, y no tomo ninguna medicación de base.',
        clinicalClue:
          'SAMPLE (A/M): sin alergias ni anticoagulantes previos; dato clave antes de analgesia o cirugía.',
        cameraPreset: 'face',
        category: 'secondary',
        responseVideoUrl: '/assets/videos/u02_s1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u02_doc_m_s1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u02_doc_f_s1.mp3',
      },
      {
        id: 'u2-q3',
        label: '¿Dónde siente el dolor más intenso ahora?',
        doctorSpeech:
          'Sin mover el cuello, dígame exactamente dónde siente el dolor más fuerte ahora.',
        keywords: ['dolor', 'donde', 'pecho', 'pierna', 'muslo', 'sangre'],
        patientReply:
          'En el lado derecho del tórax cuando tomo aire y en el muslo izquierdo, siento caliente y mojado el pantalón.',
        clinicalClue:
          'Priorizar protocolo XABCDE / MARCH: controlar sangrado activo en muslo antes de evaluación secundaria.',
        cameraPreset: 'focal',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u02_q3.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u02_doc_m_q3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u02_doc_f_q3.mp3',
      },
      {
        id: 'u2-d2',
        label: '¿Tenía la habilitación y el seguro al día?',
        doctorSpeech:
          'Una consulta administrativa: ¿tenía la habilitación y el seguro de la moto al día?',
        keywords: ['habilitacion', 'seguro', 'documentos', 'registro', 'papeles'],
        patientReply:
          'Sí está todo en la billetera doctor, pero me estoy mareando mucho, revíseme por favor.',
        clinicalClue:
          'Distractor administrativo: retrasar la reanimación en un paciente hipotenso (88/54) aumenta la mortalidad.',
        cameraPreset: 'face',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u02_d2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u02_doc_m_d2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u02_doc_f_d2.mp3',
      },
      {
        id: 'u2-q4',
        label: '¿Golpeó el abdomen contra el manubrio o siente náuseas?',
        doctorSpeech:
          'Necesito saber esto por el mecanismo del impacto: ¿golpeó la panza contra el manubrio o siente náuseas?',
        keywords: ['abdomen', 'panza', 'manubrio', 'nauseas', 'vomito', 'cavitacion'],
        patientReply:
          'Sí doctor, primero me golpeé el abdomen y el muslo contra el manubrio antes de volar; siento la panza dura y ganas de vomitar.',
        clinicalClue:
          'Trauma abdominal cerrado por cavitación + hipotensión: sospechar hemoperitoneo (FAST prioritario).',
        cameraPreset: 'chest',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u02_q4.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u02_doc_m_q4.mp3',
        doctorAudioUrlFemale: '/assets/audio/u02_doc_f_q4.mp3',
      },
      {
        id: 'u2-q5',
        label: '¿Siente hormigueo en extremidades, frío o mareo?',
        doctorSpeech:
          'No mueva la cabeza: ¿siente hormigueo en los brazos o piernas, o mucho frío y mareo?',
        keywords: ['hormigueo', 'frio', 'mareo', 'sed', 'shock', 'perfusion', 'dedos'],
        patientReply:
          'Puedo mover los dedos sin hormigueo doctor, pero tengo mucho frío, sed y siento que se me nubla la vista.',
        clinicalClue:
          'Sed, frío y visión borrosa con PA 88/54 y FC 126 → shock hipovolémico hemorrágico en progresión.',
        cameraPreset: 'face',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u02_q5.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u02_doc_m_q5.mp3',
        doctorAudioUrlFemale: '/assets/audio/u02_doc_f_q5.mp3',
      },
      {
        id: 'u2-s2',
        label: '¿A qué hora comió o bebió por última vez?',
        doctorSpeech:
          'Un dato importante por si entra a quirófano: ¿a qué hora comió por última vez?',
        keywords: ['comio', 'desayuno', 'ayuno', 'comida', 'ultima ingesta'],
        patientReply:
          'Desayuné café con pan hace como tres horas doctor.',
        clinicalClue:
          'SAMPLE (L): última ingesta hace 3 h; información útil para inducción de secuencia rápida o cirugía.',
        cameraPreset: 'overview',
        category: 'secondary',
        responseVideoUrl: '/assets/videos/u02_s2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u02_doc_m_s2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u02_doc_f_s2.mp3',
      },
      {
        id: 'u2-d3',
        label: '¿Quiere que llamemos primero a un mecánico por la moto?',
        doctorSpeech:
          'Antes de seguir, ¿quiere que llamemos primero a un mecánico para retirar la moto?',
        keywords: ['mecanico', 'grua', 'retirar', 'taller', 'moto'],
        patientReply:
          'No importa la moto doctor, me falta el aire y me duele todo el cuerpo.',
        clinicalClue:
          'Distractor: en trauma cerrado de alta energía la prioridad absoluta es estabilizar XABCDE / MARCH.',
        cameraPreset: 'chest',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u02_d3.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u02_doc_m_d3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u02_doc_f_d3.mp3',
      },
    ],
  },
  3: {
    unitNumber: 3,
    unitTitle: 'Escenario de Acción',
    patientName: 'Sofía Galeano',
    age: 29,
    sex: 'F',
    settingLabel: 'Atención Prehospitalaria · Evaluación de Escena',
    chiefComplaint: 'Trauma en vía pública con escena potencialmente insegura',
    initialSpeech:
      'Doctor, ¿es seguro quedarse acá? Hay cables caídos cerca del auto y olor a combustible, me duele mucho el brazo izquierdo pero estoy lúcida.',
    posture: 'seated_alert',
    focalZone: 'arm_left',
    focalLabel: 'Seguridad de Escena y Consentimiento Informado',
    respiratoryRate: 22,
    heartRate: 104,
    spo2: 97,
    bpText: '116/74 mmHg',
    perfusionState: 'normal',
    posterUrl: '/assets/images/u03_paciente_sofia_frame.jpg',
    videoUrl: '/assets/videos/u03_idle.mp4',
    idleVideoUrl: '/assets/videos/u03_idle.mp4',
    scenarioMode: 'march',
    scenarioId: 'march-moto-trauma',
    diagnosticStudies: [
      {
        id: 'u3-st-scene',
        label: 'Check de Seguridad de Escena (Perímetro)',
        tag: 'ESCENA',
        result:
          'Riesgo eléctrico activo (cable caído sobre capot), olor a combustible y tránsito rápido → mantener zona segura, señalizar ruta y solicitar ANDE + Bomberos Voluntarios.',
      },
      {
        id: 'u3-st-nv',
        label: 'Evaluación Neurovascular Brazo Izq.',
        tag: 'FÍSICO',
        result:
          'Pulso radial presente y simétrico, llenado capilar < 2 s, sensibilidad y motricidad digital conservadas; herida cortante superficial en antebrazo.',
      },
      {
        id: 'u3-st-vitals',
        label: 'Control de Signos Vitales en Ruta',
        tag: 'MONITOR',
        result: 'PA 116/74 mmHg, FC 104 lpm, SpO₂ 97 %, FR 22 rpm (taquipnea leve reactiva al susto).',
      },
      {
        id: 'u3-st-glu',
        label: 'Glucemia Capilar Prehospitalaria',
        tag: 'LAB',
        result: '98 mg/dL (normal; paciente plenamente lúcida y capaz de otorgar consentimiento informado).',
      },
    ],
    differentialOptions: [
      {
        id: 'u3-dx-enter',
        label: 'Ingresar de inmediato al vehículo para rescatar pertenencias y revisar el motor',
        correct: false,
        feedback: 'Error crítico de seguridad: nunca se expone al equipo ante cables energizados y combustible derramado.',
      },
      {
        id: 'u3-dx-safe',
        label: 'Escena insegura (riesgo eléctrico/incendio) + víctima lúcida estable (GCS 15) con herida en antebrazo',
        correct: true,
        feedback: 'Correcto: prioridad #1 asegurar perímetro y activar bomberos/ANDE; respetar consentimiento expreso y confidencialidad de la víctima.',
      },
      {
        id: 'u3-dx-shock',
        label: 'Shock hemorrágico grave con pérdida de conciencia (consentimiento implícito)',
        correct: false,
        feedback: 'Incorrecto: PA 116/74, SpO₂ 97 % y GCS 15/15 confirman paciente estable y lúcida (requiere consentimiento expreso, no implícito).',
      },
    ],
    findings: [
      {
        id: 'u3-fc-escena',
        label: 'Escena insegura: vehículo con riesgo alrededor',
        triggerQuestionIds: ['u3-q2'],
        isKey: true,
        clue: 'Primero se asegura el perímetro; sin escena segura no se atiende.',
      },
      {
        id: 'u3-fc-herida',
        label: 'Herida y dolor en brazo izquierdo',
        triggerQuestionIds: ['u3-q3'],
        isKey: true,
        clue: 'Lesión visible: controlar sangrado y evaluar sensibilidad distal.',
      },
      {
        id: 'u3-fc-disnea',
        label: 'Falta de aire, mareo o dolor cervical',
        triggerQuestionIds: ['u3-q5'],
        isKey: true,
        clue: 'Síntomas que obligan a descartar lesión cervical y torácica.',
      },
      {
        id: 'u3-fc-otras-victimas',
        label: 'Posibles otras víctimas dentro del vehículo',
        triggerQuestionIds: ['u3-q4'],
        isKey: true,
        clue: 'Triaje: una escena puede tener más de un paciente.',
      },
      {
        id: 'u3-fc-consentimiento',
        label: 'Paciente lúcida que otorga consentimiento',
        triggerQuestionIds: ['u3-q1'],
        isKey: false,
        clue: 'Paciente orientada: el consentimiento es expreso, no implícito.',
      },
      {
        id: 'u3-fc-alergias',
        label: 'Sin alergias ni medicación de base',
        triggerQuestionIds: ['u3-s1'],
        isKey: false,
        clue: 'Dato SAMPLE para procedimientos y analgesia.',
      },
    ],
    conductas: [
      {
        id: 'u3-cond-escena',
        label: 'Asegurar el perímetro antes de aproximarse',
        correcta: true,
        feedback: 'Sin escena segura no se atiende: es la primera decisión del socorrista.',
        citation: 'ARC/ILCOR · Primeros auxilios',
      },
      {
        id: 'u3-cond-consent',
        label: 'Identificarse, obtener consentimiento y evaluar',
        correcta: true,
        requiresIds: ['u3-cond-escena'],
        feedback: 'Paciente lúcida: consentimiento expreso antes de la evaluación.',
      },
      {
        id: 'u3-cond-seme',
        label: 'Activar el SEME por posible segunda víctima en el vehículo',
        correcta: true,
        requiresIds: ['u3-cond-escena'],
        feedback: 'Una escena puede tener más de un paciente: pedir recursos adicionales.',
        citation: 'START · Triaje',
      },
      {
        id: 'u3-cond-entrar',
        label: 'Entrar al vehículo de inmediato para sacarla',
        correcta: false,
        feedback: 'Riesgo para el socorrista y para la víctima: nunca sin asegurar la escena.',
      },
      {
        id: 'u3-cond-fotos',
        label: 'Tomar fotos para compartir en el grupo',
        correcta: false,
        feedback: 'Contraindicado: vulnera la privacidad de la víctima y no es una acción clínica.',
      },
    ],
    questions: [
      {
        id: 'u3-q1',
        label: '¿Me autoriza a evaluarla tras asegurar el perímetro?',
        doctorSpeech:
          'Sofía, soy del equipo de salud. La zona está señalizada: ¿me autoriza a evaluarla?',
        keywords: ['autoriza', 'permiso', 'consentimiento', 'legal', 'asistir'],
        patientReply:
          'Sí doctor, por favor ayúdeme, pero primero avisemos a los bomberos por los cables caídos.',
        clinicalClue:
          'Paciente lúcida otorga consentimiento expreso; prioridad #1 absoluta: seguridad de escena (yo, equipo, víctima).',
        cameraPreset: 'face',
        category: 'critical',
        audioUrl: '/assets/audio/u03_q1.mp3',
        responseVideoUrl: '/assets/videos/u03_q1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u03_doc_m_q1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u03_doc_f_q1.mp3',
      },
      {
        id: 'u3-d1',
        label: '¿Voy rápido al auto a sacar su cartera antes de los bomberos?',
        doctorSpeech:
          '¿Quiere que vaya rápido al auto a sacar su cartera antes de los bomberos?',
        keywords: ['cartera', 'bolso', 'auto', 'entrar', 'sacar', 'pertenencias'],
        patientReply:
          '¡No doctor, ni se acerque! Hay cables chispeando en el suelo y olor fuerte a nafta, no arriesgue su vida por la cartera.',
        clinicalClue:
          'Distractor crítico de seguridad: nunca ingresar a una escena con riesgo eléctrico o de incendio activo.',
        cameraPreset: 'overview',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u03_d1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u03_doc_m_d1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u03_doc_f_d1.mp3',
      },
      {
        id: 'u3-q2',
        label: '¿Qué riesgos visibles hay alrededor del vehículo?',
        doctorSpeech:
          '¿Qué peligros visibles hay cerca del auto para reportar a bomberos y policía?',
        keywords: ['riesgo', 'escena', 'cable', 'combustible', 'seguro', 'humo', 'trafico'],
        patientReply:
          'El motor sigue humeando, se cortó un cable de luz sobre el capot y hay tráfico pasando muy rápido por el carril de al lado, ¡y peligrosoiterei doctor!',
        clinicalClue:
          'Regla prehospitalaria: señalizar tránsito, solicitar corte eléctrico/bomberos y mantener distancia de seguridad.',
        cameraPreset: 'overview',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u03_q2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u03_doc_m_q2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u03_doc_f_q2.mp3',
      },
      {
        id: 'u3-s1',
        label: '¿Tiene alergias o toma medicación diaria?',
        doctorSpeech:
          'Para su ficha: ¿tiene alguna alergia a medicamentos o toma pastillas diarias?',
        keywords: ['alergia', 'medicacion', 'remedio', 'enfermedad', 'antecedente'],
        patientReply:
          'No tengo alergias a medicamentos ni tomo pastillas todos los días, doctor.',
        clinicalClue:
          'SAMPLE (A/M): sin alergias ni anticoagulantes; dato complementario seguro para analgesia o curación.',
        cameraPreset: 'face',
        category: 'secondary',
        responseVideoUrl: '/assets/videos/u03_s1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u03_doc_m_s1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u03_doc_f_s1.mp3',
      },
      {
        id: 'u3-q3',
        label: 'Inspeccionar herida y sensibilidad en brazo izquierdo',
        doctorSpeech:
          'Con su permiso reviso su brazo izquierdo. ¿Mueve los dedos y siente cuando los toco?',
        keywords: ['brazo', 'herida', 'dolor', 'inspeccion', 'dedos', 'antebrazo', 'sensibilidad'],
        patientReply:
          'Tengo un corte en el antebrazo izquierdo, me arde y me duele al girar la muñeca, pero siento bien todos los dedos.',
        clinicalClue:
          'Perfusión y sensibilidad distal conservadas; cubrir con gasa estéril tras asegurar la escena.',
        cameraPreset: 'focal',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u03_q3.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u03_doc_m_q3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u03_doc_f_q3.mp3',
      },
      {
        id: 'u3-d2',
        label: '¿Quién tuvo la culpa del choque y qué seguro tiene?',
        doctorSpeech:
          'Disculpe, ¿quién tuvo la culpa del choque y qué seguro tiene su auto?',
        keywords: ['culpa', 'seguro', 'aseguradora', 'choque', 'demanda', 'policia'],
        patientReply:
          'Eso lo verá la policía después, doctor... ahora me duele el brazo y necesito que aseguren los cables.',
        clinicalClue:
          'Distractor administrativo: el equipo de salud no arbitra culpas ni seguros durante la emergencia.',
        cameraPreset: 'face',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u03_d2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u03_doc_m_d2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u03_doc_f_d2.mp3',
      },
      {
        id: 'u3-q4',
        label: '¿Viajaba sola o hay otras víctimas en el auto?',
        doctorSpeech:
          'Muy importante, Sofía: ¿viajaba sola o quedó alguien más dentro del auto?',
        keywords: ['sola', 'acompanante', 'victimas', 'alguien', 'adentro', 'pasajeros'],
        patientReply:
          'Venía completamente sola doctor, pude bajarme por la puerta del acompañante apenas frenó el auto.',
        clinicalClue:
          'Evaluación de escena: víctima única confirmada; evita movilizar recursos innecesarios de rescate vehicular.',
        cameraPreset: 'overview',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u03_q4.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u03_doc_m_q4.mp3',
        doctorAudioUrlFemale: '/assets/audio/u03_doc_f_q4.mp3',
      },
      {
        id: 'u3-q5',
        label: '¿Siente falta de aire, mareo o dolor de cuello/pecho?',
        doctorSpeech:
          'Además del brazo, ¿siente falta de aire, mareos o dolor en pecho o cuello?',
        keywords: ['aire', 'mareo', 'cuello', 'pecho', 'cabeza', 'dolor', 'respirar'],
        patientReply:
          'Respiro un poco acelerada por el susto, pero no me duele el pecho ni el cuello y no perdí el conocimiento.',
        clinicalClue:
          'ABCDE estable (SpO₂ 97%, GCS 15/15): taquipnea leve reactiva al estrés, sin signos de trauma torácico ni cervical.',
        cameraPreset: 'chest',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u03_q5.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u03_doc_m_q5.mp3',
        doctorAudioUrlFemale: '/assets/audio/u03_doc_f_q5.mp3',
      },
      {
        id: 'u3-s2',
        label: '¿Quiere que avisemos a un familiar tras estabilizarla?',
        doctorSpeech:
          'Cuando terminemos de atenderla, ¿quiere que avisemos a algún familiar?',
        keywords: ['familiar', 'llamar', 'avisar', 'contacto', 'mama', 'esposo'],
        patientReply:
          'Sí por favor doctor, cuando estemos más tranquilos me gustaría avisarle a mi hermana.',
        clinicalClue:
          'Trato humanizado y respeto de los derechos de la víctima sin retrasar la evaluación primaria.',
        cameraPreset: 'face',
        category: 'secondary',
        audioUrl: '/assets/audio/u03_s2.mp3',
        responseVideoUrl: '/assets/videos/u03_s2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u03_doc_m_s2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u03_doc_f_s2.mp3',
      },
      {
        id: 'u3-d3',
        label: '¿Puedo sacarle una foto para compartir en el grupo?',
        doctorSpeech:
          '¿Le molesta si saco una foto del accidente para compartirla en un grupo?',
        keywords: ['foto', 'filmar', 'video', 'whatsapp', 'redes', 'grupo'],
        patientReply:
          '¡No doctor, de ninguna manera! No quiero que circulen fotos mías ni del accidente.',
        clinicalClue:
          'Distractor ético-legal grave: vulnera confidencialidad médica y derechos de imagen del paciente.',
        cameraPreset: 'face',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u03_d3.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u03_doc_m_d3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u03_doc_f_d3.mp3',
      },
    ],
  },
  4: {
    unitNumber: 4,
    unitTitle: 'Acercamiento: OVACE y Control de Hemorragias',
    patientName: 'Diego Villalba',
    age: 26,
    sex: 'M',
    settingLabel: 'Taller Mecánico · Control de Hemorragias y OVACE',
    chiefComplaint: 'Sangrado arterial pulsátil en muslo derecho tras corte con amoladora',
    initialSpeech:
      'Doctor, me corté la pierna con la amoladora en el taller. Sale muchísima sangre a presión y me estoy sintiendo muy débil, se me nubla la vista.',
    posture: 'hemorrhage_leg',
    focalZone: 'thigh_right',
    focalLabel: 'Hemorragia Arterial Femoral Derecha · Control Inmediato',
    respiratoryRate: 28,
    heartRate: 132,
    spo2: 93,
    bpText: '80/48 mmHg',
    perfusionState: 'pale',
    posterUrl: '/assets/images/u04_paciente_diego_frame.jpg',
    videoUrl: '/assets/videos/u04_idle.mp4',
    idleVideoUrl: '/assets/videos/u04_idle.mp4',
    examVideoUrl: '/assets/videos/u04_exam_ausculta.mp4',
    glasgowVideoUrl: '/assets/videos/u04_glasgow_ocular.mp4',
    glasgowOcularVideoUrl: '/assets/videos/u04_glasgow_ocular.mp4',
    glasgowVerbalVideoUrl: '/assets/videos/u04_glasgow_verbal.mp4',
    glasgowMotorVideoUrl: '/assets/videos/u04_glasgow_motor.mp4',
    studyVideoUrl: '/assets/videos/u04_estudio_toma.mp4',
    scenarioMode: 'sala-roja',
    scenarioId: 'sr-shock-hemorragico',
    diagnosticStudies: [
      {
        id: 'u4-st-sangrado',
        label: 'Valoración Visual del Sangrado (Tipo y Volumen)',
        tag: 'INSPECCIÓN',
        result:
          'Sangre roja brillante saliendo de forma pulsátil a chorros en muslo derecho; apósito flojo completamente empapado → hemorragia arterial exsanguinante.',
      },
      {
        id: 'u4-st-shock',
        label: 'Signos Vitales, Perfusión e Índice de Shock',
        tag: 'MONITOR',
        result:
          'FC 132 lpm, PA 80/48 mmHg, FR 28 rpm, SpO₂ 93 %, piel pálida y fría, llenado capilar 4.5 s → Índice de Shock 1.65 (estado de shock crítico).',
      },
      {
        id: 'u4-st-ovace',
        label: 'Chequeo de Vía Aérea / Criterios de OVACE',
        tag: 'VÍA AÉREA',
        result:
          'Habla con voz clara y tose con fuerza sin estridor ni signo universal de asfixia → vía aérea permeable (descarta OVACE grave; prioridad X antes que A).',
      },
      {
        id: 'u4-st-distal',
        label: 'Perfusión y Sensibilidad Distal Pre-Torniquete',
        tag: 'DISTAL',
        result:
          'Pie derecho frío con pulso distal débil y leve hormigueo; documentar antes de colocar el torniquete proximal y registrar la hora exacta.',
      },
    ],
    differentialOptions: [
      {
        id: 'u4-dx-arterial',
        label: 'Hemorragia arterial femoral exsanguinante con Estado de Shock (prioridad X-ABCDE)',
        correct: true,
        feedback:
          'Correcto: sangrado pulsátil rojo brillante con PA 80/48 e Índice de Shock 1.65 exige presión directa + torniquete proximal 5–7 cm con hora exacta y activación inmediata del SEME.',
      },
      {
        id: 'u4-dx-venous',
        label: 'Hemorragia venosa superficial compensada manejable con vendaje simple',
        correct: false,
        feedback:
          'Error grave: el sangrado rojo brillante a chorros con PA 80/48 y llenado capilar 4.5 s es arterial exsanguinante en shock activo.',
      },
      {
        id: 'u4-dx-ovace',
        label: 'Obstrucción grave de la vía aérea (OVACE) como causa principal de la agitación',
        correct: false,
        feedback:
          'Incorrecto: el paciente habla con voz clara y tose bien; no existe OVACE grave ni indicación de maniobra de Heimlich.',
      },
    ],
    findings: [
      {
        id: 'u4-fc-arterial',
        label: 'Sangrado arterial pulsátil rojo brillante en muslo derecho',
        triggerQuestionIds: ['u4-q1'],
        isKey: true,
        clue: 'Hemorragia exsanguinante de extremidad: prioridad X antes de cualquier trámite.',
      },
      {
        id: 'u4-fc-shock',
        label: 'Signos de shock hipovolémico (sed, escalofríos, visión borrosa, PA 80/48)',
        triggerQuestionIds: ['u4-q2'],
        isKey: true,
        clue: 'Índice de Shock 1.65 (≥ 1.2) confirma shock crítico tiempo-dependiente.',
      },
      {
        id: 'u4-fc-via-aerea',
        label: 'Vía aérea permeable sin signos de OVACE',
        triggerQuestionIds: ['u4-q3'],
        isKey: true,
        clue: 'Habla y tose con fuerza: descarta obstrucción grave por cuerpo extraño.',
      },
      {
        id: 'u4-fc-sin-control',
        label: 'Hemorragia activa sin control mecánico eficaz (sin torniquete)',
        triggerQuestionIds: ['u4-q4'],
        isKey: true,
        clue: 'Un trapo flojo empapado no detiene sangrado arterial: aplicar presión directa + torniquete.',
      },
      {
        id: 'u4-fc-distal',
        label: 'Frialdad y hormigueo distal en pie derecho sin otros golpes',
        triggerQuestionIds: ['u4-q5'],
        isKey: true,
        clue: 'Evaluar perfusión distal previa y descartar trauma craneal/torácico asociado.',
      },
      {
        id: 'u4-fc-sample-am',
        label: 'Sin alergias ni uso de anticoagulantes',
        triggerQuestionIds: ['u4-s1'],
        isKey: false,
        clue: 'Dato SAMPLE (A/M) relevante para el equipo de traslado.',
      },
      {
        id: 'u4-fc-ayuno',
        label: 'Última ingesta hace 2 horas (tereré y comida liviana)',
        triggerQuestionIds: ['u4-s2'],
        isKey: false,
        clue: 'SAMPLE (L): no administrar nada por vía oral ante shock y posible cirugía.',
      },
    ],
    conductas: [
      {
        id: 'u4-cond-torniquete',
        label: 'Aplicar presión directa y torniquete proximal 5–7 cm arriba de la herida anotando la hora exacta',
        correcta: true,
        feedback: 'Primera prioridad absoluta (X-ABCDE / Stop the Bleed): frenar la pérdida hemática arterial.',
        citation: 'AHA/ARC 2024 · Stop the Bleed',
        actionVideoUrl: '/assets/videos/u04_accion_ok.mp4',
        actionVideoLabel: 'MANIOBRA · TORNIQUETE APLICADO',
        doctorSpeech:
          'Torniquete colocado y hora registrada. Diego, ¿cómo se siente ahora, bajó un poco el mareo?',
        doctorAudioUrlMale: '/assets/audio/u04_doc_m_accion_ok.mp3',
        doctorAudioUrlFemale: '/assets/audio/u04_doc_f_accion_ok.mp3',
        patientReply: 'Aprieta fuerte doctor, pero ya paró bastante. Ahora no me mareo tanto.',
        vitalsAfter: {
          heartRate: 112,
          bpText: '94/58 mmHg',
          spo2: 96,
          respiratoryRate: 22,
        },
      },
      {
        id: 'u4-cond-seme',
        label: 'Activar el SEME para traslado de emergencia y administrar oxígeno suplementario de apoyo',
        correcta: true,
        requiresIds: ['u4-cond-torniquete'],
        feedback: 'Con la hemorragia controlada, activar traslado urgente con preaviso y oxígeno de apoyo.',
        citation: 'MED303 U4 · Cadena de Socorro',
      },
      {
        id: 'u4-cond-hipotermia',
        label: 'Mantener en decúbito supino, abrigar para prevenir hipotermia y no dar nada por vía oral',
        correcta: true,
        requiresIds: ['u4-cond-torniquete'],
        feedback: 'Prevenir hipotermia protege la coagulación y mantener ayuno evita broncoaspiración.',
        citation: 'PHTLS 10ª ed. · Shock Hipovolémico',
      },
      {
        id: 'u4-cond-aflojar',
        label: 'Aflojar el torniquete cada 10 minutos para "dar circulación"',
        correcta: false,
        feedback: 'Error crítico: nunca se afloja un torniquete en terreno porque reinicia la hemorragia letal.',
        actionVideoUrl: '/assets/videos/u04_accion_error.mp4',
        actionVideoLabel: 'ALERTA · REAPARICIÓN DE HEMORRAGIA',
        patientReply: 'Che doctor, se aflojó de vuelta y me siento más débil. Se me nubla la vista.',
        vitalsAfter: {
          heartRate: 146,
          bpText: '68/40 mmHg',
          spo2: 89,
          respiratoryRate: 32,
        },
      },
      {
        id: 'u4-cond-agua',
        label: 'Dar agua por vía oral para calmar la sed del shock',
        correcta: false,
        feedback: 'Contraindicado: paciente en shock con náuseas y posible cirugía urgente no recibe vía oral.',
        actionVideoUrl: '/assets/videos/u04_accion_error.mp4',
        actionVideoLabel: 'ALERTA · DETERIORO HEMODINÁMICO',
        patientReply: 'Che doctor, se aflojó de vuelta y me siento más débil. Se me nubla la vista.',
        vitalsAfter: {
          heartRate: 146,
          bpText: '68/40 mmHg',
          spo2: 89,
          respiratoryRate: 32,
        },
      },
      {
        id: 'u4-cond-heimlich',
        label: 'Realizar maniobra de Heimlich por la respiración agitada',
        correcta: false,
        feedback: 'Contraindicado: la vía aérea está permeable (habla y tose bien); no es un cuadro de OVACE.',
        actionVideoUrl: '/assets/videos/u04_accion_error.mp4',
        actionVideoLabel: 'ALERTA · MANIOBRA CONTRAINDICADA',
        patientReply: 'Che doctor, se aflojó de vuelta y me siento más débil. Se me nubla la vista.',
        vitalsAfter: {
          heartRate: 146,
          bpText: '68/40 mmHg',
          spo2: 89,
          respiratoryRate: 32,
        },
      },
    ],
    questions: [
      {
        id: 'u4-q1',
        label: '¿Dónde está sangrando exactamente y cómo sale la sangre?',
        doctorSpeech:
          'Diego, dígame rápido: ¿dónde está sangrando exactamente y cómo sale la sangre?',
        keywords: ['donde', 'sangr', 'herida', 'pierna', 'muslo', 'chorro', 'amoladora'],
        patientReply:
          'Aquí arriba en el muslo derecho doctor, me corté con la amoladora hace ocho minutos y la sangre sale a chorros.',
        clinicalClue:
          'Hemorragia arterial exsanguinante: aplicar presión directa + torniquete proximal 5–7 cm arriba de la herida.',
        cameraPreset: 'focal',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u04_q1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u04_doc_m_q1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u04_doc_f_q1.mp3',
      },
      {
        id: 'u4-d1',
        label: '¿La amoladora era propia o del taller y tiene seguro laboral?',
        doctorSpeech:
          'Disculpe, ¿la amoladora era suya o del taller y cuenta con seguro laboral?',
        keywords: ['seguro', 'taller', 'dueno', 'laboral', 'maquina', 'ips'],
        patientReply:
          'La máquina es del taller nomás doctor, después vemos el tema del seguro; ahora necesito que me atienda primero la pierna.',
        clinicalClue:
          'Distractor administrativo: demorar el control de una hemorragia femoral cuesta la vida.',
        cameraPreset: 'face',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u04_d1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u04_doc_m_d1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u04_doc_f_d1.mp3',
      },
      {
        id: 'u4-q2',
        label: '¿Siente mareos, sed intensa, frío o visión borrosa?',
        doctorSpeech:
          'Muy importante, Diego: ¿siente mareos, mucha sed, frío o ve borroso?',
        keywords: ['mareo', 'sed', 'frio', 'shock', 'debil', 'borroso', 'escalofrio'],
        patientReply:
          'Sí doctor, tengo mucha sed, escalofríos y cuando levanto la cabeza se me nubla toda la vista.',
        clinicalClue:
          'Signos clínicos de estado de shock grave (PA 80/48, FC 132, Índice de Shock 1.65).',
        cameraPreset: 'face',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u04_q2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u04_doc_m_q2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u04_doc_f_q2.mp3',
      },
      {
        id: 'u4-s1',
        label: '¿Toma anticoagulantes o tiene alergias conocidas?',
        doctorSpeech:
          'Respóndame breve: ¿toma anticoagulantes o tiene alguna alergia conocida?',
        keywords: ['alergia', 'medicamento', 'anticoagulante', 'antecedente', 'pastilla'],
        patientReply:
          'No soy alérgico a nada doctor, y no tomo anticoagulantes ni ninguna medicación diaria.',
        clinicalClue:
          'SAMPLE (A/M): sin alergias ni anticoagulantes previos; dato clave para el traslado.',
        cameraPreset: 'face',
        category: 'secondary',
        responseVideoUrl: '/assets/videos/u04_s1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u04_doc_m_s1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u04_doc_f_s1.mp3',
      },
      {
        id: 'u4-q3',
        label: '¿Puede hablar y toser bien, o siente algo atascado en la garganta?',
        doctorSpeech:
          'Necesito comprobar su respiración: ¿puede hablar y toser bien, o siente algo atascado en la garganta?',
        keywords: ['ovace', 'garganta', 'atascado', 'toser', 'respir', 'via aerea', 'hablar'],
        patientReply:
          'Sí puedo hablar y toser bien doctor, no tengo nada atascado en la garganta; solo me dieron arcadas por el susto.',
        clinicalClue:
          'Descarta OVACE grave (vía aérea permeable; no aplicar Heimlich) y confirma prioridad X.',
        cameraPreset: 'face',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u04_q3.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u04_doc_m_q3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u04_doc_f_q3.mp3',
      },
      {
        id: 'u4-d2',
        label: '¿Quiere tomar un vaso de agua fría para calmar la sed?',
        doctorSpeech:
          'Si tiene tanta sed, ¿quiere que le alcance un vaso de agua fría ahora?',
        keywords: ['agua', 'beber', 'tomar', 'vaso', 'liquido'],
        patientReply:
          'Tengo muchísima sed doctor, pero siento náuseas y mareo; creo que si tomo agua voy a vomitar.',
        clinicalClue:
          'Distractor clínico peligroso: vía oral contraindicada en shock hipovolémico y posible cirugía.',
        cameraPreset: 'face',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u04_d2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u04_doc_m_d2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u04_doc_f_d2.mp3',
      },
      {
        id: 'u4-q4',
        label: '¿Alguien ya aplicó presión directa o torniquete y a qué hora?',
        doctorSpeech:
          'Dígame esto para actuar ya: ¿alguien aplicó presión directa o un torniquete, y a qué hora?',
        keywords: ['torniquete', 'presion', 'trapo', 'hora', 'control', 'vendaje'],
        patientReply:
          'Un compañero apoyó este trapo flojo encima pero ya se empapó entero doctor; nadie me puso torniquete todavía.',
        clinicalClue:
          'Sin control mecánico eficaz: aplicar presión directa firme y torniquete proximal registrando la hora exacta.',
        cameraPreset: 'focal',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u04_q4.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u04_doc_m_q4.mp3',
        doctorAudioUrlFemale: '/assets/audio/u04_doc_f_q4.mp3',
      },
      {
        id: 'u4-q5',
        label: '¿Golpeó la cabeza/pecho o siente el pie derecho frío o dormido?',
        doctorSpeech:
          'Además de la pierna, ¿se golpeó la cabeza o el pecho, o siente el pie derecho frío o dormido?',
        keywords: ['cabeza', 'pecho', 'pie', 'hormigueo', 'dormido', 'distal', 'golpe'],
        patientReply:
          'No me golpeé la cabeza ni el pecho doctor, pero siento el pie derecho muy frío y medio dormido.',
        clinicalClue:
          'Descarta trauma asociado y documenta perfusión distal previa a la colocación del torniquete.',
        cameraPreset: 'overview',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u04_q5.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u04_doc_m_q5.mp3',
        doctorAudioUrlFemale: '/assets/audio/u04_doc_f_q5.mp3',
      },
      {
        id: 'u4-s2',
        label: '¿A qué hora comió o bebió algo por última vez?',
        doctorSpeech:
          'Un dato importante para el equipo: ¿a qué hora comió o bebió algo por última vez?',
        keywords: ['comio', 'comida', 'terere', 'ayuno', 'ultima ingesta', 'hora'],
        patientReply:
          'Tomé tereré y comí algo liviano hace como dos horas nomás doctor.',
        clinicalClue:
          'SAMPLE (L): última ingesta hace 2 h; mantener ayuno estricto por eventual intervención.',
        cameraPreset: 'overview',
        category: 'secondary',
        responseVideoUrl: '/assets/videos/u04_s2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u04_doc_m_s2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u04_doc_f_s2.mp3',
      },
      {
        id: 'u4-d3',
        label: '¿Está al día con la vacuna antitetánica de los últimos 10 años?',
        doctorSpeech:
          'Una consulta aparte: ¿está al día con su vacuna antitetánica de los últimos diez años?',
        keywords: ['vacuna', 'tetano', 'antitetanica', 'carnet'],
        patientReply:
          'No me acuerdo ahora de la vacuna doctor, por favor frene este sangrado porque siento que me voy a desmayar.',
        clinicalClue:
          'Distractor fuera de prioridad: la profilaxis antitetánica se evalúa recién en etapa secundaria.',
        cameraPreset: 'face',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u04_d3.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u04_doc_m_d3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u04_doc_f_d3.mp3',
      },
    ],
  },
  5: {
    unitNumber: 5,
    unitTitle: 'Evaluación Inicial y Paro Cardiorrespiratorio',
    patientName: 'Elena Duarte',
    age: 58,
    sex: 'F',
    settingLabel: 'Consultorio de Urgencias · Pródromo de Paro FV',
    chiefComplaint: 'Dolor precordial opresivo súbito con sudoración fría',
    initialSpeech:
      'Doctor... siento un peso terrible en el centro del pecho que se me va al brazo izquierdo y la mandíbula... me falta el aire y siento palpitaciones muy fuertes...',
    posture: 'distressed_chest',
    focalZone: 'chest',
    focalLabel: 'Precordio · Alto Riesgo de Fibrilación Ventricular',
    respiratoryRate: 26,
    heartRate: 138,
    spo2: 89,
    bpText: '86/52 mmHg',
    perfusionState: 'pale',
    posterUrl: '/assets/images/u05_paciente_elena_frame.jpg',
    videoUrl: '/assets/videos/u05_idle.mp4',
    idleVideoUrl: '/assets/videos/u05_idle.mp4',
    examVideoUrl: '/assets/videos/u05_exam_ausculta.mp4',
    glasgowVideoUrl: '/assets/videos/u05_glasgow_ocular.mp4',
    glasgowOcularVideoUrl: '/assets/videos/u05_glasgow_ocular.mp4',
    glasgowVerbalVideoUrl: '/assets/videos/u05_glasgow_verbal.mp4',
    glasgowMotorVideoUrl: '/assets/videos/u05_glasgow_motor.mp4',
    studyVideoUrl: '/assets/videos/u05_estudio_toma.mp4',
    scenarioMode: 'sala-roja',
    scenarioId: 'sr-paro-fv',
    diagnosticStudies: [
      {
        id: 'u5-st-monitor',
        label: 'Signos Vitales y Monitoreo Continuo',
        tag: 'MONITOR',
        result:
          'FC 138 lpm irregular, PA 86/52 mmHg, FR 26 rpm, SpO₂ 89 %, piel pálida con sudoración fría → inestabilidad hemodinámica crítica.',
      },
      {
        id: 'u5-st-ecg',
        label: 'Ritmo Cardíaco y Trazado ECG en Monitor',
        tag: 'ECG',
        result:
          'Supradesnivel del ST anterior con extrasístoles ventriculares frecuentes → síndrome coronario agudo con riesgo inminente de fibrilación ventricular.',
      },
      {
        id: 'u5-st-via-aerea',
        label: 'Chequeo de Vía Aérea, Respiración y Trauma Cervical',
        tag: 'VÍA AÉREA',
        result:
          'Vía aérea permeable sin cuerpos extraños ni trauma cervical; habla entrecortada por disnea, aún sin gasping ni pérdida de conciencia.',
      },
      {
        id: 'u5-st-dea',
        label: 'Verificación de DEA y Cadena de Supervivencia',
        tag: 'DEA',
        result:
          'DEA operativo en gabinete de pared con parches adulto listos; activar Código Azul de inmediato para acortar el tiempo al primer choque.',
      },
    ],
    differentialOptions: [
      {
        id: 'u5-dx-sca-fv',
        label: 'Síndrome coronario agudo inestable con riesgo inminente de paro en FV (Código Azul + DEA)',
        correct: true,
        feedback:
          'Correcto: dolor opresivo irradiado, diaforesis, hipotensión (86/52), SpO₂ 89 % y presíncope exigen activar Código Azul, preparar DEA y vigilancia SVB continua.',
      },
      {
        id: 'u5-dx-ansiedad',
        label: 'Crisis de ansiedad o malestar digestivo leve manejable con reposo y té caliente',
        correct: false,
        feedback:
          'Error crítico: PA 86/52 mmHg, FC 138 lpm y SpO₂ 89 % con dolor opresivo irradiado descartan un cuadro benigno; demorar la respuesta puede ser fatal.',
      },
      {
        id: 'u5-dx-ovace',
        label: 'Obstrucción grave de la vía aérea por cuerpo extraño (OVACE) con indicación de Heimlich',
        correct: false,
        feedback:
          'Incorrecto: Elena habla y no presenta cuerpo extraño ni signo universal de asfixia; la prioridad es cardiovascular y preparación para paro cardiorrespiratorio.',
      },
    ],
    findings: [
      {
        id: 'u5-fc-dolor',
        label: 'Dolor precordial opresivo de 15 min irradiado a brazo izquierdo y mandíbula',
        triggerQuestionIds: ['u5-q1'],
        isKey: true,
        clue: 'Dolor anginoso típico de alto riesgo isquémico agudo.',
      },
      {
        id: 'u5-fc-riesgo',
        label: 'Hipertensión arterial de 10 años sin adherencia y tabaquismo',
        triggerQuestionIds: ['u5-q2'],
        isKey: true,
        clue: 'Factores de riesgo cardiovascular mayores que elevan la probabilidad de evento coronario.',
      },
      {
        id: 'u5-fc-presincope',
        label: 'Palpitaciones intensas, disnea y sensación de desvanecimiento inminente',
        triggerQuestionIds: ['u5-q3'],
        isKey: true,
        clue: 'Pródromo de arritmia ventricular maligna y paro cardiorrespiratorio inminente.',
      },
      {
        id: 'u5-fc-deterioro',
        label: 'Habla entrecortada y deterioro progresivo que exige DEA listo',
        triggerQuestionIds: ['u5-q4'],
        isKey: true,
        clue: 'Preparar el DEA y el protocolo de evaluación ≤ 10 s antes del colapso.',
      },
      {
        id: 'u5-fc-via-libre',
        label: 'Vía aérea libre sin trauma cervical y primer episodio agudo',
        triggerQuestionIds: ['u5-q5'],
        isKey: true,
        clue: 'Sin trauma cervical, si pierde conciencia corresponde apertura frente-mentón.',
      },
      {
        id: 'u5-fc-alergias',
        label: 'Sin alergias medicamentosas conocidas',
        triggerQuestionIds: ['u5-s1'],
        isKey: false,
        clue: 'Dato SAMPLE (A) útil para el equipo de urgencias.',
      },
      {
        id: 'u5-fc-ingesta',
        label: 'Última ingesta hace 3 horas con náuseas actuales',
        triggerQuestionIds: ['u5-s2'],
        isKey: false,
        clue: 'SAMPLE (L): evitar vía oral ante náuseas y riesgo de colapso.',
      },
    ],
    conductas: [
      {
        id: 'u5-cond-codigo-azul',
        label: 'Activar Código Azul, pedir el DEA de inmediato y mantener evaluación inicial continua',
        correcta: true,
        feedback:
          'Primera prioridad de la cadena de supervivencia (AHA SVB): activar el sistema de emergencia y acercar el DEA antes del colapso.',
        citation: 'AHA 2020/2024 · Cadena de Supervivencia',
        actionVideoUrl: '/assets/videos/u05_accion_ok.mp4',
        actionVideoLabel: 'MANIOBRA · CÓDIGO AZUL Y DEA LISTO',
        doctorSpeech:
          'Código azul activado y DEA listo. Elena, quédese quieta y respire despacio, ¿cómo se siente?',
        doctorAudioUrlMale: '/assets/audio/u05_doc_m_accion_ok.mp3',
        doctorAudioUrlFemale: '/assets/audio/u05_doc_f_accion_ok.mp3',
        patientReply: 'Gracias doctor, me quedo quieta acá... avíseme nomás cuando llegue el equipo.',
        vitalsAfter: {
          heartRate: 124,
          bpText: '92/58 mmHg',
          spo2: 93,
          respiratoryRate: 22,
        },
      },
      {
        id: 'u5-cond-reposo',
        label: 'Mantener en reposo semi-incorporado, monitorizar y administrar oxígeno si SpO₂ < 90 %',
        correcta: true,
        requiresIds: ['u5-cond-codigo-azul'],
        feedback:
          'Evitar esfuerzos reduce la demanda miocárdica de oxígeno y la oxigenoterapia corrige la hipoxemia (SpO₂ 89 %).',
        citation: 'AHA · Síndrome Coronario Agudo',
      },
      {
        id: 'u5-cond-rcp-protocolo',
        label: 'Ante pérdida de conciencia: apertura frente-mentón, descartar gasping y verificar pulso ≤ 10 s',
        correcta: true,
        requiresIds: ['u5-cond-codigo-azul'],
        feedback:
          'El gasping no es respiración normal; si no hay pulso en ≤ 10 s, iniciar compresiones 100–120/min y aplicar DEA.',
        citation: 'AHA SVB · Evaluación Inicial y RCP',
      },
      {
        id: 'u5-cond-caminar',
        label: 'Indicarle que camine por sus propios medios hasta la sala de electrocardiograma',
        correcta: false,
        feedback:
          'Error crítico: movilizar a una paciente hipotensa con dolor precordial inestable puede precipitar fibrilación ventricular.',
        actionVideoUrl: '/assets/videos/u05_accion_error.mp4',
        actionVideoLabel: 'ALERTA · DETERIORO HEMODINÁMICO',
        patientReply: 'No puedo más doctor... me aprieta muchísimo el pecho y siento que me voy a caer.',
        vitalsAfter: {
          heartRate: 156,
          bpText: '72/44 mmHg',
          spo2: 82,
          respiratoryRate: 32,
        },
      },
      {
        id: 'u5-cond-te',
        label: 'Ofrecer un té caliente y esperar 20 minutos a ver si cede el malestar',
        correcta: false,
        feedback:
          'Contraindicado: retrasa la atención tiempo-dependiente y expone a broncoaspiración ante náuseas y riesgo de colapso.',
        actionVideoUrl: '/assets/videos/u05_accion_error.mp4',
        actionVideoLabel: 'ALERTA · DETERIORO HEMODINÁMICO',
        patientReply: 'No puedo más doctor... me aprieta muchísimo el pecho y siento que me voy a caer.',
        vitalsAfter: {
          heartRate: 156,
          bpText: '72/44 mmHg',
          spo2: 82,
          respiratoryRate: 32,
        },
      },
      {
        id: 'u5-cond-pulso-largo',
        label: 'Si pierde conciencia con respiración boqueante (gasping), esperar y buscar pulso 30 segundos',
        correcta: false,
        feedback:
          'Error grave de SVB: el gasping equivale a paro y la verificación de pulso nunca debe exceder los 10 segundos.',
        actionVideoUrl: '/assets/videos/u05_accion_error.mp4',
        actionVideoLabel: 'ALERTA · DETERIORO HEMODINÁMICO',
        patientReply: 'No puedo más doctor... me aprieta muchísimo el pecho y siento que me voy a caer.',
        vitalsAfter: {
          heartRate: 156,
          bpText: '72/44 mmHg',
          spo2: 82,
          respiratoryRate: 32,
        },
      },
    ],
    questions: [
      {
        id: 'u5-q1',
        label: '¿Cómo es el dolor en el pecho, desde cuándo empezó y hacia dónde se irradia?',
        doctorSpeech:
          'Elena, dígame rápido: ¿cómo es ese dolor en el pecho, hace cuánto empezó y hacia dónde corre?',
        keywords: ['dolor', 'pecho', 'irradia', 'brazo', 'mandibula', 'opresivo', 'peso'],
        patientReply:
          'Siento un peso terrible aquí en el centro del pecho hace quince minutos, me corre al brazo izquierdo y la mandíbula.',
        clinicalClue:
          'Síndrome coronario agudo inestable: preparar DEA/desfibrilador y monitorización continua.',
        cameraPreset: 'chest',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u05_q1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u05_doc_m_q1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u05_doc_f_q1.mp3',
      },
      {
        id: 'u5-d1',
        label: '¿Puede levantarse y caminar hasta la otra sala para hacerle un estudio?',
        doctorSpeech:
          '¿Puede levantarse un momento y caminar hasta la otra sala para hacerle el estudio?',
        keywords: ['caminar', 'levantar', 'sala', 'mover', 'pie'],
        patientReply:
          'No puedo levantarme ni caminar doctor, apenas me sostengo sentada y se me está oscureciendo la vista.',
        clinicalClue:
          'Distractor clínico peligroso: nunca movilizar ni hacer caminar a una paciente con sospecha de SCA inestable.',
        cameraPreset: 'overview',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u05_d1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u05_doc_m_d1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u05_doc_f_d1.mp3',
      },
      {
        id: 'u5-q2',
        label: '¿Tiene antecedentes cardíacos, hipertensión, tabaquismo o medicación habitual?',
        doctorSpeech:
          'Muy importante, Elena: ¿tiene presión alta, problemas del corazón, fuma o toma alguna medicación diaria?',
        keywords: ['antecedente', 'hipertension', 'presion', 'fuma', 'corazon', 'pastilla', 'diabetes'],
        patientReply:
          'Soy hipertensa hace diez años y fumo doctor; la verdad que hace unos meses dejé de tomar mis pastillas.',
        clinicalClue:
          'Factores de riesgo cardiovascular mayores (HTA no tratada + tabaquismo) confirman alta sospecha coronaria.',
        cameraPreset: 'face',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u05_q2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u05_doc_m_q2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u05_doc_f_q2.mp3',
      },
      {
        id: 'u5-s1',
        label: '¿Tiene alguna alergia conocida a medicamentos?',
        doctorSpeech:
          'Para su ficha clínica: ¿tiene alguna alergia conocida a medicamentos?',
        keywords: ['alergia', 'medicamento', 'remedio', 'reaccion'],
        patientReply:
          'No soy alérgica a ningún medicamento doctor, nunca tuve reacciones con remedios.',
        clinicalClue:
          'SAMPLE (A): sin alergias medicamentosas conocidas.',
        cameraPreset: 'face',
        category: 'secondary',
        responseVideoUrl: '/assets/videos/u05_s1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u05_doc_m_s1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u05_doc_f_s1.mp3',
      },
      {
        id: 'u5-q3',
        label: '¿Siente palpitaciones, falta de aire o sensación de desmayo inminente?',
        doctorSpeech:
          'Dígame ahora mismo: ¿siente palpitaciones, falta de aire o que está por desmayarse?',
        keywords: ['palpitacion', 'aire', 'desmayo', 'desvanecer', 'mareo', 'temblando'],
        patientReply:
          'Siento el pecho temblando por dentro doctor, me falta mucho el aire y siento que me voy a desvanecer ahora mismo.',
        clinicalClue:
          'Alto riesgo inminente de colapso en FV: activar Código Azul y tener el DEA listo al lado de la paciente.',
        cameraPreset: 'chest',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u05_q3.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u05_doc_m_q3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u05_doc_f_q3.mp3',
      },
      {
        id: 'u5-d2',
        label: '¿Será solo un susto? ¿Quiere un té caliente para calmarse?',
        doctorSpeech:
          '¿No será solo un susto? ¿Quiere que le traiga un té caliente para calmarse?',
        keywords: ['te', 'caliente', 'susto', 'nervios', 'calmar', 'beber'],
        patientReply:
          'No es un susto doctor, no quiero té; esta presión en el pecho me aprieta cada vez más fuerte.',
        clinicalClue:
          'Distractor clínico: minimizar un dolor torácico inestable y administrar líquidos por vía oral retrasa el soporte vital.',
        cameraPreset: 'face',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u05_d2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u05_doc_m_d2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u05_doc_f_d2.mp3',
      },
      {
        id: 'u5-q4',
        label: 'Verificar respuesta, patrón respiratorio y preparación inmediata del DEA',
        doctorSpeech:
          'Elena, míreme y respóndame: ¿le cuesta más hablar o respirar ahora mientras preparamos el equipo?',
        keywords: ['respir', 'pulso', 'dea', 'monitor', 'rcp', 'hablar', 'acelerado'],
        patientReply:
          'Cada vez me cuesta más hablar doctor... siento la respiración cortada y el corazón muy acelerado.',
        clinicalClue:
          'Deterioro progresivo: si pierde conciencia, evaluar respiración/gasping y pulso en ≤ 10 s e iniciar RCP + DEA.',
        cameraPreset: 'overview',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u05_q4.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u05_doc_m_q4.mp3',
        doctorAudioUrlFemale: '/assets/audio/u05_doc_f_q4.mp3',
      },
      {
        id: 'u5-q5',
        label: '¿Tiene algo en la boca, sufrió algún golpe en el cuello o tuvo esto antes?',
        doctorSpeech:
          'Necesito descartar otros riesgos: ¿tiene algo en la boca, se golpeó el cuello o le pasó esto antes?',
        keywords: ['boca', 'cuello', 'golpe', 'trauma', 'antes', 'previo', 'via aerea'],
        patientReply:
          'No tengo nada en la boca ni me golpeé el cuello doctor, y nunca en mi vida me agarró un dolor así.',
        clinicalClue:
          'Descarta OVACE y trauma cervical: en caso de colapso se habilita maniobra frente-mentón para abrir vía aérea.',
        cameraPreset: 'face',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u05_q5.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u05_doc_m_q5.mp3',
        doctorAudioUrlFemale: '/assets/audio/u05_doc_f_q5.mp3',
      },
      {
        id: 'u5-s2',
        label: '¿Cuándo comió por última vez y siente náuseas?',
        doctorSpeech:
          'Un dato breve: ¿cuándo comió por última vez y siente náuseas o ganas de vomitar?',
        keywords: ['comio', 'comida', 'nausea', 'vomitar', 'ingesta', 'estomago'],
        patientReply:
          'Comí un bocado hace tres horas nomás doctor, y ahora me agarraron ganas de vomitar.',
        clinicalClue:
          'SAMPLE (L): ingesta hace 3 h con náuseas (síntoma neurovegetativo frecuente en SCA); mantener ayuno.',
        cameraPreset: 'face',
        category: 'secondary',
        responseVideoUrl: '/assets/videos/u05_s2.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u05_doc_m_s2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u05_doc_f_s2.mp3',
      },
      {
        id: 'u5-d3',
        label: '¿Me pasa primero su carnet del seguro médico para abrir la ficha?',
        doctorSpeech:
          'Antes de seguir, ¿me pasa su carnet del seguro médico para cargar la ficha?',
        keywords: ['seguro', 'carnet', 'ficha', 'administrativo', 'documento', 'ips'],
        patientReply:
          'Después anotamos el seguro doctor, por favor llame a urgencias primero porque siento que me desmayo.',
        clinicalClue:
          'Distractor administrativo: los trámites nunca anteceden a la activación de Código Azul y estabilización.',
        cameraPreset: 'face',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u05_d3.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u05_doc_m_d3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u05_doc_f_d3.mp3',
      },
    ],
  },
  6: {
    unitNumber: 6,
    unitTitle: 'Condiciones de Alto Riesgo',
    patientName: 'Carlos Méndez',
    age: 31,
    sex: 'M',
    settingLabel: 'Sala Roja · Trauma Torácico Crítico',
    chiefComplaint: 'Disnea extrema e hipotensión por neumotórax a tensión',
    initialSpeech:
      'Doctor... no entra aire... golpeé el lado derecho del pecho contra el volante... siento que me ahogo y el cuello me late muy fuerte...',
    posture: 'distressed_chest',
    focalZone: 'chest',
    focalLabel: 'Hemitórax Derecho · Sospecha de Neumotórax a Tensión',
    respiratoryRate: 34,
    heartRate: 140,
    spo2: 83,
    bpText: '76/46 mmHg',
    perfusionState: 'cyanotic',
    posterUrl: '/assets/images/u06_paciente_carlos_frame.jpg',
    idleVideoUrl: '/assets/videos/u06_idle.mp4',
    scenarioMode: 'march',
    scenarioId: 'march-moto-trauma',
    diagnosticStudies: [
      {
        id: 'u6-st-torax',
        label: 'Inspección y Auscultación Torácica Comparativa',
        tag: 'TÓRAX',
        result:
          'Hemitórax derecho con expansión marcadamente disminuida, timpanismo a la percusión y abolición del murmullo vesicular → neumotórax a tensión clínico.',
      },
      {
        id: 'u6-st-monitor',
        label: 'Signos Vitales e Índice de Shock',
        tag: 'MONITOR',
        result:
          'FC 140 lpm, PA 76/46 mmHg (Índice de Shock 1.84 ≥ 1.2), FR 34 rpm, SpO₂ 83 % con cianosis periférica → shock obstructivo descompensado.',
      },
      {
        id: 'u6-st-cuello',
        label: 'Evaluación Cervical y Retorno Venoso',
        tag: 'CUELLO',
        result:
          'Ingurgitación yugular bilateral evidente con dolor cervical posterior tras impacto contra parabrisas → mantener collarín rígido en todo momento.',
      },
      {
        id: 'u6-st-neuro',
        label: 'Mini Examen Neurológico (Glasgow y Pupilas)',
        tag: 'NEURO',
        result:
          'GCS 13/15 (O3 V4 M6), pupilas isocóricas reactivas lentas, moviliza las 4 extremidades; somnolencia secundaria a hipoxemia/hipoperfusión severa.',
      },
    ],
    differentialOptions: [
      {
        id: 'u6-dx-neumotorax',
        label: 'Neumotórax a tensión con shock obstructivo y sospecha cervical (descompresión clínica sin esperar Rx)',
        correct: true,
        feedback:
          'Correcto: hipotensión (76/46), Índice de Shock 1.84, ingurgitación yugular y abolición del murmullo vesicular derecho definen neumotórax a tensión clínico.',
      },
      {
        id: 'u6-dx-asma',
        label: 'Crisis asmática moderada manejable con inhalador broncodilatador y radiografía diferida',
        correct: false,
        feedback:
          'Error crítico: no tiene antecedente asmático y presenta trauma torácico severo con shock obstructivo; esperar radiografía puede precipitar paro.',
      },
      {
        id: 'u6-dx-contusion',
        label: 'Contusión muscular costal leve con agitación por estrés post-accidente',
        correct: false,
        feedback:
          'Error grave: SpO₂ 83 %, PA 76/46 mmHg y GCS 13 descartan un cuadro benigno; requiere código rojo, O₂ alto flujo y descompresión inmediata.',
      },
    ],
    findings: [
      {
        id: 'u6-fc-mecanismo',
        label: 'Impacto torácico derecho directo contra el volante sin expansión pulmonar',
        triggerQuestionIds: ['u6-q1'],
        isKey: true,
        clue: 'Trauma cerrado de alta energía en hemitórax derecho orienta a neumotórax a tensión o hemotórax masivo.',
      },
      {
        id: 'u6-fc-asimetria',
        label: 'Asimetría torácica derecha y sensación de presión cervical (ingurgitación yugular)',
        triggerQuestionIds: ['u6-q2'],
        isKey: true,
        clue: 'Compromiso mecánico del retorno venoso por aumento de presión intratorácica.',
      },
      {
        id: 'u6-fc-shock',
        label: 'Signos de shock obstructivo descompensado (visión oscura, manos frías, IS 1.84)',
        triggerQuestionIds: ['u6-q3'],
        isKey: true,
        clue: 'Emergencia clínica inmediata: JAMÁS demorar la descompresión esperando radiografía.',
      },
      {
        id: 'u6-fc-gcs13',
        label: 'Deterioro neurológico leve por hipoxemia (GCS 13/15: abre ojos al llamado, confuso)',
        triggerQuestionIds: ['u6-q4'],
        isKey: true,
        clue: 'Reevaluar Glasgow cada 5 minutos tras asegurar oxigenación y descompresión.',
      },
      {
        id: 'u6-fc-cervical',
        label: 'Roce frontal contra parabrisas con dolor en nuca (riesgo de lesión cervical)',
        triggerQuestionIds: ['u6-q5'],
        isKey: true,
        clue: 'Mantener restricción cervical neutra continua durante toda la atención y traslado.',
      },
      {
        id: 'u6-fc-antecedentes',
        label: 'Sin asma, alergias ni medicación habitual',
        triggerQuestionIds: ['u6-s1'],
        isKey: false,
        clue: 'Descarta broncoespasmo de base y aporta datos SAMPLE (A/M).',
      },
      {
        id: 'u6-fc-cinturon-ayuno',
        label: 'Circulaba sin cinturón de seguridad; última ingesta hace 4 horas',
        triggerQuestionIds: ['u6-s2'],
        isKey: false,
        clue: 'Ausencia de cinturón eleva el riesgo de lesión torácica y craneocervical; dato SAMPLE (L).',
      },
    ],
    conductas: [
      {
        id: 'u6-cond-codigo-rojo',
        label: 'Activar SEME código rojo, mantener control cervical estricto y administrar oxígeno alto flujo (15 L/min)',
        correcta: true,
        feedback:
          'Prioridad inmediata de soporte vital en trauma torácico crítico: oxigenación máxima, protección cervical y activación con preaviso quirúrgico.',
        citation: 'ATLS 10ª ed. · Trauma Torácico y Shock',
        doctorSpeech:
          'Traslado código rojo activado con control cervical y oxígeno alto flujo. Carlos, ¿nota que entra mejor el aire?',
        doctorAudioUrlMale: '/assets/audio/u06_doc_m_accion_ok.mp3',
        doctorAudioUrlFemale: '/assets/audio/u06_doc_f_accion_ok.mp3',
        patientReply: 'Entra un poco mejor el aire doctor... sigo con dolor, pero ya no me ahogo tanto.',
        vitalsAfter: {
          heartRate: 126,
          bpText: '88/54 mmHg',
          spo2: 89,
          respiratoryRate: 28,
        },
      },
      {
        id: 'u6-cond-descompresion',
        label: 'Priorizar descompresión torácica clínica inmediata sin esperar radiografía de tórax',
        correcta: true,
        requiresIds: ['u6-cond-codigo-rojo'],
        feedback:
          'El neumotórax a tensión es un diagnóstico clínico; esperar estudios por imagen retrasa el alivio del shock obstructivo.',
        citation: 'ATLS 10ª ed. · Neumotórax a Tensión',
      },
      {
        id: 'u6-cond-vigilancia',
        label: 'Monitorizar Glasgow, signos vitales y perfusión de forma seriada hasta la recepción hospitalaria',
        correcta: true,
        requiresIds: ['u6-cond-codigo-rojo'],
        feedback:
          'Con GCS 13 e Índice de Shock 1.84 la vigilancia seriada detecta de inmediato cualquier deterioro hacia paro.',
        citation: 'PHTLS 10ª ed. · Condiciones de Alto Riesgo',
      },
      {
        id: 'u6-cond-rx',
        label: 'Esperar la radiografía de tórax antes de activar traslado o descomprimir el hemitórax',
        correcta: false,
        feedback:
          'Error crítico: el diagnóstico de neumotórax a tensión es clínico; esperar una radiografía puede causar paro cardiorrespiratorio.',
        patientReply: 'No aguanto esperar placa doctor... cada vez entra menos aire y veo todo oscuro.',
        vitalsAfter: {
          heartRate: 156,
          bpText: '66/38 mmHg',
          spo2: 76,
          respiratoryRate: 38,
        },
      },
      {
        id: 'u6-cond-calmante',
        label: 'Administrar un inhalador broncodilatador o calmante y observar 20 minutos',
        correcta: false,
        feedback:
          'Contraindicado: no es asma ni ansiedad; demorar la atención agrava el colapso hemodinámico.',
        patientReply: 'No aguanto esperar placa doctor... cada vez entra menos aire y veo todo oscuro.',
        vitalsAfter: {
          heartRate: 156,
          bpText: '66/38 mmHg',
          spo2: 76,
          respiratoryRate: 38,
        },
      },
      {
        id: 'u6-cond-retirar-collar',
        label: 'Retirar el collarín cervical y sentarlo erguido para facilitar la respiración',
        correcta: false,
        feedback:
          'Error grave: tiene impacto frontal contra el parabrisas y dolor en nuca; retirar el collarín expone a lesión medular.',
        patientReply: 'No aguanto esperar placa doctor... cada vez entra menos aire y veo todo oscuro.',
        vitalsAfter: {
          heartRate: 156,
          bpText: '66/38 mmHg',
          spo2: 76,
          respiratoryRate: 38,
        },
      },
    ],
    questions: [
      {
        id: 'u6-q1',
        label: '¿Cómo fue el golpe en el pecho y de qué lado siente que no entra aire?',
        doctorSpeech:
          'Carlos, sin mover el cuello, dígame rápido: ¿cómo fue el golpe en el pecho y de qué lado no le entra aire?',
        keywords: ['golpe', 'pecho', 'volante', 'derecho', 'torax', 'pulmon', 'aire'],
        patientReply:
          'Golpeé fuerte el lado derecho del pecho contra el volante doctor... siento que no infla el pulmón y me duele muchísimo.',
        clinicalClue:
          'Impacto torácico derecho directo de alta energía con disnea extrema orienta a neumotórax a tensión.',
        cameraPreset: 'chest',
        category: 'critical',
        responseVideoUrl: '/assets/videos/u06_q1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u06_doc_m_q1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u06_doc_f_q1.mp3',
      },
      {
        id: 'u6-d1',
        label: '¿Esperamos primero una radiografía de tórax antes de activar la urgencia?',
        doctorSpeech:
          '¿Prefiere que esperemos primero una radiografía de tórax antes de intervenir?',
        keywords: ['radiografia', 'placa', 'rayos', 'esperar', 'imagen', 'rx'],
        patientReply:
          'No esperemos radiografía doctor... por favor ayúdeme ahora porque ya casi no me entra aire.',
        clinicalClue:
          'Distractor crítico: el neumotórax a tensión jamás espera confirmación radiográfica.',
        cameraPreset: 'chest',
        category: 'distractor',
        responseVideoUrl: '/assets/videos/u06_d1.mp4',
        responseVideoHasAudio: true,
        doctorAudioUrlMale: '/assets/audio/u06_doc_m_d1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u06_doc_f_d1.mp3',
      },
      {
        id: 'u6-q2',
        label: 'Inspeccionar expansión asimétrica del tórax y presión en el cuello',
        doctorSpeech:
          'Estoy observando su pecho y cuello: ¿siente que el lado derecho sube menos y tiene presión en el cuello?',
        keywords: ['asimetria', 'cuello', 'yugular', 'traquea', 'inspeccion', 'sube', 'presion'],
        patientReply:
          'El lado derecho del pecho casi no me sube al respirar doctor, y siento mucha presión aquí en el cuello.',
        clinicalClue:
          'Asimetría torácica + abolición del murmullo vesicular derecho + ingurgitación yugular = descompresión clínica inmediata.',
        cameraPreset: 'chest',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u06_doc_m_q2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u06_doc_f_q2.mp3',
      },
      {
        id: 'u6-s1',
        label: '¿Tiene asma, problemas pulmonares previos, alergias o medicación diaria?',
        doctorSpeech:
          'Respóndame breve: ¿tiene asma, alergias o toma algún medicamento diario?',
        keywords: ['asma', 'alergia', 'medicacion', 'remedio', 'antecedente', 'pulmon'],
        patientReply:
          'No tengo asma ni problemas de pulmón doctor, tampoco alergias ni tomo ningún remedio.',
        clinicalClue:
          'SAMPLE (A/M): sin patología pulmonar previa ni alergias; descarta crisis asmática.',
        cameraPreset: 'face',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u06_doc_m_s1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u06_doc_f_s1.mp3',
      },
      {
        id: 'u6-q3',
        label: '¿Siente mareo extremo, visión oscura o manos frías y dormidas?',
        doctorSpeech:
          'Muy importante, Carlos: ¿ve manchas negras, tiene mareo extremo o siente las manos frías y dormidas?',
        keywords: ['mareo', 'manchas', 'shock', 'manos', 'frias', 'dormidas', 'apagando'],
        patientReply:
          'Sí doctor, veo manchas negras y siento las manos heladas y dormidas... me estoy apagando rápido.',
        clinicalClue:
          'Shock obstructivo descompensado (PA 76/46, FC 140, Índice de Shock 1.84 ≥ 1.2).',
        cameraPreset: 'face',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u06_doc_m_q3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u06_doc_f_q3.mp3',
      },
      {
        id: 'u6-d2',
        label: '¿Qué modelo era el auto y si se activó el airbag lateral?',
        doctorSpeech:
          'Disculpe, ¿qué modelo era su auto y si llegó a abrirse el airbag lateral?',
        keywords: ['modelo', 'auto', 'airbag', 'marca', 'vehiculo'],
        patientReply:
          'No tengo aire para hablar del auto doctor, por favor ayúdeme a respirar primero.',
        clinicalClue:
          'Distractor fuera de prioridad: detalles secundarios del vehículo no retrasan el manejo del shock.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u06_doc_m_d2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u06_doc_f_d2.mp3',
      },
      {
        id: 'u6-q4',
        label: 'Mini examen neurológico rápido (apertura ocular, orientación y movilidad)',
        doctorSpeech:
          'Carlos, ábrame los ojos y dígame dónde está: ¿puede mover suavemente dedos de manos y pies?',
        keywords: ['neuro', 'glasgow', 'ojos', 'orientado', 'brazos', 'piernas', 'pupila'],
        patientReply:
          'Abro los ojos cuando me habla doctor... estoy en urgencias, me cuesta pensar por la falta de aire, pero muevo brazos y piernas.',
        clinicalClue:
          'GCS 13/15 (O3 V4 M6) secundario a hipoxemia/hipoperfusión; priorizar O₂ alto flujo y descompresión.',
        cameraPreset: 'overview',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u06_doc_m_q4.mp3',
        doctorAudioUrlFemale: '/assets/audio/u06_doc_f_q4.mp3',
      },
      {
        id: 'u6-q5',
        label: '¿Se golpeó la frente o siente dolor en el cuello/nuca?',
        doctorSpeech:
          'Sin mover la cabeza dentro del collarín: ¿se golpeó la frente o siente dolor en la nuca?',
        keywords: ['frente', 'parabrisas', 'nuca', 'cervical', 'cabeza', 'collarin'],
        patientReply:
          'Rocé la frente contra el parabrisas doctor, y siento un tirón fuerte en la nuca al respirar.',
        clinicalClue:
          'Sospecha de lesión cervical asociada: mantener collarín rígido e inmovilización en bloque.',
        cameraPreset: 'focal',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u06_doc_m_q5.mp3',
        doctorAudioUrlFemale: '/assets/audio/u06_doc_f_q5.mp3',
      },
      {
        id: 'u6-s2',
        label: '¿Llevaba cinturón de seguridad y cuándo fue su última ingesta?',
        doctorSpeech:
          'Un dato breve para el equipo: ¿tenía puesto el cinturón y a qué hora comió por última vez?',
        keywords: ['cinturon', 'seguridad', 'desayuno', 'comio', 'ultima ingesta', 'ayuno'],
        patientReply:
          'No llevaba cinturón de seguridad doctor, y desayuné hace unas cuatro horas nomás.',
        clinicalClue:
          'Sin cinturón aumenta riesgo de trauma cerrado grave; SAMPLE (L) útil para eventual intervención.',
        cameraPreset: 'overview',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u06_doc_m_s2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u06_doc_f_s2.mp3',
      },
      {
        id: 'u6-d3',
        label: '¿Quiere un inhalador o un calmante para los nervios?',
        doctorSpeech:
          '¿Quiere que le apliquemos un inhalador o un calmante para bajar los nervios?',
        keywords: ['inhalador', 'calmante', 'nervios', 'salbutamol', 'tranquilizante'],
        patientReply:
          'No es asma ni nervios doctor, fue el golpe brutal en el lado derecho del pecho.',
        clinicalClue:
          'Distractor clínico: tratar un neumotórax a tensión como broncoespasmo o ansiedad es fatal.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u06_doc_m_d3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u06_doc_f_d3.mp3',
      },
    ],
  },
  7: {
    unitNumber: 7,
    unitTitle: 'Evaluación Secundaria y Traumatismos',
    patientName: 'Andrés Giménez',
    age: 38,
    sex: 'M',
    settingLabel: 'Box de Trauma · Evaluación Secundaria SAMPLE',
    chiefComplaint: 'Deformidad dolorosa en brazo y contusión costal tras caída',
    initialSpeech:
      'Doctor, ya me controlaron los signos vitales al entrar. Caí de una escalera de tres metros; puedo respirar bien pero el antebrazo izquierdo está muy hinchado y deformado.',
    posture: 'seated_alert',
    focalZone: 'arm_left',
    focalLabel: 'Antebrazo Izquierdo · Evaluación Neurovascular Distal',
    respiratoryRate: 20,
    heartRate: 96,
    spo2: 97,
    bpText: '122/78 mmHg',
    perfusionState: 'normal',
    posterUrl: '/assets/images/u07_paciente_andres_frame.jpg',
    scenarioMode: 'march',
    scenarioId: 'march-moto-trauma',
    diagnosticStudies: [
      {
        id: 'u7-st-neurovasc',
        label: 'Evaluación Neurovascular Distal (Pulso y Sensibilidad)',
        tag: 'DISTAL',
        result:
          'Pulso radial izquierdo presente y simétrico, llenado capilar < 2 s, sensibilidad en dedos conservada; dolor intenso al movilizar muñeca.',
      },
      {
        id: 'u7-st-piel',
        label: 'Inspección Local de Antebrazo Izquierdo',
        tag: 'TRAUMA',
        result:
          'Edema y angulación evidente en tercio distal de antebrazo izquierdo con piel íntegra (sin herida ni exposición ósea) → fractura cerrada.',
      },
      {
        id: 'u7-st-monitor',
        label: 'Control de Signos Vitales Seriados',
        tag: 'MONITOR',
        result:
          'FC 96 lpm, PA 122/78 mmHg (IS 0.79), FR 20 rpm, SpO₂ 97 % → evaluación primaria ABCDE estable; habilita evaluación secundaria ordenada.',
      },
      {
        id: 'u7-st-regional',
        label: 'Examen Regional Cefalocaudal (Tórax, Abdomen y Pelvis)',
        tag: 'EXAMEN',
        result:
          'Cuello indoloro, tórax estable sin crepitación, abdomen blando depresible sin defensa y contusión leve superficial en cadera izquierda.',
      },
    ],
    differentialOptions: [
      {
        id: 'u7-dx-fractura-cerrada',
        label: 'Fractura cerrada desplazada de antebrazo izquierdo con perfusión distal conservada (inmovilizar proximal-distal y derivar)',
        correct: true,
        feedback:
          'Correcto: con ABCDE estable corresponde evaluación secundaria completa, inmovilización incluyendo muñeca y codo, control de pulso distal y derivación para radiografía.',
      },
      {
        id: 'u7-dx-esguince',
        label: 'Esguince leve de muñeca manejable con venda elástica y alta inmediata sin radiografía',
        correct: false,
        feedback:
          'Error clínico: una caída de 3 metros con deformidad evidente e impotencia funcional obliga a inmovilizar como fractura y confirmar con imagen.',
      },
      {
        id: 'u7-dx-reduccion',
        label: 'Fractura que debe alinearse y traccionarse manualmente en el lugar antes de la placa',
        correct: false,
        feedback:
          'Contraindicado: con pulso distal presente jamás se tracciona ni reduce una fractura en primeros auxilios porque puede lesionar vasos o nervios.',
      },
    ],
    findings: [
      {
        id: 'u7-fc-mecanismo',
        label: 'Caída de escalera de 3 metros apoyando la mano izquierda',
        triggerQuestionIds: ['u7-q1'],
        isKey: true,
        clue: 'Caída desde altura exige completar evaluación cefalocaudal además de atender la extremidad.',
      },
      {
        id: 'u7-fc-neurovasc',
        label: 'Sensibilidad conservada en dedos con pulso distal evaluable y dolor punzante en muñeca',
        triggerQuestionIds: ['u7-q2'],
        isKey: true,
        clue: 'Documentar pulso radial, llenado capilar y sensibilidad ANTES y DESPUÉS de colocar la férula.',
      },
      {
        id: 'u7-fc-cerrada',
        label: 'Piel íntegra sin herida ni sangrado activo sobre la deformidad',
        triggerQuestionIds: ['u7-q3'],
        isKey: true,
        clue: 'Descarta fractura abierta; protege partes blandas al inmovilizar en posición encontrada.',
      },
      {
        id: 'u7-fc-cefalocaudal',
        label: 'Sin dolor en cuello, tórax ni abdomen; solo contusión superficial en cadera',
        triggerQuestionIds: ['u7-q4'],
        isKey: true,
        clue: 'Examen físico regional ordenado tras confirmar evaluación primaria estable.',
      },
      {
        id: 'u7-fc-sin-tec',
        label: 'Sin golpe craneal ni pérdida de conocimiento; GCS 15/15',
        triggerQuestionIds: ['u7-q5'],
        isKey: true,
        clue: 'Descarta traumatismo craneoencefálico inmediato y confirma paciente lúcido.',
      },
      {
        id: 'u7-fc-sample-am',
        label: 'Diestro y trabajador manual (pintor); requiere protección funcional de miembro no dominante',
        triggerQuestionIds: ['u7-s1'],
        isKey: false,
        clue: 'Dato funcional relevante para rehabilitación y manejo traumatológico.',
      },
      {
        id: 'u7-fc-ayuno',
        label: 'Sin fracturas previas en ese brazo ni medicación; última comida hace 2 horas',
        triggerQuestionIds: ['u7-s2'],
        isKey: false,
        clue: 'Información clave para planificación de eventual reducción bajo sedación.',
      },
    ],
    conductas: [
      {
        id: 'u7-cond-inmovilizar',
        label: 'Inmovilizar el antebrazo izquierdo con férula acolchada abarcando muñeca y codo sin alinear el hueso',
        correcta: true,
        feedback:
          'Estándar PHTLS/ATLS en traumatismos de extremidad: inmovilizar articulación proximal y distal en la posición encontrada reduce dolor y daño neurovascular.',
        citation: 'PHTLS 10ª ed. · Traumatismo Musculoesquelético',
        doctorSpeech:
          'Inmovilización colocada abarcando muñeca y codo. Andrés, ¿siente los dedos tibios y sin hormigueo?',
        doctorAudioUrlMale: '/assets/audio/u07_doc_m_accion_ok.mp3',
        doctorAudioUrlFemale: '/assets/audio/u07_doc_f_accion_ok.mp3',
        patientReply: 'Sí doctor, ahora que el brazo quedó firme duele menos y siento bien todos los dedos.',
        vitalsAfter: {
          heartRate: 84,
          bpText: '118/74 mmHg',
          spo2: 98,
          respiratoryRate: 17,
        },
      },
      {
        id: 'u7-cond-pulso-distal',
        label: 'Verificar pulso radial, llenado capilar y sensibilidad distal inmediatamente después de inmovilizar',
        correcta: true,
        requiresIds: ['u7-cond-inmovilizar'],
        feedback:
          'Obligatorio en toda férula: asegurar que la inmovilización no comprimió la circulación distal.',
        citation: 'MED303 U7 · Control Neurovascular Distal',
      },
      {
        id: 'u7-cond-traslado',
        label: 'Derivar a traumatología para radiografía manteniendo ayuno y vigilancia de signos vitales',
        correcta: true,
        requiresIds: ['u7-cond-inmovilizar'],
        feedback:
          'Tras inmovilizar y documentar SAMPLE, corresponde estudio radiológico y resolución definitiva.',
        citation: 'ATLS · Evaluación Secundaria',
      },
      {
        id: 'u7-cond-traccionar',
        label: 'Traccionar y enderezar manualmente el antebrazo deformado en el lugar',
        correcta: false,
        feedback:
          'Error grave: la reducción forzada sin radiografía ni analgesia puede provocar lesión arterial, nerviosa o convertirla en fractura abierta.',
        patientReply: '¡Ay doctor, no estire el brazo que me dio un dolor terrible y se me durmieron los dedos!',
        vitalsAfter: {
          heartRate: 118,
          bpText: '136/86 mmHg',
          spo2: 95,
          respiratoryRate: 25,
        },
      },
      {
        id: 'u7-cond-vendaje-apretado',
        label: 'Colocar un vendaje elástico muy ajustado sin férula ni control de pulso',
        correcta: false,
        feedback:
          'Contraindicado: un vendaje compresivo apretado sobre edema agudo puede desencadenar isquemia distal o síndrome compartimental.',
        patientReply: '¡Ay doctor, me aprieta demasiado y empiezo a sentir la mano fría y dormida!',
        vitalsAfter: {
          heartRate: 118,
          bpText: '136/86 mmHg',
          spo2: 95,
          respiratoryRate: 25,
        },
      },
      {
        id: 'u7-cond-alta',
        label: 'Dar un analgésico oral y enviar a domicilio sin férula ni radiografía',
        correcta: false,
        feedback:
          'Error clínico: dar vía oral rompe el ayuno pre-procedimiento y enviar a casa una fractura desplazada expone a complicaciones.',
        patientReply: 'Doctor, el brazo está torcido y no puedo mover la mano, no puedo irme así.',
        vitalsAfter: {
          heartRate: 118,
          bpText: '136/86 mmHg',
          spo2: 95,
          respiratoryRate: 25,
        },
      },
    ],
    questions: [
      {
        id: 'u7-q1',
        label: '¿Desde qué altura cayó y cómo apoyó el cuerpo al golpear el suelo?',
        doctorSpeech:
          'Andrés, cuénteme con precisión: ¿desde qué altura cayó y cómo apoyó el cuerpo en el suelo?',
        keywords: ['altura', 'escalera', 'cayo', 'caida', 'mecanismo', 'suelo', 'apoyo'],
        patientReply:
          'Estaba pintando arriba en una escalera de tres metros doctor, resbalé y atajé todo el peso con el brazo izquierdo.',
        clinicalClue:
          'Mecanismo de caída desde 3 metros obliga a realizar examen secundario cefalocaudal completo.',
        cameraPreset: 'overview',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u07_doc_m_q1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u07_doc_f_q1.mp3',
      },
      {
        id: 'u7-d1',
        label: '¿Sus padres o hermanos tienen antecedentes de osteoporosis o artritis?',
        doctorSpeech:
          'Para anotar antecedentes familiares: ¿sus padres o hermanos sufren de osteoporosis o artritis?',
        keywords: ['familia', 'padres', 'hermanos', 'osteoporosis', 'artritis', 'hereditario'],
        patientReply:
          'Que yo sepa no doctor, mi mamá nomás tiene dolores de rodilla por la edad, pero ahora me duele muchísimo este brazo.',
        clinicalClue:
          'Distractor de historia clínica general: los antecedentes heredofamiliares reumatológicos no son prioritarios en trauma agudo.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u07_doc_m_d1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u07_doc_f_d1.mp3',
      },
      {
        id: 'u7-q2',
        label: '¿Siente hormigueo en los dedos, frialdad o puede mover la mano?',
        doctorSpeech:
          'Voy a evaluar su circulación y nervios: ¿siente hormigueo en los dedos o cuando se los toco?',
        keywords: ['dedos', 'hormigueo', 'pulso', 'mano', 'sensibilidad', 'fractura', 'distal'],
        patientReply:
          'Siento bien cuando toca mis dedos y están tibios doctor, pero intentar girar la muñeca me da una puntada terrible.',
        clinicalClue:
          'Perfusión y sensibilidad distal conservadas; registrar antes y después de la inmovilización proximal-distal.',
        cameraPreset: 'focal',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u07_doc_m_q2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u07_doc_f_q2.mp3',
      },
      {
        id: 'u7-s1',
        label: '¿Cuál es su mano dominante y qué tipo de trabajo manual realiza?',
        doctorSpeech:
          'Para el seguimiento de traumatología: ¿cuál es su mano dominante y qué trabajo manual realiza?',
        keywords: ['dominante', 'diestro', 'zurdo', 'trabajo', 'ocupacion', 'pintor'],
        patientReply:
          'Soy diestro doctor y trabajo como pintor de obra, por suerte el brazo golpeado es el izquierdo.',
        clinicalClue:
          'Dato funcional relevante para el informe traumatológico y plan de recuperación laboral.',
        cameraPreset: 'face',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u07_doc_m_s1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u07_doc_f_s1.mp3',
      },
      {
        id: 'u7-q3',
        label: '¿Presenta herida abierta, corte o sangrado en el antebrazo deformado?',
        doctorSpeech:
          'Déjeme revisar la piel del brazo: ¿notó alguna herida abierta, corte o sangrado sobre el golpe?',
        keywords: ['herida', 'abierta', 'piel', 'sangrado', 'corte', 'hueso', 'antebrazo'],
        patientReply:
          'No sangró nada doctor, la piel está entera, solamente se hinchó rápido y quedó doblado el antebrazo.',
        clinicalClue:
          'Confirma fractura cerrada sin exposición ósea; cubrir con férula acolchada sin compresión excesiva.',
        cameraPreset: 'focal',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u07_doc_m_q3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u07_doc_f_q3.mp3',
      },
      {
        id: 'u7-d2',
        label: '¿Suele realizarse chequeos anuales de colesterol y glucemia de rutina?',
        doctorSpeech:
          'Una consulta de control general: ¿se realiza chequeos anuales de colesterol y glucemia?',
        keywords: ['chequeo', 'colesterol', 'glucemia', 'rutina', 'analisis', 'anual'],
        patientReply:
          'Hace un par de años que no me hago análisis de rutina doctor, pero ahora prefiero que me revisen el brazo.',
        clinicalClue:
          'Distractor de consultorio preventivo: irrelevante durante la evaluación secundaria de una fractura aguda.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u07_doc_m_d2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u07_doc_f_d2.mp3',
      },
      {
        id: 'u7-q4',
        label: 'Examen cefalocaudal: ¿tiene dolor en cuello, tórax, abdomen o pelvis?',
        doctorSpeech:
          'Vamos a revisar de cabeza a pies: ¿le duele el cuello, el pecho, el abdomen o la cadera?',
        keywords: ['cuello', 'abdomen', 'pecho', 'torax', 'cadera', 'pelvis', 'cefalocaudal'],
        patientReply:
          'El cuello, el pecho y la panza no me duelen nada doctor; solo me raspé un poco la cadera izquierda al caer.',
        clinicalClue:
          'Examen físico regional ordenado tras estabilizar evaluación primaria descarta lesiones ocultas.',
        cameraPreset: 'overview',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u07_doc_m_q4.mp3',
        doctorAudioUrlFemale: '/assets/audio/u07_doc_f_q4.mp3',
      },
      {
        id: 'u7-q5',
        label: '¿Se golpeó la cabeza, perdió el conocimiento o siente mareo y visión doble?',
        doctorSpeech:
          'Muy importante descartar golpe craneal: ¿golpeó la cabeza, perdió el conocimiento o ve borroso?',
        keywords: ['cabeza', 'conocimiento', 'mareo', 'vision', 'tec', 'golpe', 'desmayo'],
        patientReply:
          'No me golpeé la cabeza ni perdí el conocimiento doctor, estoy totalmente despierto y veo claro.',
        clinicalClue:
          'Descarta TEC inmediato (GCS 15/15); permite avanzar con la inmovilización y derivación traumatológica.',
        cameraPreset: 'face',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u07_doc_m_q5.mp3',
        doctorAudioUrlFemale: '/assets/audio/u07_doc_f_q5.mp3',
      },
      {
        id: 'u7-s2',
        label: '¿Tuvo fracturas previas en ese brazo, toma medicación y hace cuánto comió?',
        doctorSpeech:
          'Para completar SAMPLE pre-procedimiento: ¿tuvo fracturas previas ahí, toma medicación y hace cuánto comió?',
        keywords: ['sample', 'fracturas previas', 'medicacion', 'alergia', 'comio', 'ayuno'],
        patientReply:
          'Nunca me fracturé ese brazo ni tomo remedios doctor, y almorcé hace dos horas nomás.',
        clinicalClue:
          'SAMPLE enfocado en traumatología: ausencia de lesiones previas y ayuno de 2 h ante eventual reducción.',
        cameraPreset: 'face',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u07_doc_m_s2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u07_doc_f_s2.mp3',
      },
      {
        id: 'u7-d3',
        label: '¿Cuántas horas duerme por noche y practica algún deporte los fines de semana?',
        doctorSpeech:
          'Sobre sus hábitos diarios: ¿cuántas horas duerme normalmente y practica algún deporte?',
        keywords: ['duerme', 'sueno', 'deporte', 'habitos', 'futbol', 'horas'],
        patientReply:
          'Duermo unas siete horas y juego fútbol a veces doctor, pero inmovilicemos primero el brazo por favor.',
        clinicalClue:
          'Distractor de anamnesis general: hábitos de sueño o recreación no guían la conducta en urgencias.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u07_doc_m_d3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u07_doc_f_d3.mp3',
      },
    ],
  },
  8: {
    unitNumber: 8,
    unitTitle: 'Quemaduras',
    patientName: 'Jorge Vera',
    age: 41,
    sex: 'M',
    settingLabel: 'Sala de Estabilización · Quemadura en Espacio Cerrado',
    chiefComplaint: 'Quemaduras faciales y en antebrazos con voz ronca',
    initialSpeech:
      'Doctor... explotó una garrafa en la cocina cerrada. Me arden muchísimo los brazos y la cara, y siento la garganta áspera y la voz ronca desde hace diez minutos...',
    posture: 'anaphylaxis_airway',
    focalZone: 'neck_airway',
    focalLabel: 'Vía Aérea Superior · Sospecha de Lesión por Inhalación',
    respiratoryRate: 28,
    heartRate: 122,
    spo2: 91,
    bpText: '108/68 mmHg',
    perfusionState: 'pale',
    posterUrl: '/assets/images/u08_paciente_jorge_frame.jpg',
    scenarioMode: 'sala-roja',
    scenarioId: 'sr-anafilaxia',
    diagnosticStudies: [
      {
        id: 'u8-st-via-aerea',
        label: 'Evaluación de Vía Aérea Superior y Signos de Inhalación',
        tag: 'VÍA AÉREA',
        result:
          'Vibrisas nasales chamuscadas, hollín peribucal, esputo carbonáceo y disfonía progresiva → ALTA sospecha de edema supraglótico por inhalación.',
      },
      {
        id: 'u8-st-wallace',
        label: 'Estimación de Extensión (Regla de los 9 de Wallace) y Profundidad',
        tag: 'WALLACE',
        result:
          'Ampollas dolorosas de 2º grado en ambos antebrazos (~9 %) y eritema facial/cuello (~9 %) = ~18 % SCQ con criterio mayor de derivación por compromiso facial y vía aérea.',
      },
      {
        id: 'u8-st-oximetria',
        label: 'Oximetría y Alerta de Monóxido de Carbono (CO)',
        tag: 'MONITOR',
        result:
          'SpO₂ 91 % con FR 28 rpm y FC 122 lpm; recordar que el oxímetro estándar puede sobreestimar saturación ante carboxihemoglobina → indicar O₂ 15 L/min.',
      },
      {
        id: 'u8-st-local',
        label: 'Inspección de Lesiones Cutáneas y Objetos Metálicos',
        tag: 'QUEMADURA',
        result:
          'Flictenas intactas sin sustancias caseras adheridas; retirar anillos y reloj antes de que progrese el edema circunferencial.',
      },
    ],
    differentialOptions: [
      {
        id: 'u8-dx-inhalacion',
        label: 'Quemadura de 2º grado (~18 % SCQ) con lesión térmica por inhalación de vía aérea (O₂ alto flujo + traslado urgente)',
        correct: true,
        feedback:
          'Correcto: espacio cerrado + vibrisas chamuscadas + esputo carbonáceo + voz ronca definen riesgo inminente de obstrucción de vía aérea.',
      },
      {
        id: 'u8-dx-superficial',
        label: 'Quemadura solar/térmica leve de 1º grado manejable con crema hidratante y alta',
        correct: false,
        feedback:
          'Error grave: presenta flictenas (2º grado), ~18 % SCQ, compromiso facial y signos francos de inhalación de humo con hipoxemia (SpO₂ 91 %).',
      },
      {
        id: 'u8-dx-quimica',
        label: 'Quemadura cáustica por álcali que requiere aplicar hielo directo y romper ampollas',
        correct: false,
        feedback:
          'Error crítico: fue explosión térmica de garrafa; el hielo agrava la isquemia tisular y romper ampollas dispara el riesgo de infección.',
      },
    ],
    findings: [
      {
        id: 'u8-fc-inhalacion',
        label: 'Vibrisas chamuscadas, humo en espacio cerrado, voz ronca y esputo carbonáceo',
        triggerQuestionIds: ['u8-q1'],
        isKey: true,
        clue: 'Cuatro signos clásicos de lesión térmica por inhalación con riesgo de edema laríngeo rápido.',
      },
      {
        id: 'u8-fc-enfriamiento',
        label: 'Solo aplicó agua fresca limpia (sin hielo ni sustancias caseras)',
        triggerQuestionIds: ['u8-q2'],
        isKey: true,
        clue: 'Conducta inicial correcta; continuar con cobertura estéril no adherente evitando hipotermia.',
      },
      {
        id: 'u8-fc-wallace',
        label: 'Ampollas de 2º grado en ambos antebrazos y quemadura facial (~18 % SCQ)',
        triggerQuestionIds: ['u8-q3'],
        isKey: true,
        clue: 'Quemadura en rostro + > 15 % SCQ + inhalación = criterio absoluto de centro especializado.',
      },
      {
        id: 'u8-fc-estridor',
        label: 'Empeoramiento de la disnea con sensación de garganta cerrada y tiraje',
        triggerQuestionIds: ['u8-q4'],
        isKey: true,
        clue: 'Progresión del edema supraglótico: O₂ 15 L/min y traslado inmediato para manejo avanzado de vía aérea.',
      },
      {
        id: 'u8-fc-anillos',
        label: 'Lleva reloj metálico y anillo en mano quemada que empiezan a apretar',
        triggerQuestionIds: ['u8-q5'],
        isKey: true,
        clue: 'Retirar joyas, relojes y ropa no adherida antes de que el edema comprometa la circulación distal.',
      },
      {
        id: 'u8-fc-exposicion',
        label: 'Permaneció 2–3 minutos atrapado en cocina sin ventilación (alto riesgo de CO)',
        triggerQuestionIds: ['u8-s1'],
        isKey: false,
        clue: 'El tiempo de exposición en ambiente cerrado refuerza la indicación de O₂ 15 L/min y sospecha de monóxido de carbono.',
      },
      {
        id: 'u8-fc-tetanos-asma',
        label: 'Sin asma ni EPOC previos; vacuna antitetánica pendiente de refuerzo',
        triggerQuestionIds: ['u8-s2'],
        isKey: false,
        clue: 'Dato complementario útil para el centro de quemados (profilaxis antitetánica secundaria).',
      },
    ],
    conductas: [
      {
        id: 'u8-cond-via-aerea',
        label: 'Administrar oxígeno de alto flujo (15 L/min) y activar traslado código rojo por riesgo de lesión por inhalación',
        correcta: true,
        feedback:
          'Prioridad absoluta en quemadura en espacio cerrado con disfonía y esputo carbonáceo: oxigenación máxima y preaviso para asegurar vía aérea temprana.',
        citation: 'ATLS · Quemaduras y Lesión por Inhalación',
        doctorSpeech:
          'Oxígeno de alto flujo colocado y traslado prioritario activado. Jorge, ¿siente que le cuesta un poco menos respirar ahora?',
        doctorAudioUrlMale: '/assets/audio/u08_doc_m_accion_ok.mp3',
        doctorAudioUrlFemale: '/assets/audio/u08_doc_f_accion_ok.mp3',
        patientReply: 'Sí doctor, con el oxígeno entra algo más de aire, aunque la garganta sigue muy áspera.',
        vitalsAfter: {
          heartRate: 108,
          bpText: '112/72 mmHg',
          spo2: 96,
          respiratoryRate: 23,
        },
      },
      {
        id: 'u8-cond-cubrir-esteril',
        label: 'Retirar anillos y reloj con cuidado y cubrir las quemaduras con gasa estéril limpia no adherente sin romper ampollas',
        correcta: true,
        requiresIds: ['u8-cond-via-aerea'],
        feedback:
          'Previene isquemia por edema, protege las flictenas intactas contra infección y evita la hipotermia.',
        citation: 'ABA / MED303 U8 · Manejo Inicial de Quemaduras',
      },
      {
        id: 'u8-cond-vigilancia-voz',
        label: 'Vigilar continuamente cambios en la voz, estridor y saturación hasta llegar a centro de quemados',
        correcta: true,
        requiresIds: ['u8-cond-via-aerea'],
        feedback:
          'El edema laríngeo puede progresar en minutos; la vigilancia continua permite anticipar la obstrucción.',
        citation: 'ATLS 10ª ed. · Vía Aérea en Quemados',
      },
      {
        id: 'u8-cond-hielo',
        label: 'Aplicar hielo directo y pasta dental sobre las ampollas para calmar el ardor',
        correcta: false,
        feedback:
          'Error grave: el hielo produce vasoconstricción y profundiza la necrosis tisular; las pastas caseras contaminan la lesión.',
        patientReply: '¡No me ponga hielo doctor, me arde el doble y me cuesta más tragar saliva!',
        vitalsAfter: {
          heartRate: 138,
          bpText: '96/60 mmHg',
          spo2: 86,
          respiratoryRate: 33,
        },
      },
      {
        id: 'u8-cond-romper-ampollas',
        label: 'Pinchar y romper todas las ampollas en la escena para drenar el líquido',
        correcta: false,
        feedback:
          'Contraindicado: las ampollas intactas actúan como barrera biológica estéril; romperlas aumenta dolor e infección.',
        patientReply: '¡Ay doctor, al tocar las ampollas me quema muchísimo y me falta el aire!',
        vitalsAfter: {
          heartRate: 138,
          bpText: '96/60 mmHg',
          spo2: 86,
          respiratoryRate: 33,
        },
      },
      {
        id: 'u8-cond-alta-crema',
        label: 'Indicar crema hidratante y alta domiciliaria sin oxígeno ni derivación',
        correcta: false,
        feedback:
          'Error crítico: la lesión por inhalación puede obstruir completamente la vía aérea fuera del hospital.',
        patientReply: 'Doctor, la voz se me apaga cada vez más y siento la garganta cerrándose...',
        vitalsAfter: {
          heartRate: 138,
          bpText: '96/60 mmHg',
          spo2: 86,
          respiratoryRate: 33,
        },
      },
    ],
    questions: [
      {
        id: 'u8-q1',
        label: 'Inspeccionar rostro, fosas nasales, voz y antecedente de humo en espacio cerrado',
        doctorSpeech:
          'Jorge, míreme de frente: ¿respiró mucho humo en la cocina cerrada y nota flema oscura o voz ronca?',
        keywords: ['rostro', 'cara', 'voz', 'inhalacion', 'humo', 'nariz', 'flema', 'esputo'],
        patientReply:
          'Tragué bastante humo negro antes de poder abrir la puerta doctor... toso con flema oscura y me quedó la voz ronca.',
        clinicalClue:
          'Vibrisas chamuscadas + esputo carbonáceo + disfonía en ambiente cerrado = ALTA sospecha de lesión por inhalación.',
        cameraPreset: 'face',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u08_doc_m_q1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u08_doc_f_q1.mp3',
      },
      {
        id: 'u8-d1',
        label: '¿Tiene antecedentes familiares de cáncer de piel o dermatitis crónica?',
        doctorSpeech:
          'Para completar su historia dermatológica: ¿hay antecedentes familiares de cáncer de piel o dermatitis?',
        keywords: ['dermatitis', 'cancer', 'piel', 'familia', 'hereditario', 'eczema'],
        patientReply:
          'Nadie en mi familia tuvo eso doctor, pero ahora me arden muchísimo los brazos y me cuesta respirar.',
        clinicalClue:
          'Distractor de anamnesis dermatológica crónica: irrelevante frente a una quemadura aguda con compromiso de vía aérea.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u08_doc_m_d1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u08_doc_f_d1.mp3',
      },
      {
        id: 'u8-q2',
        label: '¿Qué aplicó sobre las quemaduras en el lugar antes de llegar?',
        doctorSpeech:
          'Dígame qué se llegó a poner sobre las quemaduras en su casa antes de venir.',
        keywords: ['agua', 'canilla', 'crema', 'quemadura', 'brazo', 'enfrio', 'aplicar'],
        patientReply:
          'Solo me eché agua fresca de la canilla unos minutos doctor, no me puse crema, aceite ni hielo.',
        clinicalClue:
          'Conducta inicial correcta: agua limpia a temperatura ambiente y luego cobertura estéril seca no adherente.',
        cameraPreset: 'focal',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u08_doc_m_q2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u08_doc_f_q2.mp3',
      },
      {
        id: 'u8-s1',
        label: '¿Cuántos minutos permaneció expuesto al humo en la cocina sin ventilación?',
        doctorSpeech:
          'Para estimar exposición a monóxido de carbono: ¿cuántos minutos estuvo dentro de la cocina con humo cerrado?',
        keywords: ['minutos', 'tiempo', 'cocina', 'ventilacion', 'monoxido', 'atrapado'],
        patientReply:
          'Habré estado dos o tres minutos atrapado hasta destrabar la puerta doctor, estaba todo lleno de humo denso.',
        clinicalClue:
          'Exposición prolongada en recinto cerrado eleva sospecha de intoxicación por CO; mantener O₂ al 100 %.',
        cameraPreset: 'face',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u08_doc_m_s1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u08_doc_f_s1.mp3',
      },
      {
        id: 'u8-q3',
        label: 'Estimar extensión y profundidad de las lesiones (Regla de los 9 de Wallace)',
        doctorSpeech:
          'Necesito estimar la extensión con la Regla de los 9: ¿dónde tiene ampollas y enrojecimiento exactamente?',
        keywords: ['extension', 'grado', 'ampolla', 'wallace', 'antebrazos', 'superficie'],
        patientReply:
          'Tengo ampollas muy dolorosas en ambos antebrazos y la cara y el cuello rojos y ardientes doctor.',
        clinicalClue:
          'Quemaduras de 2º grado (~18 % SCQ) con compromiso facial y de vía aérea → criterio de traslado a centro especializado.',
        cameraPreset: 'overview',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u08_doc_m_q3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u08_doc_f_q3.mp3',
      },
      {
        id: 'u8-d2',
        label: '¿Cómo es su alimentación habitual y cuántos litros de agua bebe por día?',
        doctorSpeech:
          'Respecto a sus hábitos cotidianos: ¿cómo es su dieta habitual y cuánta agua suele beber al día?',
        keywords: ['dieta', 'alimentacion', 'litros', 'habito', 'nutricion', 'bebe'],
        patientReply:
          'Como normal y tomo agua doctor, pero por favor revisemos mi garganta que cada vez me cuesta más respirar.',
        clinicalClue:
          'Distractor de historia clínica ambulatoria: desvíos nutricionales no tienen lugar en estabilización aguda.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u08_doc_m_d2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u08_doc_f_d2.mp3',
      },
      {
        id: 'u8-q4',
        label: 'Evaluar progresión respiratoria, dificultad para tragar y estridor',
        doctorSpeech:
          'Escuche bien, Jorge: ¿nota que le cuesta más respirar, tragar saliva o siente un silbido en la garganta?',
        keywords: ['respirar', 'garganta', 'estridor', 'tragar', 'aire', 'silbido', 'cerrando'],
        patientReply:
          'Cada minuto siento la garganta más áspera y apretada doctor, me cuesta tragar y me falta el aire.',
        clinicalClue:
          'Edema supraglótico en evolución: O₂ alto flujo 15 L/min y traslado urgente para protección temprana de vía aérea.',
        cameraPreset: 'face',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u08_doc_m_q4.mp3',
        doctorAudioUrlFemale: '/assets/audio/u08_doc_f_q4.mp3',
      },
      {
        id: 'u8-q5',
        label: 'Verificar anillos, relojes o ropa adherida en zonas quemadas',
        doctorSpeech:
          'Revisemos sus manos y muñecas: ¿tiene puestos anillos, reloj o ropa pegada sobre la quemadura?',
        keywords: ['anillo', 'reloj', 'ropa', 'adherida', 'metal', 'muneca', 'edema'],
        patientReply:
          'Tengo puesto el anillo y el reloj en la mano izquierda doctor, y ya siento que me empiezan a apretar.',
        clinicalClue:
          'Retirar joyas y relojes de inmediato antes de que el edema comprometa la perfusión distal; nunca arrancar ropa adherida.',
        cameraPreset: 'focal',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u08_doc_m_q5.mp3',
        doctorAudioUrlFemale: '/assets/audio/u08_doc_f_q5.mp3',
      },
      {
        id: 'u8-s2',
        label: '¿Tiene asma o EPOC previo y cuándo recibió su última vacuna antitetánica?',
        doctorSpeech:
          'Para el centro de quemados: ¿padece asma o EPOC y recuerda su última vacuna antitetánica?',
        keywords: ['asma', 'epoc', 'tetano', 'antitetanica', 'vacuna', 'respiratorio'],
        patientReply:
          'No tengo asma ni problemas de pulmón doctor, y la antitetánica hace más de diez años que no me pongo.',
        clinicalClue:
          'Dato complementario de quemados: sin broncopatía de base y requerirá refuerzo antitetánico en etapa hospitalaria.',
        cameraPreset: 'overview',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u08_doc_m_s2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u08_doc_f_s2.mp3',
      },
      {
        id: 'u8-d3',
        label: '¿Cuándo realizó su último control odontológico y chequeo oftalmológico anual?',
        doctorSpeech:
          'Para completar controles preventivos: ¿cuándo fue su último control odontológico y oftalmológico?',
        keywords: ['odontologico', 'dentista', 'oftalmologico', 'preventivo', 'control anual'],
        patientReply:
          'Hace mucho que no voy al dentista doctor, pero ahora necesito oxígeno porque me ahogo.',
        clinicalClue:
          'Distractor fuera de prioridad: controles de salud preventiva no corresponden ante sospecha de lesión por inhalación.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u08_doc_m_d3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u08_doc_f_d3.mp3',
      },
    ],
  },
  9: {
    unitNumber: 9,
    unitTitle: 'Intoxicaciones y Envenenamientos',
    patientName: 'Gabriel Acosta',
    age: 21,
    sex: 'M',
    settingLabel: 'Sala Roja · Anafilaxia Severa Aguda',
    chiefComplaint: 'Estridor laríngeo, urticaria generalizada e hipotensión tras fármaco',
    initialSpeech:
      'Doctor... me pusieron un antibiótico hace ocho minutos y me picó todo el cuerpo... se me está cerrando la garganta y me cuesta mucho respirar...',
    posture: 'anaphylaxis_airway',
    focalZone: 'neck_airway',
    focalLabel: 'Edema Laríngeo y Shock Distributivo · Adrenalina IM Inmediata',
    respiratoryRate: 32,
    heartRate: 138,
    spo2: 86,
    bpText: '76/44 mmHg',
    perfusionState: 'cyanotic',
    posterUrl: '/assets/images/u09_paciente_gabriel_frame.jpg',
    scenarioMode: 'sala-roja',
    scenarioId: 'sr-anafilaxia',
    diagnosticStudies: [
      {
        id: 'u9-st-via-aerea',
        label: 'Auscultación Laríngea y Pulmonar',
        tag: 'VÍA AÉREA',
        result:
          'Estridor inspiratorio audible en cuello y sibilancias espiratorias difusas bilaterales → compromiso simultáneo de vía aérea superior e inferior.',
      },
      {
        id: 'u9-st-piel',
        label: 'Inspección Cutánea y de Mucosas',
        tag: 'PIEL',
        result:
          'Habones urticariformes generalizados en cuello, tórax y antebrazos con angioedema labial y sensación de lengua edematizada.',
      },
      {
        id: 'u9-st-monitor',
        label: 'Monitoreo Hemodinámico (Shock Distributivo)',
        tag: 'MONITOR',
        result:
          'PA 76/44 mmHg, FC 138 lpm (Índice de Shock 1.82), FR 32 rpm, SpO₂ 86 % → shock anafiláctico descompensado tiempo-dependiente.',
      },
      {
        id: 'u9-st-desencadenante',
        label: 'Verificación de Exposición y Tiempo de Inicio',
        tag: 'TÓXICO',
        result:
          'Exposición a amoxicilina inyectable hace 8 minutos con progresión multisistémica fulminante (piel + respiratorio + cardiovascular).',
      },
    ],
    differentialOptions: [
      {
        id: 'u9-dx-anafilaxia',
        label: 'Shock anafiláctico severo con edema laríngeo (adrenalina IM primera línea + O₂ alto flujo + decúbito supino)',
        correct: true,
        feedback:
          'Correcto: inicio agudo post-antibiótico con urticaria, estridor, sibilancias e hipotensión (76/44) exige adrenalina IM inmediata en muslo anterolateral.',
      },
      {
        id: 'u9-dx-urticaria',
        label: 'Reacción alérgica cutánea leve tratable solo con antihistamínico oral y observación',
        correct: false,
        feedback:
          'Error crítico: el compromiso respiratorio (estridor + SpO₂ 86 %) y la hipotensión (76/44) definen anafilaxia grave potencialmente mortal.',
      },
      {
        id: 'u9-dx-vasovagal',
        label: 'Síncope vasovagal por miedo a la inyección sin riesgo vital',
        correct: false,
        feedback:
          'Incorrecto: un cuadro vasovagal cursa con bradicardia y nunca produce urticaria generalizada, angioedema labial ni estridor laríngeo.',
      },
    ],
    findings: [
      {
        id: 'u9-fc-amoxicilina',
        label: 'Inicio agudo a los 5–8 min tras amoxicilina inyectable con ronchas y edema labial',
        triggerQuestionIds: ['u9-q1'],
        isKey: true,
        clue: 'Relación temporal directa con betalactámico más compromiso mucocutáneo confirma desencadenante.',
      },
      {
        id: 'u9-fc-via-aerea',
        label: 'Estridor laríngeo, sibilancias en pecho y sensación de lengua hinchada',
        triggerQuestionIds: ['u9-q2'],
        isKey: true,
        clue: 'Compromiso de vía aérea superior e inferior: amenaza vital inmediata.',
      },
      {
        id: 'u9-fc-shock',
        label: 'Hipotensión severa (76/44) con presíncope al intentar incorporarse',
        triggerQuestionIds: ['u9-q3'],
        isKey: true,
        clue: 'Shock distributivo: mantener en decúbito supino con elevación de miembros inferiores (nunca sentar o parar).',
      },
      {
        id: 'u9-fc-sin-adrenalina',
        label: 'Sin dosis previa de adrenalina y antecedente de sensibilización a penicilina',
        triggerQuestionIds: ['u9-q4'],
        isKey: true,
        clue: 'Confirma anafilaxia sensibilizada sin tratamiento previo: adrenalina IM 0.5 mg inmediata.',
      },
      {
        id: 'u9-fc-digestivo',
        label: 'Cólicos abdominales y náuseas asociadas (compromiso multisistémico)',
        triggerQuestionIds: ['u9-q5'],
        isKey: true,
        clue: 'Afectación de 4 sistemas (piel, vía aérea, hemodinámico y digestivo) y contraindicación de vía oral.',
      },
      {
        id: 'u9-fc-betabloq',
        label: 'No toma betabloqueantes ni IECA (buena respuesta esperable a adrenalina IM)',
        triggerQuestionIds: ['u9-s1'],
        isKey: false,
        clue: 'Perla WAO 2024: los betabloqueantes pueden hacer la anafilaxia parcialmente refractaria a adrenalina.',
      },
      {
        id: 'u9-fc-coexposiciones',
        label: 'Sin co-exposición a picaduras, látex ni alimentos alergénicos hoy',
        triggerQuestionIds: ['u9-s2'],
        isKey: false,
        clue: 'Aísla la amoxicilina inyectable como disparador único para el informe de farmacovigilancia.',
      },
    ],
    conductas: [
      {
        id: 'u9-cond-adrenalina',
        label: 'Activar Código Azul y gestionar adrenalina IM de primera línea (0.5 mg en muslo anterolateral) + O₂ 15 L/min',
        correcta: true,
        feedback:
          'Única intervención de primera línea (WAO 2024 / ERC 2025) que revierte simultáneamente el edema laríngeo, el broncoespasmo y la vasodilatación.',
        citation: 'WAO 2024 · Anafilaxia Severa',
        doctorSpeech:
          'Emergencia activada, oxígeno de alto flujo y adrenalina intramuscular aplicada. Gabriel, ¿nota que afloja la garganta?',
        doctorAudioUrlMale: '/assets/audio/u09_doc_m_accion_ok.mp3',
        doctorAudioUrlFemale: '/assets/audio/u09_doc_f_accion_ok.mp3',
        patientReply: 'Sí doctor... ya entra un poco más de aire y siento menos apretada la garganta...',
        vitalsAfter: {
          heartRate: 118,
          bpText: '96/60 mmHg',
          spo2: 94,
          respiratoryRate: 24,
        },
      },
      {
        id: 'u9-cond-supino',
        label: 'Mantener en decúbito supino con elevación de piernas (sin sentar ni poner de pie) y retirar exposición',
        correcta: true,
        requiresIds: ['u9-cond-adrenalina'],
        feedback:
          'Evita el síndrome de ventrículo vacío y colapso hemodinámico súbito por vasodilatación masiva.',
        citation: 'ERC 2025 · Posición en Anafilaxia',
      },
      {
        id: 'u9-cond-traslado',
        label: 'Trasladar con monitoreo continuo para observación de reacción bifásica y soporte avanzado',
        correcta: true,
        requiresIds: ['u9-cond-adrenalina'],
        feedback:
          'Hasta un 20 % de las anafilaxias presentan recaída bifásica y requieren observación hospitalaria.',
        citation: 'MED303 U9 · Protocolo de Anafilaxia',
      },
      {
        id: 'u9-cond-antihistaminico',
        label: 'Administrar únicamente un antihistamínico vía oral y esperar 30 minutos',
        correcta: false,
        feedback:
          'Error crítico: los antihistamínicos nunca revierten el edema laríngeo ni el shock y la vía oral es riesgosa con disnea severa.',
        patientReply: 'No puedo tragar pastillas doctor... se me cierra la garganta del todo y me desmayo...',
        vitalsAfter: {
          heartRate: 154,
          bpText: '64/38 mmHg',
          spo2: 79,
          respiratoryRate: 38,
        },
      },
      {
        id: 'u9-cond-sentar',
        label: 'Ponerlo de pie o caminar hacia el baño para mojarse la cara',
        correcta: false,
        feedback:
          'Error letal: incorporar bruscamente a un paciente en shock anafiláctico puede precipitar paro cardíaco inmediato.',
        patientReply: '¡No puedo pararme doctor, se me fue todo a negro la vista!',
        vitalsAfter: {
          heartRate: 154,
          bpText: '64/38 mmHg',
          spo2: 79,
          respiratoryRate: 38,
        },
      },
      {
        id: 'u9-cond-vomito',
        label: 'Inducir el vómito para eliminar el medicamento del organismo',
        correcta: false,
        feedback:
          'Contraindicado y absurdo clínicamente: el antibiótico fue inyectable y además inducir el vómito agrava la broncoaspiración.',
        patientReply: 'Me pusieron una inyección doctor, no tomé nada... por favor ayúdeme a respirar...',
        vitalsAfter: {
          heartRate: 154,
          bpText: '64/38 mmHg',
          spo2: 79,
          respiratoryRate: 38,
        },
      },
    ],
    questions: [
      {
        id: 'u9-q1',
        label: '¿Qué medicamento recibió exactamente y hace cuántos minutos empezaron los síntomas?',
        doctorSpeech:
          'Gabriel, dígame rápido: ¿qué medicamento le aplicaron y a los cuántos minutos empezaron las ronchas?',
        keywords: ['medicamento', 'antibiotico', 'amoxicilina', 'cuando', 'minutos', 'ronchas'],
        patientReply:
          'Era amoxicilina inyectable doctor... a los cinco minutos me salieron ronchas rojas por todo el cuerpo y se me hinchó el labio.',
        clinicalClue:
          'Anafilaxia confirmada (piel + vía aérea + hipotensión): prioridad absoluta adrenalina IM 0.5 mg en muslo.',
        cameraPreset: 'face',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u09_doc_m_q1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u09_doc_f_q1.mp3',
      },
      {
        id: 'u9-d1',
        label: '¿Alguien en su familia padece hipertensión arterial o diabetes tipo 2?',
        doctorSpeech:
          'Para antecedentes familiares: ¿sus padres o abuelos tienen hipertensión arterial o diabetes?',
        keywords: ['familia', 'padres', 'hipertension', 'diabetes', 'abuelos', 'hereditario'],
        patientReply:
          'Mi papá tiene presión alta doctor... pero por favor se me cierra la garganta ahora mismo.',
        clinicalClue:
          'Distractor de historia clínica tradicional: antecedentes crónicos familiares jamás preceden al manejo de anafilaxia.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u09_doc_m_d1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u09_doc_f_d1.mp3',
      },
      {
        id: 'u9-q2',
        label: 'Evaluar estridor, sibilancias, lengua hinchada y dificultad respiratoria',
        doctorSpeech:
          'Escucho su respiración forzada: ¿siente un silbido en el pecho o que se le hincha la lengua y la garganta?',
        keywords: ['garganta', 'estridor', 'respir', 'aire', 'silbido', 'lengua', 'sibilancia'],
        patientReply:
          'Siento un silbido fuerte en el pecho y la lengua muy pesada e hinchada doctor... por favor ayúdeme ya.',
        clinicalClue:
          'Compromiso combinado de vía aérea superior (estridor/angioedema) e inferior (broncoespasmo).',
        cameraPreset: 'focal',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u09_doc_m_q2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u09_doc_f_q2.mp3',
      },
      {
        id: 'u9-s1',
        label: '¿Toma betabloqueantes o medicamentos para la presión (IECA) de uso diario?',
        doctorSpeech:
          'Un dato farmacológico importante: ¿toma betabloqueantes o pastillas diarias para la presión?',
        keywords: ['betabloqueante', 'ieca', 'presion', 'corazon', 'propranolol', 'diario'],
        patientReply:
          'No tomo ningún remedio para la presión ni para el corazón doctor, soy joven y sano.',
        clinicalClue:
          'Perla WAO 2024: los betabloqueantes pueden atenuar la respuesta a adrenalina IM y requerir dosis repetidas.',
        cameraPreset: 'face',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u09_doc_m_s1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u09_doc_f_s1.mp3',
      },
      {
        id: 'u9-q3',
        label: '¿Siente mareo intenso o sensación de desmayo al incorporarse?',
        doctorSpeech:
          'No intente sentarse, Gabriel: ¿siente mareo fuerte o que se le nubla la vista?',
        keywords: ['mareo', 'presion', 'shock', 'acostar', 'desmayo', 'sentarse'],
        patientReply:
          'Sí doctor, no puedo sentarme porque siento que me desmayo y veo todo borroso.',
        clinicalClue:
          'Hipotensión severa (76/44): mantener en decúbito supino con piernas elevadas para proteger perfusión cerebral.',
        cameraPreset: 'overview',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u09_doc_m_q3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u09_doc_f_q3.mp3',
      },
      {
        id: 'u9-d2',
        label: '¿Ha tenido episodios de migraña o dolor lumbar en el último año?',
        doctorSpeech:
          'Revisando otros sistemas: ¿tuvo migrañas frecuentes o dolor de cintura este último año?',
        keywords: ['migrana', 'lumbar', 'cintura', 'ultimo ano', 'dolor de cabeza'],
        patientReply:
          'No doctor, no tengo migraña ni dolor de cintura... me falta el aire, ayúdeme por favor.',
        clinicalClue:
          'Distractor de revisión por sistemas no relacionada: demora la identificación y respuesta frente al shock anafiláctico.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u09_doc_m_d2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u09_doc_f_d2.mp3',
      },
      {
        id: 'u9-q4',
        label: '¿Ya recibió adrenalina o tuvo alergia previa a penicilina/antibióticos?',
        doctorSpeech:
          'Dato urgente: ¿alguien ya le aplicó adrenalina y tuvo antes alergia con penicilina o antibióticos?',
        keywords: ['adrenalina', 'epinefrina', 'alergia', 'penicilina', 'autoinyector', 'previa'],
        patientReply:
          'Nadie me puso adrenalina todavía doctor; de chico una vez me dio sarpullido con penicilina pero nunca así.',
        clinicalClue:
          'Sensibilización previa a betalactámicos sin dosis de adrenalina aplicada: prioridad absoluta adrenalina IM 0.5 mg.',
        cameraPreset: 'face',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u09_doc_m_q4.mp3',
        doctorAudioUrlFemale: '/assets/audio/u09_doc_f_q4.mp3',
      },
      {
        id: 'u9-q5',
        label: '¿Presenta dolor abdominal, náuseas o vómitos acompañantes?',
        doctorSpeech:
          '¿Siente además retortijones en la panza, náuseas o ganas de vomitar?',
        keywords: ['abdomen', 'panza', 'nauseas', 'vomito', 'colico', 'estomago'],
        patientReply:
          'Sí doctor, me agarraron retortijones fuertes en la panza y ganas de vomitar junto con la picazón.',
        clinicalClue:
          'Compromiso gastrointestinal confirma anafilaxia sistémica severa y refuerza ayuno absoluto.',
        cameraPreset: 'chest',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u09_doc_m_q5.mp3',
        doctorAudioUrlFemale: '/assets/audio/u09_doc_f_q5.mp3',
      },
      {
        id: 'u9-s2',
        label: '¿Hubo exposición hoy a picaduras, látex o alimentos alergénicos además de la inyección?',
        doctorSpeech:
          'Para descartar otros disparadores hoy: ¿le picó algún insecto o probó algún alimento nuevo?',
        keywords: ['picadura', 'insecto', 'latex', 'alimento', 'disparador', 'toxico'],
        patientReply:
          'No me picó ningún insecto ni probé nada raro hoy doctor, fue apenas me aplicaron la amoxicilina.',
        clinicalClue:
          'Aísla la amoxicilina como agente causal único para registro de alergia grave.',
        cameraPreset: 'face',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u09_doc_m_s2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u09_doc_f_s2.mp3',
      },
      {
        id: 'u9-d3',
        label: '¿Con qué frecuencia realiza ejercicio físico y cuántas horas duerme al día?',
        doctorSpeech:
          'Sobre estilo de vida: ¿hace ejercicio físico regular y duerme bien por las noches?',
        keywords: ['ejercicio', 'gimnasio', 'duerme', 'sueno', 'estilo de vida'],
        patientReply:
          'No puedo hablar de eso ahora doctor... por favor póngame el remedio ya que me ahogo.',
        clinicalClue:
          'Distractor de historia clínica ambulatoria: preguntas de rutina retrasan la adrenalina IM en código rojo.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u09_doc_m_d3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u09_doc_f_d3.mp3',
      },
    ],
  },
  10: {
    unitNumber: 10,
    unitTitle: 'Parto, Recién Nacido y Traumatismo en el Embarazo',
    patientName: 'Camila Rojas',
    age: 27,
    sex: 'F',
    settingLabel: 'Urgencia Obstétrica · Embarazo de 38 Semanas',
    chiefComplaint: 'Contracciones frecuentes cada 2 minutos y ruptura de bolsa',
    initialSpeech:
      'Doctor, estoy de treinta y ocho semanas, rompí bolsa hace veinte minutos y tengo contracciones muy seguidas con ganas intensas de pujar. ¿Ya va a nacer el bebé?',
    posture: 'trauma_supine',
    focalZone: 'chest',
    focalLabel: 'Período Expulsivo · Preparación para Recepción y APGAR',
    respiratoryRate: 26,
    heartRate: 110,
    spo2: 98,
    bpText: '118/76 mmHg',
    perfusionState: 'normal',
    posterUrl: '/assets/images/u10_paciente_camila_frame.jpg',
    scenarioMode: 'sala-roja',
    scenarioId: 'sr-shock-hemorragico',
    diagnosticStudies: [
      {
        id: 'u10-st-dinamica',
        label: 'Evaluación de Dinámica Uterina y Bolsa Rota',
        tag: 'OBSTETRICIA',
        result:
          'Multípara de 38 semanas con contracciones intensas cada 2 minutos, deseo franco de pujo y líquido amniótico claro (sin meconio) → período expulsivo inminente.',
      },
      {
        id: 'u10-st-monitor',
        label: 'Signos Vitales Maternos y Prevención Aortocava',
        tag: 'MONITOR',
        result:
          'PA 118/76 mmHg, FC 110 lpm, FR 26 rpm, SpO₂ 98 %; en embarazo > 20 semanas mantener inclinación lateral izquierda o desplazamiento uterino si hay hipotensión.',
      },
      {
        id: 'u10-st-apgar',
        label: 'Preparación de Recepción Térmica y Escala APGAR',
        tag: 'NEONATO',
        result:
          'Campos limpios y secos listos para secado/estimulación inmediata, normotermia piel con piel y evaluación APGAR al minuto 1 y minuto 5.',
      },
      {
        id: 'u10-st-sangrado',
        label: 'Descarte de Hemorragia Obstétrica y Trauma',
        tag: 'CONTROL',
        result:
          'Sin metrorragia abundante, sin dolor abdominal traumático y controles prenatales completos sin hipertensión gestacional.',
      },
    ],
    differentialOptions: [
      {
        id: 'u10-dx-expulsivo',
        label: 'Trabajo de parto de término en período expulsivo inminente (preparar recepción limpia/térmica + APGAR 1 y 5 min)',
        correct: true,
        feedback:
          'Correcto: multípara de 38 semanas con bolsa rota clara, contracciones cada 2 min y pujo involuntario indica parto inminente; asistir en ambiente limpio y activar apoyo obstétrico.',
      },
      {
        id: 'u10-dx-frenar',
        label: 'Frenar el nacimiento pidiéndole que cruce las piernas hasta llegar a otro hospital',
        correct: false,
        feedback:
          'Error grave: nunca se debe intentar detener físicamente un parto en período expulsivo porque provoca sufrimiento fetal y traumatismo.',
      },
      {
        id: 'u10-dx-colico',
        label: 'Falso trabajo de parto manejable con caminata y alta domiciliaria',
        correct: false,
        feedback:
          'Incorrecto: la ruptura de bolsa con contracciones cada 2 minutos y deseo de pujo confirman período expulsivo activo.',
      },
    ],
    findings: [
      {
        id: 'u10-fc-multipara',
        label: 'Segundo embarazo de 38 semanas con controles normales y líquido amniótico claro',
        triggerQuestionIds: ['u10-q1'],
        isKey: true,
        clue: 'Multípara en expulsivo progresa muy rápido; el líquido claro orienta a bajo riesgo de aspiración meconial.',
      },
      {
        id: 'u10-fc-sin-hemorragia',
        label: 'Sin sangrado vaginal abundante ni trauma abdominal',
        triggerQuestionIds: ['u10-q2'],
        isKey: true,
        clue: 'Descarta placenta previa sangrante o desprendimiento traumático agudo.',
      },
      {
        id: 'u10-fc-apgar',
        label: 'Plan de recepción neonatal inmediata: secar, estimular, abrigar y APGAR 1 y 5 min',
        triggerQuestionIds: ['u10-q3'],
        isKey: true,
        clue: 'Prevenir hipotermia neonatal y valorar Apariencia, Pulso, Gesto, Actividad y Respiración.',
      },
      {
        id: 'u10-fc-frecuencia',
        label: 'Contracciones cada 2 minutos con sensación de presión perineal y pujo inminente',
        triggerQuestionIds: ['u10-q4'],
        isKey: true,
        clue: 'Indica coronamiento/expulsivo próximo: no trasladar corriendo ni hacer caminar a la paciente.',
      },
      {
        id: 'u10-fc-aortocava',
        label: 'Sin mareos en decúbito lateral izquierdo; alerta de prevención de compresión aortocava',
        triggerQuestionIds: ['u10-q5'],
        isKey: true,
        clue: 'En embarazo > 20 semanas, desplazar el útero a la izquierda evita hipotensión supina.',
      },
      {
        id: 'u10-fc-rh-carnet',
        label: 'Grupo O Rh positivo y carnet perinatal con controles completos',
        triggerQuestionIds: ['u10-s1'],
        isKey: false,
        clue: 'Dato obstétrico útil para la recepción en sala de partos y control neonatal.',
      },
      {
        id: 'u10-fc-movimientos',
        label: 'Movimientos fetales activos hoy y acompañante familiar en la puerta',
        triggerQuestionIds: ['u10-s2'],
        isKey: false,
        clue: 'Bienestar fetal referido y red de apoyo para el parto humanizado.',
      },
    ],
    conductas: [
      {
        id: 'u10-cond-recepcion',
        label: 'Activar apoyo obstétrico/SEME, preparar ambiente limpio con paños secos y acompañar el parto sin tirar del bebé',
        correcta: true,
        feedback:
          'Prioridad en período expulsivo inminente: privacidad, higiene, protección perineal suave y equipo listo para recibir al recién nacido.',
        citation: 'MED303 U10 · Atención Inicial del Parto',
        doctorSpeech:
          'Equipo obstétrico en camino y campos limpios preparados. Camila, respire profundo entre contracciones, estamos con usted.',
        doctorAudioUrlMale: '/assets/audio/u10_doc_m_accion_ok.mp3',
        doctorAudioUrlFemale: '/assets/audio/u10_doc_f_accion_ok.mp3',
        patientReply: 'Gracias doctor, me quedo más tranquila sabiendo que está todo listo para recibir a mi bebé.',
        vitalsAfter: {
          heartRate: 98,
          bpText: '116/74 mmHg',
          spo2: 99,
          respiratoryRate: 22,
        },
      },
      {
        id: 'u10-cond-apgar',
        label: 'Al nacer: secar, estimular suavemente, mantener normotermia y registrar puntaje APGAR al 1º y 5º minuto',
        correcta: true,
        requiresIds: ['u10-cond-recepcion'],
        feedback:
          'El secado y abrigo inmediatos previenen la hipotermia neonatal; APGAR guía rápidamente si requiere reanimación.',
        citation: 'NRP / MED303 U10 · Recién Nacido y APGAR',
      },
      {
        id: 'u10-cond-aortocava',
        label: 'Evitar decúbito supino plano prolongado desplazando el útero a la izquierda si aparece hipotensión o mareo',
        correcta: true,
        requiresIds: ['u10-cond-recepcion'],
        feedback:
          'En embarazo mayor de 20 semanas previene el síndrome de compresión de la vena cava inferior.',
        citation: 'ATLS 10ª ed. · Embarazo y Trauma',
      },
      {
        id: 'u10-cond-cruzar-piernas',
        label: 'Indicarle que cruce las piernas y aguante el pujo para frenar el parto',
        correcta: false,
        feedback:
          'Error crítico: intentar detener un período expulsivo en curso provoca hipoxia fetal y desgarros graves.',
        patientReply: '¡No puedo aguantar doctor, el bebé ya está bajando y me duele muchísimo!',
        vitalsAfter: {
          heartRate: 132,
          bpText: '134/88 mmHg',
          spo2: 94,
          respiratoryRate: 34,
        },
      },
      {
        id: 'u10-cond-caminar',
        label: 'Hacerla caminar hasta la recepción para completar el ingreso administrativo',
        correcta: false,
        feedback:
          'Contraindicado: con bolsa rota y contracciones cada 2 minutos existe riesgo inminente de nacimiento en tránsito y caída.',
        patientReply: '¡No puedo caminar doctor, siento la cabeza del bebé presionando ahora!',
        vitalsAfter: {
          heartRate: 132,
          bpText: '134/88 mmHg',
          spo2: 94,
          respiratoryRate: 34,
        },
      },
      {
        id: 'u10-cond-tirar-cordon',
        label: 'Traccionar fuerte del cordón umbilical apenas nazca el bebé para apurar la placenta',
        correcta: false,
        feedback:
          'Error grave: traccionar bruscamente el cordón puede provocar inversión uterina y hemorragia posparto masiva.',
        patientReply: 'Por favor doctor, sigamos los pasos con cuidado para que no haya hemorragia.',
        vitalsAfter: {
          heartRate: 132,
          bpText: '134/88 mmHg',
          spo2: 94,
          respiratoryRate: 34,
        },
      },
    ],
    questions: [
      {
        id: 'u10-q1',
        label: '¿Es su primer parto, realizó controles prenatales y de qué color salió el líquido?',
        doctorSpeech:
          'Camila, respire tranquila y dígame: ¿es su primer bebé, tuvo controles normales y de qué color salió el líquido?',
        keywords: ['primer', 'parto', 'control', 'embarazo', 'liquido', 'claro', 'semanas'],
        patientReply:
          'Es mi segundo bebé doctor, todos mis controles fueron normales y el líquido salió clarito, sin color verde.',
        clinicalClue:
          'Multípara de término con líquido claro y deseo de pujo: parto inminente con bajo riesgo de meconio.',
        cameraPreset: 'face',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u10_doc_m_q1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u10_doc_f_q1.mp3',
      },
      {
        id: 'u10-d1',
        label: '¿A qué edad tuvo su primera menstruación y cómo eran sus ciclos en la adolescencia?',
        doctorSpeech:
          'Para antecedentes ginecológicos: ¿a qué edad tuvo su primera menstruación y cómo eran sus ciclos?',
        keywords: ['menarca', 'menstruacion', 'ciclos', 'adolescencia', 'ginecologico'],
        patientReply:
          'A los trece años doctor, pero ahora vienen las contracciones muy seguidas, por favor ayúdeme.',
        clinicalClue:
          'Distractor de historia ginecológica remota: irrelevante durante un período expulsivo inminente.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u10_doc_m_d1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u10_doc_f_d1.mp3',
      },
      {
        id: 'u10-q2',
        label: '¿Presenta sangrado vaginal abundante, dolor continuo o algún golpe abdominal?',
        doctorSpeech:
          'Muy importante descartar complicaciones: ¿tuvo sangrado vaginal abundante o algún golpe en el abdomen?',
        keywords: ['sangrado', 'hemorragia', 'golpe', 'trauma', 'vaginal', 'abdomen'],
        patientReply:
          'No tengo sangrado abundante ni me golpeé la panza doctor, solo el dolor fuerte de las contracciones.',
        clinicalClue:
          'Descarta metrorragia grave y trauma obstétrico agudo; permite conducir la recepción segura.',
        cameraPreset: 'overview',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u10_doc_m_q2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u10_doc_f_q2.mp3',
      },
      {
        id: 'u10-s1',
        label: '¿Cuál es su grupo sanguíneo y factor Rh, y tiene a mano su carnet perinatal?',
        doctorSpeech:
          'Para el equipo de sala de partos: ¿conoce su grupo sanguíneo y factor Rh, y trajo el carnet perinatal?',
        keywords: ['grupo', 'sanguineo', 'factor', 'rh', 'carnet', 'perinatal'],
        patientReply:
          'Soy grupo O positivo doctor, y mi esposo tiene mi carnet perinatal completo con los estudios.',
        clinicalClue:
          'Dato obstétrico clave para la ficha de parto y manejo inmediato en caso de hemorragia posparto.',
        cameraPreset: 'face',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u10_doc_m_s1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u10_doc_f_s1.mp3',
      },
      {
        id: 'u10-q3',
        label: 'Explicar preparación de recepción térmica y valoración APGAR del recién nacido',
        doctorSpeech:
          'Ya preparamos paños limpios y tibios: apenas nazca vamos a secarlo, estimularlo y medir su APGAR al minuto uno y cinco.',
        keywords: ['apgar', 'bebe', 'recien nacido', 'respir', 'secar', 'abrigar', 'termica'],
        patientReply:
          'Qué alivio doctor, ¿entonces enseguida revisan si llora, respira bien y me lo acercan abrigado?',
        clinicalClue:
          'Cuidados iniciales del RN: secado inmediato, normotermia y puntaje APGAR (Apariencia, Pulso, Gesto, Actividad, Respiración) a 1 y 5 min.',
        cameraPreset: 'focal',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u10_doc_m_q3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u10_doc_f_q3.mp3',
      },
      {
        id: 'u10-d2',
        label: '¿Tiene antecedentes familiares de enfermedad tiroidea o varices en sus abuelas?',
        doctorSpeech:
          'Para historia familiar: ¿sus abuelas o tías tuvieron problemas de tiroides o varices?',
        keywords: ['tiroides', 'varices', 'abuelas', 'familiares', 'hereditario'],
        patientReply:
          'No sé bien eso ahora doctor, ya siento muchísima presión abajo y necesito pujar.',
        clinicalClue:
          'Distractor de antecedentes familiares remotos: sin impacto alguno en la atención inmediata del expulsivo.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u10_doc_m_d2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u10_doc_f_d2.mp3',
      },
      {
        id: 'u10-q4',
        label: '¿Cada cuántos minutos son las contracciones y siente presión de coronamiento?',
        doctorSpeech:
          'Dígame exactamente: ¿cada cuánto vienen las contracciones y siente presión fuerte abajo como para pujar?',
        keywords: ['contracciones', 'minutos', 'pujar', 'pujo', 'presion', 'coronamiento', 'frecuencia'],
        patientReply:
          'Vienen cada dos minutos muy fuertes doctor, y siento una presión intensa abajo con ganas de pujar.',
        clinicalClue:
          'Período expulsivo confirmado: mantener en posición cómoda preparada y no intentar traslados precipitados.',
        cameraPreset: 'chest',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u10_doc_m_q4.mp3',
        doctorAudioUrlFemale: '/assets/audio/u10_doc_f_q4.mp3',
      },
      {
        id: 'u10-q5',
        label: '¿Siente mareo al acostarse boca arriba (control de compresión aortocava)?',
        doctorSpeech:
          'Dígame si siente mareo o falta de aire al quedar boca arriba para inclinarla suavemente hacia la izquierda.',
        keywords: ['mareo', 'boca arriba', 'izquierda', 'aortocava', 'posicion', 'cava'],
        patientReply:
          'Cuando quedo totalmente plana boca arriba me mareo un poco doctor, semi-sentada o hacia la izquierda respiro mucho mejor.',
        clinicalClue:
          'En embarazo > 20 semanas, evitar decúbito supino estricto desplazando el útero hacia la izquierda.',
        cameraPreset: 'overview',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u10_doc_m_q5.mp3',
        doctorAudioUrlFemale: '/assets/audio/u10_doc_f_q5.mp3',
      },
      {
        id: 'u10-s2',
        label: '¿Sintió movimientos fetales activos hoy y cuenta con un acompañante presente?',
        doctorSpeech:
          'Dos datos importantes: ¿sintió moverse bien al bebé hoy y tiene un acompañante cerca?',
        keywords: ['moverse', 'movimientos', 'fetales', 'acompanante', 'esposo', 'familiar'],
        patientReply:
          'Sí doctor, el bebé se movió fuerte toda la mañana y mi esposo está esperando justo afuera.',
        clinicalClue:
          'Movimientos fetales presentes orientan a bienestar fetal y el acompañante suma contención en parto humanizado.',
        cameraPreset: 'face',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u10_doc_m_s2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u10_doc_f_s2.mp3',
      },
      {
        id: 'u10-d3',
        label: '¿Cuál era su peso habitual antes de quedar embarazada hace un año?',
        doctorSpeech:
          'Un dato nutricional de consulta: ¿cuántos kilos pesaba usted antes de quedar embarazada?',
        keywords: ['peso', 'kilos', 'antes', 'nutricional', 'balanza'],
        patientReply:
          'Pesaba sesenta kilos doctor, pero por favor concéntrese en esta contracción que el bebé ya nace.',
        clinicalClue:
          'Distractor de control prenatal de primer trimestre: fuera de prioridad durante el período expulsivo.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u10_doc_m_d3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u10_doc_f_d3.mp3',
      },
    ],
  },
  11: {
    unitNumber: 11,
    unitTitle: 'Transporte e Inmovilización',
    patientName: 'Ramón Paredes',
    age: 45,
    sex: 'M',
    settingLabel: 'Escena de Traslado · Sospecha de Lesión Cervical',
    chiefComplaint: 'Dolor en nuca y parestesias tras caída de altura',
    initialSpeech:
      'Doctor, me caí del techo de la casa hace quince minutos. Me duele mucho la parte de atrás del cuello y siento un hormigueo en los dedos... ¿puedo mover la cabeza?',
    posture: 'trauma_supine',
    focalZone: 'neck_airway',
    focalLabel: 'Columna Cervical · Restricción de Movimiento en Bloque',
    respiratoryRate: 20,
    heartRate: 92,
    spo2: 96,
    bpText: '112/70 mmHg',
    perfusionState: 'normal',
    posterUrl: '/assets/images/u11_paciente_ramon_frame.jpg',
    scenarioMode: 'march',
    scenarioId: 'march-moto-trauma',
    diagnosticStudies: [
      {
        id: 'u11-st-cervical',
        label: 'Evaluación de Línea Media Cervical y Mecanismo',
        tag: 'COLUMNA',
        result:
          'Caída de altura (> 3 m) con dolor focalizado en línea media cervical posterior → criterio de alto riesgo para restricción de movimiento espinal completa.',
      },
      {
        id: 'u11-st-neuro',
        label: 'Examen Sensitivo-Motor de las 4 Extremidades',
        tag: 'NEURO',
        result:
          'Parestesias ("corriente eléctrica") en dedos de ambas manos con movilidad conservada en pies → signo de alarma medular cervical que impide cualquier flexión o rotación.',
      },
      {
        id: 'u11-st-monitor',
        label: 'Monitoreo Hemodinámico (Vigilancia de Shock Neurogénico)',
        tag: 'MONITOR',
        result:
          'FC 92 lpm, PA 112/70 mmHg, FR 20 rpm, SpO₂ 96 %; vigilar aparición de hipotensión con bradicardia (shock neurogénico) o deterioro respiratorio.',
      },
      {
        id: 'u11-st-via-aerea',
        label: 'Plan de Vía Aérea con Control Cervical',
        tag: 'VÍA AÉREA',
        result:
          'Vía aérea actualmente permeable; si se deteriora la conciencia, emplear únicamente tracción mandibular (jaw-thrust) sin hiperextensión cervical.',
      },
    ],
    differentialOptions: [
      {
        id: 'u11-dx-cervical',
        label: 'Sospecha de lesión raquimedular cervical inestable (restricción manual + collarín + rotación en bloque y traslado especializado)',
        correct: true,
        feedback:
          'Correcto: caída de altura + dolor cervical en línea media + parestesias bilaterales en manos exigen inmovilización espinal completa y traslado en ambulancia a centro con TAC/neurocirugía.',
      },
      {
        id: 'u11-dx-contractura',
        label: 'Contractura muscular leve del cuello que permite trasladarlo sentado en vehículo particular',
        correct: false,
        feedback:
          'Error catastrófico: las parestesias bilaterales tras caída de techo son signos de alarma medular; moverlo sentado puede provocar cuadriplejia.',
      },
      {
        id: 'u11-dx-sin-inmovilizar',
        label: 'Trauma sin lesión espinal porque todavía mueve los pies, sin necesidad de tabla ni collarín',
        correct: false,
        feedback:
          'Error grave: mover los pies no descarta una fractura cervical inestable; la manipulación inadecuada puede convertir una lesión incompleta en completa.',
      },
    ],
    findings: [
      {
        id: 'u11-fc-dolor-cervical',
        label: 'Dolor focalizado en línea media de la nuca tras caída desde el techo',
        triggerQuestionIds: ['u11-q1'],
        isKey: true,
        clue: 'Dolor en línea media posterior + mecanismo de caída = indicación formal de restricción cervical.',
      },
      {
        id: 'u11-fc-parestesias',
        label: 'Parestesias ("corriente eléctrica") en dedos de ambas manos con movilidad en pies',
        triggerQuestionIds: ['u11-q2'],
        isKey: true,
        clue: 'Déficit neurológico sensitivo alerta sobre lesión medular cervical inestable.',
      },
      {
        id: 'u11-fc-bloque',
        label: 'Necesidad de rotación y traslado en bloque coordinado hacia centro con TAC/neurocirugía',
        triggerQuestionIds: ['u11-q3'],
        isKey: true,
        clue: 'El líder ubicado en la cabeza coordina la rotación en bloque manteniendo eje cabeza-cuello-tronco.',
      },
      {
        id: 'u11-fc-mecanismo',
        label: 'Caída de 4 metros sobre la espalda y nuca sin pérdida prolongada de conciencia',
        triggerQuestionIds: ['u11-q4'],
        isKey: true,
        clue: 'Alta energía axial y cervical: sospechar lesiones espinales multinivel.',
      },
      {
        id: 'u11-fc-respiracion',
        label: 'Respiración espontánea estable sin dolor torácico ni dificultad para hablar',
        triggerQuestionIds: ['u11-q5'],
        isKey: true,
        clue: 'Vigilar continuamente la mecánica respiratoria por riesgo de compromiso diafragmático (C3–C5).',
      },
      {
        id: 'u11-fc-columna-previa',
        label: 'Sin cirugías previas de columna, hernias discales ni uso de anticoagulantes',
        triggerQuestionIds: ['u11-s1'],
        isKey: false,
        clue: 'Antecedente espinal y de coagulación útil para neurocirugía.',
      },
      {
        id: 'u11-fc-no-movido',
        label: 'Nadie intentó sentarlo ni moverlo antes de llegar el equipo de salud',
        triggerQuestionIds: ['u11-s2'],
        isKey: false,
        clue: 'Confirma ausencia de manipulación secundaria previa en la escena.',
      },
    ],
    conductas: [
      {
        id: 'u11-cond-inmovilizar',
        label: 'Mantener restricción cervical manual neutra, collarín rígido y preparar transferencia en bloque a tabla espinal',
        correcta: true,
        feedback:
          'Prioridad absoluta en sospecha de trauma raquimedular: mantener alineación neutra del eje cabeza-cuello-tronco sin rotaciones.',
        citation: 'PHTLS 10ª ed. · Restricción de Movimiento Espinal',
        doctorSpeech:
          'Cuello alineado e inmovilizado con collarín y equipo listo para rotación en bloque. Ramón, ¿sigue sintiendo los pies y respirando bien?',
        doctorAudioUrlMale: '/assets/audio/u11_doc_m_accion_ok.mp3',
        doctorAudioUrlFemale: '/assets/audio/u11_doc_f_accion_ok.mp3',
        patientReply: 'Sí doctor, respiro bien y muevo los pies despacio; me siento más seguro así sin mover la cabeza.',
        vitalsAfter: {
          heartRate: 84,
          bpText: '114/72 mmHg',
          spo2: 98,
          respiratoryRate: 17,
        },
      },
      {
        id: 'u11-cond-traslado',
        label: 'Activar traslado especializado en ambulancia hacia centro con tomografía y neurocirugía',
        correcta: true,
        requiresIds: ['u11-cond-inmovilizar'],
        feedback:
          'El destino correcto tras inmovilización es un hospital con capacidad diagnóstica (TAC) y neuroquirúrgica.',
        citation: 'MED303 U11 · Principios del Transporte',
      },
      {
        id: 'u11-cond-via-aerea-jaw',
        label: 'Reevaluar sensibilidad/fuerza distal y, si pierde conciencia, abrir vía aérea solo con tracción mandibular',
        correcta: true,
        requiresIds: ['u11-cond-inmovilizar'],
        feedback:
          'La tracción mandibular (jaw-thrust) protege la médula cervical evitando la hiperextensión del cuello.',
        citation: 'ATLS 10ª ed. · Vía Aérea en Trauma Cervical',
      },
      {
        id: 'u11-cond-auto-particular',
        label: 'Sentarlo y llevarlo rápido en un vehículo particular para no esperar la ambulancia',
        correcta: false,
        feedback:
          'Error catastrófico: flexionar el cuello y sentar a un paciente con parestesias cervicales puede causar lesión medular irreversible.',
        patientReply: '¡No me siente doctor, apenas me tocan el cuello me corre una descarga por los brazos!',
        vitalsAfter: {
          heartRate: 62,
          bpText: '82/50 mmHg',
          spo2: 91,
          respiratoryRate: 26,
        },
      },
      {
        id: 'u11-cond-rotar-cabeza',
        label: 'Pedirle que gire la cabeza de lado a lado para probar si hay fractura',
        correcta: false,
        feedback:
          'Contraindicado absolutamente: jamás se prueba la movilidad activa del cuello ante dolor en línea media y parestesias.',
        patientReply: '¡Ay doctor, sentí un pinchazo eléctrico en las manos, no quiero mover la cabeza!',
        vitalsAfter: {
          heartRate: 62,
          bpText: '82/50 mmHg',
          spo2: 91,
          respiratoryRate: 26,
        },
      },
      {
        id: 'u11-cond-hiperextender',
        label: 'Hiperextender el cuello hacia atrás (maniobra frente-mentón) para mejorar la entrada de aire',
        correcta: false,
        feedback:
          'Error grave en trauma cervical: ante sospecha de lesión espinal siempre se usa tracción mandibular, nunca hiperextensión.',
        patientReply: '¡Por favor no me tire la cabeza para atrás doctor, me duele muchísimo la nuca!',
        vitalsAfter: {
          heartRate: 62,
          bpText: '82/50 mmHg',
          spo2: 91,
          respiratoryRate: 26,
        },
      },
    ],
    questions: [
      {
        id: 'u11-q1',
        label: 'Indicar inmovilidad absoluta y localizar exactamente el dolor cervical',
        doctorSpeech:
          'Ramón, no mueva la cabeza para nada, míreme fijo hacia arriba: ¿dónde siente exactamente el dolor en el cuello?',
        keywords: ['cuello', 'nuca', 'mover', 'cervical', 'dolor', 'linea media', 'quieto'],
        patientReply:
          'Entendido doctor, me quedo quieto mirando hacia arriba. El dolor es justo en el medio de la nuca.',
        clinicalClue:
          'Dolor en línea media cervical + caída de altura: restricción cervical manual, collarín rígido y tabla en bloque.',
        cameraPreset: 'focal',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u11_doc_m_q1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u11_doc_f_q1.mp3',
      },
      {
        id: 'u11-d1',
        label: '¿Tiene antecedentes familiares de enfermedad cardíaca o diabetes?',
        doctorSpeech:
          'Para anotar antecedentes familiares: ¿en su familia hay antecedentes de problemas cardíacos o diabetes?',
        keywords: ['familia', 'cardiaca', 'diabetes', 'hereditario', 'corazon'],
        patientReply:
          'Mi tío tiene diabetes doctor, pero por favor aseguremos mi cuello que siento corriente en las manos.',
        clinicalClue:
          'Distractor de historia familiar crónica: sin prioridad durante la estabilización de sospecha cervical.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u11_doc_m_d1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u11_doc_f_d1.mp3',
      },
      {
        id: 'u11-q2',
        label: 'Evaluar sensibilidad, hormigueo y movilidad en manos y pies',
        doctorSpeech:
          'Sin mover el cuello, dígame: ¿siente hormigueo en manos o pies y puede mover los dedos suavemente?',
        keywords: ['hormigueo', 'dedos', 'pies', 'manos', 'fuerza', 'sensibilidad', 'corriente'],
        patientReply:
          'Puedo mover los pies despacio doctor, pero siento corriente eléctrica y hormigueo en los dedos de ambas manos.',
        clinicalClue:
          'Signo de alerta medular cervical: jamás hiperextender el cuello ni trasladar sentado en auto particular.',
        cameraPreset: 'overview',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u11_doc_m_q2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u11_doc_f_q2.mp3',
      },
      {
        id: 'u11-s1',
        label: '¿Tiene cirugías previas de columna, hernias discales o toma anticoagulantes?',
        doctorSpeech:
          'Para neurocirugía: ¿tuvo cirugías de columna, hernias discales previas o toma anticoagulantes?',
        keywords: ['anticoagulante', 'columna', 'cirugia', 'hernia', 'discal', 'antecedente'],
        patientReply:
          'Nunca me operaron la columna ni tengo hernias doctor, y tampoco tomo anticoagulantes.',
        clinicalClue:
          'Antecedente raquídeo y de coagulación clave para el equipo receptor de trauma/neurocirugía.',
        cameraPreset: 'face',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u11_doc_m_s1.mp3',
        doctorAudioUrlFemale: '/assets/audio/u11_doc_f_s1.mp3',
      },
      {
        id: 'u11-q3',
        label: 'Explicar maniobra de rotación en bloque y traslado especializado en ambulancia',
        doctorSpeech:
          'Vamos a coordinar entre varios una rotación en bloque manteniendo su espalda y cuello rectos hasta la ambulancia.',
        keywords: ['traslado', 'transporte', 'ambulancia', 'tabla', 'bloque', 'espalda'],
        patientReply:
          '¿Me van a mover entre varios manteniendo toda la espalda recta sin doblar el cuello, doctor?',
        clinicalClue:
          'Rotación en bloque coordinada desde la cabeza y traslado a centro con tomografía y neurocirugía.',
        cameraPreset: 'face',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u11_doc_m_q3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u11_doc_f_q3.mp3',
      },
      {
        id: 'u11-d2',
        label: '¿Presentó acidez estomacal o reflujo gastroesofágico en los últimos meses?',
        doctorSpeech:
          'Revisando síntomas digestivos: ¿sufrió de acidez o reflujo en los últimos meses?',
        keywords: ['acidez', 'reflujo', 'estomago', 'digestivo', 'gastritis'],
        patientReply:
          'No tengo reflujo doctor, lo que me preocupa es este hormigueo en los dedos después de la caída.',
        clinicalClue:
          'Distractor de revisión por sistemas no urgente: desvía el foco del protocolo de restricción espinal.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u11_doc_m_d2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u11_doc_f_d2.mp3',
      },
      {
        id: 'u11-q4',
        label: '¿Desde qué altura cayó, cómo impactó y perdió el conocimiento?',
        doctorSpeech:
          'Cuénteme el mecanismo exacto: ¿desde qué altura cayó del techo y llegó a perder el conocimiento?',
        keywords: ['altura', 'techo', 'cayo', 'espalda', 'conocimiento', 'mecanismo', 'metros'],
        patientReply:
          'Caí de unos cuatro metros desde el techo directo de espaldas y nuca doctor, me quedé sin aire unos segundos pero no me desmayé.',
        clinicalClue:
          'Caída de 4 metros con impacto axial/cervical: alto riesgo de fractura vertebral inestable.',
        cameraPreset: 'overview',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u11_doc_m_q4.mp3',
        doctorAudioUrlFemale: '/assets/audio/u11_doc_f_q4.mp3',
      },
      {
        id: 'u11-q5',
        label: '¿Siente falta de aire, dolor torácico o debilidad progresiva al respirar?',
        doctorSpeech:
          'Muy importante vigilar su respiración: ¿le cuesta tomar aire o siente dolor en el pecho?',
        keywords: ['aire', 'respirar', 'pecho', 'diafragma', 'torax', 'debilidad'],
        patientReply:
          'Puedo respirar tranquilo y sin dolor en el pecho doctor, solo tengo mucha tensión en la nuca.',
        clinicalClue:
          'Mecánica ventilatoria conservada por ahora; reevaluar de forma continua por riesgo de compromiso frénico (C3–C5).',
        cameraPreset: 'chest',
        category: 'critical',
        doctorAudioUrlMale: '/assets/audio/u11_doc_m_q5.mp3',
        doctorAudioUrlFemale: '/assets/audio/u11_doc_f_q5.mp3',
      },
      {
        id: 'u11-s2',
        label: '¿Algún testigo intentó moverlo o sentarlo antes de nuestra llegada?',
        doctorSpeech:
          'Para conocer si hubo manipulación previa: ¿alguien intentó sentarlo o moverlo antes de que llegáramos?',
        keywords: ['testigo', 'movio', 'sento', 'manipulacion', 'antes', 'escena'],
        patientReply:
          'No doctor, mi vecino me dijo que no me mueva para nada hasta que llegue la ambulancia.',
        clinicalClue:
          'Confirma que no hubo movilización inadecuada previa al arribo del equipo de rescate.',
        cameraPreset: 'face',
        category: 'secondary',
        doctorAudioUrlMale: '/assets/audio/u11_doc_m_s2.mp3',
        doctorAudioUrlFemale: '/assets/audio/u11_doc_f_s2.mp3',
      },
      {
        id: 'u11-d3',
        label: '¿Cuándo fue su último control de agudeza visual y presión ocular?',
        doctorSpeech:
          'Como control complementario: ¿cuándo revisó por última vez su agudeza visual o presión ocular?',
        keywords: ['visual', 'agudeza', 'ocular', 'lentes', 'oftalmologo'],
        patientReply:
          'Veo bien doctor, pero ahora prefiero que coordinemos la tabla y la ambulancia.',
        clinicalClue:
          'Distractor ambulatorio: controles de rutina no corresponden en un rescate con alarma raquimedular.',
        cameraPreset: 'face',
        category: 'distractor',
        doctorAudioUrlMale: '/assets/audio/u11_doc_m_d3.mp3',
        doctorAudioUrlFemale: '/assets/audio/u11_doc_f_d3.mp3',
      },
    ],
  },
};

export function getPatientSceneForUnit(unitNumber: number): PatientSceneSpec {
  return PATIENT_SCENES_BY_UNIT[unitNumber] ?? PATIENT_SCENES_BY_UNIT[1];
}
